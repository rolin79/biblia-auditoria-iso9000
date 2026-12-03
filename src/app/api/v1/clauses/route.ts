import { clauseListQuerySchema, parseQueryParams } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler(async (request, _context, requestId) => {
  const query = parseQueryParams(clauseListQuerySchema, new URL(request.url).searchParams);
  const { items, meta } = await getServices().clauses.list(query);
  return ok(items, { meta, cache: CATALOG_CACHE, requestId });
});
