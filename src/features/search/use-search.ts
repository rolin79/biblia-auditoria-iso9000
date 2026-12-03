"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import type { CardSummaryDto, PageMeta, SearchResultDto } from "@/server/dto";

/** Filtros que viajan en la URL de `/consulta` (los mismos de la API, plan §3). */
export const FILTER_KEYS = ["standard", "edition", "chapter", "keyword", "type"] as const;
export type FilterKey = (typeof FILTER_KEYS)[number];
export type FilterPatch = Partial<Record<FilterKey, string | undefined>>;

export interface SearchState {
  q: string;
  page: number;
  filters: Partial<Record<FilterKey, string>>;
}

export interface SearchResponse {
  items: (CardSummaryDto | SearchResultDto)[];
  meta: PageMeta & { fuzzy?: boolean; correctedQuery?: string | null };
  mode: "search" | "browse";
}

export const PAGE_SIZE = 10;

export function readSearchState(params: URLSearchParams): SearchState {
  const filters: SearchState["filters"] = {};
  for (const key of FILTER_KEYS) {
    const value = params.get(key);
    if (value) filters[key] = value;
  }
  const page = Number.parseInt(params.get("page") ?? "1", 10);
  return { q: (params.get("q") ?? "").trim(), page: Number.isFinite(page) && page > 0 ? page : 1, filters };
}

/** Serializa el estado para la URL de la página (sin valores vacíos ni `page=1`). */
export function toPageQuery(state: SearchState): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q);
  for (const key of FILTER_KEYS) {
    const value = state.filters[key];
    if (value) params.set(key, value);
  }
  if (state.page > 1) params.set("page", String(state.page));
  return params.toString();
}

export const CONNECTION_ERROR_MESSAGE =
  "No hay conexión con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.";

export class SearchError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function fetchResults(state: SearchState, signal: AbortSignal): Promise<SearchResponse> {
  const mode = state.q ? "search" : "browse";
  const params = new URLSearchParams(toPageQuery({ ...state, page: 1 }));
  params.set("page", String(state.page));
  params.set("limit", String(PAGE_SIZE));
  let response: Response;
  try {
    response = await fetch(`/api/v1/${mode === "search" ? "search" : "cards"}?${params}`, {
      signal,
      headers: { Accept: "application/json" },
    });
  } catch (error) {
    // Una solicitud cancelada (el usuario siguió escribiendo) no es un error que mostrar.
    if (signal.aborted) throw error;
    // Fallo de red: mensaje comprensible en lugar del texto técnico del navegador (AUD-12).
    throw new SearchError(CONNECTION_ERROR_MESSAGE, 0);
  }
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok || !body || typeof body !== "object" || !("success" in body) || body.success !== true) {
    const message =
      body && typeof body === "object" && "error" in body && body.error && typeof body.error === "object" && "message" in body.error
        ? String(body.error.message)
        : "No fue posible consultar las fichas.";
    throw new SearchError(
      response.status === 429 ? "Demasiadas consultas seguidas. Espera unos segundos." : message,
      response.status,
    );
  }
  const { data, meta } = body as unknown as { data: SearchResponse["items"]; meta: SearchResponse["meta"] };
  return { items: data, meta, mode };
}

/** Consulta con TanStack Query: caché por estado, cancelación con `signal` y datos previos. */
export function useSearch(state: SearchState) {
  return useQuery({
    queryKey: ["cards", state],
    queryFn: ({ signal }) => fetchResults(state, signal),
    placeholderData: keepPreviousData,
    // Un 400 (parámetros inválidos en la URL) no mejora al reintentar.
    retry: (failureCount, error) =>
      failureCount < 1 && !(error instanceof SearchError && error.status >= 400 && error.status < 500),
  });
}
