import { formatPrice } from "@/lib/format/price";

import { EnrollmentButton } from "./EnrollmentButton";

interface MobileEnrollBarProps {
  courseId: string;
  slug: string;
  priceCents: number;
  isEnrolled: boolean;
  isSignedIn: boolean;
}

/** Keeps enrolling one tap away on phones. It stops above the footer. */
export function MobileEnrollBar(props: MobileEnrollBarProps) {
  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-8 flex items-center gap-4 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:-mx-6 md:px-6 lg:hidden">
      {props.isEnrolled ? null : (
        <p className="shrink-0 text-lg font-bold tabular-nums">
          {formatPrice(props.priceCents)}
        </p>
      )}
      <div className="flex-1">
        <EnrollmentButton {...props} />
      </div>
    </div>
  );
}
