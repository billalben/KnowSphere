"use client";

import { useEffect } from "react";

import { useConfetti } from "@/hooks/use-confetti";

export function SuccessConfetti() {
  const triggerConfetti = useConfetti();

  useEffect(() => {
    triggerConfetti();
  }, [triggerConfetti]);

  return null;
}
