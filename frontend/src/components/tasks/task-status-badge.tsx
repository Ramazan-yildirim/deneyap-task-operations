import { Status } from "@deneyap/shared-types";
import { Badge } from "@/components/ui/badge";
import { STATUS_CONFIG } from "@/lib/constants/status";

export function TaskStatusBadge({ status }: { status: Status }) {
  const config = STATUS_CONFIG[status];
  return <Badge className={config.className}>{config.label}</Badge>;
}
