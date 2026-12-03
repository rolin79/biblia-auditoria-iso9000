/**
 * `pnpm search:eval [--out archivo.json] [--runs 7] [--check] [--weights '<json>']`
 *
 * Evalúa el buscador contra la BD local (DATABASE_URL, rol de solo lectura) con conjuntos que se
 * informan POR SEPARADO, cada indicador con su denominador:
 *   - calibración (scripts/search-eval/cases.ts más las 45 palabras clave del índice): se usó
 *     para ajustar pesos y umbrales;
 *   - independiente histórico (holdout.ts): conjunto de regresión redactado antes de su primera
 *     ejecución y nunca usado para calibrar; ya no es una validación ciega nueva;
 *   - negativos (negatives.ts): regresión de términos ajenos que deben quedar vacíos;
 *   - ortografía (spelling.ts): 24 errores reales con su corrección esperada y correcciones
 *     prohibidas (p. ej. «ciberseguridad» → «seguridad»).
 *
 * Definiciones (docs/buscador-nota-tecnica.md, definiciones de las métricas):
 *   - Top-1 estricto: la primera ficha está en `top1`. Se calcula sobre las consultas con
 *     respuesta, no ambiguas y que no son palabra clave del índice.
 *   - Top-3: alguna de las tres primeras está en `relevant ∪ top1`.
 *   - MRR estricto: 1/posición de la primera ficha de `top1` (0 si no aparece en los 20 primeros).
 *     MRR amplio: lo mismo con `relevant ∪ top1`. Ninguno incluye consultas vacías.
 *   - Precisión del estado vacío: consultas que deben quedar vacías y quedan vacías.
 *   - Palabras clave del índice: indicador propio (aceptan cualquier ficha etiquetada).
 *
 * Con --check termina con código 1 si no se cumplen las metas internas:
 *   calibración (Top-1 estricto ≥ 90 %, Top-3 ≥ 95 %, palabras clave en el Top-3 100 %),
 *   independiente (Top-1 estricto ≥ 90 %, Top-3 ≥ 95 %),
 *   estado vacío 100 % en los tres conjuntos, 0 duplicados y 0 consultas con respuesta sin resultados,
 *   24/24 errores corregidos a la palabra esperada con resultados y 0 correcciones prohibidas.
 * No escribe en la BD.
 */
import "dotenv/config";
import { readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { searchQuerySchema } from "@/schemas/api";
import { RANK_WEIGHTS } from "@/server/domain/ranking";
import { getServices } from "@/server/container";
import { getPrisma } from "@/server/infrastructure/prisma";
import { CardRepository } from "@/server/repositories/card-repository";
import { SearchRepository } from "@/server/repositories/search-repository";
import { SearchService } from "@/server/services/search-service";
import { CASES, type EvalCase } from "./search-eval/cases";
import { HOLDOUT } from "./search-eval/holdout";
import { NEGATIVES } from "./search-eval/negatives";
import { FORBIDDEN, TYPOS } from "./search-eval/spelling";

interface CardJson {
  slug: string;
  standard: string;
  clause: string;
  keywords: string[];
}
interface KeywordJson {
  name: string;
  slug: string;
}
type SetName = "calibracion" | "independiente" | "negativos";

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const STANDARD_PREFIX: Record<string, string> = {
  "iso-9001": "9001",
  "iso-19011": "19011",
  "iso-iec-ieee-90003": "90003",
};

function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, index)] ?? 0;
}

const ratio = (n: number, d: number) => ({ n, d, pct: d === 0 ? null : Math.round((n / d) * 1000) / 10 });

async function main(): Promise<number> {
  const runs = Number(arg("runs") ?? 7);
  const root = process.cwd();
  const cards = JSON.parse(await readFile(path.join(root, "data", "audit-cards.json"), "utf8")) as CardJson[];
  const keywords = JSON.parse(await readFile(path.join(root, "data", "keywords.json"), "utf8")) as KeywordJson[];

  const idToSlug = new Map<string, string>();
  const slugToId = new Map<string, string>();
  for (const card of cards) {
    const id = `${STANDARD_PREFIX[card.standard]}:${card.clause}`;
    idToSlug.set(id, card.slug);
    slugToId.set(card.slug, id);
  }

  const keywordCases: EvalCase[] = keywords.map((keyword) => {
    const tagged = cards.filter((c) => c.keywords.includes(keyword.slug)).map((c) => slugToId.get(c.slug)!);
    return { q: keyword.name, category: "palabra-clave", top1: tagged, relevant: tagged };
  });
  const sets: Record<SetName, EvalCase[]> = {
    calibracion: [...CASES, ...keywordCases],
    independiente: HOLDOUT,
    negativos: NEGATIVES,
  };

  for (const list of Object.values(sets)) {
    for (const c of list) {
      for (const id of [...(c.top1 ?? []), ...(c.relevant ?? [])]) {
        if (!idToSlug.has(id)) throw new Error(`Caso "${c.q}": la ficha ${id} no existe`);
      }
    }
  }

  // --weights '{"parentWithSpecificChild":0}' evalúa una variante de pesos sin tocar el código.
  const override = arg("weights");
  const search = override
    ? new SearchService(
        new SearchRepository(getPrisma(), { ...RANK_WEIGHTS, ...(JSON.parse(override) as object) }),
        new CardRepository(getPrisma()),
      )
    : getServices().search;

  const latencies: number[] = [];
  const results: Record<SetName, ReturnType<typeof row>[]> = { calibracion: [], independiente: [], negativos: [] };
  function row(c: EvalCase, ids: string[], total: number, fuzzy: boolean, correctedQuery: string | null, medianMs: number) {
    const top1 = new Set(c.top1 ?? []);
    const relevant = new Set([...(c.relevant ?? []), ...(c.top1 ?? [])]);
    const firstStrict = ids.findIndex((id) => top1.has(id));
    const firstBroad = ids.findIndex((id) => relevant.has(id));
    return {
      q: c.q,
      category: c.category,
      filters: c.filters ?? null,
      ambiguous: Boolean(c.ambiguous),
      empty: Boolean(c.empty),
      expectedTop1: c.top1 ?? [],
      got: ids.slice(0, 5),
      total,
      fuzzy,
      correctedQuery,
      top1Ok: c.empty ? ids.length === 0 : top1.has(ids[0] ?? ""),
      top3Ok: c.empty ? ids.length === 0 : ids.slice(0, 3).some((id) => relevant.has(id)),
      rrStrict: c.empty ? null : firstStrict >= 0 ? 1 / (firstStrict + 1) : 0,
      rrBroad: c.empty ? null : firstBroad >= 0 ? 1 / (firstBroad + 1) : 0,
      noResults: !c.empty && ids.length === 0,
      duplicates: ids.length - new Set(ids).size,
      medianMs,
    };
  }

  for (const [name, list] of Object.entries(sets) as [SetName, EvalCase[]][]) {
    for (const c of list) {
      const query = searchQuerySchema.parse({ q: c.q, limit: 20, ...(c.filters ?? {}) });
      await search.execute(query); // calentamiento
      const times: number[] = [];
      let last: Awaited<ReturnType<typeof search.execute>> | undefined;
      for (let i = 0; i < runs; i += 1) {
        const start = performance.now();
        last = await search.execute(query);
        times.push(performance.now() - start);
      }
      latencies.push(...times);
      const ids = last!.items.map((item) => slugToId.get(item.slug) ?? item.slug);
      results[name].push(row(c, ids, last!.meta.total, last!.fuzzy, last!.correctedQuery, percentile(times, 50)));
    }
  }

  function summarize(rs: ReturnType<typeof row>[]) {
    const answerable = rs.filter((r) => !r.empty);
    const strictPool = answerable.filter((r) => !r.ambiguous && r.category !== "palabra-clave");
    const keywordRows = rs.filter((r) => r.category === "palabra-clave");
    const empties = rs.filter((r) => r.empty);
    const mean = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 1000) / 1000 : null);
    return {
      consultas: rs.length,
      top1Estricto: ratio(strictPool.filter((r) => r.top1Ok).length, strictPool.length),
      top1ConRespuesta: ratio(answerable.filter((r) => r.top1Ok).length, answerable.length),
      top3ConRespuesta: ratio(answerable.filter((r) => r.top3Ok).length, answerable.length),
      mrrEstricto: { valor: mean(answerable.map((r) => r.rrStrict ?? 0)), d: answerable.length },
      mrrAmplio: { valor: mean(answerable.map((r) => r.rrBroad ?? 0)), d: answerable.length },
      palabrasClaveTop1: ratio(keywordRows.filter((r) => r.top1Ok).length, keywordRows.length),
      palabrasClaveTop3: ratio(keywordRows.filter((r) => r.top3Ok).length, keywordRows.length),
      estadoVacio: ratio(empties.filter((r) => r.top1Ok).length, empties.length),
      sinResultados: answerable.filter((r) => r.noResults).map((r) => r.q),
      duplicados: rs.reduce((s, r) => s + r.duplicates, 0),
      correcciones: rs.filter((r) => r.correctedQuery).length,
      aproximados: rs.filter((r) => r.fuzzy).length,
    };
  }

  // Ortografía: corrección esperada y correcciones prohibidas (una ejecución por consulta).
  const typoRows = [];
  for (const t of TYPOS) {
    const r = await search.execute(searchQuerySchema.parse({ q: t.q, limit: 20 }));
    const ok = r.correctedQuery !== null && t.expected.includes(r.correctedQuery) && r.items.length > 0;
    typoRows.push({ q: t.q, expected: t.expected, correctedQuery: r.correctedQuery, total: r.meta.total, ok });
  }
  const forbiddenRows = [];
  for (const fc of FORBIDDEN) {
    const r = await search.execute(searchQuerySchema.parse({ q: fc.q, limit: 20 }));
    const used = (r.correctedQuery ?? "").split(" ");
    forbiddenRows.push({
      q: fc.q,
      forbidden: fc.forbidden,
      correctedQuery: r.correctedQuery,
      total: r.meta.total,
      fuzzy: r.fuzzy,
      ok: !used.includes(fc.forbidden),
    });
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    weights: override ? { ...RANK_WEIGHTS, ...(JSON.parse(override) as object) } : RANK_WEIGHTS,
    environment: {
      os: `${os.type()} ${os.release()}`,
      cpu: os.cpus()[0]?.model ?? "desconocida",
      cores: os.cpus().length,
      ramGb: Math.round(os.totalmem() / 1024 ** 3),
      node: process.version,
      runsPerQuery: runs,
    },
    calibracion: summarize(results.calibracion),
    independiente: summarize(results.independiente),
    negativos: summarize(results.negativos),
    ortografia: {
      corregidos: ratio(typoRows.filter((r) => r.ok).length, typoRows.length),
      fallos: typoRows.filter((r) => !r.ok),
    },
    correccionesProhibidas: {
      respetadas: ratio(forbiddenRows.filter((r) => r.ok).length, forbiddenRows.length),
      detalle: forbiddenRows,
    },
    latencyMs: {
      samples: latencies.length,
      median: Math.round(percentile(latencies, 50) * 10) / 10,
      p95: Math.round(percentile(latencies, 95) * 10) / 10,
      max: Math.round(Math.max(...latencies) * 10) / 10,
    },
  };

  const out = arg("out");
  if (out) {
    const payload = { summary, results, ortografia: typoRows, correccionesProhibidas: forbiddenRows };
    await writeFile(out, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }

  console.log(JSON.stringify(summary, null, 2));
  for (const [name, rs] of Object.entries(results)) {
    const failures = rs.filter((r) => !r.top1Ok);
    console.log(`\n[${name}] fallos de Top-1 o del estado vacío (${failures.length}):`);
    for (const f of failures) {
      console.log(`  [${f.category}${f.ambiguous ? ", ambigua" : ""}] "${f.q}"${f.filters ? " " + JSON.stringify(f.filters) : ""} → ${f.got.slice(0, 3).join(", ") || "(sin resultados)"}${f.correctedQuery ? ` (corregida: «${f.correctedQuery}»)` : ""}${f.fuzzy ? " (aproximado)" : ""} | esperado: ${f.expectedTop1.join(" o ") || "vacío"}`);
    }
  }
  await getPrisma().$disconnect();

  if (process.argv.includes("--check")) {
    const s = summary;
    const problems: string[] = [];
    const lt = (r: { pct: number | null }, min: number) => r.pct !== null && r.pct < min;
    if (lt(s.calibracion.top1Estricto, 90)) problems.push(`calibración: Top-1 estricto ${s.calibracion.top1Estricto.pct} % < 90 %`);
    if (lt(s.calibracion.top3ConRespuesta, 95)) problems.push(`calibración: Top-3 ${s.calibracion.top3ConRespuesta.pct} % < 95 %`);
    if (lt(s.calibracion.palabrasClaveTop3, 100)) problems.push(`calibración: palabras clave en el Top-3 ${s.calibracion.palabrasClaveTop3.pct} % < 100 %`);
    if (lt(s.independiente.top1Estricto, 90)) problems.push(`independiente: Top-1 estricto ${s.independiente.top1Estricto.pct} % < 90 %`);
    if (lt(s.independiente.top3ConRespuesta, 95)) problems.push(`independiente: Top-3 ${s.independiente.top3ConRespuesta.pct} % < 95 %`);
    for (const n of ["calibracion", "independiente", "negativos"] as const) {
      if (lt(s[n].estadoVacio, 100)) problems.push(`${n}: estado vacío ${s[n].estadoVacio.pct} % < 100 %`);
      if (s[n].duplicados > 0) problems.push(`${n}: ${s[n].duplicados} duplicados`);
      if (s[n].sinResultados.length > 0) problems.push(`${n}: sin resultados: ${s[n].sinResultados.join(", ")}`);
    }
    const o = s.ortografia.corregidos;
    if (o.n !== o.d) problems.push(`ortografía: ${o.n}/${o.d} corregidos a la palabra esperada`);
    if (s.correccionesProhibidas.respetadas.n !== s.correccionesProhibidas.respetadas.d) {
      problems.push("se aplicó una corrección prohibida");
    }
    if (problems.length > 0) {
      console.error(`\nsearch:eval --check: NO cumple\n  - ${problems.join("\n  - ")}`);
      return 1;
    }
    console.log("\nsearch:eval --check: cumple las metas internas de relevancia.");
  }
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
