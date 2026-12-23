import "server-only";

import prisma from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

import { requireUser } from "./require-user";

export type tCheckoutResult =
  | {
      status: "confirmed" | "processing";
      course: { title: string; slug: string };
    }
  | { status: "not-found" };

/**
 * Resolves what actually happened to a Checkout Session for the signed-in user.
 * The webhook is what activates an enrollment, so a paid session can still be
 * "processing" for a few seconds after Stripe redirects back.
 */
export async function getCheckoutResult(
  sessionId: string | undefined,
): Promise<tCheckoutResult> {
  const { user } = await requireUser();

  if (!sessionId?.startsWith("cs_")) return { status: "not-found" };

  const checkout = await stripe.checkout.sessions
    .retrieve(sessionId)
    .catch(() => null);

  const courseId = checkout?.metadata?.courseId;
  if (
    !checkout ||
    !courseId ||
    checkout.metadata?.userId !== user.id ||
    checkout.status !== "complete"
  ) {
    return { status: "not-found" };
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: user.id, courseId } },
    select: {
      status: true,
      course: { select: { title: true, slug: true } },
    },
  });

  // Cancelled covers refunds and failed payments.
  if (!enrollment || enrollment.status === "Cancelled") {
    return { status: "not-found" };
  }

  return {
    status: enrollment.status === "Active" ? "confirmed" : "processing",
    course: enrollment.course,
  };
}
