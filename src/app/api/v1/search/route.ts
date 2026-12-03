import { parseQueryParams, searchQuerySchema } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler(async (request, _context, requestId) => {
  const query = parseQueryParams(searchQuerySchema, new URL(request.url).searchParams);
  const { items, meta, fuzzy, correctedQuery } = await getServices().search.execute(query);
  return ok(items, { meta: { ...meta, fuzzy, correctedQuery }, cache: CATALOG_CACHE, requestId });
});
