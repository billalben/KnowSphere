export type SeedQuestion = {
  text: string;
  /** [answer, isCorrect, explanation] — more than one correct makes it MULTIPLE. */
  answers: [text: string, isCorrect: boolean, explanation?: string][];
};

export type SeedLesson = {
  title: string;
  /** Lines of light markup, see `toDocument` in rich-text.ts. */
  body: string[];
  quiz?: SeedQuestion[];
};

export type SeedCourse = {
  slug: string;
  title: string;
  smallDesc: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  priceCents: number;
  durationMinutes: number;
  categories: string[];
  instructor: string;
  /** Relative demand, used to spread demo enrollments unevenly. */
  popularity: number;
  description: string[];
  chapters: { title: string; lessons: SeedLesson[] }[];
  reviews: [rating: number, comment: string][];
};
