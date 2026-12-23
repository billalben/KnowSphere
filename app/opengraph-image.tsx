import { renderShareImage, SHARE_IMAGE_SIZE } from "@/lib/share-image";

export const alt = "KnowSphere: learn a skill you can use this week";
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

export default function Image() {
  return renderShareImage({
    label: "Short video courses",
    title: "Learn a skill you can use this week",
    facts: ["Quizzes", "Discussions", "Certificates"],
  });
}
