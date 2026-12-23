import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ClosingCtaProps {
  isAuthenticated: boolean;
}

export function ClosingCta({ isAuthenticated }: ClosingCtaProps) {
  return (
    <section className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-primary/25 bg-primary/8 p-8 md:flex-row md:items-center md:p-12">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          {isAuthenticated ? "Ready for the next lesson?" : "Start with a free course"}
        </h2>
        <p className="max-w-xl text-muted-foreground">
          {isAuthenticated
            ? "Your courses and progress are waiting in your dashboard."
            : "Sign in with GitHub or a code sent to your email. There is no password to remember."}
        </p>
      </div>
      <Link
        href={isAuthenticated ? "/dashboard" : "/courses?sort=price-asc"}
        className={cn(buttonVariants({ size: "lg" }), "h-11 shrink-0 px-5")}
      >
        {isAuthenticated ? "Go to my learning" : "See free courses"}
        <ArrowRightIcon />
      </Link>
    </section>
  );
}
