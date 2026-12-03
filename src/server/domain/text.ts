/**
 * Reglas puras de texto. Deben producir lo mismo que `f_normalize` en PostgreSQL
 * (minúsculas + unaccent) para que las comparaciones exactas coincidan.
 */
export const MAX_QUERY_LENGTH = 100;

/** Numeral de una norma: 8, 8.5, 8.5.6 o con prefijo de anexo (A.6). ADR-0004. */
export const CLAUSE_PATTERN = /^(?:[A-Z]\.)?\d+(?:\.\d+)*$/;

// Caracteres de control (se eliminan a propósito de la consulta).
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/g;
const DIACRITICS = /\p{M}/gu;

export function normalizeText(input: string): string {
  return input
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .replace(CONTROL_CHARS, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_QUERY_LENGTH);
}

/** Devuelve el numeral normalizado si la consulta es solo un numeral; si no, null. */
export function detectClauseQuery(input: string): string | null {
  const trimmed = input.trim();
  if (trimmed.length === 0 || trimmed.length > 20) return null;
  const candidate = /^[a-z]\./.test(trimmed)
    ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1)
    : trimmed;
  return CLAUSE_PATTERN.test(candidate) ? candidate : null;
}

/** Código de norma por número publicado (ISO 9001, ISO 19011, ISO/IEC/IEEE 90003). */
export const STANDARD_BY_NUMBER: Record<string, string> = {
  "9001": "iso-9001",
  "19011": "iso-19011",
  "90003": "iso-iec-ieee-90003",
};

// «ISO 90003 8.6», «iso/iec/ieee 90003 7.5.3», «ISO 9001:2015 8.5.2», «19011 6.4.9».
const SCOPED_CLAUSE =
  /^(?:iso(?:\s*\/\s*iec)?(?:\s*\/\s*ieee)?\s*)?(9001|19011|90003)(?:\s*:\s*(\d{4}))?\s+((?:[a-z]\.)?\d+(?:\.\d+)*)$/i;

export interface ScopedClause {
  standard: string;
  edition: number | null;
  clause: string;
}

/**
 * Reconoce una consulta «norma + numeral» y la separa en filtro de norma (y edición, si se
 * escribió) y numeral. Devuelve null si la consulta no tiene esa forma.
 */
export function parseScopedClause(input: string): ScopedClause | null {
  const trimmed = input.trim().replace(/\s+/g, " ");
  if (trimmed.length === 0 || trimmed.length > 40) return null;
  const match = SCOPED_CLAUSE.exec(trimmed);
  if (!match) return null;
  const clause = detectClauseQuery(match[3] ?? "");
  const standard = STANDARD_BY_NUMBER[match[1] ?? ""];
  if (!clause || !standard) return null;
  return { standard, edition: match[2] ? Number(match[2]) : null, clause };
}

/** Palabras de una consulta normalizada (para la corrección ortográfica). */
export function queryTokens(normalized: string): string[] {
  return normalized.split(/[^a-z0-9]+/).filter((token) => token.length > 0);
}

/** Clave de orden natural: "8.10" → "0008.0010", "A.6" → "A.0006". */
export function clauseSortKey(clauseNumber: string): string {
  if (!CLAUSE_PATTERN.test(clauseNumber)) {
    throw new Error(`Numeral inválido: "${clauseNumber}"`);
  }
  const annex = /^[A-Z]\./.test(clauseNumber) ? clauseNumber.slice(0, 2) : "";
  const numbers = clauseNumber.slice(annex.length).split(".");
  return annex + numbers.map((part) => part.padStart(4, "0")).join(".");
}

export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(DIACRITICS, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
