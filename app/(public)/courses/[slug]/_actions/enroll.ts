"use server";

import { requireLearner } from "@/app/data/user/require-full-account";
import { createActionGuard } from "@/lib/action-guard";
import { isDemoRole } from "@/lib/demo/roles";
import { env } from "@/lib/env";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";
import { stripe } from "@/lib/stripe";
import { type tApiResponse } from "@/types/api";
import Stripe from "stripe";

const isBlocked = createActionGuard({ max: 3 });

type TEnrollInCourseAction = {
  courseId: string;
};

type EnrollData = {
  checkoutUrl: string | null;
  enrollmentStatus: "Active" | "Pending";
};

export async function enrollInCourseAction({
  courseId,
}: TEnrollInCourseAction): Promise<tApiResponse<EnrollData | null>> {
  const session = await requireLearner();

  try {
    if (await isBlocked(session.user.id)) {
      return errorResponse("You have been blocked", null);
    }

    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        priceCents: true,
        stripePriceId: true,
        slug: true,
        status: true,
      },
    });

    // Draft and archived courses have no public page, so their ids must not be
    // enrollable either.
    if (!course || course.status !== "PUBLISHED") {
      return errorResponse("Course not found", null);
    }

    const isFree = course.priceCents === 0;

    if (!isFree && isDemoRole(session.user.role)) {
      return errorResponse(
        "The demo account can't buy courses. Try a free one.",
        null,
      );
    }

    const { stripePriceId } = course;

    if (!isFree && !stripePriceId) {
      return errorResponse(
        "This course is not available for purchase right now.",
        null,
      );
    }

    // Cheap isolated read -- no transactional context needed alongside Stripe.
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        userId_courseId: {
          userId: session.user.id,
          courseId: course.id,
        },
      },
      select: { id: true, status: true },
    });

    if (existingEnrollment?.status === "Active") {
      return successResponse<EnrollData>(
        "You are already enrolled in this course",
        { checkoutUrl: null, enrollmentStatus: "Active" },
      );
    }

    if (isFree) {
      if (existingEnrollment) {
        await prisma.enrollment.update({
          where: { id: existingEnrollment.id },
          data: { status: "Active", updatedAt: new Date() },
        });
      } else {
        await prisma.enrollment.create({
          data: {
            userId: session.user.id,
            courseId: course.id,
            amount: 0,
            status: "Active",
          },
        });
      }

      return successResponse<EnrollData>(
        "You are enrolled — enjoy the course!",
        { checkoutUrl: null, enrollmentStatus: "Active" },
      );
    }

    // Paid path: ensure a Stripe customer, then upsert Pending + create checkout.
    let stripeCustomerId: string;
    const userWithStripeCustomerId = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { stripeCustomerId: true },
    });

    if (userWithStripeCustomerId?.stripeCustomerId) {
      stripeCustomerId = userWithStripeCustomerId.stripeCustomerId;
    } else {
      const customer = await stripe.customers.create({
        email: session.user.email,
        name: session.user.name,
        metadata: {
          userId: session.user.id,
        },
      });

      stripeCustomerId = customer.id;

      await prisma.user.update({
        where: { id: session.user.id },
        data: { stripeCustomerId },
      });
    }

    const checkoutUrl = await prisma.$transaction(async (tx) => {
      const enrollment = existingEnrollment
        ? await tx.enrollment.update({
            where: { id: existingEnrollment.id },
            data: {
              amount: course.priceCents,
              status: "Pending",
              updatedAt: new Date(),
            },
          })
        : await tx.enrollment.create({
            data: {
              userId: session.user.id,
              courseId: course.id,
              amount: course.priceCents,
              status: "Pending",
            },
          });

      const checkoutSession = await stripe.checkout.sessions.create({
        customer: stripeCustomerId,
        line_items: [
          {
            price: stripePriceId ?? undefined,
            quantity: 1,
          },
        ],
        mode: "payment",
        success_url: `${env.BETTER_AUTH_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${env.BETTER_AUTH_URL}/payment/cancel`,
        metadata: {
          userId: session.user.id,
          courseId: course.id,
          enrollmentId: enrollment.id,
        },
      });

      return checkoutSession.url;
    });

    if (!checkoutUrl) {
      return errorResponse(
        "Could not create a checkout session. Please try again.",
        null,
      );
    }

    return successResponse<EnrollData>(
      "Redirecting to checkout...",
      { checkoutUrl, enrollmentStatus: "Pending" },
    );
  } catch (error) {
    if (error instanceof Stripe.errors.StripeError) {
      return errorResponse("Payment system error, please try later", null);
    }
    return errorResponse("Failed to enroll in course", null);
  }
}