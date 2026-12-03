import { NextResponse, type NextRequest } from "next/server";
import { ERROR_CATALOG, type ErrorCode } from "@/server/domain/errors";
import { clientKey, TokenBucketLimiter } from "@/server/security/rate-limit";

/**
 * Proxy de Next.js 16 (antes "middleware"): request-id en todas las rutas y, en /api,
 * restricción de métodos (405) y rate limit (429). Ver plan §6, Fase 4.7.
 */
const ALLOWED_API_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);
const REQUEST_ID_HEADER = "x-request-id";

const toInt = (value: string | undefined, fallback: number) => {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
};

const limiter = new TokenBucketLimiter({
  capacity: toInt(process.env.RATE_LIMIT_MAX_REQUESTS, 120),
  windowMs: toInt(process.env.RATE_LIMIT_WINDOW_MS, 60_000),
});
const trustProxy = process.env.TRUST_PROXY === "true";

function apiError(code: ErrorCode, requestId: string, headers: Record<string, string> = {}) {
  const { status, message } = ERROR_CATALOG[code];
  return NextResponse.json(
    { success: false, error: { code, message, requestId } },
    { status, headers: { "Cache-Control": "no-store", [REQUEST_ID_HEADER]: requestId, ...headers } },
  );
}

export function proxy(request: NextRequest) {
  const requestId = crypto.randomUUID();
  const isApi = request.nextUrl.pathname.startsWith("/api/");

  if (isApi) {
    if (!ALLOWED_API_METHODS.has(request.method)) {
      return apiError("METHOD_NOT_ALLOWED", requestId, { Allow: "GET, HEAD, OPTIONS" });
    }
    if (request.method === "OPTIONS") {
      // Mismo origen: no hay CORS. Solo se informa qué métodos existen.
      return new NextResponse(null, {
        status: 204,
        headers: { Allow: "GET, HEAD, OPTIONS", [REQUEST_ID_HEADER]: requestId },
      });
    }
    const result = limiter.take(clientKey(request.headers, trustProxy));
    if (!result.allowed) {
      return apiError("RATE_LIMITED", requestId, { "Retry-After": String(result.retryAfterSeconds) });
    }
  }

  // El request-id llega al Route Handler (cabecera de la petición) y vuelve al cliente.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(REQUEST_ID_HEADER, requestId);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(REQUEST_ID_HEADER, requestId);
  return response;
}

export const config = {
  // Todo excepto los recursos estáticos de Next y los archivos públicos con extensión.
  matcher: ["/((?!_next/static|_next/image|brand/|favicon.ico|.*\\.(?:png|svg|ico|txt|xml)$).*)"],
};
