import { Prisma, type PrismaClient } from "@/generated/prisma/client";
import {
  CORRECTION_CANDIDATES,
  CORRECTION_THRESHOLD,
  FUZZY_TOKEN_THRESHOLD,
  RANK_WEIGHTS,
  TS_RANK_WEIGHTS,
  type RankWeights,
} from "@/server/domain/ranking";
import type { CorrectionCandidate } from "@/server/domain/spelling";
import type { CardFilter } from "./card-repository";

export interface SearchInput {
  /** Consulta normalizada (minúsculas, sin tildes): debe coincidir con f_normalize. */
  normalized: string;
  /** Numeral detectado (8.5.6, A.6) o null. */
  clause: string | null;
  filter: CardFilter;
  skip: number;
  take: number;
  /** "primary": numeral, título, palabra clave, sinónimo o FTS. "fuzzy": respaldo por trigramas. */
  mode: "primary" | "fuzzy";
  /**
   * Solo en modo "fuzzy": palabras significativas de la consulta. Cada una debe parecerse a una
   * palabra del texto de la ficha (AUD-05). Si está vacío, el modo "fuzzy" no devuelve nada.
   */
  fuzzyTokens?: string[];
}

export interface SearchHit {
  cardId: string;
  score: number;
  exactClause: boolean;
  clausePrefix: boolean;
  exactKeyword: boolean;
  titleMatch: boolean;
  synonym: boolean;
  fullText: boolean;
  total: number;
}

interface RawHit {
  card_id: string;
  score: number;
  exact_clause: boolean;
  clause_prefix: boolean;
  exact_keyword: boolean;
  title_match: boolean;
  synonym: boolean;
  full_text: boolean;
  total: bigint;
}

/** Resultado de buscar una palabra en el vocabulario: si se conoce y sus candidatas a corrección. */
export interface TokenCorrection {
  token: string;
  known: boolean;
  candidates: CorrectionCandidate[];
}

interface RawCorrection {
  token: string;
  known: boolean;
  candidates: { word: string; similarity: number; is_core: boolean; frequency: number }[] | null;
}

/**
 * Búsqueda sobre mv_card_search (ADR-0004). Todo valor del usuario va como parámetro del
 * tagged template de $queryRaw; los fragmentos opcionales se arman con Prisma.sql.
 */
export class SearchRepository {
  constructor(
    private readonly db: PrismaClient,
    private readonly weights: RankWeights = RANK_WEIGHTS,
  ) {}

  /**
   * Busca cada palabra en el vocabulario de las fichas publicadas (mv_search_lexicon). Para
   * cada una devuelve si se conoce y hasta CORRECTION_CANDIDATES palabras parecidas (pg_trgm).
   * La elección final, con distancia de edición, la hace domain/spelling.ts (AUD-29).
   */
  async correctTokens(tokens: string[]): Promise<TokenCorrection[]> {
    if (tokens.length === 0) return [];
    const rows = await this.db.$queryRaw<RawCorrection[]>`
      SELECT t.token,
             EXISTS (SELECT 1 FROM mv_search_lexicon l WHERE l.word = t.token) AS known,
             (SELECT json_agg(c ORDER BY c.similarity DESC, c.is_core DESC, c.frequency DESC, c.word)
                FROM (SELECT l.word, similarity(l.word, t.token)::float8 AS similarity, l.is_core, l.frequency
                        FROM mv_search_lexicon l
                       WHERE l.word % t.token AND similarity(l.word, t.token) >= ${CORRECTION_THRESHOLD}
                       ORDER BY similarity(l.word, t.token) DESC, l.is_core DESC, l.frequency DESC, l.word
                       LIMIT ${CORRECTION_CANDIDATES}) c) AS candidates
        FROM unnest(${tokens}::text[]) WITH ORDINALITY AS t(token, position)
       ORDER BY t.position
    `;
    return rows.map((row) => ({
      token: row.token,
      known: row.known,
      candidates: (row.candidates ?? []).map((c) => ({
        word: c.word,
        similarity: c.similarity,
        isCore: c.is_core,
        frequency: c.frequency,
      })),
    }));
  }

  async search(input: SearchInput): Promise<SearchHit[]> {
    const { normalized: q, clause, filter } = input;
    const w = this.weights;
    // Subcadenas de menos de 3 caracteres ("nc") darían coincidencias espurias de título.
    const likeQ = q.length >= MIN_TITLE_MATCH_LENGTH ? `%${escapeLike(q)}%` : null;
    const clausePrefix = clause === null ? null : `${escapeLike(clause)}.%`;

    const filters: Prisma.Sql[] = [
      filter.edition !== undefined
        ? Prisma.sql`m.edition_year = ${filter.edition}`
        : Prisma.sql`m.is_academic_base`,
    ];
    if (filter.standard !== undefined) filters.push(Prisma.sql`m.standard_code = ${filter.standard}`);
    if (filter.chapter !== undefined) filters.push(Prisma.sql`m.chapter = ${filter.chapter}`);
    if (filter.type !== undefined) {
      filters.push(Prisma.sql`m.normative_type = ${filter.type}::normative_type`);
    }
    if (filter.keyword !== undefined) {
      filters.push(Prisma.sql`m.card_id IN (
        SELECT ck.audit_card_id FROM card_keywords ck
        JOIN keywords k ON k.id = ck.keyword_id WHERE k.slug = ${filter.keyword})`);
    }

    const matchCondition =
      input.mode === "primary"
        ? Prisma.sql`(
            (${clause}::text IS NOT NULL AND (m.clause_number = ${clause} OR m.clause_number LIKE ${clausePrefix}))
            OR ${q} = ANY (m.keyword_norms)
            OR ${q} = ANY (m.alias_norms)
            OR m.title_norm LIKE ${likeQ}
            OR m.clause_title_norm LIKE ${likeQ}
            OR m.title_document @@ tsq.query
            OR m.keyword_document @@ tsq.query
            OR m.document @@ tsq.query
          )`
        : Prisma.sql`(cardinality(${input.fuzzyTokens ?? []}::text[]) > 0
            AND NOT EXISTS (
              SELECT 1 FROM unnest(${input.fuzzyTokens ?? []}::text[]) AS ft(word)
               WHERE word_similarity(ft.word, m.search_text) < ${FUZZY_TOKEN_THRESHOLD}
            ))`;

    // En el respaldo por trigramas, la cercanía al título pesa más que al contenido.
    const fuzzyBoost =
      input.mode === "fuzzy" ? Prisma.sql`${w.titleSimilarity} * title_word_similarity` : Prisma.sql`0`;

    const rows = await this.db.$queryRaw<RawHit[]>`
      WITH tsq AS (SELECT websearch_to_tsquery('es_unaccent', ${q}) AS query),
      scored AS (
        SELECT
          m.card_id,
          m.sort_key,
          m.standard_code,
          m.edition_id,
          m.clause_number,
          (${clause}::text IS NOT NULL AND m.clause_number = ${clause}) AS exact_clause,
          (${clause}::text IS NOT NULL AND m.clause_number LIKE ${clausePrefix}) AS clause_prefix,
          (m.title_norm = ${q} OR m.clause_title_norm = ${q}) AS exact_title,
          (${q} = ANY (m.keyword_norms)) AS exact_keyword,
          (m.title_norm LIKE ${likeQ} OR m.clause_title_norm LIKE ${likeQ}
            OR (numnode(tsq.query) > 0 AND m.title_document @@ tsq.query)) AS title_match,
          (${q} = ANY (m.alias_norms)) AS synonym,
          (numnode(tsq.query) > 0 AND m.keyword_document @@ tsq.query) AS keyword_partial,
          (m.document @@ tsq.query) AS full_text,
          ts_rank_cd(${TS_RANK_WEIGHTS}::float4[], m.document, tsq.query) AS fts_rank,
          similarity(${q}, m.title_norm) AS title_similarity,
          word_similarity(${q}, m.title_norm) AS title_word_similarity,
          word_similarity(${q}, m.search_text) AS similarity
        FROM mv_card_search m, tsq
        WHERE ${Prisma.join(filters, " AND ")} AND ${matchCondition}
      ),
      base AS (
        SELECT s.*,
          (
            CASE WHEN exact_clause THEN ${w.exactClause} ELSE 0 END
            + CASE WHEN clause_prefix THEN ${w.clausePrefix} ELSE 0 END
            + CASE WHEN exact_title THEN ${w.exactTitle} ELSE 0 END
            + CASE WHEN exact_keyword THEN ${w.exactKeyword} ELSE 0 END
            + CASE WHEN title_match THEN ${w.title} ELSE 0 END
            + CASE WHEN synonym THEN ${w.synonym} ELSE 0 END
            + CASE WHEN keyword_partial THEN ${w.keywordPartial} ELSE 0 END
            + ${w.ftsRank} * fts_rank
            + ${w.titleSimilarity} * title_similarity
            + ${w.trigram} * similarity
            + ${fuzzyBoost}
          )::float8 AS base_score
        FROM scored s
      ),
      ranked AS (
        -- Preferencia por el punto de auditoría más específico: una ficha de numeral general
        -- (8.5) con la misma palabra clave exacta que una ficha de un subnumeral suyo (8.5.2)
        -- queda justo debajo de esa ficha, salvo que su propio título coincida exactamente.
        SELECT b.*,
          (SELECT max(child.base_score) FROM base child
            WHERE ${w.parentWithSpecificChild} > 0
              AND b.exact_keyword AND NOT b.exact_title
              AND child.exact_keyword
              AND child.edition_id = b.edition_id
              AND child.clause_number LIKE b.clause_number || '.%') AS best_child_score
        FROM base b
      )
      SELECT
        card_id::text AS card_id,
        (CASE WHEN best_child_score IS NOT NULL AND base_score >= best_child_score
              THEN best_child_score - 0.01 ELSE base_score END)::float8 AS score,
        exact_clause, clause_prefix, exact_keyword, title_match, synonym, full_text,
        count(*) OVER () AS total
      FROM ranked
      ORDER BY score DESC, standard_code, sort_key
      LIMIT ${input.take} OFFSET ${input.skip}
    `;

    return rows.map((row) => ({
      cardId: row.card_id,
      score: Math.round(row.score * 100) / 100,
      exactClause: row.exact_clause,
      clausePrefix: row.clause_prefix,
      exactKeyword: row.exact_keyword,
      titleMatch: row.title_match,
      synonym: row.synonym,
      fullText: row.full_text,
      total: Number(row.total),
    }));
  }
}

export const MIN_TITLE_MATCH_LENGTH = 3;

/** Escapa los comodines de LIKE para que la entrada del usuario se trate como texto literal. */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}
