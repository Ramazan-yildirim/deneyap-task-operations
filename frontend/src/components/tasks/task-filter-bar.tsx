"use client";

import { Search, SlidersHorizontal, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { Priority, PRIORITY_LABELS, Status, STATUS_LABELS } from "@deneyap/shared-types";
import { Button } from "@/components/ui/button";
import { useProvinces } from "@/hooks/use-provinces";
import { useTerms } from "@/hooks/use-terms";

function Select({
  label,
  value,
  onChange,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <label className="min-w-0 flex-1 sm:min-w-40 sm:flex-none">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-10 w-full rounded-lg border border-input bg-card px-3 text-sm text-foreground shadow-sm outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
      >
        {children}
      </select>
    </label>
  );
}

export function TaskFilterBar() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: provinces } = useProvinces();
  const { data: terms } = useTerms();

  const [searchDraft, setSearchDraft] = useState(searchParams.get("arama") ?? "");
  const hasFilters = ["durum", "oncelik", "il", "donem", "arama"].some((key) => searchParams.has(key));

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  }

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setParam("arama", searchDraft.trim());
    },
    [searchDraft, searchParams, pathname],
  );

  function clearAll() {
    setSearchDraft("");
    router.push(pathname);
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-3 shadow-sm xl:flex-row xl:items-center">
      <div className="flex shrink-0 items-center gap-2 px-1 text-xs font-semibold text-navy">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        Filtrele
      </div>
      <div className="flex flex-1 flex-wrap gap-2">
        {/* Arama kutusu */}
        <form onSubmit={handleSearchSubmit} className="flex min-w-0 flex-1 sm:min-w-52 sm:flex-none">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Görev ara..."
              value={searchDraft}
              onChange={(e) => setSearchDraft(e.target.value)}
              aria-label="Görev ara"
              className="h-10 w-full rounded-lg border border-input bg-card pl-8 pr-3 text-sm text-foreground shadow-sm outline-none transition-all focus:border-primary/50 focus:ring-2 focus:ring-ring/20"
            />
          </div>
        </form>

        <Select label="Durum" value={searchParams.get("durum") ?? ""} onChange={(value) => setParam("durum", value)}>
          <option value="">Tüm durumlar</option>
          {Object.values(Status).map((status) => <option key={status} value={status}>{STATUS_LABELS[status]}</option>)}
        </Select>
        <Select label="Öncelik" value={searchParams.get("oncelik") ?? ""} onChange={(value) => setParam("oncelik", value)}>
          <option value="">Tüm öncelikler</option>
          {Object.values(Priority).map((priority) => <option key={priority} value={priority}>{PRIORITY_LABELS[priority]}</option>)}
        </Select>
        <Select label="İl" value={searchParams.get("il") ?? ""} onChange={(value) => setParam("il", value)}>
          <option value="">Tüm iller</option>
          {provinces?.map((province) => <option key={province.id} value={province.id}>{province.name}</option>)}
        </Select>
        <Select label="Dönem" value={searchParams.get("donem") ?? ""} onChange={(value) => setParam("donem", value)}>
          <option value="">Tüm dönemler</option>
          {terms?.map((term) => <option key={term.id} value={term.id}>{term.name}</option>)}
        </Select>
      </div>
      {hasFilters ? (
        <Button variant="ghost" size="sm" onClick={clearAll} className="text-muted-foreground">
          <X className="h-3.5 w-3.5" />
          Temizle
        </Button>
      ) : null}
    </div>
  );
}
