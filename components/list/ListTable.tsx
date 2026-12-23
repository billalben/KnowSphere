import type { ReactNode } from "react";

import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export interface ListColumn {
  label: string;
  /** Alignment and breakpoints. Give the column's cells the same classes. */
  className?: string;
  /** For columns that need no visible heading, such as the row menu. */
  isLabelHidden?: boolean;
}

interface ListTableProps {
  columns: ListColumn[];
  /** The rows. */
  children: ReactNode;
}

/** The frame and header every list table shares. */
export function ListTable({ columns, children }: ListTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border bg-card">
      <Table className="[&_td:first-child]:pl-4 [&_td:last-child]:pr-4 [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
        <TableHeader className="bg-muted/50">
          <TableRow>
            {columns.map(({ label, className, isLabelHidden }) => (
              <TableHead key={label} className={className}>
                {isLabelHidden ? (
                  <span className="sr-only">{label}</span>
                ) : (
                  label
                )}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>{children}</TableBody>
      </Table>
    </div>
  );
}
