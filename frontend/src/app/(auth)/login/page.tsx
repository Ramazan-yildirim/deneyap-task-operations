import { ShieldCheck, Sparkles, BarChart3, Bell } from "lucide-react";
import { LoginForm } from "@/components/auth/login-form";

const HIGHLIGHTS = [
  { icon: Sparkles, label: "Görev Yönetimi" },
  { icon: BarChart3, label: "Raporlama" },
  { icon: Bell, label: "Bildirimler" },
];

export default function LoginPage() {
  return (
    <div className="enter-soft auth-card overflow-hidden rounded-2xl">
      {/* ── Card content ── */}
      <div className="px-7 pb-8 pt-8 sm:px-9">
        {/* ── Icon + Title ── */}
        <div className="mb-7">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#d6202f]/10">
            <ShieldCheck className="h-6 w-6 text-[#d6202f]" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-[#1a1a2e]">
            Tekrar hoş geldiniz
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#6b7280]">
            Operasyon paneline erişmek için kurumsal hesabınızla giriş yapın.
          </p>
        </div>

        {/* ── Feature pills ── */}
        <div className="mb-7 flex flex-wrap gap-2">
          {HIGHLIGHTS.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e5e7eb] bg-[#f9fafb] px-3 py-1 text-[11px] font-medium text-[#6b7280]"
            >
              <Icon className="h-3 w-3 text-[#d6202f]" />
              {label}
            </span>
          ))}
        </div>

        {/* ── Login Form ── */}
        <LoginForm />

        {/* ── Bottom note ── */}
        <p className="mt-6 text-center text-[11px] leading-5 text-[#9ca3af]">
          Yalnızca yetkilendirilmiş DENEYAP ekip hesapları erişebilir.
        </p>
      </div>
    </div>
  );
}
