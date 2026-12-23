import { auth } from "@/lib/auth";
import { safeRedirect } from "@/lib/safe-redirect";
import { env } from "@/lib/env";
import { DemoLogin } from "./_components/DemoLogin";
import { LoginForm } from "./_components/LoginForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in" };

interface LoginPageProps {
  searchParams: Promise<{ redirect?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { redirect: rawRedirect, error } = await searchParams;
  const redirectTo = safeRedirect(rawRedirect);

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    return redirect(redirectTo);
  }

  return (
    <div className="space-y-4">
      {env.DEMO_MODE ? <DemoLogin /> : null}
      <LoginForm redirectTo={redirectTo} errorCode={error} />
    </div>
  );
}
