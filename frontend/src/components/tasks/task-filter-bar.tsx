"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Priority, PRIORITY_LABELS, Status, STATUS_LABELS } from "@deneyap/shared-types";
import { useProvinces } from "@/hooks/use-provinces";
import { useTerms } from "@/hooks/use-terms";

function Select({
  value,
  onChange,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-9 rounded-md border border-border bg-card px-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {children}
    </select>
  );
}

export function TaskFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  }

  const { data: provinces } = useProvinces();
  const { data: terms } = useTerms();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={searchParams.get("durum") ?? ""} onChange={(v) => setParam("durum", v)}>
        <option value="">Tüm durumlar</option>
        {Object.values(Status).map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </Select>

      <Select value={searchParams.get("oncelik") ?? ""} onChange={(v) => setParam("oncelik", v)}>
        <option value="">Tüm öncelikler</option>
        {Object.values(Priority).map((priority) => (
          <option key={priority} value={priority}>
            {PRIORITY_LABELS[priority]}
          </option>
        ))}
      </Select>

      <Select value={searchParams.get("il") ?? ""} onChange={(v) => setParam("il", v)}>
        <option value="">Tüm iller</option>
        {provinces?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </Select>

      <Select value={searchParams.get("donem") ?? ""} onChange={(v) => setParam("donem", v)}>
        <option value="">Tüm dönemler</option>
        {terms?.map((t) => (
          <option key={t.id} value={t.id}>
            {t.name}
          </option>
        ))}
      </Select>
    </div>
  );
}
