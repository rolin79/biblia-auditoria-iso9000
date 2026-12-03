import type { ContentBundle } from "@/schemas/content";
import { normalizeText } from "@/server/domain/text";

/**
 * Reglas de contenido que cruzan archivos (ver docs/normative-validation.md).
 * Función pura: el seed y `content:validate` la usan igual; se prueba sin BD.
 *
 * - `errors`: bloquean el seed (datos incoherentes o que la BD rechazaría).
 * - `releaseErrors`: metas de entrega (45 palabras indexadas, cada una con una ficha
 *   publicada). Solo bloquean con `--release`, porque mientras se redactan los lotes es
 *   normal que falten.
 */
export const INDEXED_KEYWORDS_TARGET = 45;
export const INDEXED_KEYWORDS_MAX = 50;
export const PUBLISHED_CARDS_TARGET = { min: 75, max: 100 } as const;
/** Meta editorial interna del equipo (no es una exigencia del instructor ni de la BD). */
export const PROCEDURE_EDITORIAL = { min: 180, max: 350 } as const;
/** Técnicas que actúan sobre sistemas, datos o terceros: el procedimiento debe pedir autorización. */
export const INTRUSIVE_TECHNIQUES: ReadonlySet<string> = new Set(["re-ejecucion", "caat", "confirmacion-externa"]);

/**
 * Fuentes que pueden confirmar un numeral y su título: el índice oficial en ISO OBP o una
 * adopción nacional idéntica (IDT, traducción oficial), como la NTC-ISO de ICONTEC, o la
 * vista previa oficial de un coeditor (p. ej., el índice que publica IEC; ADR-0011).
 */
export const NUMERAL_SOURCE_TYPES: ReadonlySet<string> = new Set([
  "official_obp_toc",
  "official_national_standard",
  "official_publisher_preview",
]);

export interface ContentReport {
  errors: string[];
  releaseErrors: string[];
  warnings: string[];
  coverage: {
    cardsByStatus: Record<string, number>;
    cardsByStandard: Record<string, Record<string, number>>;
    indexedKeywords: number;
    keywordsWithoutPublishedCard: string[];
    chaptersWithCards: Record<string, number[]>;
  };
}

const editionKey = (standard: string, edition: number) => `${standard}:${edition}`;
const clauseKey = (standard: string, edition: number, number: string) =>
  `${standard}:${edition}:${number}`;

function duplicates(values: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

export function validateContent(bundle: ContentBundle): ContentReport {
  const errors: string[] = [];
  const releaseErrors: string[] = [];
  const warnings: string[] = [];

  // --- Normas y ediciones -------------------------------------------------------------
  const standardTypes = new Map(bundle.standards.map((s) => [s.code, s.normativeType]));
  for (const code of duplicates(bundle.standards.map((s) => s.code))) {
    errors.push(`standards: código repetido "${code}"`);
  }
  const editions = new Set<string>();
  for (const standard of bundle.standards) {
    for (const year of duplicates(standard.editions.map((e) => String(e.year)))) {
      errors.push(`standards: ${standard.code} repite la edición ${year}`);
    }
    const bases = standard.editions.filter((e) => e.isAcademicBase).length;
    if (bases !== 1) {
      errors.push(`standards: ${standard.code} debe tener exactamente una edición base académica (tiene ${bases})`);
    }
    for (const edition of standard.editions) editions.add(editionKey(standard.code, edition.year));
  }

  // --- Fuentes ----------------------------------------------------------------------
  const sourcesByUrl = new Map(bundle.sources.map((s) => [s.url, s]));
  for (const url of duplicates(bundle.sources.map((s) => s.url))) {
    errors.push(`sources: URL repetida ${url}`);
  }

  // --- Numerales --------------------------------------------------------------------
  const clauses = new Set<string>();
  for (const clause of bundle.clauses) {
    const where = `clauses: ${clause.standard}:${clause.edition} ${clause.number}`;
    if (!editions.has(editionKey(clause.standard, clause.edition))) {
      errors.push(`${where} — la edición no existe en standards.json`);
    }
    if (!sourcesByUrl.has(clause.sourceUrl)) {
      errors.push(`${where} — la fuente ${clause.sourceUrl} no existe en sources.json`);
    }
    const key = clauseKey(clause.standard, clause.edition, clause.number);
    if (clauses.has(key)) errors.push(`${where} — numeral repetido en la misma edición`);
    clauses.add(key);
  }

  // --- Técnicas y palabras clave ----------------------------------------------------
  const techniques = new Set(bundle.techniques.map((t) => t.slug));
  for (const slug of duplicates(bundle.techniques.map((t) => t.slug))) {
    errors.push(`techniques: slug repetido "${slug}"`);
  }
  for (const name of duplicates(bundle.techniques.map((t) => normalizeText(t.name)))) {
    errors.push(`techniques: nombre repetido "${name}"`);
  }

  const keywords = new Map(bundle.keywords.map((k) => [k.slug, k]));
  for (const slug of duplicates(bundle.keywords.map((k) => k.slug))) {
    errors.push(`keywords: slug repetido "${slug}"`);
  }
  // Un término normalizado (nombre o sinónimo) solo puede apuntar a una palabra.
  const terms = new Map<string, string>();
  for (const keyword of bundle.keywords) {
    for (const term of [keyword.name, ...keyword.aliases]) {
      const normalized = normalizeText(term);
      const owner = terms.get(normalized);
      if (owner) {
        errors.push(`keywords: el término "${term}" (${keyword.slug}) ya pertenece a "${owner}"`);
      } else {
        terms.set(normalized, keyword.slug);
      }
    }
  }
  const indexed = bundle.keywords.filter((k) => k.indexed);
  if (indexed.length > INDEXED_KEYWORDS_MAX) {
    errors.push(`keywords: ${indexed.length} indexadas supera el máximo de ${INDEXED_KEYWORDS_MAX}`);
  }
  if (indexed.length !== INDEXED_KEYWORDS_TARGET) {
    releaseErrors.push(`keywords: hay ${indexed.length} indexadas; la meta es exactamente ${INDEXED_KEYWORDS_TARGET}`);
  }

  // --- Fichas -----------------------------------------------------------------------
  const cardsBySlug = new Map(bundle.auditCards.map((c) => [c.slug, c]));
  for (const slug of duplicates(bundle.auditCards.map((c) => c.slug))) {
    errors.push(`audit-cards: slug repetido "${slug}"`);
  }

  for (const card of bundle.auditCards) {
    const where = `audit-cards: ${card.slug}`;
    if (!clauses.has(clauseKey(card.standard, card.edition, card.clause))) {
      errors.push(`${where} — el numeral ${card.standard}:${card.edition} ${card.clause} no existe en clauses.json`);
    }
    for (const slug of duplicates(card.techniques)) errors.push(`${where} — técnica repetida "${slug}"`);
    for (const slug of card.techniques) {
      if (!techniques.has(slug)) errors.push(`${where} — técnica desconocida "${slug}"`);
    }
    for (const slug of duplicates(card.keywords)) errors.push(`${where} — palabra repetida "${slug}"`);
    for (const slug of card.keywords) {
      if (!keywords.has(slug)) errors.push(`${where} — palabra clave desconocida "${slug}"`);
    }
    for (const url of duplicates(card.sources.map((s) => s.url))) {
      errors.push(`${where} — fuente repetida ${url}`);
    }
    for (const source of card.sources) {
      if (!sourcesByUrl.has(source.url)) errors.push(`${where} — fuente desconocida ${source.url}`);
    }
    for (const text of duplicates(card.evidence.map(normalizeText))) {
      errors.push(`${where} — evidencia repetida "${text}"`);
    }
    // Metas editoriales y de seguridad (avisos, no errores: no sustituyen la revisión humana).
    const procedureLength = card.auditProcedure.trim().length;
    if (procedureLength < PROCEDURE_EDITORIAL.min || procedureLength > PROCEDURE_EDITORIAL.max) {
      warnings.push(
        `${where} — procedimiento de ${procedureLength} caracteres; meta editorial ${PROCEDURE_EDITORIAL.min}–${PROCEDURE_EDITORIAL.max}`,
      );
    }
    if (card.techniques.some((t) => INTRUSIVE_TECHNIQUES.has(t)) && !/autoriza/i.test(card.auditProcedure)) {
      warnings.push(`${where} — usa una técnica que toca sistemas o terceros y el procedimiento no menciona la autorización`);
    }

    // Estados (docs/normative-validation.md §4).
    const checked = card.validationStatus === "source_checked" || card.validationStatus === "verified";
    const hasNumeralSource = card.sources.some((s) =>
      NUMERAL_SOURCE_TYPES.has(sourcesByUrl.get(s.url)?.sourceType ?? "other"),
    );
    if (checked && !hasNumeralSource) {
      errors.push(
        `${where} — "${card.validationStatus}" exige al menos una fuente oficial del numeral (${[...NUMERAL_SOURCE_TYPES].join(", ")})`,
      );
    }
    const lastEvent = card.reviewHistory?.at(-1);
    if (card.validationStatus === "verified" && lastEvent && lastEvent.event !== "approved") {
      errors.push(`${where} — está "verified" pero su último evento de revisión es "${lastEvent.event}"`);
    }
    if (card.validationStatus === "verified" && lastEvent?.event === "approved" && lastEvent.at !== card.reviewedAt) {
      errors.push(`${where} — reviewedAt no coincide con la última aprobación del historial`);
    }
    const reviewed = Boolean(card.reviewedBy && card.reviewedAt);
    if (card.validationStatus === "verified" && !reviewed) {
      errors.push(`${where} — "verified" exige reviewedBy y reviewedAt (revisión humana registrada)`);
    }
    if (card.validationStatus !== "verified" && (card.reviewedBy || card.reviewedAt)) {
      warnings.push(`${where} — tiene datos de revisión pero su estado es "${card.validationStatus}"`);
    }

    // Relaciones: misma edición, sin autorreferencias ni duplicados (trigger de la BD).
    const relationKeys = new Set<string>();
    for (const relation of card.relations) {
      const target = cardsBySlug.get(relation.target);
      const key = `${relation.target}:${relation.type}`;
      if (relationKeys.has(key)) errors.push(`${where} — relación repetida con "${relation.target}"`);
      relationKeys.add(key);
      if (relation.target === card.slug) {
        errors.push(`${where} — una ficha no puede relacionarse consigo misma`);
      } else if (!target) {
        errors.push(`${where} — relación con una ficha inexistente "${relation.target}"`);
      } else if (target.standard !== card.standard || target.edition !== card.edition) {
        errors.push(`${where} — relación con "${relation.target}" de otra edición (ADR-0001: no se mezclan ediciones)`);
      }
    }
  }

  // --- Actualizaciones normativas ---------------------------------------------------
  for (const update of bundle.normativeUpdates) {
    const where = `normative-updates: "${update.title}"`;
    if (!editions.has(editionKey(update.standard, update.edition))) {
      errors.push(`${where} — la edición ${update.standard}:${update.edition} no existe`);
    }
    if (!sourcesByUrl.has(update.sourceUrl)) errors.push(`${where} — fuente desconocida ${update.sourceUrl}`);
  }
  for (const title of duplicates(bundle.normativeUpdates.map((u) => `${u.standard}:${u.edition}:${u.title}`))) {
    errors.push(`normative-updates: título repetido en la misma edición (${title})`);
  }

  // --- Coherencia de naturaleza: la ficha hereda la de su norma -----------------------
  for (const card of bundle.auditCards) {
    if (!standardTypes.has(card.standard)) {
      errors.push(`audit-cards: ${card.slug} — la norma ${card.standard} no existe en standards.json`);
    }
  }

  // --- Cobertura (informe) ----------------------------------------------------------
  const cardsByStatus: Record<string, number> = {};
  const cardsByStandard: Record<string, Record<string, number>> = {};
  const chapterSets: Record<string, Set<number>> = {};
  const publishedKeywords = new Set<string>();
  for (const card of bundle.auditCards) {
    cardsByStatus[card.validationStatus] = (cardsByStatus[card.validationStatus] ?? 0) + 1;
    const byStandard = (cardsByStandard[editionKey(card.standard, card.edition)] ??= {});
    byStandard[card.validationStatus] = (byStandard[card.validationStatus] ?? 0) + 1;
    const chapter = Number.parseInt(card.clause, 10);
    if (!Number.isNaN(chapter)) {
      (chapterSets[editionKey(card.standard, card.edition)] ??= new Set()).add(chapter);
    }
    if (card.validationStatus === "verified") card.keywords.forEach((k) => publishedKeywords.add(k));
  }
  const keywordsWithoutPublishedCard = indexed
    .filter((k) => !publishedKeywords.has(k.slug))
    .map((k) => k.slug);
  if (keywordsWithoutPublishedCard.length > 0) {
    releaseErrors.push(
      `keywords: ${keywordsWithoutPublishedCard.length} indexadas sin ninguna ficha publicada (verified)`,
    );
  }
  const published = cardsByStatus["verified"] ?? 0;
  if (published < PUBLISHED_CARDS_TARGET.min) {
    warnings.push(
      `audit-cards: ${published} publicadas; la meta es entre ${PUBLISHED_CARDS_TARGET.min} y ${PUBLISHED_CARDS_TARGET.max} (sin fichas de relleno)`,
    );
  }

  const chaptersWithCards = Object.fromEntries(
    Object.entries(chapterSets).map(([key, set]) => [key, [...set].sort((a, b) => a - b)]),
  );

  return {
    errors,
    releaseErrors,
    warnings,
    coverage: {
      cardsByStatus,
      cardsByStandard,
      indexedKeywords: indexed.length,
      keywordsWithoutPublishedCard,
      chaptersWithCards,
    },
  };
}
