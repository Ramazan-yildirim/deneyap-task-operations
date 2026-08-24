import { BrandIcon } from "@/components/layout/brand-mark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <section className="relative hidden w-full flex-col justify-between overflow-hidden bg-navy px-10 py-12 text-navy-foreground md:flex md:w-[42%]">
        <div
          aria-hidden
          className="brand-gradient absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-20 blur-2xl"
        />
        <div
          aria-hidden
          className="brand-gradient absolute -bottom-32 -left-16 h-80 w-80 rounded-full opacity-10 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <BrandIcon className="h-11 w-11" />
          <span className="text-lg font-bold tracking-tight">DENEYAP</span>
        </div>

        <div className="relative flex flex-col gap-3">
          <h1 className="text-3xl font-bold leading-tight">
            Görev Takip ve Operasyon Sistemi
          </h1>
          <p className="max-w-sm text-sm text-white/70">
            İl sorumlularına verilen görevleri tek merkezden izleyin, termin
            risklerini anında görün.
          </p>
        </div>

        <p className="relative text-xs text-white/50">
          T3 Vakfı · DENEYAP Koordinatörlüğü
        </p>
      </section>

      <section className="flex flex-1 items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex justify-center md:hidden">
            <BrandIcon className="h-12 w-12" />
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}
