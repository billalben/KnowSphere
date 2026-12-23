import {
  AwardIcon,
  CalendarIcon,
  ClockIcon,
  ExternalLinkIcon,
  GraduationCapIcon,
} from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import type { tMyCertificate } from "@/app/data/user/get-my-certificates";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";
import { formatDate } from "@/lib/format/date";

import { getCertificateDetails } from "../_lib/certificate-details";
import { VisibilityBadge } from "./VisibilityBadge";

interface CertificateCardProps {
  certificate: tMyCertificate;
}

export function CertificateCard({ certificate }: CertificateCardProps) {
  const { title, level, duration, courseHref, publicHref } =
    getCertificateDetails(certificate);

  return (
    <article className="flex flex-col gap-4 rounded-xl border bg-card p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start gap-4">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
          <AwardIcon className="size-5" />
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <h2 className="line-clamp-2 text-base font-semibold leading-tight">
            {title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <GraduationCapIcon className="size-3" />
              {formatEnumLabel(level)}
            </span>
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="size-3" />
              {formatDuration(duration)}
            </span>
            <span className="inline-flex items-center gap-1">
              <CalendarIcon className="size-3" />
              Issued {formatDate(certificate.issuedAt)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <VisibilityBadge isPublic={certificate.isPubliclyVisible} />
        <div className="flex flex-wrap items-center gap-2">
          {courseHref ? (
            <Link
              href={courseHref}
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              View course
            </Link>
          ) : null}
          <Link
            href={publicHref}
            target="_blank"
            className={buttonVariants({ size: "sm" })}
          >
            View certificate
            <ExternalLinkIcon className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
