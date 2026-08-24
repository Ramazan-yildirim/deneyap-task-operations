import { NextRequest, NextResponse } from "next/server";
import { getBackendUrl, getSessionToken } from "@/lib/auth/session";

/**
 * Genel BFF proxy: tarayıcı her zaman bu origin'e konuşur, JWT hiçbir zaman client JS'e
 * çıkmaz. Cookie'den token okunur, gerçek backend'e Authorization header'ıyla forward
 * edilir. CORS'a ihtiyaç yok çünkü tarayıcı sadece Next.js'e istek atıyor.
 */
async function proxy(request: NextRequest, path: string[]): Promise<NextResponse> {
  const token = await getSessionToken();
  const targetUrl = `${getBackendUrl()}/${path.join("/")}${request.nextUrl.search}`;

  const hasBody = !["GET", "HEAD"].includes(request.method);
  const body = hasBody ? await request.text() : undefined;

  let backendResponse: Response;
  try {
    backendResponse = await fetch(targetUrl, {
      method: request.method,
      headers: {
        "Content-Type": request.headers.get("content-type") ?? "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      { statusCode: 502, message: "Backend'e ulaşılamadı." },
      { status: 502 },
    );
  }

  const responseText = await backendResponse.text();
  return new NextResponse(responseText, {
    status: backendResponse.status,
    headers: {
      "Content-Type": backendResponse.headers.get("content-type") ?? "application/json",
    },
  });
}

type RouteContext = { params: Promise<{ path: string[] }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  return proxy(request, (await params).path);
}
export async function POST(request: NextRequest, { params }: RouteContext) {
  return proxy(request, (await params).path);
}
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  return proxy(request, (await params).path);
}
export async function PUT(request: NextRequest, { params }: RouteContext) {
  return proxy(request, (await params).path);
}
export async function DELETE(request: NextRequest, { params }: RouteContext) {
  return proxy(request, (await params).path);
}
