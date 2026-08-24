import Image from "next/image";
import { cn } from "@/lib/utils";

export function BrandIcon({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/70 bg-white shadow-sm",
        className,
      )}
    >
      <Image
        src="/brand/t3-symbol.png"
        alt="T3 Vakfı"
        width={1580}
        height={1450}
        className="h-[82%] w-[82%] object-contain"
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
  const logoSize = size === "lg" ? "h-14 w-44" : size === "sm" ? "h-8 w-28" : "h-11 w-36";

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <div className={cn("relative shrink-0 overflow-hidden rounded-lg bg-white px-1.5", logoSize)}>
        <Image
          src="/brand/deneyap-compact.png"
          alt="DENEYAP"
          fill
          sizes={size === "lg" ? "176px" : size === "sm" ? "112px" : "144px"}
          className="object-contain"
          priority
        />
      </div>
      <div className="hidden min-w-0 flex-col leading-tight xl:flex">
        <span className={cn("text-[11px] font-semibold uppercase tracking-[0.16em]", inverse ? "text-white/55" : "text-muted-foreground")}>
          Operasyon Merkezi
        </span>
        <span className={cn("truncate text-sm font-semibold", inverse ? "text-white" : "text-navy")}>
          Görev Takip Sistemi
        </span>
      </div>
    </div>
  );
}

export function FoundationLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative bg-white", className)}>
      <Image
        src="/brand/t3-vakfi-compact.png"
        alt="Türkiye Teknoloji Takımı Vakfı"
        fill
        sizes="180px"
        className="object-contain"
        priority
      />
    </div>
  );
}

export function NationalTechnologyLogo({ className }: { className?: string }) {
  return (
    <div className={cn("relative bg-white", className)}>
      <Image
        src="/brand/milli-teknoloji-hamlesi-compact.png"
        alt="Millî Teknoloji Hamlesi"
        fill
        sizes="140px"
        className="object-contain"
      />
    </div>
  );
}
