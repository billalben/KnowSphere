"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { tryCatch } from "@/lib/try-catch";

import { setLessonCompletionAction } from "../_actions/progress";
import { CertificateIssuedDialog } from "./CertificateIssuedDialog";

type CompletionResult = "saved" | "certificate" | "failed";

interface LessonCompletionValue {
  completed: boolean;
  isPending: boolean;
  setCompletion: (completed: boolean) => Promise<CompletionResult>;
}

const LessonCompletionContext = createContext<LessonCompletionValue | null>(
  null,
);

export function useLessonCompletion() {
  const value = useContext(LessonCompletionContext);
  if (!value) {
    throw new Error("useLessonCompletion needs a LessonCompletionProvider");
  }
  return value;
}

interface LessonCompletionProviderProps {
  lessonId: string;
  courseSlug: string;
  completed: boolean;
  children: ReactNode;
}

/**
 * The video, the "Mark as completed" button and "Finish course" can all
 * complete a lesson. They share this, so the certificate dialog has one home.
 */
export function LessonCompletionProvider({
  lessonId,
  courseSlug,
  completed,
  children,
}: LessonCompletionProviderProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [certificateCode, setCertificateCode] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const setCompletion = useCallback(
    async (next: boolean): Promise<CompletionResult> => {
      setIsPending(true);
      const { data: result, error } = await tryCatch(
        setLessonCompletionAction({ lessonId, completed: next }),
      );
      setIsPending(false);

      if (error || !result) {
        toast.error("Unexpected error. Please try again.");
        return "failed";
      }

      if (result.status === "error") {
        toast.error(result.message);
        return "failed";
      }

      toast.success(result.message);
      router.refresh();

      if (result.data?.certificateJustIssued && result.data.verificationCode) {
        setCertificateCode(result.data.verificationCode);
        setDialogOpen(true);
        return "certificate";
      }

      return "saved";
    },
    [lessonId, router],
  );

  const value = useMemo(
    () => ({ completed, isPending, setCompletion }),
    [completed, isPending, setCompletion],
  );

  return (
    <LessonCompletionContext.Provider value={value}>
      {children}

      {certificateCode ? (
        <CertificateIssuedDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          verificationCode={certificateCode}
          courseSlug={courseSlug}
        />
      ) : null}
    </LessonCompletionContext.Provider>
  );
}
