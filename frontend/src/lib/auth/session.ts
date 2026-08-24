import { cookies } from "next/headers";
import { SessionUserDto } from "@deneyap/shared-types";

/** httpOnly cookie adı — JWT burada tutulur, client JS'e hiçbir zaman sızmaz. */
export const SESSION_COOKIE_NAME = "deneyap_session";

export function getBackendUrl(): string {
  return process.env.BACKEND_URL ?? "http://localhost:3001";
}

/** Server Component / Route Handler içinde çağrılır — cookie'den token okur. */
export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE_NAME)?.value ?? null;
}

/**
 * Server tarafında (layout/page) oturum sahibini backend'den doğrular. Token yok veya
 * geçersizse null döner — çağıran taraf /login'e yönlendirmekle sorumludur.
 */
export async function getCurrentUser(): Promise<SessionUserDto | null> {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    const res = await fetch(`${getBackendUrl()}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as SessionUserDto;
  } catch {
    return null;
  }
}
