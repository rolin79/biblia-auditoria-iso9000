import { getServices } from "@/server/container";
import { AppError } from "@/server/domain/errors";
import { logger } from "@/server/infrastructure/logger";
import { fail, handler, NO_STORE, ok } from "@/server/security/http";

/** Readiness: la app puede atender (SELECT 1 contra la BD). */
export const GET = handler(async (_request, _context, requestId) => {
  try {
    await getServices().catalogRepository.ping();
  } catch (error) {
    logger.warn({ requestId, err: error }, "ready: la base de datos no responde");
    return fail(new AppError("SERVICE_UNAVAILABLE"), requestId);
  }
  return ok({ status: "ready" }, { cache: NO_STORE, requestId });
});
