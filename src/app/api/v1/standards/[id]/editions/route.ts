import { emptyQuerySchema, parsePathParam, parseQueryParams, standardIdParamSchema } from "@/schemas/api";
import { getServices } from "@/server/container";
import { CATALOG_CACHE, handler, ok } from "@/server/security/http";

export const GET = handler<RouteContext<"/api/v1/standards/[id]/editions">>(
  async (request, context, requestId) => {
    parseQueryParams(emptyQuerySchema, new URL(request.url).searchParams);
    const { id } = await context.params;
    const data = await getServices().standards.editions(parsePathParam(standardIdParamSchema, id, "id"));
    return ok(data, { cache: CATALOG_CACHE, requestId });
  },
);
