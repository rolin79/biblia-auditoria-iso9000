import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Search } from "lucide-react";
import {
  BlockSkeleton,
  KeywordIndex,
  StandardCards,
  StatsSkeleton,
  StatsStrip,
} from "@/components/home/home-sections";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACADEMIC_INFO } from "@/lib/academic";
import { MAX_QUERY_LENGTH } from "@/server/domain/text";

// Consultas de ejemplo (plan §8). Solo enlazan al buscador; no prometen resultados.
const EXAMPLES = ["No conformidades", "Evidencia de auditoría", "Trazabilidad", "8.5.6"];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-10 sm:px-6">
      <section aria-labelledby="hero-title" className="space-y-6">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          {ACADEMIC_INFO.course} · {ACADEMIC_INFO.group}
        </p>
        <h1 id="hero-title" className="max-w-3xl font-heading text-3xl font-extrabold leading-tight sm:text-5xl">
          Biblia de Auditoría de Sistemas: familia ISO 9000
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Fichas de auditoría de ISO 9001, ISO 19011 e ISO/IEC/IEEE 90003: objetivo de control,
          evidencias, técnica, riesgo y numeral. Busca por tema, sinónimo o número de numeral.
        </p>
        <Form action="/consulta" role="search" aria-label="Buscar fichas" className="flex max-w-2xl flex-col gap-2 sm:flex-row">
          <label htmlFor="home-q" className="sr-only">
            Buscar por tema, palabra clave o numeral
          </label>
          <Input
            id="home-q"
            name="q"
            type="search"
            required
            maxLength={MAX_QUERY_LENGTH}
            placeholder="Ej.: no conformidades, muestreo, 8.5.6"
            className="h-12 text-base"
            autoComplete="off"
          />
          <Button type="submit" size="lg" className="h-12 gap-2">
            <Search className="size-4" aria-hidden="true" />
            Buscar
          </Button>
        </Form>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>Prueba con:</span>
          {EXAMPLES.map((example) => (
            <Link
              key={example}
              href={`/consulta?q=${encodeURIComponent(example)}`}
              className="inline-flex min-h-11 items-center rounded-full border bg-card px-3 hover:bg-accent hover:text-accent-foreground"
            >
              {example}
            </Link>
          ))}
        </p>
      </section>

      <section aria-labelledby="stats-title" className="space-y-4">
        <h2 id="stats-title" className="font-heading text-2xl font-bold">
          El contenido en cifras
        </h2>
        <Suspense fallback={<StatsSkeleton />}>
          <StatsStrip />
        </Suspense>
      </section>

      <section aria-labelledby="keywords-title" className="space-y-4">
        <div className="space-y-1">
          <h2 id="keywords-title" className="font-heading text-2xl font-bold">
            Índice de palabras clave
          </h2>
          <p className="text-muted-foreground">
            Cada palabra lleva a las fichas que la tratan. Navega con Tab y abre con Enter.
          </p>
        </div>
        <Suspense fallback={<BlockSkeleton className="h-64" />}>
          <KeywordIndex />
        </Suspense>
      </section>

      <section aria-labelledby="standards-title" className="space-y-4">
        <h2 id="standards-title" className="font-heading text-2xl font-bold">
          Las tres normas
        </h2>
        <Suspense fallback={<BlockSkeleton />}>
          <StandardCards />
        </Suspense>
      </section>

      <section aria-labelledby="academic-title" className="rounded-xl border bg-card p-6">
        <h2 id="academic-title" className="font-heading text-xl font-bold">
          Proyecto académico
        </h2>
        <p className="mt-2 text-muted-foreground">
          {ACADEMIC_INFO.topic}. {ACADEMIC_INFO.institution}. Las fichas se publican solo después
          de contrastar el numeral con la fuente oficial y de una revisión humana.
        </p>
        <Link href="/acerca-de" className="mt-3 inline-flex min-h-11 items-center font-medium text-primary hover:underline">
          Conoce el proyecto y la metodología
        </Link>
      </section>
    </div>
  );
}
