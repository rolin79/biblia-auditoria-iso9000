import { emptyQuerySchema, parsePathParam, parseQueryParams, slugParamSchema } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler<RouteContext<"/api/v1/cards/[slug]">>(async (request, context, requestId) => {
  parseQueryParams(emptyQuerySchema, new URL(request.url).searchParams);
  const { slug } = await context.params;
  const data = await getServices().cards.getBySlug(parsePathParam(slugParamSchema, slug, "slug"));
  return ok(data, { cache: CATALOG_CACHE, requestId });
});
