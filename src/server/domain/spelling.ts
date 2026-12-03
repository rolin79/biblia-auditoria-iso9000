/**
 * Corrección ortográfica palabra por palabra (docs/buscador-nota-tecnica.md).
 *
 * pg_trgm propone candidatas parecidas del vocabulario de las fichas publicadas, pero la
 * similitud por trigramas sola acepta correcciones falsas («acreditacion» → «aceptacion»,
 * «microservicios» → «servicios»). Por eso una candidata solo se acepta si además está a una
 * distancia de edición pequeña (Damerau-Levenshtein restringida: inserción, borrado,
 * sustitución o transposición de letras vecinas). Así se corrigen los errores de digitación
 * reales («trasabilidad», «sotfware», «satisfacsion») sin «traducir» palabras ajenas al catálogo.
 */

export interface CorrectionCandidate {
  word: string;
  similarity: number;
  isCore: boolean;
  frequency: number;
}

/** Distancia máxima aceptada según la longitud de la palabra escrita. */
export function maxEditDistance(length: number): number {
  return length >= 9 ? 2 : 1;
}

/** Distancia Damerau-Levenshtein restringida (alineación óptima de cadenas). */
export function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const d: number[][] = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i < rows; i += 1) d[i]![0] = i;
  for (let j = 0; j < cols; j += 1) d[0]![j] = j;
  for (let i = 1; i < rows; i += 1) {
    for (let j = 1; j < cols; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(d[i - 1]![j]! + 1, d[i]![j - 1]! + 1, d[i - 1]![j - 1]! + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, d[i - 2]![j - 2]! + 1);
      }
      d[i]![j] = value;
    }
  }
  return d[a.length]![b.length]!;
}

/**
 * Elige la corrección de una palabra desconocida, o null si ninguna candidata es aceptable.
 * Orden: menor distancia de edición, mayor similitud, palabra de título o índice, mayor
 * frecuencia y, por último, orden alfabético (resultado determinista).
 */
export function chooseCorrection(token: string, candidates: CorrectionCandidate[]): string | null {
  const limit = maxEditDistance(token.length);
  const accepted = candidates
    .filter((c) => c.word !== token)
    .map((c) => ({ ...c, distance: editDistance(token, c.word) }))
    .filter((c) => c.distance <= limit)
    .sort(
      (x, y) =>
        x.distance - y.distance ||
        y.similarity - x.similarity ||
        Number(y.isCore) - Number(x.isCore) ||
        y.frequency - x.frequency ||
        x.word.localeCompare(y.word),
    );
  return accepted[0]?.word ?? null;
}

/** Palabras significativas para la búsqueda aproximada: 4 o más letras y no solo dígitos. */
export function significantTokens(tokens: string[]): string[] {
  return [...new Set(tokens.filter((t) => t.length >= 4 && !/^\d+$/.test(t)))];
}
