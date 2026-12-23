"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { GithubIcon, LoaderIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { toast } from "sonner";

interface LoginFormProps {
  redirectTo?: string;
  /** Set when GitHub sends someone back without signing them in. */
  errorCode?: string;
}

export function LoginForm({
  redirectTo = "/",
  errorCode,
}: LoginFormProps) {
  const router = useRouter();

  const [githubPending, startGitHubTransition] = useTransition();
  const [emailPending, startEmailTransition] = useTransition();
  const [email, setEmail] = useState("");

  async function signInWithGitHub() {
    startGitHubTransition(async () => {
      await authClient.signIn.social({
        provider: "github",
        callbackURL: redirectTo,
        errorCallbackURL: `/login?redirect=${encodeURIComponent(redirectTo)}`,
        fetchOptions: {
          onSuccess: () => {
            toast.success("Successfully logged in!");
          },
          onError: (error) => {
            console.error("Error logging in with GitHub:", error);

            toast.error(`Error logging in: ${error.error.message}`);
          },
        },
      });
    });
  }

  function signInWithEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (emailPending) return;

    startEmailTransition(async () => {
      await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
        fetchOptions: {
          onSuccess: () => {
            toast.success("Code sent. Check your inbox.");
            router.push(
              `/verify-request?email=${encodeURIComponent(email)}&redirect=${encodeURIComponent(redirectTo)}`,
            );
          },
          onError: (error) => {
            console.error("Error sending OTP:", error);
            toast.error(`Couldn't send the code: ${error.error.message}`);
          },
        },
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">
          <h1>Welcome to KnowSphere</h1>
        </CardTitle>
        <CardDescription>
          Sign in with GitHub, or get a one-time code by email.
        </CardDescription>
      </CardHeader>

      <CardContent>
        {errorCode ? (
          <p
            role="alert"
            className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            {/banned/i.test(errorCode)
              ? "This account is suspended. Contact us if you think that's a mistake."
              : "GitHub sign-in didn't work. Please try again."}
          </p>
        ) : null}

        <Button
          className="w-full"
          variant="outline"
          onClick={signInWithGitHub}
          disabled={githubPending}
        >
          {githubPending ? (
            <>
              <LoaderIcon size={16} className="animate-spin" />
              Loading...
            </>
          ) : (
            <>
              <GithubIcon size={16} />
              Continue with GitHub
            </>
          )}
        </Button>

        <div
          className="my-3 relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0
            after:flex after:items-center after:border-t after:border-border"
        >
          <span className="relative z-10 bg-card px-2 text-muted-foreground">
            or continue with
          </span>
        </div>

        <form className="space-y-4" onSubmit={signInWithEmail}>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={emailPending || !email}
          >
            {emailPending ? (
              <>
                <LoaderIcon size={16} className="animate-spin" />
                Sending...
              </>
            ) : (
              <>Email me a code</>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
