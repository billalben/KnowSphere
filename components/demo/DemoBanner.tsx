"use client";

import { Loader2Icon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { canViewAdmin } from "@/lib/demo/roles";

import { useDemoSignIn } from "./use-demo-sign-in";

export function DemoBanner({ role }: { role: string }) {
  const { pending, signIn } = useDemoSignIn();
  const isAdmin = canViewAdmin(role);

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b bg-primary/10 px-4 py-2 text-sm">
      <p>
        <strong className="font-semibold">Demo mode.</strong>{" "}
        {isAdmin
          ? "Look at anything you like; changes are turned off."
          : "Progress resets each time someone starts the demo."}
      </p>
      <Button
        variant="outline"
        size="sm"
        disabled={pending !== null}
        onClick={() => signIn(isAdmin ? "learner" : "admin")}
      >
        {pending ? <Loader2Icon className="animate-spin" /> : null}
        {isAdmin ? "Try as learner" : "Explore admin"}
      </Button>
    </div>
  );
}
