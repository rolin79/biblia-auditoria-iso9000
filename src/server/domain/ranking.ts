/**
 * Pesos del ranking de búsqueda (ADR-0004; ver docs/buscador-nota-tecnica.md).
 * Se pasan como parámetros a la consulta SQL.
 *
 * La puntuación es una SUMA PONDERADA de señales, no un orden estricto por niveles:
 *   numeral exacto, título exacto, palabra clave exacta, todas las palabras en el título,
 *   sinónimo (alias), prefijo de numeral y coincidencia parcial con el índice suman su peso;
 *   la relevancia en el contenido suma ftsRank × ts_rank_cd (sin normalizar y NO acotado a 1:
 *   se han medido valores de hasta 3,7), la cercanía del título suma titleSimilarity × similitud
 *   y la similitud por trigramas suma trigram × word_similarity.
 * Como las señales se acumulan, una ficha con varias señales de menor peso puede superar a otra
 * con una sola señal de mayor peso (medido: 8 inversiones en 15.260 pares). Los pesos expresan
 * una preferencia y no se cambian sin evidencia de que mejoren los resultados.
 */
export const RANK_WEIGHTS = {
  exactClause: 1000,
  exactTitle: 800,
  exactKeyword: 700,
  title: 500,
  synonym: 350,
  clausePrefix: 300,
  keywordPartial: 200,
  ftsRank: 100,
  titleSimilarity: 60,
  trigram: 50,
  /**
   * Interruptor (> 0 activa) de la regla de especificidad: una ficha de numeral general (8.5)
   * con la misma palabra clave exacta que una ficha de un subnumeral suyo (8.5.2) recibe como
   * puntuación la de esa ficha menos 0,01, si la suya era mayor o igual; se prefiere el punto de
   * auditoría más específico. No se aplica si el título de la general coincide exactamente.
   * Esta regla PUEDE REDUCIR la puntuación de la ficha general, y por tanto puede dejarla por
   * debajo de otras fichas cuya puntuación quede entre ambos valores.
   */
  parentWithSpecificChild: 1,
} as const;

export type RankWeights = { [K in keyof typeof RANK_WEIGHTS]: number };

/** Pesos de ts_rank_cd en el orden {D, C, B, A}. */
export const TS_RANK_WEIGHTS = "{0.1,0.2,0.4,1.0}";

/** Umbral de word_similarity para el respaldo por trigramas (tolerancia a errores). */
export const TRIGRAM_THRESHOLD = 0.3;

/**
 * Respaldo aproximado (AUD-05): CADA palabra significativa de la consulta debe parecerse a
 * alguna palabra del texto de la ficha con `word_similarity` ≥ este valor. Medido el
 * 2026-12-02: los términos ajenos al catálogo llegan como máximo a 0,57 y los prefijos
 * legítimos que se escriben mientras se teclea («trazab», «hallaz», «proveed») a 0,86 o más.
 */
export const FUZZY_TOKEN_THRESHOLD = 0.7;

/**
 * Similitud mínima (pg_trgm) para que una palabra del vocabulario sea CANDIDATA a corrección.
 * La aceptación final exige además una distancia de edición pequeña (domain/spelling.ts,
 * AUD-29): la similitud sola aceptaba «acreditacion» → «aceptacion».
 */
export const CORRECTION_THRESHOLD = 0.35;

/** Candidatas por palabra que se piden al vocabulario antes de filtrar por distancia. */
export const CORRECTION_CANDIDATES = 10;

/** Las palabras más cortas no se corrigen (siglas como «NC», «SRS» o «UAT»). */
export const MIN_CORRECTION_LENGTH = 4;

/** Máximo de palabras analizadas por consulta (protege contra consultas costosas). */
export const MAX_QUERY_TOKENS = 8;
