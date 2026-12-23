"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { authClient } from "@/lib/auth-client";
import { safeRedirect } from "@/lib/safe-redirect";
import { LoaderIcon } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Suspense,
  useEffect,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import { toast } from "sonner";

const RESEND_COOLDOWN_SECONDS = 60;

function VerifyEmailContent() {
  const [otp, setOtp] = useState("");
  const [emailPending, startEmailTransition] = useTransition();
  const [resendPending, startResendTransition] = useTransition();
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const router = useRouter();

  const params = useSearchParams();
  const email = params.get("email") || "";
  const redirectTo = safeRedirect(params.get("redirect"));

  const isOtpValid = otp.length === 6;

  const loginHref = `/login?redirect=${encodeURIComponent(redirectTo)}`;

  const resendOtp = () => {
    startResendTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("New code sent. Check your inbox.");
            setOtp("");
            setCooldown(RESEND_COOLDOWN_SECONDS);
          },
          onError: (ctx) => {
            toast.error(
              ctx.response.status === 429
                ? "Too many codes requested. Please wait a few minutes."
                : "Couldn't send a new code. Please try again.",
            );
          },
        },
      });
    });
  };

  const verifyOtp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (emailPending || !isOtpValid) return;

    startEmailTransition(async () => {
      await authClient.signIn.emailOtp({
        email,
        otp,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Email verified successfully!");
            router.push(redirectTo);
          },
          onError: (error: { error: { message: string } }) => {
            console.error("Error verifying OTP:", error);
            toast.error(`Error verifying OTP: ${error.error.message}`);
          },
        },
      });
    });
  };

  if (!email) {
    return (
      <Card className="w-full mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Request a new code</CardTitle>
          <CardDescription>
            This link is missing your email address. Sign in again to get a
            code.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            nativeButton={false}
            render={<Link href={loginHref} />}
          >
            Back to sign in
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Check your email</CardTitle>
        <CardDescription>
          We sent a 6-digit code to{" "}
          <span className="font-medium break-all text-foreground">{email}</span>.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={verifyOtp}>
          <div className="flex flex-col justify-center items-center gap-4">
            <InputOTP
              value={otp}
              onChange={setOtp}
              maxLength={6}
              autoFocus
              aria-label="6-digit code"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>

              <InputOTPSeparator />

              <InputOTPGroup>
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button
            type="submit"
            className="w-full mt-4"
            disabled={emailPending || !isOtpValid}
          >
            {emailPending ? (
              <>
                <LoaderIcon size={16} className="animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify and continue"
            )}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between gap-2 text-sm">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resendOtp}
            disabled={resendPending || cooldown > 0}
          >
            {cooldown > 0 ? `Resend code in ${cooldown}s` : "Resend code"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<Link href={loginHref} />}
          >
            Use another email
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center">
          <LoaderIcon className="animate-spin" />
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
