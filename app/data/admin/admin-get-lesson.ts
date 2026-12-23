import "server-only";

import prisma from "@/lib/prisma";
import { getDownloadUrl } from "@/lib/s3/get-download-url";
import { requireAdminView } from "./require-admin";
import { notFound } from "next/navigation";

type TAdminGetLessonProps = {
  id: string;
};

export async function adminGetLesson({ id }: TAdminGetLessonProps) {
  await requireAdminView();

  const data = await prisma.lesson.findUnique({
    where: { id },
    select: {
      title: true,
      videoKey: true,
      isPreview: true,
      description: true,
      id: true,
      position: true,
      chapter: { select: { course: { select: { title: true } } } },
    },
  });

  if (!data) {
    return notFound();
  }

  const videoUrl = await getDownloadUrl(data.videoKey);

  return { ...data, videoUrl };
}

export type TAdminGetLesson = Awaited<ReturnType<typeof adminGetLesson>>;
