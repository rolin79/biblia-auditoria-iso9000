import { cardListQuerySchema, parseQueryParams } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler(async (request, _context, requestId) => {
  const query = parseQueryParams(cardListQuerySchema, new URL(request.url).searchParams);
  const { items, meta } = await getServices().cards.list(query);
  return ok(items, { meta, cache: CATALOG_CACHE, requestId });
});
