import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ChevronLeft, Search } from "lucide-react";
import { EditionSeal, NormativeTypeBadge } from "@/components/cards/badges";
import { BlockSkeleton } from "@/components/home/home-sections";
import { STANDARD_OPTIONS } from "@/lib/labels";
import { STANDARD_CODES } from "@/schemas/api";
import { getServices } from "@/server/container";
import type { ClauseDto } from "@/server/dto";

type Code = (typeof STANDARD_CODES)[number];

function isStandardCode(value: string): value is Code {
  return (STANDARD_CODES as readonly string[]).includes(value);
}

export async function generateMetadata({ params }: PageProps<"/normas/[code]">): Promise<Metadata> {
  const { code } = await params;
  const label = STANDARD_OPTIONS.find((option) => option.code === code)?.label;
  return label ? { title: `${label}: numerales` } : { title: "Norma no encontrada" };
}

async function loadAllClauses(standard: Code, edition: number): Promise<ClauseDto[]> {
  const clauses = getServices().clauses;
  const all: ClauseDto[] = [];
  for (let page = 1; page <= 20; page++) {
    const { items, meta } = await clauses.list({ standard, edition, page, limit: 50 });
    all.push(...items);
    if (page >= meta.totalPages) break;
  }
  return all;
}

async function StandardDetail({
  params,
  searchParams,
}: {
  params: PageProps<"/normas/[code]">["params"];
  searchParams: PageProps<"/normas/[code]">["searchParams"];
}) {
  await connection();
  const { code } = await params;
  if (!isStandardCode(code)) notFound();
  const standard = await getServices().standards.get(code);
  const requested = Number((await searchParams).edicion);
  const edition =
    standard.editions.find((item) => item.year === requested) ??
    standard.editions.find((item) => item.isAcademicBase) ??
    standard.editions[0];
  if (!edition) notFound();
  const clauses = await loadAllClauses(code, edition.year);

  const chapters = new Map<string, ClauseDto[]>();
  for (const clause of clauses) {
    const key = clause.chapter === null ? "Anexos" : `Capítulo ${clause.chapter}`;
    chapters.set(key, [...(chapters.get(key) ?? []), clause]);
  }

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="font-heading text-3xl font-bold">{standard.shortName}</h1>
          <NormativeTypeBadge type={standard.normativeType} />
        </div>
        <p className="font-medium">{standard.name}</p>
        <p className="max-w-3xl text-muted-foreground">{standard.description}</p>
      </header>

      <nav aria-label="Ediciones" className="flex flex-wrap gap-2">
        {standard.editions.map((item) => (
          <Link
            key={item.year}
            href={`/normas/${standard.code}?edicion=${item.year}`}
            aria-current={item.year === edition.year ? "page" : undefined}
            className="inline-flex min-h-11 items-center rounded-md border px-3 text-sm hover:bg-accent aria-[current=page]:border-primary aria-[current=page]:font-semibold"
          >
            <EditionSeal label={item.label} status={item.status} />
          </Link>
        ))}
      </nav>

      <Link
        href={`/consulta?standard=${standard.code}&edition=${edition.year}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        <Search className="size-4" aria-hidden="true" />
        Ver las fichas de {edition.label}
      </Link>

      {clauses.length === 0 ? (
        <p className="rounded-md border bg-muted p-4 text-sm text-muted-foreground">
          Aún no hay numerales cargados para {edition.label}. Se registran al validar el contenido.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {[...chapters.entries()].map(([chapter, items]) => (
            <section key={chapter} className="rounded-xl border bg-card p-5" aria-label={chapter}>
              <h2 className="mb-3 font-heading text-base font-bold">{chapter}</h2>
              <ul className="grid gap-1 text-sm">
                {items.map((clause) => (
                  <li key={clause.clauseNumber}>
                    <Link
                      href={`/consulta?q=${encodeURIComponent(clause.clauseNumber)}&standard=${standard.code}&edition=${edition.year}`}
                      className="inline-flex min-h-11 items-baseline gap-2 hover:underline md:min-h-9"
                    >
                      <span className="font-semibold text-primary">{clause.clauseNumber}</span>
                      <span>{clause.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function NormaPage({ params, searchParams }: PageProps<"/normas/[code]">) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <Link href="/normas" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="size-4" aria-hidden="true" />
        Todas las normas
      </Link>
      <Suspense fallback={<BlockSkeleton className="h-96" />}>
        <StandardDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
