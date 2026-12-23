import Link from "next/link";
import {
  ArrowRightIcon,
  CircleCheckBigIcon,
  CircleHelpIcon,
  ClockIcon,
} from "lucide-react";

import type { tCheckoutResult } from "@/app/data/user/get-checkout-result";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

import { ProcessingRefresh } from "./ProcessingRefresh";
import { SuccessConfetti } from "./SuccessConfetti";

interface SuccessContentProps {
  result: tCheckoutResult;
}

function getView(result: tCheckoutResult) {
  switch (result.status) {
    case "confirmed":
      return {
        icon: CircleCheckBigIcon,
        iconClassName: "text-emerald-500",
        title: "You're all set!",
        description: `You're enrolled in ${result.course.title}, with lifetime access.`,
        primary: {
          href: `/dashboard/courses/${result.course.slug}`,
          label: "Go to your course",
        },
        secondary: { href: "/courses", label: "Browse courses" },
      };
    case "processing":
      return {
        icon: ClockIcon,
        iconClassName: "text-amber-500",
        title: "Confirming your payment",
        description: `We're waiting for the payment for ${result.course.title} to be confirmed. This usually takes a few seconds, and the course will appear in your dashboard.`,
        primary: { href: "/dashboard", label: "Go to dashboard" },
        secondary: { href: "/contact", label: "Get help" },
      };
    case "not-found":
      return {
        icon: CircleHelpIcon,
        iconClassName: "text-muted-foreground",
        title: "We couldn't find that payment",
        description:
          "This link doesn't match a completed payment on your account. Any courses you own are in your dashboard.",
        primary: { href: "/dashboard", label: "Go to dashboard" },
        secondary: { href: "/contact", label: "Get help" },
      };
  }
}

export function SuccessContent({ result }: SuccessContentProps) {
  const view = getView(result);

  return (
    <div className="relative mx-auto w-full max-w-md px-4 md:px-6">
      {result.status === "confirmed" ? <SuccessConfetti /> : null}
      {result.status === "processing" ? <ProcessingRefresh /> : null}

      <Card
        className="animate-in fade-in-0 zoom-in-95 slide-in-from-bottom-4 animation-duration-500"
        aria-live="polite"
      >
        <CardHeader className="items-center gap-3 text-center">
          <view.icon
            className={cn("mx-auto size-14", view.iconClassName)}
            aria-hidden
          />
          <CardTitle className="text-2xl font-bold tracking-tight md:text-3xl">
            <h1>{view.title}</h1>
          </CardTitle>
          <CardDescription className="text-base">
            {view.description}
          </CardDescription>
        </CardHeader>

        <CardContent className="flex flex-col gap-3">
          <Link
            href={view.primary.href}
            className={buttonVariants({ size: "lg" })}
          >
            {view.primary.label}
            <ArrowRightIcon className="size-4" />
          </Link>
          <Link
            href={view.secondary.href}
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            {view.secondary.label}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
