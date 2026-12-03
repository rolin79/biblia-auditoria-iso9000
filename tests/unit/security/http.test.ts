import { describe, expect, it, vi } from "vitest";
import { AppError } from "@/server/domain/errors";
import { logger } from "@/server/infrastructure/logger";
import { CATALOG_CACHE, fail, handler, ok, resolveRequestId } from "@/server/security/http";

const request = (headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/v1/test", { headers });

describe("resolveRequestId", () => {
  it("reutiliza un request-id válido y reemplaza uno inválido", () => {
    expect(resolveRequestId(request({ "x-request-id": "abcd-1234-efgh" }))).toBe("abcd-1234-efgh");
    const generated = resolveRequestId(request({ "x-request-id": "<script>" }));
    expect(generated).toMatch(/^[0-9a-f-]{36}$/);
  });
});

describe("ok y fail", () => {
  it("ok produce el formato de éxito con meta y caché", async () => {
    const response = ok([1], { meta: { page: 1, limit: 20, total: 1, totalPages: 1 }, cache: CATALOG_CACHE, requestId: "r-12345678" });
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe(CATALOG_CACHE);
    expect(await response.json()).toEqual({
      success: true,
      data: [1],
      meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
    });
  });

  it("ok sin meta no incluye la clave meta y usa no-store", async () => {
    const response = ok({ a: 1 }, { requestId: "r-12345678" });
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ success: true, data: { a: 1 } });
  });

  it("fail produce el formato de error con requestId y detalles", async () => {
    const response = fail(
      new AppError("VALIDATION_ERROR", { details: [{ field: "limit", message: "Muy grande" }] }),
      "r-12345678",
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({
      success: false,
      error: {
        code: "VALIDATION_ERROR",
        message: "Parámetros inválidos",
        requestId: "r-12345678",
        details: [{ field: "limit", message: "Muy grande" }],
      },
    });
  });
});

describe("handler", () => {
  it("convierte un AppError en su código HTTP", async () => {
    const route = handler(async () => {
      throw new AppError("NOT_FOUND");
    });
    const response = await route(request(), {});
    expect(response.status).toBe(404);
  });

  it("oculta los errores desconocidos tras un 500 genérico sin detalles", async () => {
    const spy = vi.spyOn(logger, "error").mockImplementation(() => undefined);
    const route = handler(async () => {
      throw new Error("connection string postgres://secreto@host");
    });
    const response = await route(request({ "x-request-id": "abcd-1234-efgh" }), {});
    const body = await response.json();
    expect(response.status).toBe(500);
    expect(body).toEqual({
      success: false,
      error: { code: "INTERNAL_ERROR", message: "Error interno del servidor", requestId: "abcd-1234-efgh" },
    });
    expect(JSON.stringify(body)).not.toContain("secreto");
    spy.mockRestore();
  });

  it("pasa el request-id al Route Handler", async () => {
    const route = handler(async (_req, _ctx, requestId) => ok({ requestId }, { requestId }));
    const response = await route(request({ "x-request-id": "abcd-1234-efgh" }), {});
    expect(response.headers.get("x-request-id")).toBe("abcd-1234-efgh");
  });
});
