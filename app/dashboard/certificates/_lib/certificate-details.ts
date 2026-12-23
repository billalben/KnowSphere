import type { tMyCertificate } from "@/app/data/user/get-my-certificates";

/** What to show: the live course, or the saved copy once it is gone. */
export function getCertificateDetails(certificate: tMyCertificate) {
  const { course } = certificate;

  return {
    title: course?.title ?? certificate.courseTitleSnapshot,
    level: course?.level ?? certificate.levelSnapshot,
    duration: course?.duration ?? certificate.durationSnapshot,
    courseHref: course ? `/dashboard/courses/${course.slug}` : null,
    publicHref: `/certificates/${certificate.verificationCode}`,
  };
}
