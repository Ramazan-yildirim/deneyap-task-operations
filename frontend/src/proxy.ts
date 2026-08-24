import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/auth/session";

/**
 * Sadece UX yönlendirmesi yapar (cookie var mı?) — gerçek yetkilendirme sınırı her zaman
 * backend'deki JWT doğrulaması ve RBAC guard'larıdır. JWT'nin imzasını burada çözmüyoruz;
 * bu, imzalama sırrının frontend'e hiç taşınmamasını sağlar.
 */
export function proxy(request: NextRequest) {
  const hasSession = Boolean(
    request.cookies.get(SESSION_COOKIE_NAME)?.value,
  );
  const { pathname } = request.nextUrl;
  const isLoginPage = pathname === "/login";

  if (!hasSession && !isLoginPage) {
    const loginUrl = new URL("/login", request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (hasSession && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|brand/|favicon.ico|robots.txt).*)",
  ],
};
