/**
 * `pnpm content:approve --reviewer "Nombre Apellido" --slugs slug-1,slug-2`
 * Registra la revisión humana (docs/normative-validation.md §4): pasa de `source_checked`
 * a `verified` las fichas indicadas, con el nombre del revisor y la fecha y hora actuales.
 *
 * Lo ejecuta la persona que revisó, con su propio nombre. Nunca se ejecuta con un nombre
 * inventado ni en nombre de otra persona.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { auditCardSchema } from "@/schemas/content";
import { z } from "zod";

const FILE = path.resolve(process.cwd(), "data", "audit-cards.json");
const PLACEHOLDERS = new Set(["por confirmar", "revisor", "test", "n/a", "na", "-"]);

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(`--${name}`);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main(): Promise<number> {
  const reviewer = arg("reviewer")?.trim();
  const slugs = (arg("slugs") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!reviewer || reviewer.length < 3 || PLACEHOLDERS.has(reviewer.toLowerCase())) {
    console.error('content:approve: indica el nombre real del revisor con --reviewer "Nombre Apellido".');
    return 1;
  }
  if (slugs.length === 0) {
    console.error("content:approve: indica las fichas con --slugs slug-1,slug-2.");
    return 1;
  }

  const cards = z.array(auditCardSchema).parse(JSON.parse(await readFile(FILE, "utf8")));
  const now = new Date().toISOString();
  const problems: string[] = [];
  for (const slug of slugs) {
    const card = cards.find((c) => c.slug === slug);
    if (!card) problems.push(`"${slug}" no existe`);
    else if (card.validationStatus !== "source_checked") {
      problems.push(`"${slug}" está en "${card.validationStatus}"; solo se aprueba desde "source_checked"`);
    }
  }
  if (problems.length > 0) {
    console.error("content:approve: no se aprobó nada.");
    problems.forEach((p) => console.error(`  - ${p}`));
    return 1;
  }

  for (const card of cards) {
    if (slugs.includes(card.slug)) {
      card.validationStatus = "verified";
      card.reviewedBy = reviewer;
      card.reviewedAt = now;
      card.reviewHistory = [...(card.reviewHistory ?? []), { event: "approved", by: reviewer, at: now, reason: null }];
    }
  }
  await writeFile(FILE, `${JSON.stringify(cards, null, 2)}\n`, "utf8");
  console.log(`content:approve: ${slugs.length} ficha(s) verificadas por ${reviewer} (${now}).`);
  console.log("Siguiente paso: pnpm content:validate && pnpm db:seed");
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
