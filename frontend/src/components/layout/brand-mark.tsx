import { ClipboardCheck } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Uygulamanın kendi özgün simgesi — DENEYAP'ın resmi logosunun bir kopyası değildir.
 * T3 Vakfı / DENEYAP'ın kendi web sitelerinde kullanılan lacivert + turuncu + altın
 * paletiyle uyumlu, "görev takibi" temasını yansıtan sade bir işarettir.
 */
export function BrandIcon({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "brand-gradient flex items-center justify-center rounded-xl shadow-sm",
        className,
      )}
    >
      <ClipboardCheck className="h-[55%] w-[55%] text-white" strokeWidth={2.25} />
    </div>
  );
}

export function BrandMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const iconSize = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10";
  const titleSize = size === "lg" ? "text-xl" : size === "sm" ? "text-sm" : "text-base";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <BrandIcon className={iconSize} />
      <div className="flex flex-col leading-tight">
        <span className={cn("font-bold tracking-tight text-navy", titleSize)}>
          DENEYAP
        </span>
        <span className="text-xs font-medium text-muted-foreground">Görev Takip</span>
      </div>
    </div>
  );
}
