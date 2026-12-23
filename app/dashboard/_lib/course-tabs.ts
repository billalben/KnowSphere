export const COURSE_TABS = ["in-progress", "completed"] as const;
export type CourseTab = (typeof COURSE_TABS)[number];
