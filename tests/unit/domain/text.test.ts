import { describe, expect, it } from "vitest";
import {
  clauseSortKey,
  detectClauseQuery,
  MAX_QUERY_LENGTH,
  normalizeText,
  parseScopedClause,
  queryTokens,
  slugify,
} from "@/server/domain/text";

describe("normalizeText", () => {
  it("pasa a minúsculas y quita tildes y diéresis", () => {
    expect(normalizeText("Información Documentada")).toBe("informacion documentada");
    expect(normalizeText("Pingüino")).toBe("pinguino");
  });

  it("convierte la ñ como unaccent de PostgreSQL", () => {
    expect(normalizeText("Diseño")).toBe("diseno");
  });

  it("colapsa espacios y recorta los extremos", () => {
    expect(normalizeText("  no   conformidades \n")).toBe("no conformidades");
  });

  it("elimina caracteres de control", () => {
    expect(normalizeText("riesgo\u0000s")).toBe("riesgos");
  });

  it("recorta a la longitud máxima permitida", () => {
    expect(normalizeText("a".repeat(150))).toHaveLength(MAX_QUERY_LENGTH);
  });
});

describe("detectClauseQuery", () => {
  it.each([
    ["8.5.6", "8.5.6"],
    ["7", "7"],
    ["10.2", "10.2"],
    ["A.6", "A.6"],
    ["a.6", "A.6"],
    [" 9.2 ", "9.2"],
  ])("reconoce %s como numeral", (input, expected) => {
    expect(detectClauseQuery(input)).toBe(expected);
  });

  it.each(["8.", ".5", "8..5", "AB.6", "auditoria", "8.5 riesgos", "", "8,5"])(
    "no reconoce %j como numeral",
    (input) => {
      expect(detectClauseQuery(input)).toBeNull();
    },
  );
});

describe("clauseSortKey", () => {
  it("ordena 8.10 después de 8.9", () => {
    expect(clauseSortKey("8.10") > clauseSortKey("8.9")).toBe(true);
    expect(clauseSortKey("10") > clauseSortKey("9.5.3")).toBe(true);
  });

  it("rellena cada nivel con ceros y conserva el prefijo de anexo", () => {
    expect(clauseSortKey("8.5.6")).toBe("0008.0005.0006");
    expect(clauseSortKey("A.6")).toBe("A.0006");
  });

  it("rechaza un numeral con formato inválido", () => {
    expect(() => clauseSortKey("8..5")).toThrow();
  });
});

describe("slugify", () => {
  it("genera slugs en minúsculas, sin tildes y con guiones", () => {
    expect(slugify("Control de la Información Documentada (7.5.3)")).toBe(
      "control-de-la-informacion-documentada-7-5-3",
    );
  });

  it("no deja guiones al inicio, al final ni repetidos", () => {
    expect(slugify("  --¿Qué es?--  ")).toBe("que-es");
  });
});

describe("parseScopedClause", () => {
  it("separa norma y numeral con distintas escrituras de la norma", () => {
    expect(parseScopedClause("ISO 90003 8.6")).toEqual({ standard: "iso-iec-ieee-90003", edition: null, clause: "8.6" });
    expect(parseScopedClause("iso/iec/ieee 90003 7.5.3")).toEqual({ standard: "iso-iec-ieee-90003", edition: null, clause: "7.5.3" });
    expect(parseScopedClause("ISO 19011 7.4")).toEqual({ standard: "iso-19011", edition: null, clause: "7.4" });
    expect(parseScopedClause("19011 6.4.9")).toEqual({ standard: "iso-19011", edition: null, clause: "6.4.9" });
  });
  it("reconoce la edición escrita con dos puntos y tolera espacios", () => {
    expect(parseScopedClause("  ISO   9001:2015   8.5.2 ")).toEqual({ standard: "iso-9001", edition: 2015, clause: "8.5.2" });
  });
  it("devuelve null si no es norma + numeral", () => {
    expect(parseScopedClause("8.5.6")).toBeNull();
    expect(parseScopedClause("ISO 9001")).toBeNull();
    expect(parseScopedClause("ISO 27001 8.6")).toBeNull();
    expect(parseScopedClause("iso 9001 trazabilidad")).toBeNull();
  });
});

describe("queryTokens", () => {
  it("separa palabras de una consulta normalizada e ignora signos", () => {
    expect(queryTokens("control de vesiones")).toEqual(["control", "de", "vesiones"]);
    expect(queryTokens("iso/iec 90003, 8.6")).toEqual(["iso", "iec", "90003", "8", "6"]);
    expect(queryTokens("")).toEqual([]);
  });
});
