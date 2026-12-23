"use client";

import { useState } from "react";
import { CheckIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const QUESTION = "A page loads slowly. What do you do first?";

const ANSWERS = [
  { id: "rewrite", text: "Rewrite it in a faster framework" },
  { id: "measure", text: "Measure where the time goes" },
  { id: "cache", text: "Add a cache in front of everything" },
];

const CORRECT_ID = "measure";

/** A marketing sample only. Real quizzes are graded on the server. */
export function SampleQuiz() {
  const [selected, setSelected] = useState<string | null>(null);
  const isCorrect = selected === CORRECT_ID;

  return (
    <section
      aria-label="Sample quiz question"
      className="rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-xl sm:p-5"
    >
      <p className="font-semibold text-balance">{QUESTION}</p>

      <div className="mt-3 grid gap-2">
        {ANSWERS.map((answer) => {
          const isSelected = answer.id === selected;
          return (
            <button
              key={answer.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setSelected(answer.id)}
              className={cn(
                "flex min-h-11 items-center justify-between gap-3 rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors outline-none hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50",
                isSelected &&
                  (isCorrect
                    ? "border-success/60 bg-success/10 hover:border-success/60 hover:bg-success/10"
                    : "border-destructive/60 bg-destructive/10 hover:border-destructive/60 hover:bg-destructive/10"),
              )}
            >
              {answer.text}
              {isSelected ? (
                isCorrect ? (
                  <CheckIcon className="size-4 shrink-0 text-success" />
                ) : (
                  <XIcon className="size-4 shrink-0 text-destructive" />
                )
              ) : null}
            </button>
          );
        })}
      </div>

      <p role="status" className="mt-3 text-sm text-muted-foreground">
        {selected === null
          ? "Pick an answer to see how lesson quizzes work."
          : isCorrect
            ? "Right. You can only fix what you have measured."
            : "Not quite. Try another answer."}
      </p>
    </section>
  );
}
