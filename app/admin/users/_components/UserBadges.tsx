import { Badge } from "@/components/ui/badge";

interface UserBadgesProps {
  role: string | null;
  banned: boolean | null;
}

export function UserBadges({ role, banned }: UserBadgesProps) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge variant={role === "admin" ? "default" : "secondary"}>
        {role === "admin" ? "Admin" : "Learner"}
      </Badge>
      {banned ? <Badge variant="destructive">Banned</Badge> : null}
    </span>
  );
}
