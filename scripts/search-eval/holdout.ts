/**
 * Conjunto INDEPENDIENTE HISTÓRICO de regresión (46 consultas).
 *
 * Se redactó el 2026-12-02, después de calibrar el buscador y antes de su primera ejecución, y
 * nunca se ha usado para ajustar pesos ni umbrales. Sus expectativas no se modifican después de
 * ver resultados. Como ya se ejecutó y sus fallos se conocen, hoy funciona como conjunto de
 * REGRESIÓN, no como validación ciega nueva: una validación ciega exigiría consultas nuevas,
 * redactadas sin conocer el comportamiento actual.
 */
import type { EvalCase } from "./cases";

export const HOLDOUT: EvalCase[] = [
  { category: "tema", q: "calibracion de equipos", top1: ["9001:7.1.5"] },
  { category: "tema", q: "identificacion del producto", top1: ["9001:8.5.2"] },
  { category: "tema", q: "politica de la calidad", top1: ["9001:5.2"] },
  { category: "tema", q: "objetivos de la calidad", top1: ["9001:6.2"] },
  { category: "tema", q: "alcance del sistema de gestion", top1: ["9001:4.3"] },
  { category: "tema", q: "comunicacion con el cliente", top1: ["9001:8.2.1"] },
  { category: "tema", q: "toma de conciencia", top1: ["9001:7.3"] },
  { category: "tema", q: "conocimientos de la organizacion", top1: ["9001:7.1.6"] },
  { category: "tema", q: "actividades posteriores a la entrega", top1: ["9001:8.5.5"] },
  { category: "tema", q: "control de la produccion", top1: ["9001:8.5.1"] },
  { category: "tema", q: "salidas del diseño", top1: ["9001:8.3.5"] },
  { category: "tema", q: "entradas del diseño", top1: ["9001:8.3.3"] },
  { category: "tema", q: "planificacion del diseño", top1: ["9001:8.3.2"] },
  { category: "tema", q: "cambios del diseño", top1: ["9001:8.3.6", "90003:8.3.6"], ambiguous: true },
  { category: "tema", q: "objetivos del programa de auditoria", top1: ["19011:5.2"] },
  { category: "tema", q: "informe de auditoria", top1: ["19011:6.5"] },
  { category: "tema", q: "finalizacion de la auditoria", top1: ["19011:6.6"] },
  { category: "tema", q: "inicio de la auditoria", top1: ["19011:6.2"] },
  { category: "tema", q: "preparacion de actividades de auditoria", top1: ["19011:6.3"] },
  { category: "tema", q: "mantenimiento de la competencia del auditor", top1: ["19011:7.6"] },
  { category: "tema", q: "criterios de evaluacion del auditor", top1: ["19011:7.3"] },
  { category: "tema", q: "construccion controlada", top1: ["90003:8.5"] },
  { category: "tema", q: "entornos y herramientas de desarrollo", top1: ["90003:7.1.3"] },
  { category: "tema", q: "competencia del equipo de software", top1: ["90003:7.2"] },
  { category: "tema", q: "riesgos en proyectos de software", top1: ["90003:6.1"] },
  { category: "tema", q: "software de terceros", top1: ["90003:8.4"] },
  { category: "tema", q: "auditoria interna de software", top1: ["90003:9.2"] },
  { category: "tema", q: "mejora continua del software", top1: ["90003:10.3"] },
  { category: "varios-errores", q: "satisfacsion del clinte", top1: ["9001:9.1.2"] },
  { category: "varios-errores", q: "trasabilidad de requisitos de sofware", top1: ["90003:8.2"] },
  { category: "varios-errores", q: "gestion de defetos del sofware", top1: ["90003:8.7"] },
  { category: "varios-errores", q: "auditoria internna", top1: ["9001:9.2", "90003:9.2"], ambiguous: true },
  { category: "varios-errores", q: "revicion por la direcion", top1: ["9001:9.3"] },
  { category: "varios-errores", q: "control de cambio del sofware", top1: ["90003:8.5.6"] },
  { category: "numeral-filtro", q: "8.3.4", filters: { standard: "iso-iec-ieee-90003" }, top1: ["90003:8.3.4"] },
  { category: "numeral-filtro", q: "7.5.3", filters: { standard: "iso-9001" }, top1: ["9001:7.5.3"] },
  { category: "numeral-filtro", q: "liberacion", filters: { standard: "iso-9001" }, top1: ["9001:8.6"] },
  { category: "numeral-filtro", q: "ISO 9001 8.5", top1: ["9001:8.5"] },
  { category: "numeral-filtro", q: "6.4", filters: { standard: "iso-19011" }, top1: ["19011:6.4"] },
  { category: "numeral-filtro", q: "trazabilidad", filters: { standard: "iso-iec-ieee-90003" }, top1: ["90003:8.2"] },
  { category: "numeral-filtro", q: "competencia", filters: { standard: "iso-19011", chapter: 7 }, top1: ["19011:7.2", "19011:7.6"], ambiguous: true },
  { category: "desconocida", q: "blockchain", empty: true },
  { category: "desconocida", q: "nomina de empleados", empty: true },
  { category: "desconocida", q: "receta de cocina", empty: true },
  { category: "desconocida", q: "xyz123", empty: true },
  { category: "desconocida", q: "fotografia satelital", empty: true },
];
