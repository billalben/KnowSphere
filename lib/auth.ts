import { betterAuth } from "better-auth";
import { emailOTP } from "better-auth/plugins";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./prisma";
import { demoAccess } from "./demo/auth-plugin";
import { env } from "./env";
import { resend } from "./resend";
import { admin } from "better-auth/plugins";

const ADMIN_API_PATHS = [
  "set-role",
  "get-user",
  "create-user",
  "update-user",
  "list-users",
  "list-user-sessions",
  "unban-user",
  "ban-user",
  "impersonate-user",
  "stop-impersonating",
  "revoke-user-session",
  "revoke-user-sessions",
  "remove-user",
  "set-user-password",
  "has-permission",
].map((path) => `/admin/${path}`);

// Auth is GitHub OAuth + email OTP only. There is intentionally no
// email/password provider, so there is no password-reset flow to build.
export const auth = betterAuth({
  // The admin plugin also publishes its actions under /api/auth/admin/*, which
  // would skip our safety checks and the activity log. Server code still calls
  // them through auth.api, see app/admin/users/[userId]/actions.ts.
  disabledPaths: ADMIN_API_PATHS,
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    },
  },
  plugins: [
    admin({
      bannedUserMessage:
        "This account is suspended. Contact us if you think that's a mistake.",
    }),
    demoAccess(),
    emailOTP({
      async sendVerificationOTP({ email, otp }) {
        try {
          const { error } = await resend.emails.send({
            from: env.EMAIL_FROM,
            to: [email],
            subject: "Your OTP Code",
            html: `<p>Your OTP code is: <strong>${otp}</strong></p>`,
          });

          if (error) {
            console.error("Failed to send OTP email:", error);
          }
        } catch (error) {
          console.error("Failed to send OTP email:", error);
        }
      },
    }),
  ],
});
