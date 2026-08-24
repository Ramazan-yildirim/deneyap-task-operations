import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "navy",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: "navy" | "primary" | "gold" | "destructive";
}) {
  const toneClasses: Record<typeof tone, string> = {
    navy: "bg-[#0b1c33]/10 text-[#0b1c33] border border-[#0b1c33]/15",
    primary: "bg-[#d6202f]/10 text-[#d6202f] border border-[#d6202f]/20",
    gold: "bg-[#f5a800]/15 text-[#b45309] border border-[#f5a800]/25",
    destructive: "bg-[#b91c2b]/15 text-[#b91c2b] border border-[#b91c2b]/25",
  };

  return (
    <Card className="hover:border-primary/30 transition-all duration-200 hover:shadow-md">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-foreground">{value}</p>
          {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl shadow-xs",
            toneClasses[tone],
          )}
        >
          <Icon className="h-5 w-5" strokeWidth={2.2} />
        </div>
      </CardContent>
    </Card>
  );
}

