import { LockIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function VisibilityBadge({ isPublic }: { isPublic: boolean }) {
  return isPublic ? (
    <Badge variant="secondary" className="gap-1.5">
      <span className="size-1.5 rounded-full bg-primary" />
      Public
    </Badge>
  ) : (
    <Badge variant="outline" className="gap-1.5 text-muted-foreground">
      <LockIcon className="size-3" />
      Private
    </Badge>
  );
}
