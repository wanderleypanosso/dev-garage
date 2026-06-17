import { Badge } from "@/components/ui/badge";
import { STATUS_META } from "@/lib/status";
import type { ProjectStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: ProjectStatus }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <Badge variant={meta.variant}>
      <Icon data-icon="inline-start" />
      {meta.label}
    </Badge>
  );
}
