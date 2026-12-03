import { describe, expect, it } from "vitest";
import { parseQueryParams, searchQuerySchema, listQuerySchema } from "@/schemas/api";
import { AppError } from "@/server/domain/errors";

const params = (query: string) => new URLSearchParams(query);

describe("parseQueryParams", () => {
  it("aplica page=1 y limit=20 por defecto", () => {
    const result = parseQueryParams(listQuerySchema, params(""));
    expect(result).toMatchObject({ page: 1, limit: 20 });
  });

  it("convierte y valida los filtros permitidos", () => {
    const result = parseQueryParams(
      searchQuerySchema,
      params("q=riesgos&standard=iso-9001&edition=2015&chapter=6&type=requirement&page=2&limit=10"),
    );
    expect(result).toEqual({
      q: "riesgos",
      standard: "iso-9001",
      edition: 2015,
      chapter: 6,
      type: "requirement",
      page: 2,
      limit: 10,
    });
  });

  it.each([
    ["limit=51", "limit"],
    ["limit=0", "limit"],
    ["page=0", "page"],
    ["chapter=11", "chapter"],
    ["standard=iso-27001", "standard"],
    ["type=law", "type"],
    ["edition=15", "edition"],
    ["keyword=Mala%20Clave", "keyword"],
  ])("rechaza %s", (query) => {
    expect(() => parseQueryParams(searchQuerySchema, params(`q=x&${query}`))).toThrow(AppError);
  });

  it("rechaza parámetros desconocidos (lista blanca)", () => {
    expect(() => parseQueryParams(listQuerySchema, params("debug=true"))).toThrow(AppError);
  });

  it("rechaza parámetros repetidos", () => {
    expect(() => parseQueryParams(listQuerySchema, params("page=1&page=2"))).toThrow(AppError);
  });

  it("exige q en la búsqueda y limita su longitud a 100", () => {
    expect(() => parseQueryParams(searchQuerySchema, params(""))).toThrow(AppError);
    expect(() => parseQueryParams(searchQuerySchema, params(`q=${"a".repeat(101)}`))).toThrow(
      AppError,
    );
  });

  it("recorta q y rechaza una consulta solo con espacios", () => {
    expect(parseQueryParams(searchQuerySchema, params("q=%20%20riesgo%20")).q).toBe("riesgo");
    expect(() => parseQueryParams(searchQuerySchema, params("q=%20%20"))).toThrow(AppError);
  });

  it("el error es VALIDATION_ERROR con HTTP 400", () => {
    try {
      parseQueryParams(listQuerySchema, params("limit=999"));
      expect.unreachable();
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect((error as AppError).code).toBe("VALIDATION_ERROR");
      expect((error as AppError).status).toBe(400);
    }
  });
});
