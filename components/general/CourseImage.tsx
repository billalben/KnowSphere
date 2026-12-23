"use client";

import Image from "next/image";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { CourseCover } from "./CourseCover";

interface CourseImageProps {
  imageUrl: string | null;
  alt: string;
  sizes?: string;
  priority?: boolean;
  imageClassName?: string;
  compact?: boolean;
}

export function CourseImage({
  imageUrl,
  alt,
  sizes,
  priority,
  imageClassName,
  compact = false,
}: CourseImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!imageUrl || hasError) {
    return <CourseCover title={alt} compact={compact} />;
  }

  return (
    <Image
      src={imageUrl}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", imageClassName)}
      onError={() => setHasError(true)}
    />
  );
}
