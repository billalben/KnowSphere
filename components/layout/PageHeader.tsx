import Link from "next/link";
import { Fragment, type ReactNode } from "react";

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface PageHeaderProps {
  title: ReactNode;
  description?: string;
  /** Pages above this one, outermost first. */
  parents?: { label: string; href: string }[];
  /** Name of this page in the breadcrumb, when the title isn't plain text. */
  current?: string;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  description,
  parents = [],
  current,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-4 space-y-2">
      {parents.length > 0 ? (
        <Breadcrumb>
          <BreadcrumbList>
            {parents.map((parent) => (
              <Fragment key={parent.href}>
                <BreadcrumbItem>
                  <BreadcrumbLink render={<Link href={parent.href} />}>
                    {parent.label}
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
              </Fragment>
            ))}
            <BreadcrumbItem>
              <BreadcrumbPage>{current ?? title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-balance">
            {title}
          </h1>
          {description ? (
            <p className="text-sm text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </div>
  );
}
