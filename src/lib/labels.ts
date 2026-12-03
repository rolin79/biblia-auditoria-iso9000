import type { EditionStatusDto, MatchReason, NormativeTypeDto } from "@/server/dto";

/** Textos de la UI (español de Colombia) para los valores del dominio. */
export const NORMATIVE_TYPE_LABEL: Record<NormativeTypeDto, string> = {
  requirement: "Requisito",
  guideline: "Directriz",
  guidance: "Orientación",
};

export const EDITION_STATUS_LABEL: Record<EditionStatusDto, string> = {
  current: "Vigente",
  superseded: "Sustituida",
  withdrawn: "Retirada",
};

/** El sello de edición usa texto y color (nunca solo color). */
export const EDITION_STATUS_CLASS: Record<EditionStatusDto, string> = {
  current:
    "border-emerald-700/30 bg-emerald-50 text-emerald-800 dark:border-emerald-400/30 dark:bg-emerald-950 dark:text-emerald-200",
  superseded:
    "border-amber-700/30 bg-amber-50 text-amber-900 dark:border-amber-400/30 dark:bg-amber-950 dark:text-amber-200",
  withdrawn:
    "border-red-700/30 bg-red-50 text-red-800 dark:border-red-400/30 dark:bg-red-950 dark:text-red-200",
};

export const MATCH_REASON_LABEL: Record<MatchReason, string> = {
  exact_clause: "Numeral exacto",
  clause_prefix: "Numeral",
  exact_keyword: "Palabra clave",
  title: "Título",
  synonym: "Sinónimo",
  full_text: "Texto",
  fuzzy: "Aproximado",
};

export const STANDARD_OPTIONS = [
  { code: "iso-9001", label: "ISO 9001" },
  { code: "iso-19011", label: "ISO 19011" },
  { code: "iso-iec-ieee-90003", label: "ISO/IEC/IEEE 90003" },
] as const;

/** Grupos del índice de palabras clave (columna `keywords.domain`). */
export const KEYWORD_DOMAIN_LABEL: Record<string, string> = {
  "9001": "ISO 9001 · Sistema de gestión de la calidad",
  "19011": "ISO 19011 · Auditoría de sistemas de gestión",
  "90003": "ISO/IEC/IEEE 90003 · Ingeniería de software",
  transversal: "Transversales",
};

export const KEYWORD_DOMAIN_ORDER = ["9001", "19011", "90003", "transversal"] as const;

const dateFormatter = new Intl.DateTimeFormat("es-CO", {
  year: "numeric",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** Formatea una fecha ISO (`YYYY-MM-DD`) en español sin depender de la zona del servidor. */
export function formatDate(iso: string | null): string {
  if (!iso) return "Sin fecha";
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(date.getTime()) ? "Sin fecha" : dateFormatter.format(date);
}

const numberFormatter = new Intl.NumberFormat("es-CO");

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}
