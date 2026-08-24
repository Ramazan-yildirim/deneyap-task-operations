import { Priority } from "@deneyap/shared-types";
import { Badge } from "@/components/ui/badge";
import { PRIORITY_CONFIG } from "@/lib/constants/status";

export function TaskPriorityBadge({ priority }: { priority: Priority }) {
  const config = PRIORITY_CONFIG[priority];
  return <Badge className={config.className}>{config.label}</Badge>;
}
