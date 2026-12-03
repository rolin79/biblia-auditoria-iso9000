/**
 * Evidencia versionada de la corrección ortográfica (docs/buscador-nota-tecnica.md).
 *
 * 1. TYPOS: 24 errores de digitación reales y su corrección aceptada. Cada consulta debe
 *    corregirse a una de las palabras esperadas y devolver al menos un resultado. La lista se
 *    tomó de las pruebas de la auditoría interna (2026-12-02); varias correcciones ya se habían
 *    observado, así que es una REGRESIÓN, no una validación ciega. Cuando dos correcciones a la
 *    misma distancia son razonables, se aceptan ambas («requisitso» → «requisito» o «requisitos»).
 *
 * 2. FORBIDDEN: correcciones que NO deben aplicarse (palabras válidas ajenas al vocabulario que la
 *    similitud por trigramas «traducía» a otra palabra). No se impone el estado vacío: si la
 *    consulta original tiene resultados pertinentes, pueden mostrarse; lo que se prohíbe es que
 *    la consulta usada sea la corrección indicada.
 */
export interface TypoCase {
  q: string;
  expected: string[];
}

export const TYPOS: TypoCase[] = [
  { q: "trasabilidad", expected: ["trazabilidad"] },
  { q: "hallasgos", expected: ["hallazgos"] },
  { q: "sofware", expected: ["software"] },
  { q: "vesiones", expected: ["versiones"] },
  { q: "provedores", expected: ["proveedores"] },
  { q: "evidensia", expected: ["evidencia"] },
  { q: "defetos", expected: ["defectos"] },
  { q: "calida", expected: ["calidad"] },
  { q: "sotfware", expected: ["software"] },
  { q: "competensia", expected: ["competencia"] },
  { q: "confidencialiad", expected: ["confidencialidad"] },
  { q: "indepedencia", expected: ["independencia"] },
  { q: "liderasgo", expected: ["liderazgo"] },
  { q: "satisfacion", expected: ["satisfaccion"] },
  { q: "satisfacsion", expected: ["satisfaccion"] },
  { q: "clinte", expected: ["cliente"] },
  { q: "revicion", expected: ["revision"] },
  { q: "direcion", expected: ["direccion"] },
  { q: "internna", expected: ["interna"] },
  { q: "auditoira", expected: ["auditoria"] },
  { q: "verificacon", expected: ["verificacion"] },
  { q: "validasion", expected: ["validacion"] },
  { q: "requisitso", expected: ["requisito", "requisitos"] },
  { q: "documentasion", expected: ["documentacion"] },
];

export interface ForbiddenCase {
  q: string;
  /** Palabra a la que NO debe corregirse la consulta. */
  forbidden: string;
}

export const FORBIDDEN: ForbiddenCase[] = [
  { q: "ciberseguridad", forbidden: "seguridad" },
  { q: "microservicios", forbidden: "servicios" },
  { q: "acreditacion", forbidden: "aceptacion" },
  { q: "encriptacion", forbidden: "aceptacion" },
];
