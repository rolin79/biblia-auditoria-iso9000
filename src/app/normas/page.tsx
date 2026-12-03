import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { EditionSeal, NormativeTypeBadge } from "@/components/cards/badges";
import { BlockSkeleton } from "@/components/home/home-sections";
import { formatNumber } from "@/lib/labels";
import { getServices } from "@/server/container";

export const metadata: Metadata = {
  title: "Normas y ediciones",
  description: "Catálogo de las normas ISO 9001, ISO 19011 e ISO/IEC/IEEE 90003 con sus ediciones y estado.",
};

async function StandardsCatalog() {
  await connection();
  const standards = await getServices().standards.list();
  return (
    <ul className="grid gap-5">
      {standards.map((standard) => (
        <li key={standard.code} className="rounded-xl border bg-card p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-heading text-xl font-bold">{standard.shortName}</h2>
            <NormativeTypeBadge type={standard.normativeType} />
          </div>
          <p className="mt-1 font-medium">{standard.name}</p>
          <p className="mt-2 text-muted-foreground">{standard.description}</p>
          <h3 className="mt-4 text-sm font-semibold">Ediciones</h3>
          <ul className="mt-2 grid gap-2">
            {standard.editions.map((edition) => (
              <li key={edition.year} className="flex flex-wrap items-center gap-2 text-sm">
                <EditionSeal label={edition.label} status={edition.status} />
                {edition.isAcademicBase ? <span className="text-muted-foreground">Base académica del proyecto</span> : null}
                <a
                  href={edition.officialUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1 text-primary hover:underline"
                >
                  Ficha oficial
                  <ExternalLink className="size-3.5" aria-hidden="true" />
                  <span className="sr-only">de {edition.label} (se abre en una pestaña nueva)</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-4 text-sm">
            <span>
              <strong>{formatNumber(standard.publishedCardCount)}</strong> fichas publicadas
            </span>
            <Link
              href={`/normas/${standard.code}`}
              className="inline-flex min-h-11 items-center gap-1 font-medium text-primary hover:underline"
            >
              Ver numerales
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function NormasPage() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold">Normas y ediciones</h1>
        <p className="max-w-2xl text-muted-foreground">
          La base académica del proyecto son ISO 9001:2015, ISO 19011:2018 e ISO/IEC/IEEE
          90003:2018. Las ediciones 2026 se documentan aparte para no mezclar numerales.
        </p>
      </header>
      <Suspense fallback={<BlockSkeleton className="h-96" />}>
        <StandardsCatalog />
      </Suspense>
    </div>
  );
}
