/**
 * `pnpm content:validate [--release]`
 * Valida los archivos de data/ sin tocar la BD. Sale con código 1 si hay errores.
 * Con --release también exige las metas de entrega (45 palabras indexadas, cada una con
 * al menos una ficha publicada).
 */
import { ContentLoadError, loadContent } from "@/server/content/load-content";
import { validateContent } from "@/server/content/validate-content";

async function main(): Promise<number> {
  const release = process.argv.includes("--release");
  let bundle;
  try {
    bundle = await loadContent();
  } catch (error) {
    if (error instanceof ContentLoadError) {
      console.error(`✗ ${error.message}:`);
      for (const issue of error.issues) console.error(`  - ${issue}`);
      return 1;
    }
    throw error;
  }

  const report = validateContent(bundle);
  const { coverage } = report;

  console.log("Cobertura del contenido");
  console.log(`  Fichas por estado: ${JSON.stringify(coverage.cardsByStatus)}`);
  for (const [edition, counts] of Object.entries(coverage.cardsByStandard)) {
    const chapters = coverage.chaptersWithCards[edition]?.join(", ") ?? "—";
    console.log(`  ${edition}: ${JSON.stringify(counts)} · capítulos con fichas: ${chapters}`);
  }
  console.log(`  Palabras indexadas: ${coverage.indexedKeywords}`);
  console.log(`  Palabras sin ficha publicada: ${coverage.keywordsWithoutPublishedCard.length}`);

  for (const warning of report.warnings) console.warn(`  ⚠ ${warning}`);

  const blocking = release ? [...report.errors, ...report.releaseErrors] : report.errors;
  if (!release) {
    for (const pending of report.releaseErrors) console.log(`  · Pendiente para la entrega: ${pending}`);
  }
  if (blocking.length > 0) {
    console.error(`✗ ${blocking.length} error(es):`);
    for (const error of blocking) console.error(`  - ${error}`);
    return 1;
  }
  console.log(release ? "✓ Contenido listo para la entrega." : "✓ Contenido coherente (modo borrador).");
  return 0;
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
