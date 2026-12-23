import { Badge } from "@/components/ui/badge";
import { DEMO_ADMIN_ROLE, DEMO_LEARNER_ROLE } from "@/lib/demo/roles";

const LABELS: Record<string, string> = {
  admin: "Admin",
  [DEMO_ADMIN_ROLE]: "Demo admin",
  [DEMO_LEARNER_ROLE]: "Demo learner",
};

interface UserBadgesProps {
  role: string | null;
  banned: boolean | null;
}

export function UserBadges({ role, banned }: UserBadgesProps) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      <Badge variant={role === "admin" ? "default" : "secondary"}>
        {LABELS[role ?? ""] ?? "Learner"}
      </Badge>
      {banned ? <Badge variant="destructive">Banned</Badge> : null}
    </span>
  );
}
