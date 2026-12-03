import { z } from "zod";
import { CARD_LIMITS } from "@/server/domain/publication";
import { CLAUSE_PATTERN } from "@/server/domain/text";
import { NORMATIVE_TYPES, STANDARD_CODES } from "./api";

/**
 * Esquemas Zod de los archivos de `data/` (ver docs/normative-validation.md).
 * Validan la forma de cada archivo. Las reglas que cruzan archivos (referencias,
 * unicidad, ediciones) viven en `src/server/content/validate-content.ts`.
 */
z.config(z.locales.es());

const SLUG_REGEX = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const slug = z.string().max(120).regex(SLUG_REGEX, "Formato de slug inválido");
const httpsUrl = z.url({ protocol: /^https$/ }).max(500);
const isoDate = z.iso.date();
const year = z.number().int().min(1987).max(2100);
const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const VALIDATION_STATUSES = ["draft", "source_checked", "verified", "rejected"] as const;
export const EDITION_STATUSES = ["current", "superseded", "withdrawn"] as const;
export const SOURCE_TYPES = [
  "official_catalog",
  "official_obp_toc",
  "official_news",
  "official_guidance",
  "official_national_standard",
  "official_publisher_preview",
  "other",
] as const;
export const REVIEW_EVENTS = ["approved", "reopened"] as const;
export const RELATIONSHIP_TYPES = ["related", "complements", "prerequisite", "audited_with"] as const;
export const KEYWORD_DOMAINS = ["9001", "19011", "90003", "transversal"] as const;

export const editionSchema = z.strictObject({
  year,
  editionNumber: z.number().int().min(1),
  versionLabel: text(3, 60),
  /** Solo si el día exacto consta en una fuente oficial; si no, null (no se inventa). */
  publicationDate: isoDate.nullable(),
  status: z.enum(EDITION_STATUSES),
  isAcademicBase: z.boolean(),
  officialUrl: httpsUrl,
});

export const standardSchema = z.strictObject({
  code: z.enum(STANDARD_CODES),
  name: text(3, 160),
  shortName: text(3, 40),
  description: text(10, 600),
  normativeType: z.enum(NORMATIVE_TYPES),
  sortOrder: z.number().int().min(0),
  editions: z.array(editionSchema).min(1),
});

export const clauseSchema = z.strictObject({
  standard: z.enum(STANDARD_CODES),
  edition: year,
  number: z.string().max(20).regex(CLAUSE_PATTERN, "Numeral inválido"),
  /** Título breve tal como aparece en el índice oficial (cita corta, no texto normativo). */
  title: text(2, 200),
  /** URL de la fuente oficial donde se confirmó el numeral (debe existir en sources.json). */
  sourceUrl: httpsUrl,
});

export const techniqueSchema = z.strictObject({
  slug,
  name: text(3, 120),
  description: text(10, 400),
});

export const sourceSchema = z.strictObject({
  url: httpsUrl,
  title: text(3, 200),
  organization: text(2, 120),
  sourceType: z.enum(SOURCE_TYPES),
  usageBasis: text(5, 300),
  accessedAt: isoDate,
});

export const keywordSchema = z.strictObject({
  name: text(2, 80),
  slug: slug.max(80),
  domain: z.enum(KEYWORD_DOMAINS),
  indexed: z.boolean(),
  aliases: z.array(text(1, 80)).max(12),
});

export const normativeUpdateSchema = z.strictObject({
  standard: z.enum(STANDARD_CODES),
  edition: year,
  title: text(5, 200),
  summary: text(20, 400),
  publishedOn: isoDate.nullable(),
  transitionNote: text(10, 400).nullable(),
  sourceUrl: httpsUrl,
  accessedAt: isoDate,
  validationStatus: z.enum(VALIDATION_STATUSES),
  sortOrder: z.number().int().min(0),
});

export const cardSourceSchema = z.strictObject({
  url: httpsUrl,
  locator: text(2, 160).nullable(),
});

export const cardRelationSchema = z.strictObject({
  target: slug,
  type: z.enum(RELATIONSHIP_TYPES),
  justification: text(10, 300),
});

/**
 * Historial de revisión humana. Una aprobación se registra con `content:approve`; si la
 * ficha cambia después, `content:reopen` deja la aprobación sin efecto pero la conserva
 * aquí. El historial no se carga en la BD: la fuente de verdad es este archivo y git.
 */
export const reviewEventSchema = z.strictObject({
  event: z.enum(REVIEW_EVENTS),
  /** Persona que aprobó. En una reapertura es null salvo que la reabra una persona concreta. */
  by: text(3, 120).nullable(),
  at: z.iso.datetime({ offset: true }),
  reason: text(5, 300).nullable(),
});

export const auditCardSchema = z.strictObject({
  slug,
  standard: z.enum(STANDARD_CODES),
  edition: year,
  clause: z.string().max(20).regex(CLAUSE_PATTERN, "Numeral inválido"),
  title: text(5, 160),
  controlObjective: text(CARD_LIMITS.objectiveMin, CARD_LIMITS.objectiveMax),
  evidence: z.array(text(5, 300)).min(CARD_LIMITS.evidenceMin).max(CARD_LIMITS.evidenceMax),
  techniques: z.array(slug).min(1),
  auditProcedure: text(CARD_LIMITS.procedureMin, CARD_LIMITS.procedureMax),
  associatedRisk: text(CARD_LIMITS.riskMin, CARD_LIMITS.riskMax),
  keywords: z.array(slug).min(1),
  sources: z.array(cardSourceSchema).min(1),
  relations: z.array(cardRelationSchema),
  validationStatus: z.enum(VALIDATION_STATUSES),
  /** Nombre real de la persona que revisó. Nunca un valor inventado. */
  reviewedBy: text(3, 120).nullable(),
  reviewedAt: z.iso.datetime({ offset: true }).nullable(),
  reviewHistory: z.array(reviewEventSchema).optional(),
});

export const contentFiles = {
  standards: z.array(standardSchema),
  clauses: z.array(clauseSchema),
  techniques: z.array(techniqueSchema),
  sources: z.array(sourceSchema),
  keywords: z.array(keywordSchema),
  normativeUpdates: z.array(normativeUpdateSchema),
  auditCards: z.array(auditCardSchema),
} as const;

export type ContentFileName = keyof typeof contentFiles;

/** Archivo de `data/` que corresponde a cada esquema. */
export const CONTENT_FILE_PATHS: Record<ContentFileName, string> = {
  standards: "standards.json",
  clauses: "clauses.json",
  techniques: "techniques.json",
  sources: "sources.json",
  keywords: "keywords.json",
  normativeUpdates: "normative-updates.json",
  auditCards: "audit-cards.json",
};

export type StandardInput = z.infer<typeof standardSchema>;
export type ClauseInput = z.infer<typeof clauseSchema>;
export type TechniqueInput = z.infer<typeof techniqueSchema>;
export type SourceInput = z.infer<typeof sourceSchema>;
export type KeywordInput = z.infer<typeof keywordSchema>;
export type NormativeUpdateInput = z.infer<typeof normativeUpdateSchema>;
export type AuditCardInput = z.infer<typeof auditCardSchema>;

export interface ContentBundle {
  standards: StandardInput[];
  clauses: ClauseInput[];
  techniques: TechniqueInput[];
  sources: SourceInput[];
  keywords: KeywordInput[];
  normativeUpdates: NormativeUpdateInput[];
  auditCards: AuditCardInput[];
}
