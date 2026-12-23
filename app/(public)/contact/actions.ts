"use server";

import { z } from "zod";

import { createActionGuard } from "@/lib/action-guard";
import ip from "@arcjet/ip";
import { request } from "@arcjet/next";
import { DEMO_RESTRICTED_MESSAGE } from "@/lib/constants/demo";
import { isDemoRole } from "@/lib/demo/roles";
import prisma from "@/lib/prisma";
import { errorResponse, successResponse } from "@/lib/responses";

import { getOptionalSession } from "../_lib/get-optional-session";

const contactSchema = z.object({
  name: z
    .string()
    .min(2, "Name must be at least 2 characters")
    .max(50, "Name must be at most 50 characters"),
  email: z.string().email("Please enter a valid email address"),
  message: z
    .string()
    .min(10, "Message must be at least 10 characters")
    .max(1000, "Message must be at most 1000 characters"),
});

const isBlocked = createActionGuard({ max: 1, blockBots: true });

export async function submitContactMessage(values: unknown) {
  try {
    const req = await request();
    const session = await getOptionalSession();
    // `request()` only returns headers/cookies, so resolve the client IP from
    // the request headers instead of collapsing all anonymous callers into one
    // shared rate-limit bucket.
    const fingerprint =
      session?.user?.id ?? (ip({ headers: req.headers ?? {} }) || "127.0.0.1");

    if (isDemoRole(session?.user.role)) {
      return errorResponse(DEMO_RESTRICTED_MESSAGE, null);
    }

    if (await isBlocked(fingerprint)) {
      return errorResponse("Too many requests. Please try again later.", null);
    }

    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      return errorResponse("Invalid data", z.treeifyError(parsed.error));
    }

    await prisma.contactMessage.create({
      data: {
        ...parsed.data,
        userId: session?.user?.id ?? null,
      },
    });

    return successResponse("Message sent — we'll get back to you soon.", null);
  } catch {
    return errorResponse("Failed to send message", null);
  }
}
