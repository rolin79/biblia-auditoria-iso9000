import { listQuerySchema, parsePathParam, parseQueryParams, slugParamSchema } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler<RouteContext<"/api/v1/keywords/[slug]/cards">>(
  async (request, context, requestId) => {
    const { page, limit } = parseQueryParams(listQuerySchema, new URL(request.url).searchParams);
    const { slug } = await context.params;
    const result = await getServices().keywords.cards(
      parsePathParam(slugParamSchema, slug, "slug"),
      page,
      limit,
    );
    return ok(result.items, {
      meta: { ...result.meta, keyword: result.keyword },
      cache: CATALOG_CACHE,
      requestId,
    });
  },
);
