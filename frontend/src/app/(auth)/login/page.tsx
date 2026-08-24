import Image from "next/image";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <div className="enter-soft auth-card overflow-hidden">
      {/* ── Top T3 Spectrum Line ── */}
      <div className="brand-spectrum h-1 w-full" aria-hidden />

      {/* ── Card Content ── */}
      <div className="px-7 py-8 sm:px-9 sm:py-9">
        {/* ── Centered T3 Vakfı Logo ── */}
        <div className="mb-7 flex flex-col items-center justify-center">
          <div className="relative h-12 w-48 shrink-0">
            <Image
              src="/brand/t3-vakfi-compact.png"
              alt="Türkiye Teknoloji Takımı Vakfı"
              fill
              sizes="200px"
              priority
              className="object-contain"
            />
          </div>
        </div>

        {/* ── Clean Title ── */}
        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">
            Giriş Yap
          </h1>
        </div>

        {/* ── Login Form ── */}
        <LoginForm />
      </div>
    </div>
  );
}


