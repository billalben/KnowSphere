import { z } from "zod";

import { createActionGuard } from "@/lib/action-guard";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

const isBlocked = createActionGuard({ max: 40 });

const bodySchema = z.object({
  positionSeconds: z.number().int().min(0).max(86_400),
});

/**
 * Remembers where a learner stopped a video. A route rather than a server
 * action because the player also calls it while the page is closing, which
 * needs `fetch` with `keepalive`.
 */
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ lessonId: string }> },
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) return new Response(null, { status: 401 });

  if (await isBlocked(session.user.id)) {
    return new Response(null, { status: 429 });
  }

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return new Response(null, { status: 400 });

  const { lessonId } = await params;
  const userId = session.user.id;

  const lesson = await prisma.lesson.findFirst({
    where: {
      id: lessonId,
      chapter: {
        course: {
          status: { not: "DRAFT" },
          enrollment: { some: { userId, status: "Active" } },
        },
      },
    },
    select: { id: true },
  });
  if (!lesson) return new Response(null, { status: 403 });

  const watched = {
    positionSeconds: body.data.positionSeconds,
    lastWatchedAt: new Date(),
  };

  await prisma.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, ...watched },
    update: watched,
  });

  return new Response(null, { status: 204 });
}
