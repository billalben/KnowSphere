/** Lets keyboard users jump past the navigation. Pair with `id="content"`. */
export function SkipLink() {
  return (
    <a
      href="#content"
      className="sr-only z-100 rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2"
    >
      Skip to content
    </a>
  );
}
