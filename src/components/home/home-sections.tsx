import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, BookMarked, FileCheck2, Layers, Tags } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { EditionSeal } from "@/components/cards/badges";
import { KEYWORD_DOMAIN_LABEL, KEYWORD_DOMAIN_ORDER, formatNumber } from "@/lib/labels";
import { getServices } from "@/server/container";
import type { KeywordDto } from "@/server/dto";

/*
 * Secciones de la portada que leen la BD. Llaman a `connection()` para leer en cada
 * petición (no en `next build`, que no tiene BD) y se envuelven en <Suspense> (ADR-0009).
 */

export async function StatsStrip() {
  await connection();
  const stats = await getServices().stats.get();
  const items = [
    { icon: FileCheck2, label: "Fichas publicadas", value: stats.publishedCards },
    { icon: Tags, label: "Palabras clave indexadas", value: stats.indexedKeywords },
    { icon: BookMarked, label: "Normas", value: stats.standards },
    { icon: Layers, label: "Ediciones", value: stats.editions },
  ];
  return (
    <div className="space-y-3">
      <dl className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {items.map(({ icon: Icon, label, value }) => (
          <div key={label} className="rounded-xl border bg-card p-4">
            <dt className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="size-4 text-primary" aria-hidden="true" />
              {label}
            </dt>
            <dd className="mt-1 font-heading text-3xl font-bold">{formatNumber(value)}</dd>
          </div>
        ))}
      </dl>
      {stats.publishedCards === 0 ? (
        <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">
          Todavía no hay fichas publicadas: el contenido está en redacción y revisión humana.
          Las cifras se calculan en vivo desde la base de datos.
        </p>
      ) : null}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}

function groupByDomain(keywords: KeywordDto[]) {
  const groups = new Map<string, KeywordDto[]>();
  for (const keyword of keywords) {
    const list = groups.get(keyword.domain) ?? [];
    list.push(keyword);
    groups.set(keyword.domain, list);
  }
  const ordered: string[] = [...KEYWORD_DOMAIN_ORDER];
  return [...groups.entries()].sort(([a], [b]) => ordered.indexOf(a) - ordered.indexOf(b));
}

export async function KeywordIndex() {
  await connection();
  const keywords = await getServices().keywords.listIndexed();
  if (keywords.length === 0) {
    return (
      <p className="rounded-md border bg-muted p-4 text-sm text-muted-foreground">
        El índice de palabras clave aparecerá cuando se cargue el contenido revisado.
      </p>
    );
  }
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {groupByDomain(keywords).map(([domain, items]) => (
        <section key={domain} aria-labelledby={`kw-${domain}`} className="rounded-xl border bg-card p-5">
          <h3 id={`kw-${domain}`} className="mb-3 font-heading text-base font-bold">
            {KEYWORD_DOMAIN_LABEL[domain] ?? domain}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {items.map((keyword) => (
              <li key={keyword.slug}>
                <Link
                  href={`/consulta?keyword=${keyword.slug}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border px-3 text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  {keyword.name}
                  <span className="rounded-full bg-muted px-1.5 text-xs text-muted-foreground">
                    <span className="sr-only">, fichas: </span>
                    {keyword.cardCount}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function BlockSkeleton({ className = "h-48" }: { className?: string }) {
  return <Skeleton className={`${className} rounded-xl`} aria-hidden="true" />;
}

export async function StandardCards() {
  await connection();
  const standards = await getServices().standards.list();
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {standards.map((standard) => (
        <li key={standard.code} className="flex flex-col gap-3 rounded-xl border bg-card p-5">
          <h3 className="font-heading text-lg font-bold">{standard.shortName}</h3>
          <p className="text-sm text-muted-foreground">{standard.name}</p>
          <ul className="flex flex-wrap gap-2" aria-label={`Ediciones de ${standard.shortName}`}>
            {standard.editions.map((edition) => (
              <li key={edition.year}>
                <EditionSeal label={edition.label} status={edition.status} />
              </li>
            ))}
          </ul>
          <p className="text-sm">
            <strong>{formatNumber(standard.publishedCardCount)}</strong> fichas publicadas
          </p>
          <Link
            href={`/normas/${standard.code}`}
            className="mt-auto inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary hover:underline"
          >
            Ver norma
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
