import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-white shadow-sm p-1",
        className,
      )}
    >
      <Image
        src="/brand/t3-symbol.png"
        alt="T3 Vakfı"
        width={1580}
        height={1450}
        className="h-full w-full object-contain"
        priority
      />
    </span>
  );
}

export function BrandMark({
  size = "md",
  className,
  inverse = false,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
  inverse?: boolean;
}) {
  const logoSize = size === "lg" ? "h-12 w-40" : size === "sm" ? "h-8 w-28" : "h-10 w-36";

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <div className={cn("relative shrink-0 overflow-hidden rounded-xl bg-white px-2 py-1 shadow-sm border border-slate-100", logoSize)}>
        <Image
          src="/brand/deneyap-compact.png"
          alt="DENEYAP Türkiye"
          fill
          sizes={size === "lg" ? "160px" : size === "sm" ? "112px" : "144px"}
          className="object-contain"
          priority
        />
      </div>
      <div className="hidden min-w-0 flex-col leading-tight xl:flex">
        <span className={cn("text-[10px] font-bold uppercase tracking-[0.18em]", inverse ? "text-red-400" : "text-primary")}>
          DENEYAP TÜRKİYE
        </span>
        <span className={cn("truncate text-xs font-semibold", inverse ? "text-white/90" : "text-navy")}>
          Operasyon Portalı
        </span>
      </div>
    </div>
  );
}

export function FoundationLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative bg-white rounded-xl p-2 border border-slate-200/60 shadow-sm", className)}>
      <Image
        src="/brand/t3-vakfi-compact.png"
        alt="Türkiye Teknoloji Takımı Vakfı"
        fill
        sizes="180px"
        className="object-contain p-1.5"
        priority
      />
    </div>
  );
}

export function NationalTechnologyLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative bg-white rounded-xl p-1.5 border border-slate-200/60 shadow-sm", className)}>
      <Image
        src="/brand/milli-teknoloji-hamlesi-compact.png"
        alt="Millî Teknoloji Hamlesi"
        fill
        sizes="140px"
        className="object-contain p-1"
      />
    </div>
  );
}

