/**
 * Seed idempotente del contenido de `data/` (ver docs/normative-validation.md).
 *
 * - Lee data/*.json y rechaza **todo** el archivo si `validateContent` encuentra errores.
 * - Upsert por claves naturales: código de norma, año de edición, numeral, slug de ficha,
 *   slug de técnica o palabra y URL de fuente. Ejecutarlo dos veces deja la BD igual.
 * - Las tablas hijas de cada ficha (evidencias, técnicas, palabras, fuentes y relaciones
 *   salientes) se reemplazan completas, porque pertenecen a la ficha.
 * - No borra fichas que ya no estén en data/: las informa (no hace operaciones destructivas).
 *   Con `--prune` (`pnpm db:seed:prune:local`), y solo sobre una BD local, borra las residuales
 *   que nunca se revisaron ni publicaron y que no reciben relaciones de fichas vigentes
 *   (src/server/content/orphans.ts). Las demás se conservan y se informan.
 * - Todo va en una transacción; al final, REFRESH de mv_card_search y mv_search_lexicon.
 * - Usa DIRECT_URL (rol hea_iso_migrator, ADR-0005). El rol de la app no puede escribir.
 *
 * Ejecutar con `pnpm db:seed` (prisma db seed → tsx prisma/seed.ts).
 */
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../src/generated/prisma/client";
import { ContentLoadError, loadContent } from "../src/server/content/load-content";
import { classifyOrphan, pruneAllowed } from "../src/server/content/orphans";
import { validateContent } from "../src/server/content/validate-content";
import { clauseSortKey, normalizeText } from "../src/server/domain/text";
import type { ContentBundle } from "../src/schemas/content";

type Tx = Prisma.TransactionClient;

const toDate = (value: string | null): Date | null => (value ? new Date(`${value}T00:00:00Z`) : null);

/** "8.5.6" → "8.5"; "A.6" → null; "4" → null. */
function parentNumber(number: string): string | null {
  if (/^[A-Z]\./.test(number)) return null;
  const parts = number.split(".");
  return parts.length > 1 ? parts.slice(0, -1).join(".") : null;
}

function chapterOf(number: string): number | null {
  if (/^[A-Z]\./.test(number)) return null;
  return Number.parseInt(number, 10);
}

async function seed(tx: Tx, bundle: ContentBundle, prune: boolean) {
  const counts = { standards: 0, editions: 0, clauses: 0, cards: 0, published: 0 };

  // 1. Normas y ediciones.
  const editionIds = new Map<string, string>();
  const standardTypes = new Map<string, (typeof bundle.standards)[number]["normativeType"]>();
  for (const s of bundle.standards) {
    const standard = await tx.standard.upsert({
      where: { code: s.code },
      create: {
        code: s.code,
        name: s.name,
        shortName: s.shortName,
        description: s.description,
        normativeType: s.normativeType,
        sortOrder: s.sortOrder,
      },
      update: {
        name: s.name,
        shortName: s.shortName,
        description: s.description,
        normativeType: s.normativeType,
        sortOrder: s.sortOrder,
      },
    });
    standardTypes.set(s.code, s.normativeType);
    counts.standards++;
    for (const e of s.editions) {
      const data = {
        editionNumber: e.editionNumber,
        versionLabel: e.versionLabel,
        publicationDate: toDate(e.publicationDate),
        status: e.status,
        isAcademicBase: e.isAcademicBase,
        officialUrl: e.officialUrl,
      };
      const edition = await tx.standardEdition.upsert({
        where: { standardId_editionYear: { standardId: standard.id, editionYear: e.year } },
        create: { standardId: standard.id, editionYear: e.year, ...data },
        update: data,
      });
      editionIds.set(`${s.code}:${e.year}`, edition.id);
      counts.editions++;
    }
  }

  // 2. Numerales, de menor a mayor profundidad para resolver el padre.
  const clauseIds = new Map<string, string>();
  const ordered = [...bundle.clauses].sort(
    (a, b) => a.number.split(".").length - b.number.split(".").length,
  );
  for (const c of ordered) {
    const editionId = editionIds.get(`${c.standard}:${c.edition}`)!;
    const parent = parentNumber(c.number);
    const data = {
      title: c.title,
      normativeType: standardTypes.get(c.standard)!,
      sortKey: clauseSortKey(c.number),
      chapter: chapterOf(c.number),
      parentClauseId: parent ? (clauseIds.get(`${c.standard}:${c.edition}:${parent}`) ?? null) : null,
    };
    const clause = await tx.clause.upsert({
      where: { standardEditionId_clauseNumber: { standardEditionId: editionId, clauseNumber: c.number } },
      create: { standardEditionId: editionId, clauseNumber: c.number, ...data },
      update: data,
    });
    clauseIds.set(`${c.standard}:${c.edition}:${c.number}`, clause.id);
    counts.clauses++;
  }

  // 3. Técnicas, fuentes y palabras clave.
  const techniqueIds = new Map<string, string>();
  for (const t of bundle.techniques) {
    const row = await tx.auditTechnique.upsert({
      where: { slug: t.slug },
      create: t,
      update: { name: t.name, description: t.description },
    });
    techniqueIds.set(t.slug, row.id);
  }

  const sourceIds = new Map<string, string>();
  for (const s of bundle.sources) {
    const data = {
      title: s.title,
      organization: s.organization,
      sourceType: s.sourceType,
      usageBasis: s.usageBasis,
      accessedAt: toDate(s.accessedAt)!,
    };
    const row = await tx.source.upsert({ where: { url: s.url }, create: { url: s.url, ...data }, update: data });
    sourceIds.set(s.url, row.id);
  }

  const keywordIds = new Map<string, string>();
  for (const k of bundle.keywords) {
    const data = {
      name: k.name,
      normalizedName: normalizeText(k.name),
      isIndexed: k.indexed,
      domain: k.domain,
    };
    const row = await tx.keyword.upsert({ where: { slug: k.slug }, create: { slug: k.slug, ...data }, update: data });
    keywordIds.set(k.slug, row.id);
  }
  // Los sinónimos se reemplazan completos (un sinónimo puede pasar de una palabra a otra).
  await tx.keywordAlias.deleteMany({ where: { keywordId: { in: [...keywordIds.values()] } } });
  await tx.keywordAlias.createMany({
    data: bundle.keywords.flatMap((k) =>
      k.aliases.map((alias) => ({
        keywordId: keywordIds.get(k.slug)!,
        alias,
        normalizedAlias: normalizeText(alias),
      })),
    ),
  });

  // 4. Fichas y sus tablas hijas.
  const cardIds = new Map<string, string>();
  for (const c of bundle.auditCards) {
    const verified = c.validationStatus === "verified";
    const reviewedAt = c.reviewedAt ? new Date(c.reviewedAt) : null;
    const data = {
      clauseId: clauseIds.get(`${c.standard}:${c.edition}:${c.clause}`)!,
      title: c.title,
      controlObjective: c.controlObjective,
      auditProcedure: c.auditProcedure,
      associatedRisk: c.associatedRisk,
      validationStatus: c.validationStatus,
      reviewedBy: c.reviewedBy,
      reviewedAt,
      // Se publica solo lo verificado; la fecha de publicación es la de la revisión humana.
      publishedAt: verified ? reviewedAt : null,
    };
    const card = await tx.auditCard.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
    cardIds.set(c.slug, card.id);
    counts.cards++;
    if (verified) counts.published++;
  }

  const ids = [...cardIds.values()];
  await tx.evidenceItem.deleteMany({ where: { auditCardId: { in: ids } } });
  await tx.cardTechnique.deleteMany({ where: { auditCardId: { in: ids } } });
  await tx.cardKeyword.deleteMany({ where: { auditCardId: { in: ids } } });
  await tx.cardSource.deleteMany({ where: { auditCardId: { in: ids } } });
  await tx.cardRelationship.deleteMany({ where: { sourceCardId: { in: ids } } });

  const cards = bundle.auditCards;
  const idOf = (slug: string) => cardIds.get(slug)!;
  await tx.evidenceItem.createMany({
    data: cards.flatMap((c) =>
      c.evidence.map((description, index) => ({ auditCardId: idOf(c.slug), description, sortOrder: index + 1 })),
    ),
  });
  await tx.cardTechnique.createMany({
    data: cards.flatMap((c) => c.techniques.map((t) => ({ auditCardId: idOf(c.slug), techniqueId: techniqueIds.get(t)! }))),
  });
  await tx.cardKeyword.createMany({
    data: cards.flatMap((c) => c.keywords.map((k) => ({ auditCardId: idOf(c.slug), keywordId: keywordIds.get(k)! }))),
  });
  await tx.cardSource.createMany({
    data: cards.flatMap((c) =>
      c.sources.map((s) => ({ auditCardId: idOf(c.slug), sourceId: sourceIds.get(s.url)!, locator: s.locator })),
    ),
  });
  // Una relación se publica solo si las dos fichas están verificadas.
  const status = new Map(cards.map((c) => [c.slug, c.validationStatus]));
  await tx.cardRelationship.createMany({
    data: cards.flatMap((c) =>
      c.relations.map((r) => ({
        sourceCardId: idOf(c.slug),
        targetCardId: idOf(r.target),
        relationshipType: r.type,
        justification: r.justification,
        validationStatus:
          status.get(c.slug) === "verified" && status.get(r.target) === "verified"
            ? ("verified" as const)
            : ("draft" as const),
      })),
    ),
  });

  // 5. Actualizaciones normativas.
  for (const u of bundle.normativeUpdates) {
    const editionId = editionIds.get(`${u.standard}:${u.edition}`)!;
    const data = {
      summary: u.summary,
      publishedOn: toDate(u.publishedOn),
      transitionNote: u.transitionNote,
      sourceId: sourceIds.get(u.sourceUrl)!,
      accessedAt: toDate(u.accessedAt)!,
      validationStatus: u.validationStatus,
      sortOrder: u.sortOrder,
    };
    await tx.normativeUpdate.upsert({
      where: { standardEditionId_title: { standardEditionId: editionId, title: u.title } },
      create: { standardEditionId: editionId, title: u.title, ...data },
      update: data,
    });
  }

  // 6. Fichas en la BD que ya no están en data/. Se informan; con --prune se borran las seguras.
  const liveIds = [...cardIds.values()];
  const rows = await tx.auditCard.findMany({
    where: { slug: { notIn: [...cardIds.keys()] } },
    select: {
      id: true,
      slug: true,
      validationStatus: true,
      reviewedBy: true,
      publishedAt: true,
      _count: { select: { incomingRelations: { where: { sourceCardId: { in: liveIds } } } } },
    },
  });
  const orphans = rows.map((r) => ({
    id: r.id,
    ...classifyOrphan({
      slug: r.slug,
      validationStatus: r.validationStatus,
      reviewedBy: r.reviewedBy,
      publishedAt: r.publishedAt,
      incomingFromLive: r._count.incomingRelations,
    }),
    validationStatus: r.validationStatus,
  }));
  const pruned: string[] = [];
  if (prune) {
    const ids = orphans.filter((o) => o.prune).map((o) => o.id);
    // Las tablas hijas (evidencias, técnicas, palabras, fuentes y relaciones) se borran en cascada.
    if (ids.length > 0) await tx.auditCard.deleteMany({ where: { id: { in: ids } } });
    pruned.push(...orphans.filter((o) => o.prune).map((o) => o.slug));
  }

  await tx.$executeRaw`REFRESH MATERIALIZED VIEW mv_card_search`;
  // El vocabulario de corrección ortográfica sale de mv_card_search: se refresca después.
  await tx.$executeRaw`REFRESH MATERIALIZED VIEW mv_search_lexicon`;
  return { counts, orphans, pruned };
}

async function main(): Promise<number> {
  const url = process.env["DIRECT_URL"];
  if (!url) {
    console.error("seed: falta DIRECT_URL (rol hea_iso_migrator).");
    return 1;
  }
  const prune = process.argv.includes("--prune");
  if (prune) {
    const allowed = pruneAllowed(url, process.env["NODE_ENV"]);
    if (!allowed.ok) {
      console.error(`seed: --prune solo se permite sobre una BD local (${allowed.reason}). No se cargó nada.`);
      return 1;
    }
    console.log(`seed: --prune activo sobre ${allowed.reason}.`);
  }

  let bundle: ContentBundle;
  try {
    bundle = await loadContent();
  } catch (error) {
    if (error instanceof ContentLoadError) {
      console.error(`seed: ${error.message}. No se cargó nada.`);
      error.issues.forEach((issue) => console.error(`  - ${issue}`));
      return 1;
    }
    throw error;
  }
  const report = validateContent(bundle);
  if (report.errors.length > 0) {
    console.error(`seed: content:validate encontró ${report.errors.length} error(es). No se cargó nada.`);
    report.errors.forEach((e) => console.error(`  - ${e}`));
    return 1;
  }

  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
  try {
    const { counts, orphans, pruned } = await prisma.$transaction((tx) => seed(tx, bundle, prune), {
      timeout: 120_000,
      maxWait: 10_000,
    });
    console.log(
      `seed: ${counts.standards} normas, ${counts.editions} ediciones, ${counts.clauses} numerales, ` +
        `${counts.cards} fichas (${counts.published} publicadas, ${counts.cards - counts.published} pendientes de revisión).`,
    );
    for (const slug of pruned) console.log(`seed: ✓ borrada la ficha residual "${slug}".`);
    for (const orphan of orphans.filter((o) => !pruned.includes(o.slug))) {
      const hint = orphan.prune ? "se puede depurar con pnpm db:seed:prune:local" : `se conserva: ${orphan.reason}`;
      console.warn(`seed: ⚠ la ficha "${orphan.slug}" (${orphan.validationStatus}) está en la BD pero no en data/ (${hint}).`);
    }
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error("seed: falló y la transacción se revirtió.", error);
    process.exit(1);
  },
);
