import { emptyQuerySchema, parseQueryParams } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

/** Actualizaciones normativas 2026 verificadas con fuente oficial (RF-009). */
export const GET = handler(async (request, _context, requestId) => {
  parseQueryParams(emptyQuerySchema, new URL(request.url).searchParams);
  const data = await getServices().updates.list();
  return ok(data, { meta: { total: data.length }, cache: CATALOG_CACHE, requestId });
});
