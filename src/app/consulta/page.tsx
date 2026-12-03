import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { SearchExperience } from "@/features/search/search-experience";
import { getServices } from "@/server/container";

export const metadata: Metadata = {
  title: "Consulta de fichas",
  description: "Busca fichas de auditoría por tema, sinónimo o numeral y filtra por norma, edición y capítulo.",
};

async function SearchLoader() {
  await connection();
  const services = getServices();
  const [standards, keywords] = await Promise.all([services.standards.list(), services.keywords.listIndexed()]);
  return <SearchExperience standards={standards} keywords={keywords} />;
}

export default function ConsultaPage() {
  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10 sm:px-6">
      <header className="space-y-2">
        <h1 className="font-heading text-3xl font-bold">Consulta de fichas</h1>
        <p className="max-w-2xl text-muted-foreground">
          Escribe un tema («no conformidades»), un sinónimo («NC») o un numeral («8.5.6»). La
          búsqueda ignora tildes y mayúsculas y tolera errores de digitación.
        </p>
      </header>
      <Suspense
        fallback={
          <div className="grid gap-8 lg:grid-cols-[18rem_1fr]" aria-hidden="true">
            <Skeleton className="hidden h-96 rounded-xl lg:block" />
            <div className="space-y-4">
              <Skeleton className="h-12 rounded-md" />
              <Skeleton className="h-56 rounded-xl" />
              <Skeleton className="h-56 rounded-xl" />
            </div>
          </div>
        }
      >
        <SearchLoader />
      </Suspense>
    </div>
  );
}
