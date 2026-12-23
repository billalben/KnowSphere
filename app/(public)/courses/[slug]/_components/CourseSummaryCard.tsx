import Link from "next/link";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { type tCourseDetail } from "@/app/data/course/get-course-by-slug";
import {
  AwardIcon,
  ClockIcon,
  ExternalLinkIcon,
  InfinityIcon,
  MonitorSmartphoneIcon,
  PlayCircleIcon,
  type LucideIcon,
} from "lucide-react";

import { formatDuration } from "@/lib/format/duration";
import { formatPrice } from "@/lib/format/price";
import { EnrollmentButton } from "./EnrollmentButton";
import { WishlistButton } from "./WishlistButton";

interface CourseSummaryCardProps {
  course: tCourseDetail;
  totalLessons: number;
  slug: string;
  isEnrolled: boolean;
  isSignedIn: boolean;
  isWishlisted: boolean;
  myCertificateVerificationCode: string | null;
}

interface BenefitItemProps {
  icon: LucideIcon;
  label: string;
}

function BenefitItem({ icon: Icon, label }: BenefitItemProps) {
  return (
    <li className="flex items-center gap-2.5 text-sm">
      <Icon className="size-4 shrink-0 text-primary" aria-hidden />
      <span>{label}</span>
    </li>
  );
}

export function CourseSummaryCard({
  course,
  totalLessons,
  slug,
  isEnrolled,
  isSignedIn,
  isWishlisted,
  myCertificateVerificationCode,
}: CourseSummaryCardProps) {
  const chaptersCount = course.courseChapters.length;
  const isFree = !course.priceCents;
  const included: BenefitItemProps[] = [
    {
      icon: PlayCircleIcon,
      label: `${totalLessons} ${totalLessons === 1 ? "lesson" : "lessons"} in ${chaptersCount} ${chaptersCount === 1 ? "chapter" : "chapters"}`,
    },
    { icon: ClockIcon, label: `${formatDuration(course.duration)} in total` },
    { icon: AwardIcon, label: "Certificate when you finish" },
    { icon: InfinityIcon, label: "Lifetime access" },
    { icon: MonitorSmartphoneIcon, label: "Works on phone and desktop" },
  ];

  return (
    <Card className="overflow-hidden shadow-sm lg:shadow-md">
      <CardHeader className="space-y-3">
        {myCertificateVerificationCode ? (
          <Link
            href={`/certificates/${myCertificateVerificationCode}`}
            target="_blank"
            className="inline-flex items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-sm transition-colors hover:bg-primary/10"
          >
            <span className="flex items-center gap-2 font-medium text-primary">
              <AwardIcon className="size-4" />
              You have a certificate
            </span>
            <ExternalLinkIcon className="size-3.5 text-primary" />
          </Link>
        ) : null}
        <div className="space-y-2">
          <div className="flex items-baseline gap-2">
            <CardTitle className="text-3xl font-bold tracking-tight">
              {formatPrice(course.priceCents)}
            </CardTitle>
          </div>
          <p className="text-xs text-muted-foreground">
            {isFree ? "No card needed" : "One-time payment"}
          </p>
        </div>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="space-y-2">
          {/* On phones the sticky bar at the bottom has this button. */}
          <div className="hidden lg:block">
            <EnrollmentButton
              courseId={course.id}
              slug={slug}
              isEnrolled={isEnrolled}
              isSignedIn={isSignedIn}
              priceCents={course.priceCents}
            />
          </div>
          <WishlistButton
            courseId={course.id}
            slug={slug}
            isWishlisted={isWishlisted}
            isSignedIn={isSignedIn}
            isEnrolled={isEnrolled}
          />
        </div>

        <Separator />

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">What you get</h3>
          <ul className="space-y-2.5">
            {included.map((benefit) => (
              <BenefitItem key={benefit.label} {...benefit} />
            ))}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
