"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AlertCircle, ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { AuditCardSummary } from "@/components/cards/audit-card-summary";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { formatNumber } from "@/lib/labels";
import { MAX_QUERY_LENGTH } from "@/server/domain/text";
import type { KeywordDto, SearchResultDto, StandardDto } from "@/server/dto";
import { FilterPanel } from "./filter-panel";
import {
  FILTER_KEYS,
  type FilterPatch,
  type SearchState,
  SearchError,
  readSearchState,
  toPageQuery,
  useSearch,
} from "./use-search";

const DEBOUNCE_MS = 250;

interface Props {
  standards: StandardDto[];
  keywords: KeywordDto[];
}

function ResultsSkeleton() {
  return (
    <div className="grid gap-4" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-56 rounded-xl" />
      ))}
    </div>
  );
}

export function SearchExperience({ standards, keywords }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const state = readSearchState(new URLSearchParams(searchParams.toString()));

  // Texto del buscador: local mientras se escribe, sincronizado con la URL tras 250 ms.
  const [text, setText] = useState(state.q);
  const [lastUrlQ, setLastUrlQ] = useState(state.q);
  if (state.q !== lastUrlQ) {
    // La URL cambió desde fuera (atrás/adelante o un enlace): se adopta su consulta.
    setLastUrlQ(state.q);
    setText(state.q);
  }

  function navigate(next: SearchState) {
    const query = toPageQuery(next);
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  }

  useEffect(() => {
    const trimmed = text.trim().slice(0, MAX_QUERY_LENGTH);
    if (trimmed === state.q) return;
    const timer = setTimeout(() => {
      setLastUrlQ(trimmed);
      navigate({ ...state, q: trimmed, page: 1 });
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
    // Solo debe reaccionar al texto; `state` se lee en el momento de navegar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  function updateFilters(patch: FilterPatch) {
    const filters = { ...state.filters };
    for (const [key, value] of Object.entries(patch)) {
      if (value) filters[key as keyof FilterPatch] = value;
      else delete filters[key as keyof FilterPatch];
    }
    navigate({ ...state, filters, page: 1 });
  }

  function clearFilters() {
    navigate({ ...state, filters: {}, page: 1 });
  }

  function goToPage(page: number) {
    navigate({ ...state, page });
    document.getElementById("resultados")?.focus();
  }

  const { data, isPending, isError, error, refetch, isFetching } = useSearch(state);
  const keywordName = (slug: string | undefined) => keywords.find((keyword) => keyword.slug === slug)?.name ?? slug;
  const activeFilterCount = FILTER_KEYS.filter((key) => state.filters[key]).length;

  const filterPanel = (idPrefix: string) => (
    <FilterPanel
      standards={standards}
      keywords={keywords}
      filters={state.filters}
      onChange={updateFilters}
      onClear={clearFilters}
      idPrefix={idPrefix}
    />
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <aside aria-labelledby="filtros-titulo" className="hidden lg:block">
        <div className="sticky top-24 rounded-xl border bg-card p-5">
          <h2 id="filtros-titulo" className="mb-4 font-heading text-base font-bold">
            Filtros
          </h2>
          {filterPanel("desktop")}
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        <form
          role="search"
          aria-label="Buscar fichas"
          onSubmit={(event) => {
            event.preventDefault();
            const trimmed = text.trim().slice(0, MAX_QUERY_LENGTH);
            setLastUrlQ(trimmed);
            navigate({ ...state, q: trimmed, page: 1 });
          }}
          className="flex gap-2"
        >
          <label htmlFor="consulta-q" className="sr-only">
            Buscar por tema, palabra clave o numeral
          </label>
          <Input
            id="consulta-q"
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_QUERY_LENGTH}
            placeholder="Ej.: información documentada, 9.2, trasabilidad"
            className="h-12 text-base"
            autoComplete="off"
          />
          <Sheet>
            <SheetTrigger asChild>
              <Button type="button" variant="outline" className="h-12 gap-2 lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filtros{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 overflow-y-auto">
              <SheetHeader>
                <SheetTitle>Filtros</SheetTitle>
                <SheetDescription>Los resultados se actualizan al elegir cada filtro.</SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-6">{filterPanel("mobile")}</div>
            </SheetContent>
          </Sheet>
        </form>

        {activeFilterCount > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Filtros activos">
            {FILTER_KEYS.filter((key) => state.filters[key]).map((key) => {
              const value = state.filters[key];
              const label =
                key === "keyword"
                  ? keywordName(value)
                  : key === "standard"
                    ? standards.find((standard) => standard.code === value)?.shortName
                    : key === "chapter"
                      ? `Capítulo ${value}`
                      : key === "edition"
                        ? `Edición ${value}`
                        : value === "requirement"
                          ? "Requisito"
                          : value === "guideline"
                            ? "Directriz"
                            : "Orientación";
              return (
                <li key={key}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-9 gap-1 rounded-full"
                    onClick={() => updateFilters({ [key]: undefined })}
                    aria-label={`Quitar filtro: ${label}`}
                  >
                    {label}
                    <X className="size-3.5" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : null}

        <section id="resultados" tabIndex={-1} aria-labelledby="resultados-titulo" className="space-y-4 outline-none">
          <h2 id="resultados-titulo" className="sr-only">
            Resultados
          </h2>
          <p className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
            {isPending
              ? "Buscando…"
              : isError
                ? ""
                : data.meta.total === 0
                  ? "Sin resultados."
                  : `${formatNumber(data.meta.total)} ${data.meta.total === 1 ? "ficha" : "fichas"}${
                      data.mode === "search" ? ` para «${state.q}»` : ""
                    }${isFetching ? " · actualizando…" : ""}`}
          </p>

          {isPending ? (
            <ResultsSkeleton />
          ) : isError ? (
            <div role="alert" className="flex flex-col items-start gap-3 rounded-xl border border-destructive/40 bg-card p-5">
              <p className="flex items-center gap-2 font-medium text-destructive">
                <AlertCircle className="size-5" aria-hidden="true" />
                {error.message}
              </p>
              {error instanceof SearchError && error.status === 400 ? (
                <Button
                  type="button"
                  className="h-11"
                  onClick={() => {
                    setText("");
                    setLastUrlQ("");
                    navigate({ q: "", page: 1, filters: {} });
                  }}
                >
                  Limpiar búsqueda y filtros
                </Button>
              ) : (
                <Button type="button" onClick={() => void refetch()} className="h-11">
                  Reintentar
                </Button>
              )}
            </div>
          ) : data.items.length === 0 ? (
            <div className="space-y-3 rounded-xl border bg-card p-5">
              <p className="font-medium">No encontramos fichas con esos criterios.</p>
              <p className="text-sm text-muted-foreground">
                Revisa la ortografía, quita algún filtro o prueba con una de estas palabras clave:
              </p>
              <ul className="flex flex-wrap gap-2">
                {keywords.slice(0, 8).map((keyword) => (
                  <li key={keyword.slug}>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-full"
                      onClick={() => {
                        setText("");
                        setLastUrlQ("");
                        navigate({ q: "", page: 1, filters: { keyword: keyword.slug } });
                      }}
                    >
                      {keyword.name}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <>
              {data.meta.correctedQuery ? (
                <p className="rounded-md border bg-muted p-3 text-sm" role="status">
                  Mostramos resultados para «<strong>{data.meta.correctedQuery}</strong>», la
                  escritura más cercana en el catálogo.
                </p>
              ) : null}
              {data.meta.fuzzy ? (
                <p className="rounded-md border bg-muted p-3 text-sm">
                  No hubo coincidencias exactas. Mostramos resultados aproximados por similitud
                  de escritura.
                </p>
              ) : null}
              <ol className="grid gap-4">
                {data.items.map((card) => (
                  <li key={card.slug}>
                    <AuditCardSummary
                      card={card}
                      matchedBy={"matchedBy" in card ? (card as SearchResultDto).matchedBy : undefined}
                    />
                  </li>
                ))}
              </ol>
              {data.meta.totalPages > 1 ? (
                <nav aria-label="Paginación" className="flex items-center justify-between gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 gap-1"
                    disabled={state.page <= 1}
                    onClick={() => goToPage(state.page - 1)}
                  >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    Anterior
                  </Button>
                  <p className="text-sm text-muted-foreground">
                    Página {state.page} de {data.meta.totalPages}
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 gap-1"
                    disabled={state.page >= data.meta.totalPages}
                    onClick={() => goToPage(state.page + 1)}
                  >
                    Siguiente
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Button>
                </nav>
              ) : null}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
