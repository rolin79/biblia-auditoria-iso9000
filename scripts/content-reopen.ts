/**
 * `pnpm content:reopen --slugs slug-1,slug-2 --reason "Motivo" [--by "Nombre Apellido"]`
 * Deja sin efecto la aprobación de fichas `verified` cuyo contenido va a cambiar
 * (docs/normative-validation.md §4): vuelven a `source_checked`, se vacían reviewedBy y
 * reviewedAt, y la aprobación anterior queda conservada en `reviewHistory` junto con la
 * reapertura. No borra historial ni aprueba nada.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { auditCardSchema } from "@/schemas/content";

const FILE = path.resolve(process.cwd(), "data", "audit-cards.json");

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<number> {
  const slugs = (arg("slugs") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const reason = arg("reason")?.trim();
  const by = arg("by")?.trim() || null;
  if (slugs.length === 0 || !reason || reason.length < 5) {
    console.error('content:reopen: indica --slugs slug-1,slug-2 y --reason "Motivo de la reapertura".');
    return 1;
  }

  const cards = z.array(auditCardSchema).parse(JSON.parse(await readFile(FILE, "utf8")));
  const problems = slugs.flatMap((slug) => {
    const card = cards.find((c) => c.slug === slug);
    if (!card) return [`"${slug}" no existe`];
    return card.validationStatus === "verified" ? [] : [`"${slug}" está en "${card.validationStatus}"; solo se reabre una ficha "verified"`];
  });
  if (problems.length > 0) {
    console.error("content:reopen: no se reabrió nada.");
    problems.forEach((p) => console.error(`  - ${p}`));
    return 1;
  }

  const now = new Date().toISOString();
  for (const card of cards) {
    if (!slugs.includes(card.slug)) continue;
    const history = card.reviewHistory ?? [];
    // Fichas aprobadas antes de que existiera el historial: se rescata su aprobación.
    if (!history.some((e) => e.event === "approved" && e.at === card.reviewedAt)) {
      history.push({ event: "approved", by: card.reviewedBy, at: card.reviewedAt ?? now, reason: null });
    }
    history.push({ event: "reopened", by, at: now, reason });
    card.reviewHistory = history;
    card.validationStatus = "source_checked";
    card.reviewedBy = null;
    card.reviewedAt = null;
  }
  await writeFile(FILE, `${JSON.stringify(cards, null, 2)}\n`, "utf8");
  console.log(`content:reopen: ${slugs.length} ficha(s) vuelven a "source_checked" (${now}).`);
  console.log("Siguiente paso: pnpm content:validate && pnpm content:review && pnpm db:seed");
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
