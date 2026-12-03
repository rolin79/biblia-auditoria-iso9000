import { handler, NO_STORE, ok } from "@/server/security/http";

/** Liveness: el proceso responde. No consulta la BD ni expone versiones. */
export const GET = handler(async (_request, _context, requestId) => {
  return ok({ status: "ok" }, { cache: NO_STORE, requestId });
});
