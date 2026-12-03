import { describe, expect, it } from "vitest";
import {
  chooseCorrection,
  editDistance,
  maxEditDistance,
  significantTokens,
  type CorrectionCandidate,
} from "@/server/domain/spelling";

const cand = (word: string, similarity = 0.5, isCore = true, frequency = 1): CorrectionCandidate => ({
  word,
  similarity,
  isCore,
  frequency,
});

describe("editDistance (Damerau-Levenshtein restringida)", () => {
  it("cuenta sustitución, inserción, borrado y transposición como 1", () => {
    expect(editDistance("trasabilidad", "trazabilidad")).toBe(1);
    expect(editDistance("sofware", "software")).toBe(1);
    expect(editDistance("calidadd", "calidad")).toBe(1);
    expect(editDistance("sotfware", "software")).toBe(1);
  });
  it("da distancias grandes a palabras distintas", () => {
    expect(editDistance("acreditacion", "aceptacion")).toBeGreaterThan(2);
    expect(editDistance("microservicios", "servicios")).toBe(5);
    expect(editDistance("", "abc")).toBe(3);
  });
});

describe("maxEditDistance", () => {
  it("permite 1 cambio en palabras cortas y 2 desde 9 letras", () => {
    expect(maxEditDistance(4)).toBe(1);
    expect(maxEditDistance(8)).toBe(1);
    expect(maxEditDistance(9)).toBe(2);
  });
});

describe("chooseCorrection", () => {
  it("corrige errores de digitación reales", () => {
    expect(chooseCorrection("trasabilidad", [cand("trazabilidad", 0.63)])).toBe("trazabilidad");
    expect(chooseCorrection("sotfware", [cand("software", 0.38)])).toBe("software");
    expect(chooseCorrection("satisfacsion", [cand("satisfaccion", 0.63)])).toBe("satisfaccion");
  });

  it("no acepta correcciones falsas aunque la similitud de trigramas sea alta (AUD-29)", () => {
    expect(chooseCorrection("acreditacion", [cand("aceptacion", 0.41)])).toBeNull();
    expect(chooseCorrection("microservicios", [cand("servicios", 0.47)])).toBeNull();
    expect(chooseCorrection("ciberseguridad", [cand("seguridad", 0.47)])).toBeNull();
  });

  it("prefiere la candidata más cercana en edición antes que la más parecida por trigramas", () => {
    expect(chooseCorrection("auditoira", [cand("auditor", 0.5), cand("auditoria", 0.45)])).toBe("auditoria");
  });

  it("desempata por similitud, palabra núcleo, frecuencia y orden alfabético", () => {
    expect(chooseCorrection("calidd", [cand("calidad", 0.5, false), cand("calida", 0.5, true)])).toBe("calida");
    expect(chooseCorrection("muestro", [cand("muestra", 0.6, true, 3), cand("muestreo", 0.6, true, 9)])).toBe("muestreo");
  });

  it("devuelve null sin candidatas o si la única candidata es la misma palabra", () => {
    expect(chooseCorrection("fotosintesis", [])).toBeNull();
    expect(chooseCorrection("calidad", [cand("calidad", 1)])).toBeNull();
  });
});

describe("significantTokens", () => {
  it("descarta palabras de menos de 4 letras, números y repetidas", () => {
    expect(significantTokens(["receta", "de", "cocina", "2015", "cocina", "nc"])).toEqual(["receta", "cocina"]);
    expect(significantTokens(["de", "la"])).toEqual([]);
  });
});
