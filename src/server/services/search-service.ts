import type { SearchQuery } from "@/schemas/api";
import type { MatchReason, Paginated, SearchResultDto } from "@/server/dto";
import { MAX_QUERY_TOKENS, MIN_CORRECTION_LENGTH } from "@/server/domain/ranking";
import { chooseCorrection, significantTokens } from "@/server/domain/spelling";
import { detectClauseQuery, normalizeText, parseScopedClause, queryTokens } from "@/server/domain/text";
import type { CardFilter, CardRepository } from "@/server/repositories/card-repository";
import type { SearchHit, SearchInput, SearchRepository } from "@/server/repositories/search-repository";
import { pageMeta, toCardSummary, toSkip } from "./mappers";

export function matchReasons(hit: SearchHit, fuzzy: boolean): MatchReason[] {
  if (fuzzy) return ["fuzzy"];
  const reasons: MatchReason[] = [];
  if (hit.exactClause) reasons.push("exact_clause");
  if (hit.clausePrefix) reasons.push("clause_prefix");
  if (hit.exactKeyword) reasons.push("exact_keyword");
  if (hit.titleMatch) reasons.push("title");
  if (hit.synonym) reasons.push("synonym");
  if (hit.fullText) reasons.push("full_text");
  return reasons;
}

export type SearchOutcome = Paginated<SearchResultDto> & {
  fuzzy: boolean;
  /** Consulta corregida por el vocabulario («trasabilidad» → «trazabilidad»), o null. */
  correctedQuery: string | null;
};

export class SearchService {
  constructor(
    private readonly search: SearchRepository,
    private readonly cards: CardRepository,
  ) {}

  /**
   * Corrige palabra por palabra las que no están en el vocabulario de las fichas publicadas.
   * Devuelve null si no hubo nada que corregir. Las palabras cortas y los números no se tocan.
   */
  private async correct(normalized: string): Promise<string | null> {
    // Solo se ANALIZAN las primeras MAX_QUERY_TOKENS palabras (límite de coste), pero la
    // consulta corregida conserva TODAS las palabras y separadores originales.
    const analyzed = queryTokens(normalized).slice(0, MAX_QUERY_TOKENS);
    const candidates = [
      ...new Set(analyzed.filter((t) => t.length >= MIN_CORRECTION_LENGTH && !/^\d+$/.test(t))),
    ];
    if (candidates.length === 0) return null;
    const corrections = await this.search.correctTokens(candidates);
    const replace = new Map<string, string>();
    for (const c of corrections) {
      if (c.known) continue;
      // Similitud de trigramas + distancia de edición pequeña (AUD-29).
      const choice = chooseCorrection(c.token, c.candidates);
      if (choice !== null) replace.set(c.token, choice);
    }
    if (replace.size === 0) return null;
    return normalized.replace(/[a-z0-9]+/g, (token) => replace.get(token) ?? token);
  }

  /**
   * Ejecuta un intento de búsqueda para la página pedida. Devuelve null si el intento no tiene
   * NINGÚN resultado (comprobado siempre sobre la primera página), de modo que la elección del
   * intento no depende de la página: la página 2 usa el mismo modo, orden y total que la 1.
   */
  private async attempt(input: SearchInput): Promise<{ hits: SearchHit[]; total: number } | null> {
    if (input.skip === 0) {
      const hits = await this.search.search(input);
      return hits.length > 0 ? { hits, total: hits[0]!.total } : null;
    }
    const probe = await this.search.search({ ...input, skip: 0, take: 1 });
    if (probe.length === 0) return null;
    const hits = await this.search.search(input);
    // Una página posterior a la última viene vacía, pero el total sigue siendo el del intento.
    return { hits, total: probe[0]!.total };
  }

  async execute(query: SearchQuery): Promise<SearchOutcome> {
    const filter: CardFilter = {
      standard: query.standard,
      edition: query.edition,
      chapter: query.chapter,
      keyword: query.keyword,
      type: query.type,
    };

    // «ISO 90003 8.6»: la norma (y la edición, si se escribió) actúan como filtro y el resto
    // como numeral. Los filtros elegidos por el usuario tienen prioridad.
    const scoped = parseScopedClause(query.q);
    let normalized = normalizeText(query.q);
    let clause = detectClauseQuery(query.q);
    if (scoped) {
      clause = scoped.clause;
      normalized = normalizeText(scoped.clause);
      filter.standard ??= scoped.standard;
      if (scoped.edition !== null) filter.edition ??= scoped.edition;
    }

    const base = { clause, filter, skip: toSkip(query.page, query.limit), take: query.limit };
    const correctedQuery = clause === null ? await this.correct(normalized) : null;

    // Intentos en orden de preferencia. Se usa el primero que tenga resultados (en la primera
    // página), sea cual sea la página pedida:
    //   1. consulta corregida, 2. consulta original y 3. respaldo aproximado (ADR-0004), este
    //   último solo si cada palabra significativa se parece a una palabra de la ficha (AUD-05).
    const fuzzyTokens = significantTokens(queryTokens(normalized).slice(0, MAX_QUERY_TOKENS));
    const attempts: { input: SearchInput; corrected: boolean; fuzzy: boolean }[] = [];
    if (correctedQuery !== null) {
      attempts.push({ input: { ...base, normalized: correctedQuery, mode: "primary" }, corrected: true, fuzzy: false });
    }
    attempts.push({ input: { ...base, normalized, mode: "primary" }, corrected: false, fuzzy: false });
    if (clause === null && fuzzyTokens.length > 0) {
      attempts.push({ input: { ...base, normalized, mode: "fuzzy", fuzzyTokens }, corrected: false, fuzzy: true });
    }

    let hits: SearchHit[] = [];
    let total = 0;
    let usedCorrection = false;
    let fuzzy = false;
    for (const a of attempts) {
      const result = await this.attempt(a.input);
      if (result === null) continue;
      ({ hits, total } = result);
      usedCorrection = a.corrected;
      fuzzy = a.fuzzy;
      break;
    }

    const rows = await this.cards.findSummariesByIds(hits.map((hit) => hit.cardId));
    const byId = new Map(rows.map((row) => [row.id, row]));
    const items = hits.flatMap((hit) => {
      const row = byId.get(hit.cardId);
      return row ? [{ ...toCardSummary(row), score: hit.score, matchedBy: matchReasons(hit, fuzzy) }] : [];
    });

    return {
      items,
      meta: pageMeta(query.page, query.limit, total),
      fuzzy,
      correctedQuery: usedCorrection ? correctedQuery : null,
    };
  }
}
