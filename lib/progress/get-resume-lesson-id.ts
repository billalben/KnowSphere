interface LessonState {
  id: string;
  completed: boolean;
  lastWatchedAt: Date | null;
}

/**
 * The lesson to open next: the one watched last if it isn't finished, otherwise
 * the first unfinished lesson after it, then any unfinished lesson.
 */
export function getResumeLessonId(lessons: LessonState[]): string | null {
  let lastIndex = -1;
  lessons.forEach(({ lastWatchedAt }, index) => {
    if (!lastWatchedAt) return;
    const latest = lessons[lastIndex]?.lastWatchedAt;
    if (!latest || lastWatchedAt > latest) lastIndex = index;
  });

  const isOpen = (lesson: LessonState) => !lesson.completed;
  const next =
    lessons.slice(Math.max(lastIndex, 0)).find(isOpen) ??
    lessons.find(isOpen) ??
    lessons[0];

  return next?.id ?? null;
}
