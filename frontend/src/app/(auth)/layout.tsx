import Image from "next/image";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-page relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8 sm:px-6">
      {/* ── Top T3 Brand Spectrum Bar ── */}
      <div className="brand-spectrum fixed left-0 right-0 top-0 z-30 h-1.5 shadow-md shadow-primary/20" aria-hidden />

      {/* ── T3 Ambient Glow Orbs (Top: Red, Bottom-Left: Blue, Bottom-Right: Yellow) ── */}
      <div className="auth-glow auth-glow--top-red" aria-hidden />
      <div className="auth-glow auth-glow--bottom-left-blue" aria-hidden />
      <div className="auth-glow auth-glow--bottom-right-yellow" aria-hidden />


      {/* ── Millî Teknoloji Hamlesi Filigran (Watermark) ── */}
      <div className="auth-watermark-container" aria-hidden>
        <div className="relative flex items-center justify-center">
          <Image
            src="/brand/milli-teknoloji-hamlesi-compact.png"
            alt="Millî Teknoloji Hamlesi"
            width={1200}
            height={600}
            priority
            className="auth-watermark-img object-contain select-none"
          />
        </div>
      </div>

      {/* ── Main Content / Login Card ── */}
      <section className="relative z-10 w-full max-w-[26rem]">
        {children}
      </section>

      {/* ── Minimal Footer ── */}
      <footer className="relative z-10 mt-7 text-center">
        <p className="text-xs font-semibold tracking-wide text-white/90 drop-shadow-sm">
          Türkiye Teknoloji Takımı Vakfı
        </p>
      </footer>
    </main>
  );
}



