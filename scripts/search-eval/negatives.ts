/**
 * Conjunto de REGRESIÓN de negativos: términos ajenos al catálogo que deben quedar en el estado
 * vacío informativo, sin correcciones falsas ni resultados «aproximados» sin relación.
 *
 * Proviene de los fallos detectados en la auditoría integral (AUD-05 y AUD-29; BUS-06). **No es
 * un conjunto independiente**: se conocían los fallos al redactarlo. Su papel es impedir que
 * vuelvan. Se excluyen a propósito los términos ambiguos (por ejemplo, «ciberseguridad», que
 * se relaciona con las fichas de confidencialidad y seguridad de la información).
 */
import type { EvalCase } from "./cases";

export const NEGATIVES: EvalCase[] = [
  "acreditacion",
  "microservicios",
  "encriptacion de datos",
  "acreditacion de laboratorios",
  "kubernetes",
  "scrum",
  "phishing",
  "firewall",
  "receta de cocina",
  "nomina de empleados",
  "blockchain",
  "fotografia satelital",
].map((q) => ({ q, category: "negativo" as const, empty: true }));
