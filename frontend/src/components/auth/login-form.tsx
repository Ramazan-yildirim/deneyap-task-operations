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
  email: z.string().min(1, { message: "E-posta adresi gereklidir." }).email({ message: "Geçerli bir e-posta adresi girin." }),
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
      toast.success(`Hoş geldiniz, ${user.fullName}`);
      router.push(ROLE_HOME_ROUTE[user.role]);
      router.refresh();
    } catch {
      toast.error("Sunucuya bağlanılamadı.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4.5">
      {/* ── Email ── */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-xs font-semibold text-slate-700">
          Kurumsal E-posta
        </label>
        <div className="relative">
          <Mail
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="ad.soyad@deneyap.org"
            aria-invalid={Boolean(errors.email)}
            className="auth-input pl-10"
            {...register("email")}
          />
        </div>
        {errors.email ? (
          <p className="text-xs font-medium text-red-600">{errors.email.message}</p>
        ) : null}
      </div>

      {/* ── Password ── */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-xs font-semibold text-slate-700">
            Şifre
          </label>
        </div>
        <div className="relative">
          <LockKeyhole
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden
          />
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={Boolean(errors.password)}
            className="auth-input pl-10"
            {...register("password")}
          />
        </div>
        {errors.password ? (
          <p className="text-xs font-medium text-red-600">{errors.password.message}</p>
        ) : null}
      </div>

      {/* ── Submit Button ── */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="auth-submit-btn mt-2"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Giriş Yapılıyor…
          </>
        ) : (
          <>
            <span>Güvenli Giriş Yap</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </>
        )}
      </button>
    </form>
  );
}

