import { emptyQuerySchema, parseQueryParams } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler(async (request, _context, requestId) => {
  parseQueryParams(emptyQuerySchema, new URL(request.url).searchParams);
  const data = await getServices().standards.list();
  return ok(data, { cache: CATALOG_CACHE, requestId });
});
