import { describe, expect, it } from "vitest";
import * as searchRoute from "@/app/api/v1/search/route";
import { callRoute, testAppUrl, testMigratorUrl, withClient } from "./helpers";

type Hit = { slug: string; matchedBy: string[]; edition: { year: number } };

async function search(query: string) {
  const result = await callRoute(searchRoute, `/api/v1/search?${query}`);
  return { ...result, hits: (result.body.data ?? []) as Hit[] };
}

describe("búsqueda (ADR-0004) contra PostgreSQL real", () => {
  it("un numeral exacto queda en la posición 1", async () => {
    const { status, hits } = await search("q=8.7");
    expect(status).toBe(200);
    expect(hits[0]?.slug).toBe("salidas-no-conformes");
    expect(hits[0]?.matchedBy).toContain("exact_clause");
  });

  it("un prefijo de numeral encuentra los subnumerales", async () => {
    const { hits } = await search("q=8.5");
    expect(hits.map((h) => h.slug)).toContain("identificacion-trazabilidad");
    expect(hits.find((h) => h.slug === "identificacion-trazabilidad")?.matchedBy).toContain(
      "clause_prefix",
    );
  });

  it("una palabra clave exacta devuelve todas sus fichas", async () => {
    const { hits } = await search("q=No%20conformidades");
    const slugs = hits.map((h) => h.slug);
    expect(slugs.slice(0, 2).sort()).toEqual(["no-conformidad-accion-correctiva", "salidas-no-conformes"]);
    expect(hits[0]?.matchedBy).toContain("exact_keyword");
  });

  it("un sinónimo encuentra la palabra clave (NC → no conformidades)", async () => {
    const { hits } = await search("q=NC");
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect(hits[0]?.matchedBy).toContain("synonym");
  });

  it("ignora tildes y mayúsculas", async () => {
    const { hits } = await search("q=INFORMACION%20documentada");
    expect(hits[0]?.slug).toBe("control-informacion-documentada");
  });

  it("corrige errores de digitación con el vocabulario y usa el ranking completo", async () => {
    const { body, hits } = await search("q=trasabilidad");
    expect(hits[0]?.slug).toBe("identificacion-trazabilidad");
    expect(body.meta?.correctedQuery).toBe("trazabilidad");
    expect(body.meta?.fuzzy).toBe(false);
    expect(hits[0]?.matchedBy).toContain("exact_keyword");
  });

  it("no corrige ni inventa resultados para palabras ajenas al catálogo", async () => {
    const { body, hits } = await search("q=fotosintesis");
    expect(hits).toHaveLength(0);
    expect(body.meta?.correctedQuery).toBeNull();
  });

  it("frases ajenas al catálogo quedan vacías: sin resultados aproximados sin relación (AUD-05)", async () => {
    for (const raw of ["receta de cocina", "nomina de empleados", "encriptacion de datos"]) {
      const { body, hits } = await search(`q=${encodeURIComponent(raw)}`);
      expect(hits, raw).toHaveLength(0);
      expect(body.meta?.fuzzy, raw).toBe(false);
    }
  });

  it("el respaldo aproximado sigue encontrando prefijos escritos a medias", async () => {
    const { hits } = await search("q=trazabil");
    expect(hits.map((h) => h.slug)).toContain("identificacion-trazabilidad");
  });

  it("los resultados aproximados de varias páginas se recuperan con el mismo modo, orden y total", async () => {
    // «procedim»: sin coincidencia primaria ni corrección aceptable; 5 fichas aproximadas.
    const pages = [];
    for (const page of [1, 2, 3]) pages.push(await search(`q=procedim&limit=2&page=${page}`));
    for (const p of pages) {
      expect(p.status).toBe(200);
      expect(p.body.meta?.fuzzy).toBe(true);
      expect(p.body.meta?.total).toBe(pages[0]!.body.meta?.total);
      expect(p.body.meta?.totalPages).toBe(pages[0]!.body.meta?.totalPages);
    }
    expect(Number(pages[0]!.body.meta?.total)).toBeGreaterThan(2);
    const slugs = pages.flatMap((p) => p.hits.map((h) => h.slug));
    expect(slugs).toHaveLength(Number(pages[0]!.body.meta?.total));
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("con resultados primarios, las páginas siguientes no pasan al respaldo aproximado", async () => {
    const first = await search("q=no%20conformidades&limit=1&page=1");
    const second = await search("q=no%20conformidades&limit=1&page=2");
    const beyond = await search("q=no%20conformidades&limit=1&page=9");
    for (const p of [first, second, beyond]) {
      expect(p.body.meta?.fuzzy).toBe(false);
      expect(p.body.meta?.total).toBe(first.body.meta?.total);
    }
    expect(second.hits[0]?.slug).not.toBe(first.hits[0]?.slug);
    expect(beyond.hits).toHaveLength(0);
  });

  it("el vocabulario de corrección no contiene palabras de fichas en borrador", async () => {
    const { hits, body } = await search("q=borrador");
    expect(hits).toHaveLength(0);
    expect(body.meta?.correctedQuery).toBeNull();
    const n = await withClient(testAppUrl(), async (client) => {
      const result = await client.query<{ n: string }>(
        "SELECT count(*) AS n FROM mv_search_lexicon WHERE word = 'borrador'",
      );
      return Number(result.rows[0]?.n);
    });
    expect(n).toBe(0);
  });

  it("singular y plural llevan a las mismas fichas", async () => {
    const singular = (await search("q=no%20conformidad")).hits.map((h) => h.slug).slice(0, 2).sort();
    expect(singular).toEqual(["no-conformidad-accion-correctiva", "salidas-no-conformes"]);
  });

  it("todas las palabras en el título cuentan como coincidencia de título, en cualquier orden", async () => {
    const { hits } = await search(`q=${encodeURIComponent("trazabilidad e identificación")}`);
    expect(hits[0]?.slug).toBe("identificacion-trazabilidad");
    expect(hits[0]?.matchedBy).toContain("title");
  });

  it("«norma + numeral» filtra por norma y, si se escribe, por edición", async () => {
    const scoped = await search(`q=${encodeURIComponent("ISO 19011 4")}`);
    expect(scoped.hits.map((h) => h.slug)).toEqual(["principio-independencia"]);
    const otherStandard = await search(`q=${encodeURIComponent("ISO 9001 4")}`);
    expect(otherStandard.hits).toHaveLength(0);
    const edition = await search(`q=${encodeURIComponent("ISO 9001:2026 6.1")}`);
    expect(edition.hits.map((h) => h.slug)).toEqual(["riesgos-oportunidades-2026"]);
  });

  it("trata los operadores de búsqueda de texto como texto: sin errores 500", async () => {
    for (const raw of ["trazabilidad & | ! ( ) :*", "\"no conformidad\" -accion", "<->", "''"]) {
      const { status } = await search(`q=${encodeURIComponent(raw)}`);
      expect(status).toBe(200);
    }
  });

  it("rechaza consultas más largas que el límite", async () => {
    const { status } = await search(`q=${"a".repeat(121)}`);
    expect(status).toBe(400);
  });

  it("no devuelve fichas en borrador y usa la edición base por defecto", async () => {
    const { hits } = await search("q=riesgos");
    const slugs = hits.map((h) => h.slug);
    expect(slugs).not.toContain("riesgos-borrador");
    expect(slugs).not.toContain("riesgos-oportunidades-2026");
  });

  it("el selector de edición muestra solo esa edición", async () => {
    const { hits } = await search("q=riesgos&edition=2026");
    expect(hits.map((h) => h.slug)).toEqual(["riesgos-oportunidades-2026"]);
    expect(hits.every((h) => h.edition.year === 2026)).toBe(true);
  });

  it("filtra por norma", async () => {
    const { hits } = await search("q=independencia&standard=iso-19011");
    expect(hits.map((h) => h.slug)).toEqual(["principio-independencia"]);
  });

  it("pagina con meta coherente", async () => {
    const { body, hits } = await search("q=prueba&limit=2&page=1");
    expect(hits.length).toBeLessThanOrEqual(2);
    expect(body.meta).toMatchObject({ page: 1, limit: 2 });
    expect(Number(body.meta?.totalPages)).toBe(Math.ceil(Number(body.meta?.total) / 2));
  });

  it("trata la entrada como dato: inyección SQL y comodines no tienen efecto", async () => {
    const injection = await search(`q=${encodeURIComponent("'; DROP TABLE audit_cards; --")}`);
    expect(injection.status).toBe(200);
    const wildcard = await search(`q=${encodeURIComponent("%")}`);
    expect(wildcard.hits).toHaveLength(0);
    const count = await withClient(testMigratorUrl(), async (client) => {
      const result = await client.query<{ n: string }>("SELECT count(*) AS n FROM audit_cards");
      return Number(result.rows[0]?.n);
    });
    expect(count).toBe(7);
  });
});
