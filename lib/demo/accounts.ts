import { issueCertificateIfEligible } from "@/lib/certificates/issue-certificate-if-eligible";
import { DEMO_EMAIL_DOMAIN } from "@/lib/constants/demo";
import prisma from "@/lib/prisma";

import { DEMO_ADMIN_ROLE, DEMO_LEARNER_ROLE } from "./roles";

export const DEMO_ACCOUNTS = {
  learner: {
    id: "demo-learner",
    name: "Demo Learner",
    email: `demo-learner@${DEMO_EMAIL_DOMAIN}`,
    role: DEMO_LEARNER_ROLE,
  },
  admin: {
    id: "demo-admin",
    name: "Demo Admin",
    email: `demo-admin@${DEMO_EMAIL_DOMAIN}`,
    role: DEMO_ADMIN_ROLE,
  },
} as const;

export type DemoAccount = keyof typeof DEMO_ACCOUNTS;

const DAY_IN_MS = 24 * 60 * 60 * 1000;

/** Where the demo learner starts. Courses that don't exist are skipped. */
const STARTING_COURSES = [
  { slug: "modern-javascript-essentials", completedShare: 1, daysAgo: 24 },
  { slug: "react-from-the-ground-up", completedShare: 0.5, daysAgo: 12 },
  { slug: "sql-for-everyday-questions", completedShare: 0, daysAgo: 3 },
];

const daysBefore = (days: number) => new Date(Date.now() - days * DAY_IN_MS);

/** Creates the account, or puts it back in its original state. */
export async function prepareDemoAccount(account: DemoAccount) {
  const { id, name, email, role } = DEMO_ACCOUNTS[account];
  const original = {
    name,
    email,
    role,
    image: null,
    banned: false,
    emailVerified: true,
    showCertificatesPublicly: true,
  };

  await prisma.user.upsert({
    where: { id },
    create: { id, ...original, createdAt: daysBefore(120) },
    update: original,
  });
  // Every visitor gets a session of their own, so old ones pile up.
  await prisma.session.deleteMany({
    where: { userId: id, expiresAt: { lt: new Date() } },
  });

  if (account === "learner") await resetLearner(id);

  return id;
}

async function resetLearner(userId: string) {
  const courses = await prisma.course.findMany({
    where: {
      slug: { in: STARTING_COURSES.map((course) => course.slug) },
      status: "PUBLISHED",
    },
    select: {
      id: true,
      slug: true,
      courseChapters: {
        orderBy: { position: "asc" },
        select: {
          lessons: { orderBy: { position: "asc" }, select: { id: true } },
        },
      },
    },
  });

  const starting = STARTING_COURSES.flatMap((plan) => {
    const course = courses.find(({ slug }) => slug === plan.slug);
    if (!course) return [];
    const lessons = course.courseChapters.flatMap((c) => c.lessons);
    return {
      ...plan,
      id: course.id,
      completed: lessons.slice(
        0,
        Math.floor(lessons.length * plan.completedShare),
      ),
    };
  });

  await prisma.$transaction([
    prisma.certificate.deleteMany({ where: { userId } }),
    prisma.lessonProgress.deleteMany({ where: { userId } }),
    prisma.wishlistItem.deleteMany({ where: { userId } }),
    prisma.enrollment.deleteMany({ where: { userId } }),
    // skipDuplicates: two visitors may start the demo at the same moment.
    prisma.enrollment.createMany({
      skipDuplicates: true,
      data: starting.map(({ id, daysAgo }) => ({
        userId,
        courseId: id,
        // Free, so the demo doesn't add to the revenue charts.
        amount: 0,
        status: "Active" as const,
        createdAt: daysBefore(daysAgo),
      })),
    }),
    prisma.lessonProgress.createMany({
      skipDuplicates: true,
      data: starting.flatMap(({ completed, daysAgo }) =>
        completed.map((lesson, index) => ({
          userId,
          lessonId: lesson.id,
          completed: true,
          lastWatchedAt: new Date(
            daysBefore(daysAgo - 2).getTime() + index * 60_000,
          ),
        })),
      ),
    }),
  ]);

  await Promise.all(
    starting
      .filter(({ completedShare }) => completedShare === 1)
      .map((course) =>
        issueCertificateIfEligible({ userId, courseId: course.id }),
      ),
  );
}
