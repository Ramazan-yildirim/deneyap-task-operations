"use client";

import { useState } from "react";
import { ArrowRight, LoaderCircle, LockKeyhole, Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { SessionUserDto } from "@deneyap/shared-types";
import { ROLE_HOME_ROUTE } from "@/lib/constants/roles";

const loginSchema = z.object({
  email: z.email({ message: "Geçerli bir e-posta adresi girin." }),
  password: z.string().min(1, { message: "Şifre boş olamaz." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginFormValues) {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.message ?? "Giriş başarısız oldu.");
        return;
      }

      const user = data.user as SessionUserDto;
      router.push(ROLE_HOME_ROUTE[user.role]);
      router.refresh();
    } catch {
      toast.error("Sunucuya bağlanılamadı.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      {/* ── Email ── */}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-xs font-semibold text-[#374151]">
          E-posta adresi
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]"
            aria-hidden
          />
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="ornek@deneyap.org"
            aria-invalid={Boolean(errors.email)}
            className="auth-input pl-10"
            {...register("email")}
          />
        </div>
        {errors.email ? (
          <p className="text-xs font-medium text-[#dc2626]">{errors.email.message}</p>
        ) : null}
      </div>

      {/* ── Password ── */}
      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="text-xs font-semibold text-[#374151]">
          Şifre
        </label>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9ca3af]"
            aria-hidden
          />
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(errors.password)}
            className="auth-input pl-10"
            {...register("password")}
          />
        </div>
        {errors.password ? (
          <p className="text-xs font-medium text-[#dc2626]">{errors.password.message}</p>
        ) : null}
      </div>

      {/* ── Submit ── */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="auth-submit-btn mt-1"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Giriş yapılıyor…
          </>
        ) : (
          <>
            Güvenli Giriş
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
