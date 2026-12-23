import Link from "next/link";
import { AwardIcon } from "lucide-react";

import {
  getMyCertificates,
  type tMyCertificate,
} from "@/app/data/user/get-my-certificates";
import { EmptyState } from "@/components/general/EmptyState";
import { ListPagination } from "@/components/list/ListPagination";
import { ListTable, type ListColumn } from "@/components/list/ListTable";
import { buttonVariants } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatDate } from "@/lib/format/date";
import { formatDuration } from "@/lib/format/duration";
import { formatEnumLabel } from "@/lib/format/enum-label";
import type { ListView } from "@/lib/list-preferences";

import { getCertificateDetails } from "../_lib/certificate-details";
import { CertificateCard } from "./CertificateCard";
import { VisibilityBadge } from "./VisibilityBadge";

const FROM_SM = "hidden sm:table-cell";
const FROM_MD = "hidden text-right md:table-cell";

const COLUMNS: ListColumn[] = [
  { label: "Course" },
  { label: "Visibility", className: FROM_SM },
  { label: "Issued", className: FROM_MD },
  { label: "Actions", className: "w-24", isLabelHidden: true },
];

interface CertificatesListProps {
  page: number;
  view: ListView;
  pageSize: number;
}

export async function CertificatesList({
  page,
  view,
  pageSize,
}: CertificatesListProps) {
  const certificates = await getMyCertificates({ page, pageSize });

  if (certificates.total === 0) {
    return (
      <EmptyState
        fill
        icon={AwardIcon}
        title="No certificates yet"
        description="Complete a course end-to-end to earn a certificate you can share."
        action={
          <Link href="/dashboard" className={buttonVariants()}>
            Browse my courses
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {view === "table" ? (
        <ListTable columns={COLUMNS}>
          {certificates.items.map((certificate) => (
            <CertificateRow key={certificate.id} certificate={certificate} />
          ))}
        </ListTable>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {certificates.items.map((certificate) => (
            <CertificateCard key={certificate.id} certificate={certificate} />
          ))}
        </div>
      )}

      <ListPagination
        page={certificates.page}
        pageSize={certificates.pageSize}
        total={certificates.total}
        noun={["certificate", "certificates"]}
      />
    </div>
  );
}

function CertificateRow({ certificate }: { certificate: tMyCertificate }) {
  const { title, level, duration, courseHref, publicHref } =
    getCertificateDetails(certificate);

  return (
    <TableRow>
      <TableCell className="max-w-48 sm:max-w-sm">
        {courseHref ? (
          <Link
            href={courseHref}
            className="block truncate font-medium hover:underline"
          >
            {title}
          </Link>
        ) : (
          <p className="truncate font-medium">{title}</p>
        )}
        <p className="truncate text-xs text-muted-foreground">
          {formatEnumLabel(level)}, {formatDuration(duration)}
        </p>
      </TableCell>
      <TableCell className={FROM_SM}>
        <VisibilityBadge isPublic={certificate.isPubliclyVisible} />
      </TableCell>
      <TableCell className={`${FROM_MD} text-muted-foreground`}>
        {formatDate(certificate.issuedAt)}
      </TableCell>
      <TableCell className="text-right">
        <Link
          href={publicHref}
          target="_blank"
          aria-label={`View certificate: ${title}`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          View
        </Link>
      </TableCell>
    </TableRow>
  );
}
