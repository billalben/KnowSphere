import type { BetterAuthPlugin } from "better-auth";
import {
  APIError,
  createAuthEndpoint,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { z } from "zod";

import { DEMO_RESTRICTED_MESSAGE } from "@/lib/constants/demo";
import { env } from "@/lib/env";

import { prepareDemoAccount } from "./accounts";
import { isDemoRole } from "./roles";

/**
 * All a demo session may do in the auth API. Everyone shares two accounts, so
 * anything else would let one visitor list or end other visitors' sessions,
 * rename the account or link a GitHub login to it.
 */
const PATHS_OPEN_TO_DEMO = [
  /^\/get-session$/,
  /^\/sign-out$/,
  /^\/sign-in\//,
  /^\/callback\//,
  /^\/email-otp\/send-verification-otp$/,
  /^\/(ok|error)$/,
];

/** One-click sign-in for the two demo accounts, and nobody else. */
export const demoAccess = () =>
  ({
    id: "demo-access",

    endpoints: {
      signInDemo: createAuthEndpoint(
        "/sign-in/demo",
        {
          method: "POST",
          body: z.object({ account: z.enum(["learner", "admin"]) }),
        },
        async (ctx) => {
          if (!env.DEMO_MODE) throw new APIError("NOT_FOUND");

          const userId = await prepareDemoAccount(ctx.body.account);
          const user = await ctx.context.internalAdapter.findUserById(userId);
          if (!user) throw new APIError("INTERNAL_SERVER_ERROR");

          const session = await ctx.context.internalAdapter.createSession(
            user.id,
          );
          await setSessionCookie(ctx, { session, user });

          return ctx.json({ success: true });
        },
      ),
    },

    hooks: {
      before: [
        {
          matcher: ({ path }) =>
            !PATHS_OPEN_TO_DEMO.some((open) => open.test(path ?? "")),
          handler: createAuthMiddleware(async (ctx) => {
            const session = await getSessionFromCtx(ctx);
            if (isDemoRole(session?.user.role as string | undefined)) {
              throw new APIError("FORBIDDEN", {
                message: DEMO_RESTRICTED_MESSAGE,
              });
            }
          }),
        },
      ],
    },
  }) satisfies BetterAuthPlugin;
