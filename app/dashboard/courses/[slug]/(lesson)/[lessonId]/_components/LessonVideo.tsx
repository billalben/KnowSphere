"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type SyntheticEvent,
} from "react";
import {
  ArrowRightIcon,
  FilmIcon,
  RotateCcwIcon,
  TriangleAlertIcon,
} from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { formatTimestamp } from "@/lib/format/timestamp";

import { useLessonCompletion } from "./LessonCompletion";

const SAVE_EVERY_SECONDS = 15;
/** Watching this share of the video completes the lesson. */
const WATCHED_SHARE = 0.95;
/** Too close to the start to be worth resuming. */
const MIN_RESUME_SECONDS = 5;

interface LessonVideoProps {
  lessonId: string;
  videoUrl: string | null;
  title: string;
  startAt: number;
  /** Off for admins who look at a lesson without being enrolled. */
  trackProgress: boolean;
  nextLesson: { href: string; title: string } | null;
}

function isWatched({ currentTime, duration }: HTMLVideoElement) {
  return duration > 0 && currentTime / duration >= WATCHED_SHARE;
}

export function LessonVideo({
  lessonId,
  videoUrl,
  title,
  startAt,
  trackProgress,
  nextLesson,
}: LessonVideoProps) {
  const { completed, setCompletion } = useLessonCompletion();

  // A refresh brings a newly signed URL and position. Keep the first ones, or
  // completing a lesson would restart the video that is playing.
  const [resumeAt] = useState(startAt >= MIN_RESUME_SECONDS ? startAt : 0);
  const [source] = useState(() =>
    videoUrl && resumeAt ? `${videoUrl}#t=${resumeAt}` : videoUrl,
  );
  const [showResumeNote, setShowResumeNote] = useState(resumeAt > 0);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasError, setHasError] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const hasPlayed = useRef(false);
  const lastSaved = useRef(startAt);
  const autoCompleted = useRef(false);

  const savePosition = useCallback(
    (video: HTMLVideoElement) => {
      if (!trackProgress || !hasPlayed.current) return;

      const position = isWatched(video) ? 0 : Math.floor(video.currentTime);
      if (position === lastSaved.current) return;
      lastSaved.current = position;

      // Losing one save is fine: the next one replaces it.
      fetch(`/api/lessons/${lessonId}/position`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ positionSeconds: position }),
        keepalive: true,
      }).catch(() => {});
    },
    [lessonId, trackProgress],
  );

  // Leaving: another tab, a closed page, or another lesson.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const save = () => savePosition(video);
    const saveWhenHidden = () => {
      if (document.visibilityState === "hidden") save();
    };

    document.addEventListener("visibilitychange", saveWhenHidden);
    window.addEventListener("pagehide", save);
    return () => {
      document.removeEventListener("visibilitychange", saveWhenHidden);
      window.removeEventListener("pagehide", save);
      save();
    };
  }, [savePosition]);

  function handleTimeUpdate({
    currentTarget: video,
  }: SyntheticEvent<HTMLVideoElement>) {
    if (!hasPlayed.current) return;

    if (
      isWatched(video) &&
      trackProgress &&
      !completed &&
      !autoCompleted.current
    ) {
      autoCompleted.current = true;
      void setCompletion(true);
    }

    if (Math.abs(video.currentTime - lastSaved.current) >= SAVE_EVERY_SECONDS) {
      savePosition(video);
    }
  }

  function playFromStart() {
    const video = videoRef.current;
    if (!video) return;
    setShowResumeNote(false);
    setHasEnded(false);
    video.currentTime = 0;
    void video.play().catch(() => {});
  }

  if (!source) {
    return (
      <div
        role="img"
        aria-label={`${title} has no video yet`}
        className="flex w-full flex-col items-center justify-center gap-3 rounded-xl border bg-muted px-4 py-10 text-center"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-background shadow-sm ring-1 ring-border">
          <FilmIcon className="size-7 text-muted-foreground" aria-hidden />
        </div>
        <div className="space-y-1">
          <p className="text-sm font-medium">Video coming soon</p>
          <p className="text-xs text-muted-foreground">
            The instructor hasn&apos;t uploaded this lesson yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative overflow-hidden rounded-xl border bg-black">
        <video
          ref={videoRef}
          src={source}
          title={title}
          controls
          preload="metadata"
          playsInline
          className="aspect-video w-full"
          onPlay={() => {
            hasPlayed.current = true;
            setHasEnded(false);
          }}
          onTimeUpdate={handleTimeUpdate}
          onPause={(event) => savePosition(event.currentTarget)}
          onEnded={() => setHasEnded(true)}
          onError={() => setHasError(true)}
        >
          Your browser does not support the video tag.
        </video>

        {hasError ? (
          <div
            role="alert"
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/90 p-4 text-center text-white"
          >
            <TriangleAlertIcon className="size-7 text-white/70" aria-hidden />
            <p className="text-sm">
              The video stopped loading. Reload the page to continue where you
              left off.
            </p>
            <Button
              variant="secondary"
              onClick={() => window.location.reload()}
            >
              Reload page
            </Button>
          </div>
        ) : hasEnded ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/85 p-4 text-center text-white">
            <div className="space-y-1">
              <p className="text-sm text-white/70">
                {nextLesson ? "Up next" : "That was the last lesson"}
              </p>
              {nextLesson ? (
                <p className="line-clamp-2 text-lg font-semibold text-balance">
                  {nextLesson.title}
                </p>
              ) : null}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="secondary" size="lg" onClick={playFromStart}>
                <RotateCcwIcon className="size-4" />
                Watch again
              </Button>
              {nextLesson ? (
                <Link
                  href={nextLesson.href}
                  className={buttonVariants({ size: "lg" })}
                >
                  Next lesson
                  <ArrowRightIcon className="size-4" />
                </Link>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      {showResumeNote && !hasEnded ? (
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
          Picking up at {formatTimestamp(resumeAt)}.
          <Button
            variant="link"
            size="sm"
            className="h-auto px-0"
            onClick={playFromStart}
          >
            Start from the beginning
          </Button>
        </p>
      ) : null}
    </div>
  );
}
