"use client";

import { useState } from "react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import type { DemoAccount } from "@/lib/demo/accounts";

const START_PAGES: Record<DemoAccount, string> = {
  learner: "/dashboard",
  admin: "/admin",
};

export function useDemoSignIn() {
  const [pending, setPending] = useState<DemoAccount | null>(null);

  async function signIn(account: DemoAccount) {
    setPending(account);
    const { error } = await authClient.$fetch("/sign-in/demo", {
      method: "POST",
      body: { account },
    });

    if (error) {
      setPending(null);
      toast.error(
        error.status === 429
          ? "Too many tries. Wait a few minutes and try again."
          : "The demo didn't start. Please try again.",
      );
      return;
    }
    // A full load, so nothing cached for the previous account remains.
    window.location.assign(START_PAGES[account]);
  }

  return { pending, signIn };
}
