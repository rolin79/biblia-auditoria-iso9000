import { describe, expect, it, vi } from "vitest";
import type { CardRepository } from "@/server/repositories/card-repository";
import type {
  SearchHit,
  SearchInput,
  SearchRepository,
  TokenCorrection,
} from "@/server/repositories/search-repository";
import { matchReasons, SearchService } from "@/server/services/search-service";
import { summaryRow } from "./fixtures";

const hit = (overrides: Partial<SearchHit> = {}): SearchHit => ({
  cardId: "card-1",
  score: 1000,
  exactClause: false,
  clausePrefix: false,
  exactKeyword: false,
  titleMatch: false,
  synonym: false,
  fullText: false,
  total: 1,
  ...overrides,
});

/**
 * Vocabulario simulado: palabra desconocida -> candidata del vocabulario (o null si no hay
 * ninguna). La aceptación final la decide chooseCorrection (distancia de edición).
 */
type Lexicon = Record<string, string | null>;

function build(primary: SearchHit[], fuzzy: SearchHit[] = [], lexicon: Lexicon = {}) {
  const search = vi.fn(async (input: SearchInput) => (input.mode === "primary" ? primary : fuzzy));
  const correctTokens = vi.fn(async (tokens: string[]): Promise<TokenCorrection[]> =>
    tokens.map((token) => {
      if (!(token in lexicon)) return { token, known: true, candidates: [] };
      const word = lexicon[token];
      return {
        token,
        known: false,
        candidates: word ? [{ word, similarity: 0.6, isCore: true, frequency: 1 }] : [],
      };
    }),
  );
  const findSummariesByIds = vi.fn(async (ids: string[]) =>
    ids.map((id) => summaryRow({ id, slug: `ficha-${id}` })),
  );
  const service = new SearchService(
    { search, correctTokens } as unknown as SearchRepository,
    { findSummariesByIds } as unknown as CardRepository,
  );
  return { service, search, correctTokens, findSummariesByIds };
}

const query = { q: "8.7", page: 1, limit: 20 };

describe("SearchService", () => {
  it("normaliza la consulta y detecta el numeral antes de buscar", async () => {
    const { service, search } = build([hit({ exactClause: true })]);
    await service.execute({ ...query, q: "  8.7 " });
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({ normalized: "8.7", clause: "8.7", mode: "primary", skip: 0, take: 20 }),
    );
  });

  it("conserva el orden del ranking y calcula la paginación", async () => {
    const { service } = build([hit({ cardId: "b", total: 41 }), hit({ cardId: "a", total: 41 })]);
    const result = await service.execute({ ...query, q: "riesgos", page: 1, limit: 20 });
    expect(result.items.map((item) => item.slug)).toEqual(["ficha-b", "ficha-a"]);
    expect(result.meta).toEqual({ page: 1, limit: 20, total: 41, totalPages: 3 });
    expect(result.fuzzy).toBe(false);
  });

  it("usa trigramas solo si la búsqueda principal no encontró nada", async () => {
    const { service, search } = build([], [hit({ cardId: "z" })]);
    const result = await service.execute({ ...query, q: "trasabilidad" });
    expect(search).toHaveBeenCalledTimes(2);
    expect(result.fuzzy).toBe(true);
    expect(result.items[0]?.matchedBy).toEqual(["fuzzy"]);
  });

  it("no usa trigramas para numerales ni en páginas posteriores", async () => {
    const clause = build([]);
    await clause.service.execute({ ...query, q: "9.9" });
    expect(clause.search).toHaveBeenCalledTimes(1);
    const later = build([]);
    await later.service.execute({ ...query, q: "xyz", page: 2 });
    expect(later.search).toHaveBeenCalledTimes(1);
  });

  it("devuelve una lista vacía con total 0 sin consultar fichas", async () => {
    const { service } = build([], []);
    const result = await service.execute({ ...query, q: "inexistente" });
    expect(result.items).toEqual([]);
    expect(result.meta.totalPages).toBe(0);
    expect(result.fuzzy).toBe(false);
  });

  it("omite resultados cuya ficha ya no es visible", async () => {
    const search = vi.fn(async () => [hit({ cardId: "x" })]);
    const correctTokens = vi.fn(async () => []);
    const service = new SearchService(
      { search, correctTokens } as unknown as SearchRepository,
      { findSummariesByIds: vi.fn(async () => []) } as unknown as CardRepository,
    );
    expect((await service.execute(query)).items).toEqual([]);
  });
});

describe("SearchService: respaldo aproximado (AUD-05) y correcciones falsas (AUD-29)", () => {
  it("pasa al respaldo aproximado las palabras significativas de la consulta", async () => {
    const { service, search } = build([], [hit({ cardId: "z" })]);
    await service.execute({ ...query, q: "receta de cocina" });
    expect(search).toHaveBeenLastCalledWith(
      expect.objectContaining({ mode: "fuzzy", fuzzyTokens: ["receta", "cocina"] }),
    );
  });

  it("no usa el respaldo aproximado si la consulta no tiene palabras significativas", async () => {
    const { service, search } = build([]);
    await service.execute({ ...query, q: "de la" });
    expect(search.mock.calls.some(([input]) => input.mode === "fuzzy")).toBe(false);
  });

  it("no aplica una corrección cuya distancia de edición es grande", async () => {
    const { service, search } = build([hit()], [], { acreditacion: "aceptacion" });
    const result = await service.execute({ ...query, q: "acreditacion" });
    expect(search).toHaveBeenCalledWith(expect.objectContaining({ normalized: "acreditacion", mode: "primary" }));
    expect(result.correctedQuery).toBeNull();
  });
});

describe("SearchService: corrección ortográfica y numerales con norma", () => {
  it("corrige las palabras desconocidas y busca con la consulta corregida", async () => {
    const { service, search } = build([hit({ exactKeyword: true })], [], { trasabilidad: "trazabilidad" });
    const result = await service.execute({ ...query, q: "Trasabilidad" });
    expect(search).toHaveBeenCalledWith(expect.objectContaining({ normalized: "trazabilidad", mode: "primary" }));
    expect(result.correctedQuery).toBe("trazabilidad");
    expect(result.fuzzy).toBe(false);
  });

  it("corrige solo las palabras desconocidas y conserva el resto", async () => {
    const { service, search } = build([hit()], [], { vesiones: "versiones" });
    await service.execute({ ...query, q: "control de vesiones" });
    expect(search).toHaveBeenCalledWith(expect.objectContaining({ normalized: "control de versiones" }));
  });

  it("no consulta el vocabulario para siglas cortas ni números", async () => {
    const { service, correctTokens } = build([hit()]);
    await service.execute({ ...query, q: "NC SRS 2015" });
    expect(correctTokens).not.toHaveBeenCalled();
  });

  it("si la corrección no encuentra nada, vuelve a la consulta original y luego a trigramas", async () => {
    const { service, search } = build([], [hit({ cardId: "z" })], { xyzw: "xyz" });
    const result = await service.execute({ ...query, q: "xyzw" });
    expect(search.mock.calls.map(([input]) => [input.normalized, input.mode])).toEqual([
      ["xyz", "primary"],
      ["xyzw", "primary"],
      ["xyzw", "fuzzy"],
    ]);
    expect(result.correctedQuery).toBeNull();
    expect(result.fuzzy).toBe(true);
  });

  it("sin candidata no corrige: devuelve vacío y correctedQuery null", async () => {
    const { service } = build([], [], { fotosintesis: null });
    const result = await service.execute({ ...query, q: "fotosintesis" });
    expect(result.items).toEqual([]);
    expect(result.correctedQuery).toBeNull();
  });

  it("convierte una consulta norma + numeral en filtro de norma y numeral, sin corrección", async () => {
    const { service, search, correctTokens } = build([hit({ exactClause: true })]);
    await service.execute({ ...query, q: "ISO 90003 8.6" });
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({
        clause: "8.6",
        normalized: "8.6",
        filter: expect.objectContaining({ standard: "iso-iec-ieee-90003" }),
      }),
    );
    expect(correctTokens).not.toHaveBeenCalled();
  });

  it("aplica la edición escrita y respeta un filtro de norma elegido por el usuario", async () => {
    const { service, search } = build([hit()]);
    await service.execute({ ...query, q: "ISO 9001:2015 8.5.2", standard: "iso-19011" });
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({
        clause: "8.5.2",
        filter: expect.objectContaining({ standard: "iso-19011", edition: 2015 }),
      }),
    );
  });
});

describe("matchReasons", () => {
  it("lista todas las razones de coincidencia en orden de peso", () => {
    expect(
      matchReasons(
        hit({ exactClause: true, clausePrefix: true, exactKeyword: true, titleMatch: true, synonym: true, fullText: true }),
        false,
      ),
    ).toEqual(["exact_clause", "clause_prefix", "exact_keyword", "title", "synonym", "full_text"]);
  });
});

describe("SearchService: conservación de la consulta al corregir (más de 8 palabras)", () => {
  it("corrige una palabra y conserva todas las demás, también las posteriores a la octava", async () => {
    const { service, search, correctTokens } = build([hit()], [], { vesiones: "versiones" });
    const q = "control de vesiones de la informacion documentada y registros del sistema de calidad";
    const result = await service.execute({ ...query, q });
    const expected = "control de versiones de la informacion documentada y registros del sistema de calidad";
    expect(search).toHaveBeenCalledWith(expect.objectContaining({ normalized: expected, mode: "primary" }));
    expect(result.correctedQuery).toBe(expected);
    // Solo se analizan las 8 primeras palabras (límite de coste): «registros», «sistema» y «calidad» no se consultan.
    const analyzed = correctTokens.mock.calls[0]![0];
    expect(analyzed).not.toContain("sistema");
    expect(analyzed).not.toContain("calidad");
  });

  it("una palabra mal escrita después de la octava no se corrige, pero tampoco se pierde", async () => {
    const { service, search } = build([hit()], [], { vesiones: "versiones", trasabilidad: "trazabilidad" });
    const q = "uno dos tres cuatro vesiones seis siete ocho nueve trasabilidad";
    await service.execute({ ...query, q });
    expect(search).toHaveBeenCalledWith(
      expect.objectContaining({ normalized: "uno dos tres cuatro versiones seis siete ocho nueve trasabilidad" }),
    );
  });
});

/**
 * Repositorio simulado con conjuntos de resultados por modo y consulta, paginados por skip/take
 * y con el total de la ventana, como el SQL real.
 */
function paged(datasets: { primary?: Record<string, number>; fuzzy?: number }, lexicon: Lexicon = {}) {
  const make = (prefix: string, n: number, skip: number, take: number) =>
    Array.from({ length: n }, (_, i) => hit({ cardId: `${prefix}${i}`, total: n })).slice(skip, skip + take);
  const search = vi.fn(async (input: SearchInput) =>
    input.mode === "primary"
      ? make(`p-${input.normalized}-`, datasets.primary?.[input.normalized] ?? 0, input.skip, input.take)
      : make("f", datasets.fuzzy ?? 0, input.skip, input.take),
  );
  const correctTokens = vi.fn(async (tokens: string[]): Promise<TokenCorrection[]> =>
    tokens.map((token) =>
      token in lexicon
        ? { token, known: false, candidates: [{ word: lexicon[token]!, similarity: 0.6, isCore: true, frequency: 1 }] }
        : { token, known: true, candidates: [] },
    ),
  );
  const findSummariesByIds = vi.fn(async (ids: string[]) => ids.map((id) => summaryRow({ id, slug: id })));
  const service = new SearchService(
    { search, correctTokens } as unknown as SearchRepository,
    { findSummariesByIds } as unknown as CardRepository,
  );
  return { service, search };
}

describe("SearchService: paginación coherente entre modos", () => {
  it("los resultados aproximados se pueden recorrer por páginas con el mismo total", async () => {
    const { service } = paged({ fuzzy: 5 });
    const p1 = await service.execute({ q: "trazabil", page: 1, limit: 2 });
    const p2 = await service.execute({ q: "trazabil", page: 2, limit: 2 });
    const p3 = await service.execute({ q: "trazabil", page: 3, limit: 2 });
    expect([p1.fuzzy, p2.fuzzy, p3.fuzzy]).toEqual([true, true, true]);
    expect([p1.meta.total, p2.meta.total, p3.meta.total]).toEqual([5, 5, 5]);
    expect(p1.meta.totalPages).toBe(3);
    expect([...p1.items, ...p2.items, ...p3.items].map((i) => i.slug)).toEqual(["f0", "f1", "f2", "f3", "f4"]);
  });

  it("si hay resultados primarios, la página 2 sigue siendo primaria aunque el respaldo tenga más", async () => {
    const { service, search } = paged({ primary: { trazabilidad: 3 }, fuzzy: 10 });
    const p2 = await service.execute({ q: "trazabilidad", page: 2, limit: 2 });
    expect(p2.fuzzy).toBe(false);
    expect(p2.meta).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });
    expect(p2.items.map((i) => i.slug)).toEqual(["p-trazabilidad-2"]);
    expect(search.mock.calls.some(([input]) => input.mode === "fuzzy")).toBe(false);
  });

  it("una página posterior a la última no salta al respaldo aproximado y conserva el total", async () => {
    const { service, search } = paged({ primary: { trazabilidad: 3 }, fuzzy: 10 });
    const p5 = await service.execute({ q: "trazabilidad", page: 5, limit: 2 });
    expect(p5.items).toEqual([]);
    expect(p5.fuzzy).toBe(false);
    expect(p5.meta.total).toBe(3);
    expect(search.mock.calls.some(([input]) => input.mode === "fuzzy")).toBe(false);
  });

  it("la consulta corregida se mantiene en las páginas siguientes", async () => {
    const { service } = paged({ primary: { trazabilidad: 3 } }, { trasabilidad: "trazabilidad" });
    const p2 = await service.execute({ q: "trasabilidad", page: 2, limit: 2 });
    expect(p2.correctedQuery).toBe("trazabilidad");
    expect(p2.meta.total).toBe(3);
    expect(p2.items.map((i) => i.slug)).toEqual(["p-trazabilidad-2"]);
  });
});
