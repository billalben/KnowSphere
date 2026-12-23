import Link from "next/link";

import { FaqList } from "./FaqList";

export function FAQ() {
  return (
    <section className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
      <div className="space-y-3">
        <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
          Common questions
        </h2>
        <p className="leading-relaxed text-muted-foreground">
          Can&rsquo;t find yours?{" "}
          <Link
            href="/contact"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Send us a message
          </Link>
          .
        </p>
      </div>

      <FaqList />
    </section>
  );
}
