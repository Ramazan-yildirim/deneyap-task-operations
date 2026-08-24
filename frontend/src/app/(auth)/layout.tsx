import {
  FoundationLogo,
  NationalTechnologyLogo,
} from "@/components/layout/brand-mark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="auth-page relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-8">
      {/* ── Soft ambient glow ── */}
      <div className="auth-glow auth-glow--warm" aria-hidden />
      <div className="auth-glow auth-glow--accent" aria-hidden />

      {/* ── Top spectrum bar ── */}
      <div className="brand-spectrum fixed left-0 right-0 top-0 z-20 h-1" aria-hidden />

      {/* ── Header: logos ── */}
      <header className="relative z-10 mb-10 flex w-full max-w-md items-center justify-between">
        <FoundationLogo className="h-11 w-32 rounded-lg bg-white px-2 shadow-sm" />
        <NationalTechnologyLogo className="h-11 w-20 rounded-lg bg-white p-1.5 shadow-sm" />
      </header>

      {/* ── Login card ── */}
      <section className="relative z-10 w-full max-w-md">
        {children}
      </section>

      {/* ── Footer ── */}
      <footer className="relative z-10 mt-10 text-center">
        <p className="text-[11px] leading-5 text-white/30">
          T3 Vakfı · DENEYAP Koordinatörlüğü
          <br />
          Görev Takip ve Operasyon Sistemi
        </p>
      </footer>
    </main>
  );
}
