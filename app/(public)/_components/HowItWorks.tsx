const STEPS = [
  {
    title: "Watch a lesson",
    description:
      "Each course is split into short lessons, so you can stop and pick up where you left off.",
  },
  {
    title: "Check yourself",
    description:
      "Answer a few questions and see why each answer is right or wrong. Stuck? Ask in the comments.",
  },
  {
    title: "Earn the certificate",
    description:
      "Finish every lesson to get a certificate with a public link that anyone can verify.",
  },
];

export function HowItWorks() {
  return (
    <section className="space-y-8">
      <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
        How a course works
      </h2>

      <ol className="grid gap-8 md:grid-cols-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="border-t-2 border-primary pt-5">
            <span className="text-sm font-semibold text-primary tabular-nums">
              {index + 1}
            </span>
            <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
