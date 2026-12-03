import { Prisma, type PrismaClient } from "@/generated/prisma/client";

/** Filtro de visibilidad explícito (la RLS lo repite en la BD, ADR-0005). */
export const PUBLISHED: Prisma.AuditCardWhereInput = {
  validationStatus: "verified",
  publishedAt: { not: null },
};

export const cardSummaryInclude = {
  clause: {
    select: {
      clauseNumber: true,
      title: true,
      normativeType: true,
      sortKey: true,
      edition: {
        select: {
          editionYear: true,
          versionLabel: true,
          status: true,
          standard: { select: { code: true, shortName: true } },
        },
      },
    },
  },
  keywords: {
    select: { keyword: { select: { slug: true, name: true } } },
    orderBy: { keyword: { name: "asc" } },
  },
} satisfies Prisma.AuditCardInclude;

export const cardDetailInclude = {
  ...cardSummaryInclude,
  evidence: { select: { description: true }, orderBy: { sortOrder: "asc" } },
  techniques: {
    select: { technique: { select: { slug: true, name: true, description: true } } },
    orderBy: { technique: { name: "asc" } },
  },
  sources: {
    select: {
      locator: true,
      source: { select: { title: true, organization: true, url: true, accessedAt: true } },
    },
  },
  outgoingRelations: {
    where: { validationStatus: "verified", targetCard: PUBLISHED },
    select: {
      relationshipType: true,
      targetCard: { select: { slug: true, title: true, clause: { select: { clauseNumber: true } } } },
    },
  },
} satisfies Prisma.AuditCardInclude;

export type CardSummaryRow = Prisma.AuditCardGetPayload<{ include: typeof cardSummaryInclude }>;
export type CardDetailRow = Prisma.AuditCardGetPayload<{ include: typeof cardDetailInclude }>;

export interface CardFilter {
  standard?: string | undefined;
  edition?: number | undefined;
  chapter?: number | undefined;
  keyword?: string | undefined;
  type?: "requirement" | "guideline" | "guidance" | undefined;
}

/** Sin edición explícita se usan las ediciones base académica (ADR-0001). */
function buildWhere(filter: CardFilter): Prisma.AuditCardWhereInput {
  return {
    ...PUBLISHED,
    clause: {
      ...(filter.chapter !== undefined ? { chapter: filter.chapter } : {}),
      ...(filter.type !== undefined ? { normativeType: filter.type } : {}),
      edition: {
        ...(filter.edition !== undefined
          ? { editionYear: filter.edition }
          : { isAcademicBase: true }),
        ...(filter.standard !== undefined ? { standard: { code: filter.standard } } : {}),
      },
    },
    ...(filter.keyword !== undefined
      ? { keywords: { some: { keyword: { slug: filter.keyword } } } }
      : {}),
  };
}

export class CardRepository {
  constructor(private readonly db: PrismaClient) {}

  async list(filter: CardFilter, skip: number, take: number) {
    const where = buildWhere(filter);
    const [rows, total] = await this.db.$transaction([
      this.db.auditCard.findMany({
        where,
        include: cardSummaryInclude,
        orderBy: [{ clause: { edition: { standard: { sortOrder: "asc" } } } }, { clause: { sortKey: "asc" } }, { slug: "asc" }],
        skip,
        take,
      }),
      this.db.auditCard.count({ where }),
    ]);
    return { rows, total };
  }

  /** Carga los resúmenes de varias fichas en UNA consulta (sin N+1). */
  findSummariesByIds(ids: string[]): Promise<CardSummaryRow[]> {
    if (ids.length === 0) return Promise.resolve([]);
    return this.db.auditCard.findMany({
      where: { ...PUBLISHED, id: { in: ids } },
      include: cardSummaryInclude,
    });
  }

  findBySlug(slug: string): Promise<CardDetailRow | null> {
    return this.db.auditCard.findFirst({ where: { ...PUBLISHED, slug }, include: cardDetailInclude });
  }
}
