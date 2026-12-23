import { notFound } from "next/navigation";

import { getCertificateByCode } from "@/app/data/certificate/get-certificate-by-code";
import { formatDate } from "@/lib/format/date";
import { renderShareImage, SHARE_IMAGE_SIZE } from "@/lib/share-image";

// A learner can hide their certificates at any time, so never serve a copy.
export const dynamic = "force-dynamic";

export const alt = "Certificate of completion from KnowSphere";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const certificate = await getCertificateByCode(code);
  if (!certificate) notFound();

  return renderShareImage({
    label: "Certificate of completion",
    title: certificate.recipient.name,
    facts: [
      certificate.liveCourse?.title ?? certificate.courseTitleSnapshot,
      formatDate(certificate.issuedAt),
    ],
  });
}
