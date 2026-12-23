"use client";

import { useRouter } from "next/navigation";
import { useTransition, type ComponentProps } from "react";
import { Loader2Icon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { removeFromWishlistAction } from "@/app/(public)/courses/[slug]/_actions/wishlist";
import { Button } from "@/components/ui/button";
import { tryCatch } from "@/lib/try-catch";

interface RemoveFromWishlistButtonProps {
  courseId: string;
  title: string;
  variant?: ComponentProps<typeof Button>["variant"];
  className?: string;
}

export function RemoveFromWishlistButton({
  courseId,
  title,
  variant = "ghost",
  className,
}: RemoveFromWishlistButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const { data: result, error } = await tryCatch(
        removeFromWishlistAction({ courseId }),
      );

      if (error || !result) {
        toast.error("Unexpected error. Please try again.");
        return;
      }
      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <Button
      variant={variant}
      size="icon-sm"
      onClick={remove}
      disabled={isPending}
      aria-label={`Remove ${title} from wishlist`}
      className={className}
    >
      {isPending ? <Loader2Icon className="animate-spin" /> : <XIcon />}
    </Button>
  );
}
