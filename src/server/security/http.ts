import { AppError, type ErrorDetail } from "@/server/domain/errors";
import type { PageMeta } from "@/server/dto";
import { logger } from "@/server/infrastructure/logger";

export const REQUEST_ID_HEADER = "x-request-id";

/** Lecturas de catálogo: caché compartida en el proxy (plan §3). */
export const CATALOG_CACHE = "public, s-maxage=300, stale-while-revalidate=600";
export const NO_STORE = "no-store";

const REQUEST_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

/** Usa el request-id que puso proxy.ts si es válido; si no, genera uno. */
export function resolveRequestId(request: Request): string {
  const incoming = request.headers.get(REQUEST_ID_HEADER);
  return incoming && REQUEST_ID_PATTERN.test(incoming) ? incoming : crypto.randomUUID();
}

export interface SuccessBody<T> {
  success: true;
  data: T;
  meta?: PageMeta | Record<string, unknown>;
}

export interface ErrorBody {
  success: false;
  error: { code: string; message: string; requestId: string; details?: ErrorDetail[] };
}

export function ok<T>(
  data: T,
  options: { meta?: SuccessBody<T>["meta"]; cache?: string; requestId: string },
): Response {
  const body: SuccessBody<T> = options.meta ? { success: true, data, meta: options.meta } : { success: true, data };
  return Response.json(body, {
    status: 200,
    headers: { "Cache-Control": options.cache ?? NO_STORE, [REQUEST_ID_HEADER]: options.requestId },
  });
}

export function fail(error: AppError, requestId: string, extraHeaders?: Record<string, string>): Response {
  const body: ErrorBody = {
    success: false,
    error: {
      code: error.code,
      message: error.message,
      requestId,
      ...(error.details ? { details: error.details } : {}),
    },
  };
  return Response.json(body, {
    status: error.status,
    headers: { "Cache-Control": NO_STORE, [REQUEST_ID_HEADER]: requestId, ...extraHeaders },
  });
}

type Handler<C> = (request: Request, context: C, requestId: string) => Promise<Response>;

/**
 * Envoltorio de los Route Handlers: request-id, manejo centralizado de errores
 * (AppError → su código HTTP; cualquier otro → 500 genérico, sin stack) y log de latencia.
 */
export function handler<C>(fn: Handler<C>) {
  return async (request: Request, context: C): Promise<Response> => {
    const requestId = resolveRequestId(request);
    const started = performance.now();
    const path = new URL(request.url).pathname;
    let response: Response;
    try {
      response = await fn(request, context, requestId);
    } catch (error) {
      if (error instanceof AppError) {
        response = fail(error, requestId);
      } else {
        logger.error({ requestId, path, err: error }, "Error no controlado en la API");
        response = fail(new AppError("INTERNAL_ERROR"), requestId);
      }
    }
    logger.info(
      { requestId, method: request.method, path, status: response.status, ms: Math.round(performance.now() - started) },
      "api",
    );
    return response;
  };
}
