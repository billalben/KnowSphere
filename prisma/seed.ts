/**
 * Fills the database with demo content: `pnpm db:seed`
 *
 * - Only adds rows. A course that already exists (by slug) is left alone,
 *   including everything in it, so running this again is safe.
 * - `pnpm db:seed --refresh-dates` moves the demo activity forward so the
 *   newest item is from today and the 30-day charts are not empty.
 * - Optional videos: put .mp4 files in prisma/seed/videos (gitignored) and they
 *   are uploaded once and shared by the demo lessons that have no video.
 */
import "dotenv/config";

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { PrismaPg } from "@prisma/adapter-pg";
import Stripe from "stripe";

import { DEMO_ASSET_PREFIX } from "../lib/constants/demo";
import { formatSlug } from "../lib/format/slug";
import { Prisma, PrismaClient } from "../lib/generated/prisma/client";
import { COURSES } from "./seed/courses";
import {
  COMMENTS,
  CONTACT_MESSAGES,
  DEMO_EMAIL_DOMAIN,
  INSTRUCTORS,
  LEARNERS,
} from "./seed/people";
import { toDocument } from "./seed/rich-text";
import type { SeedCourse } from "./seed/types";

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name} in .env`);
  return value;
}

const stripeKey = requireEnv("STRIPE_SECRET_KEY");
if (!/^(sk|rk)_test_/.test(stripeKey)) {
  throw new Error("Refusing to seed: STRIPE_SECRET_KEY is not a test key.");
}

const stripe = new Stripe(stripeKey);
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: requireEnv("DATABASE_URL") }),
});

/** Stable id in cuid shape, so admin forms that validate ids accept it. */
function id(...parts: (string | number)[]): string {
  const digest = createHash("sha256").update(parts.join("/")).digest("hex");
  return `c${digest.slice(0, 24)}`;
}

/** Stable pseudo-random number in [0, 1) for the given key. */
function random(...parts: (string | number)[]): number {
  const digest = createHash("sha256").update(parts.join("/")).digest();
  return digest.readUInt32BE(0) / 2 ** 32;
}

function between(start: number, end: number, ...key: (string | number)[]) {
  return start + random(...key) * Math.max(0, end - start);
}

const userId = (name: string) => id("user", name);
const joinedAt = (name: string) =>
  NOW - between(2, 85, "joined", name) * DAY;

async function seedUsers() {
  const people = [...INSTRUCTORS, ...LEARNERS];

  const { count } = await prisma.user.createMany({
    skipDuplicates: true,
    data: people.map((name) => {
      const createdAt = new Date(
        INSTRUCTORS.includes(name) ? NOW - 150 * DAY : joinedAt(name),
      );
      return {
        id: userId(name),
        name,
        email: `${formatSlug(name)}@${DEMO_EMAIL_DOMAIN}`,
        emailVerified: true,
        role: "user",
        createdAt,
        updatedAt: createdAt,
      };
    }),
  });

  // Tied to the first run, so messages an admin deleted do not come back.
  if (count === people.length) {
    await prisma.contactMessage.createMany({
      skipDuplicates: true,
      data: CONTACT_MESSAGES.map(({ name, message }, index) => {
        const createdAt = new Date(NOW - (index * 3 + 1) * DAY);
        return {
          id: id("contact", name),
          name,
          email: `${formatSlug(name)}@${DEMO_EMAIL_DOMAIN}`,
          message,
          userId: userId(name),
          createdAt,
          updatedAt: createdAt,
        };
      }),
    });
  }

  console.log(`Users: ${count} added`);
}

async function seedCategories() {
  const names = [...new Set(COURSES.flatMap((course) => course.categories))];
  await prisma.category.createMany({
    skipDuplicates: true,
    data: names.map((name) => ({
      id: id("category", name),
      name,
      slug: formatSlug(name),
    })),
  });
}

/** A fixed product id makes this safe to repeat after a failed run. */
async function getStripePriceId(course: SeedCourse): Promise<string | null> {
  if (course.priceCents === 0) return null;

  const productId = `demo_${course.slug}`;
  const existing = await stripe.products.retrieve(productId).catch(() => null);

  if (existing) {
    await stripe.products.update(productId, { active: true });
    const price = await stripe.prices.retrieve(String(existing.default_price));
    if (price.unit_amount === course.priceCents) return price.id;

    const replacement = await stripe.prices.create({
      product: productId,
      currency: "usd",
      unit_amount: course.priceCents,
    });
    await stripe.products.update(productId, { default_price: replacement.id });
    return replacement.id;
  }

  const product = await stripe.products.create({
    id: productId,
    name: course.title,
    description: course.smallDesc,
    default_price_data: { currency: "usd", unit_amount: course.priceCents },
  });
  return String(product.default_price);
}

/** Everything learners did in one course, derived from stable randomness. */
function buildActivity(course: SeedCourse, courseId: string) {
  const lessons = course.chapters.flatMap((chapter, c) =>
    chapter.lessons.map((_, l) => id("lesson", course.slug, c, l)),
  );
  const enrollments: Prisma.EnrollmentCreateManyInput[] = [];
  const progress: Prisma.LessonProgressCreateManyInput[] = [];
  const certificates: Prisma.CertificateCreateManyInput[] = [];
  const reviews: Prisma.CourseReviewCreateManyInput[] = [];
  const comments: Prisma.LessonCommentCreateManyInput[] = [];
  const likes: Prisma.LessonCommentLikeCreateManyInput[] = [];

  const learners = LEARNERS.filter(
    (name) => random("enroll", course.slug, name) < course.popularity / 14,
  );

  learners.forEach((name, index) => {
    const user = userId(name);
    const key = [course.slug, name];
    const enrolledAt = between(joinedAt(name), NOW, "enrolled", ...key);
    const pending =
      course.priceCents > 0 && random("pending", ...key) < 0.08;

    enrollments.push({
      id: id("enrollment", ...key),
      userId: user,
      courseId,
      amount: course.priceCents,
      status: pending ? "Pending" : "Active",
      createdAt: new Date(enrolledAt),
      updatedAt: new Date(enrolledAt),
    });
    if (pending) return;

    // About a third finish; the rest stop somewhere along the way.
    const share = random("progress", ...key);
    const done =
      share > 0.65 ? lessons.length : Math.floor((share / 0.65) * lessons.length);
    let lastActivity = enrolledAt;

    lessons.slice(0, done).forEach((lessonId, position) => {
      lastActivity =
        enrolledAt + ((NOW - enrolledAt) * (position + 1)) / (lessons.length + 1);
      progress.push({
        id: id("progress", ...key, position),
        userId: user,
        lessonId,
        completed: true,
        createdAt: new Date(lastActivity),
        updatedAt: new Date(lastActivity),
      });
    });

    if (done === lessons.length) {
      certificates.push({
        id: id("certificate", ...key),
        verificationCode: id("code", ...key).slice(1, 13),
        userId: user,
        courseId,
        courseIdSnapshot: courseId,
        courseTitleSnapshot: course.title,
        courseSlugSnapshot: course.slug,
        levelSnapshot: course.level,
        durationSnapshot: course.durationMinutes,
        instructorNameSnapshot: course.instructor,
        lessonsCountSnapshot: lessons.length,
        recipientName: name,
        issuedAt: new Date(lastActivity),
      });
    }

    const review = course.reviews[reviews.length];
    if (review && done > 0) {
      const createdAt = new Date(between(lastActivity, NOW, "review", ...key));
      reviews.push({
        id: id("review", ...key),
        userId: user,
        courseId,
        rating: review[0],
        comment: review[1],
        createdAt,
        updatedAt: createdAt,
      });
    }

    const thread = COMMENTS[comments.length / 2];
    if (thread && done > 0 && index % 2 === 0) {
      const lessonId = lessons[(index / 2) % lessons.length];
      const askedAt = between(enrolledAt, NOW, "comment", ...key);
      const questionId = id("comment", ...key);
      comments.push(
        {
          id: questionId,
          content: thread[0],
          userId: user,
          lessonId,
          createdAt: new Date(askedAt),
          updatedAt: new Date(askedAt),
        },
        {
          id: id("reply", ...key),
          content: thread[1],
          userId: userId(course.instructor),
          lessonId,
          parentId: questionId,
          createdAt: new Date(between(askedAt, NOW, "reply", ...key)),
          updatedAt: new Date(askedAt),
        },
      );
      likes.push(
        ...learners.slice(0, (index % 5) + 1).map((liker) => ({
          id: id("like", ...key, liker),
          commentId: questionId,
          userId: userId(liker),
        })),
      );
    }
  });

  return { enrollments, progress, certificates, reviews, comments, likes };
}

async function seedCourse(course: SeedCourse, index: number) {
  const existing = await prisma.course.findUnique({
    where: { slug: course.slug },
    select: { id: true },
  });
  if (existing) {
    console.log(`- ${course.title}: already there, skipped`);
    return;
  }

  const stripePriceId = await getStripePriceId(course);
  const courseId = id("course", course.slug);
  const createdAt = new Date(NOW - (145 - index * 6) * DAY);
  const activity = buildActivity(course, courseId);

  const chapters: Prisma.CourseChapterCreateManyInput[] = [];
  const lessons: Prisma.LessonCreateManyInput[] = [];
  const quizzes: Prisma.QuizCreateManyInput[] = [];
  const questions: Prisma.QuizQuestionCreateManyInput[] = [];
  const answers: Prisma.QuizAnswerCreateManyInput[] = [];

  course.chapters.forEach((chapter, c) => {
    const chapterId = id("chapter", course.slug, c);
    chapters.push({
      id: chapterId,
      courseId,
      title: chapter.title,
      position: c + 1,
    });

    chapter.lessons.forEach((lesson, l) => {
      const lessonId = id("lesson", course.slug, c, l);
      lessons.push({
        id: lessonId,
        chapterId,
        title: lesson.title,
        description: toDocument(lesson.body),
        isPreview: c === 0 && l === 0,
        position: l + 1,
      });
      if (!lesson.quiz) return;

      const quizId = id("quiz", lessonId);
      quizzes.push({ id: quizId, lessonId });
      lesson.quiz.forEach((question, q) => {
        const questionId = id("question", lessonId, q);
        const correct = question.answers.filter(([, isCorrect]) => isCorrect);
        questions.push({
          id: questionId,
          quizId,
          text: question.text,
          type: correct.length > 1 ? "MULTIPLE" : "SINGLE",
          position: q + 1,
        });
        // The content lists the right answer first; shuffle so it isn't obvious.
        [...question.answers]
          .sort((a, b) => random(questionId, a[0]) - random(questionId, b[0]))
          .forEach(([text, isCorrect, explanation], a) => {
            answers.push({
              id: id("answer", questionId, a),
              questionId,
              text,
              isCorrect,
              explanation,
              position: a + 1,
            });
          });
      });
    });
  });

  // One transaction per course: a failed run leaves no half-built course that
  // the next run would skip.
  await prisma.$transaction(
    async (tx) => {
      await tx.course.create({
        data: {
          id: courseId,
          slug: course.slug,
          title: course.title,
          smallDesc: course.smallDesc,
          description: toDocument(course.description),
          level: course.level,
          priceCents: course.priceCents,
          duration: course.durationMinutes,
          status: "PUBLISHED",
          stripePriceId,
          userId: userId(course.instructor),
          createdAt,
          updatedAt: createdAt,
          categories: {
            connect: course.categories.map((name) => ({ name })),
          },
        },
      });
      await tx.courseChapter.createMany({ data: chapters });
      await tx.lesson.createMany({ data: lessons });
      await tx.quiz.createMany({ data: quizzes });
      await tx.quizQuestion.createMany({ data: questions });
      await tx.quizAnswer.createMany({ data: answers });
      await tx.enrollment.createMany({ data: activity.enrollments });
      await tx.lessonProgress.createMany({ data: activity.progress });
      await tx.certificate.createMany({ data: activity.certificates });
      await tx.courseReview.createMany({ data: activity.reviews });
      await tx.lessonComment.createMany({ data: activity.comments });
      await tx.lessonCommentLike.createMany({ data: activity.likes });
      await tx.activity.create({
        data: {
          actorType: "SYSTEM",
          actorNameSnapshot: "Demo seed",
          action: "COURSE_CREATED",
          entityType: "COURSE",
          entityId: courseId,
          entityLabel: course.title,
          metadata: {
            status: "PUBLISHED",
            level: course.level,
            priceCents: course.priceCents,
            categories: course.categories,
          },
          createdAt,
        },
      });
    },
    { timeout: 60_000, maxWait: 10_000 },
  );

  console.log(
    `- ${course.title}: ${lessons.length} lessons, ${activity.enrollments.length} enrollments`,
  );
}

async function seedVideos() {
  const folder = path.join(import.meta.dirname, "seed", "videos");
  const files = existsSync(folder)
    ? (await readdir(folder)).filter((file) => file.endsWith(".mp4")).sort()
    : [];
  if (files.length === 0) return;

  const lessons = await prisma.lesson.findMany({
    where: {
      videoKey: null,
      id: {
        in: COURSES.flatMap((course) =>
          course.chapters.flatMap((chapter, c) =>
            chapter.lessons.map((_, l) => id("lesson", course.slug, c, l)),
          ),
        ),
      },
    },
    orderBy: { id: "asc" },
    select: { id: true },
  });
  if (lessons.length === 0) return;

  const s3 = new S3Client({
    region: requireEnv("AWS_REGION"),
    endpoint: requireEnv("AWS_ENDPOINT_URL_S3"),
  });

  for (const [index, file] of files.entries()) {
    const key = `${DEMO_ASSET_PREFIX}${file}`;
    await s3.send(
      new PutObjectCommand({
        Bucket: requireEnv("NEXT_PUBLIC_S3_BUCKET_NAME_IMAGES"),
        Key: key,
        Body: await readFile(path.join(folder, file)),
        ContentType: "video/mp4",
      }),
    );
    await prisma.lesson.updateMany({
      where: {
        id: {
          in: lessons
            .filter((_, position) => position % files.length === index)
            .map((lesson) => lesson.id),
        },
      },
      data: { videoKey: key },
    });
  }

  console.log(`Videos: ${files.length} uploaded, ${lessons.length} lessons`);
}

/** Moves the seeded learners' history forward, keeping its shape. */
async function refreshDates() {
  const users = LEARNERS.map(userId);
  const mine = { userId: { in: users } };

  const newest = await prisma.enrollment.aggregate({
    where: mine,
    _max: { createdAt: true },
  });
  const latest = newest._max.createdAt?.getTime();
  if (!latest) return;

  const days = Math.floor((NOW - latest) / DAY);
  if (days < 1) {
    console.log("Dates: already up to date");
    return;
  }

  const shift = Prisma.sql`make_interval(days => ${days}::int)`;
  const ids = Prisma.join(users);
  await prisma.$transaction([
    prisma.$executeRaw`UPDATE "user" SET "createdAt" = "createdAt" + ${shift} WHERE id IN (${ids})`,
    prisma.$executeRaw`UPDATE "Enrollment" SET "createdAt" = "createdAt" + ${shift}, "updatedAt" = "updatedAt" + ${shift} WHERE "userId" IN (${ids})`,
    prisma.$executeRaw`UPDATE "LessonProgress" SET "createdAt" = "createdAt" + ${shift}, "updatedAt" = "updatedAt" + ${shift} WHERE "userId" IN (${ids})`,
    prisma.$executeRaw`UPDATE "certificate" SET "issuedAt" = "issuedAt" + ${shift} WHERE "userId" IN (${ids})`,
    prisma.$executeRaw`UPDATE "course_review" SET "createdAt" = "createdAt" + ${shift}, "updatedAt" = "updatedAt" + ${shift} WHERE "userId" IN (${ids})`,
    prisma.$executeRaw`UPDATE "lesson_comment" SET "createdAt" = "createdAt" + ${shift} WHERE "userId" IN (${ids}) OR "parentId" IN (SELECT id FROM "lesson_comment" WHERE "userId" IN (${ids}))`,
  ]);
  console.log(`Dates: moved forward ${days} days`);
}

async function main() {
  await seedUsers();
  await seedCategories();
  console.log("Courses:");
  for (const [index, course] of COURSES.entries()) {
    await seedCourse(course, index);
  }
  await seedVideos();
  if (process.argv.includes("--refresh-dates")) await refreshDates();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
