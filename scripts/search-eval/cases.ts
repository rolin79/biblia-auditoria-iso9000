/**
 * Conjunto de calibración del buscador (docs/buscador-nota-tecnica.md).
 *
 * Cada ficha se identifica como "<norma>:<numeral>" (9001, 19011 o 90003).
 * - `top1`: respuestas aceptadas en la posición 1.
 * - `relevant`: fichas pertinentes (para Top-3 y MRR). Si se omite, es igual a `top1`.
 * - `ambiguous`: hay varias respuestas técnicamente válidas; se excluye del Top-1 "no ambiguo".
 * - `empty`: se espera cero resultados (estado vacío informativo).
 *
 * Las 45 palabras clave del índice se añaden en el ejecutor: su respuesta correcta es
 * cualquiera de las fichas etiquetadas con esa palabra en data/audit-cards.json.
 */
export type Category =
  | "obligatoria"
  | "palabra-clave"
  | "ortografia"
  | "sigla-sinonimo"
  | "numeral"
  | "normalizacion"
  | "plural-singular"
  | "varias-palabras"
  | "vacia"
  // Conjunto independiente (holdout.ts) y de negativos (negatives.ts).
  | "tema"
  | "varios-errores"
  | "numeral-filtro"
  | "desconocida"
  | "negativo";

export interface EvalCase {
  q: string;
  category: Category;
  /** Filtros de la consulta (norma, capítulo…), como en la API. */
  filters?: Record<string, string | number>;
  top1?: string[];
  relevant?: string[];
  ambiguous?: boolean;
  empty?: boolean;
  note?: string;
}

export const CASES: EvalCase[] = [
  // --- Casos obligatorios de la orden (sección 6) ---
  { q: "Trazabilidad", category: "obligatoria", top1: ["9001:8.5.2"], relevant: ["9001:8.5.2", "9001:8.5", "9001:7.1.5", "9001:8.5.4", "90003:8.2"] },
  { q: "Trasabilidad", category: "obligatoria", top1: ["9001:8.5.2"], relevant: ["9001:8.5.2", "9001:8.5", "9001:7.1.5", "9001:8.5.4", "90003:8.2"] },
  {
    q: "No conformidades", category: "obligatoria", ambiguous: true,
    top1: ["9001:8.7", "9001:10.2"], relevant: ["9001:8.7", "9001:10.2", "90003:10.2", "90003:8.7"],
    note: "8.7 (salidas no conformes) y 10.2 (no conformidad y acción correctiva) son ambas válidas.",
  },
  {
    q: "Acción correctiva", category: "obligatoria", ambiguous: true,
    top1: ["9001:10.2", "90003:10.2"], relevant: ["9001:10.2", "90003:10.2"],
    note: "Mismo tema en 9001 (requisito) y 90003 (orientación para software).",
  },
  {
    q: "Evidencia de auditoría", category: "obligatoria", ambiguous: true,
    top1: ["19011:6.4.7"], relevant: ["19011:6.4.7", "19011:6.4"],
    note: "La orden espera 6.4.7; 6.4 también trata la evidencia (su título la nombra).",
  },
  { q: "Hallazgos", category: "obligatoria", top1: ["19011:6.4.8"], relevant: ["19011:6.4.8", "19011:6.4", "19011:6.5", "19011:6.7", "9001:9.2"] },
  { q: "Conclusiones de auditoría", category: "obligatoria", top1: ["19011:6.4.9"], relevant: ["19011:6.4.9", "19011:6.4", "19011:6.5"] },
  { q: "Principios de auditoría", category: "obligatoria", top1: ["19011:4"] },
  { q: "Control de versiones", category: "obligatoria", top1: ["90003:7.5.3"], relevant: ["90003:7.5.3", "9001:7.5.3", "9001:7.5"] },
  { q: "Liberación de software", category: "obligatoria", top1: ["90003:8.6"], relevant: ["90003:8.6", "9001:8.6"] },
  { q: "Pruebas de software", category: "obligatoria", top1: ["90003:8.3.4"], relevant: ["90003:8.3.4", "90003:8.6"] },
  { q: "Satisfaccion del cliente", category: "obligatoria", top1: ["9001:9.1.2"], relevant: ["9001:9.1.2", "9001:8.2", "9001:8.2.1", "9001:8.5.5"] },
  { q: "8.5.6", category: "obligatoria", ambiguous: true, top1: ["9001:8.5.6", "90003:8.5.6"], relevant: ["9001:8.5.6", "90003:8.5.6"], note: "El numeral existe en 9001 y en 90003." },
  { q: "ISO 90003 8.6", category: "obligatoria", top1: ["90003:8.6"] },
  { q: "ISO 19011 7.4", category: "obligatoria", top1: ["19011:7.4"] },
  { q: "zxqv plmokn", category: "obligatoria", empty: true },

  // --- Errores ortográficos razonables ---
  { q: "satisfacion del cliente", category: "ortografia", top1: ["9001:9.1.2"], relevant: ["9001:9.1.2", "9001:8.2", "9001:8.2.1", "9001:8.5.5"] },
  { q: "hallasgos", category: "ortografia", top1: ["19011:6.4.8"], relevant: ["19011:6.4.8", "19011:6.4", "19011:6.5", "19011:6.7", "9001:9.2"] },
  { q: "evidensia de auditoria", category: "ortografia", ambiguous: true, top1: ["19011:6.4.7"], relevant: ["19011:6.4.7", "19011:6.4"] },
  { q: "liberacion de sofware", category: "ortografia", top1: ["90003:8.6"], relevant: ["90003:8.6", "9001:8.6"] },
  { q: "pruebas de sofware", category: "ortografia", top1: ["90003:8.3.4"], relevant: ["90003:8.3.4", "90003:8.6"] },
  { q: "control de vesiones", category: "ortografia", top1: ["90003:7.5.3"], relevant: ["90003:7.5.3", "9001:7.5.3", "9001:7.5"] },
  { q: "liderasgo", category: "ortografia", top1: ["9001:5.1"], relevant: ["9001:5.1", "9001:9.3"] },
  { q: "provedores externos", category: "ortografia", top1: ["9001:8.4"], relevant: ["9001:8.4", "9001:8.4.2", "90003:8.4"] },
  { q: "confidencialiad", category: "ortografia", top1: ["19011:4", "19011:6.6"] },
  { q: "indepedencia", category: "ortografia", top1: ["19011:4"] },
  { q: "politica de calida", category: "ortografia", top1: ["9001:5.2"] },
  { q: "requisitos de sotfware", category: "ortografia", top1: ["90003:8.2"] },
  { q: "mantenimiento de sofware", category: "ortografia", top1: ["90003:8.5.5"], relevant: ["90003:8.5.5", "9001:8.5.5"] },
  { q: "gestion de defetos", category: "ortografia", top1: ["90003:8.7"], relevant: ["90003:8.7", "90003:10.2"] },
  { q: "competensia del auditor", category: "ortografia", top1: ["19011:7.2"], relevant: ["19011:7.2", "19011:7.3", "19011:7.4", "19011:7.5", "19011:7.6"] },
  { q: "mejora continüa", category: "ortografia", top1: ["9001:10.3"], relevant: ["9001:10.3", "90003:10.3", "9001:10.1", "9001:9.3", "9001:9.1.3", "19011:5.7"] },
  { q: "muestro", category: "ortografia", top1: ["19011:6.4", "19011:6.4.7"] },

  // --- Singular y plural ---
  { q: "no conformidad", category: "plural-singular", ambiguous: true, top1: ["9001:8.7", "9001:10.2"], relevant: ["9001:8.7", "9001:10.2", "90003:10.2", "90003:8.7"] },
  { q: "acciones correctivas", category: "plural-singular", ambiguous: true, top1: ["9001:10.2", "90003:10.2"] },
  { q: "principio de auditoria", category: "plural-singular", top1: ["19011:4"] },
  { q: "hallazgo", category: "plural-singular", top1: ["19011:6.4.8"], relevant: ["19011:6.4.8", "19011:6.4", "19011:6.5", "19011:6.7", "9001:9.2"] },
  { q: "requisito de software", category: "plural-singular", top1: ["90003:8.2"] },
  { q: "riesgo y oportunidad", category: "plural-singular", ambiguous: true, top1: ["9001:6.1", "19011:5.3", "90003:6.1"] },

  // --- Siglas y sinónimos controlados ---
  { q: "NC", category: "sigla-sinonimo", ambiguous: true, top1: ["9001:8.7", "9001:10.2", "90003:10.2", "90003:8.7"] },
  { q: "DOFA", category: "sigla-sinonimo", top1: ["9001:4.1"] },
  { q: "PHVA", category: "sigla-sinonimo", ambiguous: true, top1: ["9001:10.3", "9001:10.1", "9001:9.3", "9001:9.1.3", "19011:5.7", "90003:10.3"] },
  { q: "SRS", category: "sigla-sinonimo", top1: ["90003:8.2"] },
  { q: "UAT", category: "sigla-sinonimo", ambiguous: true, top1: ["90003:8.3.4", "9001:8.3", "9001:8.3.4", "9001:8.3.2"] },
  { q: "SCM", category: "sigla-sinonimo", top1: ["90003:8.5", "90003:8.5.6"] },
  { q: "git", category: "sigla-sinonimo", top1: ["90003:7.5.3", "9001:7.5", "9001:7.5.3"] },
  { q: "PQRS", category: "sigla-sinonimo", ambiguous: true, top1: ["9001:9.1.2", "9001:8.2", "9001:8.2.1", "9001:8.5.5"] },
  { q: "bugs", category: "sigla-sinonimo", top1: ["90003:8.7", "90003:10.2"] },
  { q: "release", category: "sigla-sinonimo", top1: ["90003:8.6", "9001:8.6"] },
  { q: "testing", category: "sigla-sinonimo", top1: ["90003:8.3.4", "90003:8.6"] },
  { q: "dictamen", category: "sigla-sinonimo", top1: ["19011:6.4.9", "19011:6.4", "19011:6.5"] },

  // --- Numerales completos ---
  { q: "8.6", category: "numeral", ambiguous: true, top1: ["9001:8.6", "90003:8.6"] },
  { q: "6.4.8", category: "numeral", top1: ["19011:6.4.8"] },
  { q: "10.2", category: "numeral", ambiguous: true, top1: ["9001:10.2", "90003:10.2"] },
  { q: "iso 9001 10.2", category: "numeral", top1: ["9001:10.2"] },
  { q: "ISO/IEC/IEEE 90003 7.5.3", category: "numeral", top1: ["90003:7.5.3"] },
  { q: "ISO 9001:2015 8.5.2", category: "numeral", top1: ["9001:8.5.2"] },
  { q: "19011 6.4.9", category: "numeral", top1: ["19011:6.4.9"] },

  // --- Normalización (mayúsculas, tildes, espacios) ---
  { q: "  TRAZABILIDAD  ", category: "normalizacion", top1: ["9001:8.5.2"], relevant: ["9001:8.5.2", "9001:8.5", "9001:7.1.5", "9001:8.5.4", "90003:8.2"] },
  { q: "control   de   cambios", category: "normalizacion", ambiguous: true, top1: ["9001:6.3", "9001:8.5.6", "90003:8.5.6", "9001:8.3.6", "90003:8.3.6"] },
  { q: "INFORMACIÓN DOCUMENTADA", category: "normalizacion", top1: ["9001:7.5"], relevant: ["9001:7.5", "9001:7.5.3"] },
  { q: "auditoria interna", category: "normalizacion", top1: ["9001:9.2"], relevant: ["9001:9.2", "90003:9.2"] },

  // --- Varias palabras (temas que no son palabra clave exacta) ---
  { q: "revisión por la dirección", category: "varias-palabras", top1: ["9001:9.3"] },
  { q: "propiedad del cliente", category: "varias-palabras", top1: ["9001:8.5.3"] },
  { q: "infraestructura", category: "varias-palabras", ambiguous: true, top1: ["9001:7.1.3", "90003:7.1.3"] },
  { q: "calibración", category: "varias-palabras", top1: ["9001:7.1.5"] },
  { q: "evaluación del auditor", category: "varias-palabras", ambiguous: true, top1: ["19011:7.3", "19011:7.4", "19011:7.5"] },
  { q: "plan de auditoria", category: "varias-palabras", top1: ["19011:6.3"] },
  { q: "preservación", category: "varias-palabras", top1: ["9001:8.5.4"] },

  // --- Sin coincidencias ---
  { q: "fotosintesis", category: "vacia", empty: true },
  { q: "qwertyuiop", category: "vacia", empty: true },
];
