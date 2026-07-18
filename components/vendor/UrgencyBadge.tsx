import { Badge } from "@/components/ui/badge";
import { URGENCY_LABEL, type Urgency } from "@/lib/urgency";

const VARIANT: Record<Urgency, "danger" | "warning" | "success"> = {
  red: "danger",
  orange: "warning",
  yellow: "warning",
  green: "success",
};

export function UrgencyBadge({ urgency, daysRemaining }: { urgency: Urgency; daysRemaining: number }) {
  return (
    <Badge variant={VARIANT[urgency]} className="whitespace-nowrap">
      {URGENCY_LABEL[urgency]} · {daysRemaining >= 0 ? `${daysRemaining}d left` : "overdue"}
    </Badge>
  );
}
