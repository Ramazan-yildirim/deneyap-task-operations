import { TaskUpdateDto } from "@deneyap/shared-types";
import { STATUS_LABELS } from "@deneyap/shared-types";
import { formatDateTime } from "@/lib/utils";

export function TaskTimeline({ updates }: { updates: TaskUpdateDto[] }) {
  if (updates.length === 0) {
    return <p className="text-sm text-muted-foreground">Henüz bir güncelleme yok.</p>;
  }

  return (
    <ol className="flex flex-col gap-3">
      {updates.map((update) => (
        <li key={update.id} className="rounded-md border border-border bg-card p-3">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{update.author ? update.author.fullName : "Sistem (otomatik)"}</span>
            <span>{formatDateTime(update.createdAt)}</span>
          </div>
          {update.statusTo && (
            <p className="mt-1 text-sm text-foreground">
              Durum {update.statusFrom ? `${STATUS_LABELS[update.statusFrom]} → ` : ""}
              {STATUS_LABELS[update.statusTo]} olarak güncellendi.
            </p>
          )}
          {update.note && <p className="mt-1 text-sm text-foreground">{update.note}</p>}
        </li>
      ))}
    </ol>
  );
}
