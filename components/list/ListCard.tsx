import type { ReactNode } from "react";

/** Grid for the card view of a list. */
export function ListCards({ children }: { children: ReactNode }) {
  return (
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {children}
    </ul>
  );
}

interface ListCardProps {
  /** Fills the top edge, for example a course cover. */
  cover?: ReactNode;
  /** Small picture or icon beside the title. */
  icon?: ReactNode;
  title: ReactNode;
  /** Use h3 when the list sits under a section heading. */
  titleAs?: "h2" | "h3";
  subtitle?: ReactNode;
  /** The row menu. */
  menu?: ReactNode;
  children?: ReactNode;
  /** Quiet facts along the bottom. */
  footer?: ReactNode;
}

/** The frame every list card shares. */
export function ListCard({
  cover,
  icon,
  title,
  titleAs: Title = "h2",
  subtitle,
  menu,
  children,
  footer,
}: ListCardProps) {
  return (
    <li className="relative flex flex-col overflow-hidden rounded-xl border bg-card">
      {cover ? (
        <div className="relative aspect-video bg-muted">{cover}</div>
      ) : null}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start gap-3">
          {icon}
          <div className="min-w-0 flex-1">
            <Title className="truncate font-medium">{title}</Title>
            {subtitle ? (
              <div className="truncate text-xs text-muted-foreground">
                {subtitle}
              </div>
            ) : null}
          </div>
          {menu ? <div className="-my-1 -mr-1">{menu}</div> : null}
        </div>
        {children}
        {footer ? (
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t pt-3 text-xs text-muted-foreground tabular-nums">
            {footer}
          </div>
        ) : null}
      </div>
    </li>
  );
}
