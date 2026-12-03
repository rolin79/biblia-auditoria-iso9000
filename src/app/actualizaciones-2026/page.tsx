import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { EditionSeal } from "@/components/cards/badges";
import { BlockSkeleton } from "@/components/home/home-sections";
import { STANDARD_OPTIONS, formatDate } from "@/lib/labels";
import { getServices } from "@/server/container";

export const metadata: Metadata = {
  title: "Actualizaciones normativas 2026",
  description: "Cambios de edición de la familia ISO 9000 publicados en 2026 y su relación con la base académica.",
};

async function UpdatesList() {
  await connection();
  const updates = await getServices().updates.list();
  if (updates.length === 0) {
    return (
      <p className="rounded-md border bg-muted p-4 text-sm text-muted-foreground">
        Las actualizaciones se publican cuando su fuente oficial queda verificada. Todavía no hay
        entradas publicadas.
      </p>
    );
  }
  return (
    <ol className="grid gap-5">
      {updates.map((update) => (
        <li key={`${update.standardCode}-${update.title}`} className="rounded-xl border bg-card p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-primary">
              {STANDARD_OPTIONS.find((option) => option.code === update.standardCode)?.label ?? update.standardCode}
            </span>
            <EditionSeal label={update.editionLabel} status={update.editionStatus} />
          </div>
          <h2 className="mt-2 font-heading text-xl font-bold">{update.title}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Publicada: {formatDate(update.publishedOn)}</p>
          <p className="mt-3">{update.summary}</p>
          {update.transitionNote ? (
            <p className="mt-3 rounded-md border bg-muted p-3 text-sm">
              <strong>Transición:</strong> {update.transitionNote}
            </p>
          ) : null}
          <p className="mt-3 text-sm">
            <a
              href={update.source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
            >
              {update.source.title}
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only">(se abre en una pestaña nueva)</span>
            </a>
            <span className="text-muted-foreground">
              {" "}
              · {update.source.organization} · Consultada el {formatDate(update.source.accessedAt)}
            </span>
          </p>
        </li>
      ))}
    </ol>
  );
}

export default function ActualizacionesPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold">Actualizaciones normativas 2026</h1>
        <p className="text-muted-foreground">
          Las fichas usan como base académica ISO 9001:2015, ISO 19011:2018 e ISO/IEC/IEEE
          90003:2018, que son las ediciones del curso. Aquí se resumen las ediciones publicadas
          después. Sus numerales no se mezclan con los de la base: cada ficha indica su edición.
        </p>
      </header>
      <Suspense fallback={<BlockSkeleton className="h-72" />}>
        <UpdatesList />
      </Suspense>
    </div>
  );
}
