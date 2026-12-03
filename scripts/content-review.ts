/**
 * `pnpm content:review`
 * Genera docs/content-review/<norma>-<edición>.md: una versión legible de las fichas para
 * la revisión humana (docs/normative-validation.md §4, paso 3). No modifica data/.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { loadContent } from "@/server/content/load-content";
import type { AuditCardInput, ContentBundle } from "@/schemas/content";

const OUT_DIR = path.resolve(process.cwd(), "docs", "content-review");

const STATUS_LABEL: Record<AuditCardInput["validationStatus"], string> = {
  draft: "Borrador",
  source_checked: "Numeral contrastado con la fuente oficial (pendiente de revisión humana)",
  verified: "Verificada y publicable",
  rejected: "Rechazada",
};

const NATURE_LABEL: Record<string, string> = {
  requirement: "Requisito normativo (certificable)",
  guideline: "Directriz (no certificable; no crea requisitos)",
  guidance: "Orientación para aplicar ISO 9001 (no añade requisitos)",
};

function sortCards(cards: AuditCardInput[]): AuditCardInput[] {
  const key = (n: string) => n.split(".").map((p) => p.padStart(4, "0")).join(".");
  return [...cards].sort((a, b) => key(a.clause).localeCompare(key(b.clause)) || a.slug.localeCompare(b.slug));
}

function renderCard(card: AuditCardInput, bundle: ContentBundle): string {
  const clause = bundle.clauses.find(
    (c) => c.standard === card.standard && c.edition === card.edition && c.number === card.clause,
  );
  const techniques = card.techniques.map((t) => bundle.techniques.find((x) => x.slug === t)?.name ?? t);
  const keywords = card.keywords.map((k) => bundle.keywords.find((x) => x.slug === k)?.name ?? k);
  const sources = card.sources.map((s) => {
    const source = bundle.sources.find((x) => x.url === s.url);
    return `${source?.title ?? s.url} — ${s.locator ?? "sin localizador"} (consultada: ${source?.accessedAt ?? "?"}) — ${s.url}`;
  });
  const lines = [
    `## ${card.clause} · ${card.title}`,
    "",
    `- **Slug:** \`${card.slug}\``,
    `- **Numeral en el índice oficial:** ${card.clause} «${clause?.title ?? "NO ENCONTRADO"}»`,
    `- **Estado:** ${STATUS_LABEL[card.validationStatus]}`,
    `- **Naturaleza de la norma:** ${NATURE_LABEL[bundle.standards.find((s) => s.code === card.standard)?.normativeType ?? ""] ?? "?"}`,
    card.reviewedBy ? `- **Revisada por:** ${card.reviewedBy} (${card.reviewedAt})` : "- **Revisada por:** —",
    ...(card.reviewHistory?.length
      ? [
          "- **Historial de revisión:**",
          ...card.reviewHistory.map(
            (e) => `  - ${e.at} · ${e.event === "approved" ? "aprobada" : "reabierta"}${e.by ? ` por ${e.by}` : ""}${e.reason ? ` — ${e.reason}` : ""}`,
          ),
        ]
      : []),
    "",
    `**1. Objetivo de control** (${card.controlObjective.length}/220)`,
    "",
    card.controlObjective,
    "",
    "**2. Evidencias esperadas o equivalentes** (ejemplos; otro medio que demuestre lo mismo es válido)",
    "",
    ...card.evidence.map((e) => `- ${e}`),
    "",
    `**3. Técnica y procedimiento sugerido** (${card.auditProcedure.length} caracteres; meta editorial 180–350) — ${techniques.join(", ")}`,
    "",
    card.auditProcedure,
    "",
    "> Nota común de la interfaz: las cantidades son ejemplos y toda prueba técnica requiere autorización y condiciones controladas.",
    "",
    `**4. Riesgo asociado** (${card.associatedRisk.length}/220)`,
    "",
    card.associatedRisk,
    "",
    `**5. Palabras clave:** ${keywords.join(", ")}`,
    "",
    "**Fuentes:**",
    "",
    ...sources.map((s) => `- ${s}`),
  ];
  if (card.relations.length > 0) {
    lines.push("", "**Relaciones:**", "");
    for (const r of card.relations) lines.push(`- ${r.type} → \`${r.target}\`: ${r.justification}`);
  }
  lines.push(
    "",
    "**Lista de revisión:**",
    "",
    "- [ ] El numeral y el título coinciden con el índice oficial de esta edición.",
    "- [ ] El contenido es correcto para un auditor y no copia texto literal de la norma.",
    "- [ ] Las evidencias y el procedimiento son concretos y verificables.",
    "- [ ] Decisión: ☐ aprobar ☐ corregir ☐ rechazar · Observaciones: ______________________",
    "",
    "---",
    "",
  );
  return lines.join("\n");
}

async function main() {
  const bundle = await loadContent();
  await mkdir(OUT_DIR, { recursive: true });
  const groups = new Map<string, AuditCardInput[]>();
  for (const card of bundle.auditCards) {
    const key = `${card.standard}-${card.edition}`;
    groups.set(key, [...(groups.get(key) ?? []), card]);
  }

  for (const [key, cards] of groups) {
    const [first] = cards;
    const standard = bundle.standards.find((s) => s.code === first?.standard);
    const edition = standard?.editions.find((e) => e.year === first?.edition);
    const pending = cards.filter((c) => c.validationStatus !== "verified" && c.validationStatus !== "rejected");
    const header = [
      `# Revisión humana — ${edition?.versionLabel ?? key}`,
      "",
      "> Archivo generado con `pnpm content:review` a partir de `data/audit-cards.json`. **No lo edites a mano**: se sobrescribe.",
      "",
      `- Fichas: ${cards.length} (pendientes de revisión: ${pending.length}).`,
      "- Revisa cada ficha con su lista. Para aprobar, el revisor ejecuta:",
      "  `pnpm content:approve --reviewer \"Nombre Apellido\" --slugs slug-1,slug-2`",
      "  (solo pasa a `verified` las fichas en `source_checked`; registra el nombre y la fecha).",
      "- Para corregir, edita `data/audit-cards.json` y vuelve a generar este archivo.",
      "",
      "---",
      "",
    ];
    const body = sortCards(cards).map((card) => renderCard(card, bundle));
    const file = path.join(OUT_DIR, `${key}.md`);
    await writeFile(file, [...header, ...body].join("\n"), "utf8");
    console.log(`content:review → ${path.relative(process.cwd(), file)} (${cards.length} fichas)`);
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
