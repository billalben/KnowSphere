"use client";

import { EyeIcon, GraduationCapIcon, Loader2Icon } from "lucide-react";

import { useDemoSignIn } from "@/components/demo/use-demo-sign-in";
import { Button } from "@/components/ui/button";

const OPTIONS = [
  { account: "learner", label: "Try as learner", icon: GraduationCapIcon },
  { account: "admin", label: "Explore admin (read-only)", icon: EyeIcon },
] as const;

export function DemoLogin() {
  const { pending, signIn } = useDemoSignIn();

  return (
    <section
      aria-labelledby="demo-login"
      className="space-y-3 rounded-xl border bg-card p-6 shadow-xs"
    >
      <div>
        <h2 id="demo-login" className="font-semibold">
          Just looking around?
        </h2>
        <p className="text-sm text-muted-foreground">
          Open a demo account in one click, no sign-up.
        </p>
      </div>
      <div className="grid gap-2">
        {OPTIONS.map(({ account, label, icon: Icon }) => (
          <Button
            key={account}
            variant={account === "learner" ? "default" : "outline"}
            disabled={pending !== null}
            onClick={() => signIn(account)}
          >
            {pending === account ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <Icon />
            )}
            {label}
          </Button>
        ))}
      </div>
    </section>
  );
}
