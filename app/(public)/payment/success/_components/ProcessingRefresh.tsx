"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const INTERVAL_MS = 3000;
const MAX_ATTEMPTS = 10;

/** Re-renders the page until the Stripe webhook has activated the enrollment. */
export function ProcessingRefresh() {
  const router = useRouter();

  useEffect(() => {
    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      router.refresh();
      if (attempts >= MAX_ATTEMPTS) clearInterval(timer);
    }, INTERVAL_MS);

    return () => clearInterval(timer);
  }, [router]);

  return null;
}
