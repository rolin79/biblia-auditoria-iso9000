import { z } from "zod";
import { AppError } from "@/server/domain/errors";
import { MAX_QUERY_LENGTH } from "@/server/domain/text";

// Mensajes de validación en español (la API y la UI están en español de Colombia).
z.config(z.locales.es());

/** Códigos de norma admitidos en la API (prompt §18, plan §3). */
export const STANDARD_CODES = ["iso-9001", "iso-19011", "iso-iec-ieee-90003"] as const;
export const NORMATIVE_TYPES = ["requirement", "guideline", "guidance"] as const;

const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Formato de slug inválido");

const pagination = {
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
};

const filters = {
  standard: z.enum(STANDARD_CODES).optional(),
  edition: z.coerce.number().int().min(1987).max(2100).optional(),
  chapter: z.coerce.number().int().min(1).max(10).optional(),
  keyword: slug.optional(),
  type: z.enum(NORMATIVE_TYPES).optional(),
};

// `.strict()`: cualquier parámetro desconocido es un error 400 (lista blanca).
export const emptyQuerySchema = z.object({}).strict();

export const listQuerySchema = z.object({ ...pagination }).strict();

export const cardListQuerySchema = z.object({ ...pagination, ...filters }).strict();

export const clauseListQuerySchema = z
  .object({ ...pagination, standard: filters.standard, edition: filters.edition, chapter: filters.chapter })
  .strict();

export const searchQuerySchema = z
  .object({
    q: z.string().trim().min(1, "La consulta no puede estar vacía").max(MAX_QUERY_LENGTH),
    ...pagination,
    ...filters,
  })
  .strict();

export const slugParamSchema = slug;

export const standardIdParamSchema = z.union([z.enum(STANDARD_CODES), z.uuid()]);

export type ListQuery = z.infer<typeof listQuerySchema>;
export type CardListQuery = z.infer<typeof cardListQuerySchema>;
export type ClauseListQuery = z.infer<typeof clauseListQuerySchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;

function toDetails(error: z.ZodError) {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "query",
    message: issue.message,
  }));
}

/** Convierte los query params en un objeto validado o lanza VALIDATION_ERROR. */
export function parseQueryParams<T extends z.ZodType>(
  schema: T,
  searchParams: URLSearchParams,
): z.infer<T> {
  const raw: Record<string, string> = {};
  for (const key of new Set(searchParams.keys())) {
    const values = searchParams.getAll(key);
    if (values.length > 1) {
      throw new AppError("VALIDATION_ERROR", {
        details: [{ field: key, message: "Parámetro repetido" }],
      });
    }
    raw[key] = values[0] ?? "";
  }
  const result = schema.safeParse(raw);
  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", { details: toDetails(result.error) });
  }
  return result.data;
}

/** Valida un parámetro de ruta (slug o id) o lanza VALIDATION_ERROR. */
export function parsePathParam<T extends z.ZodType>(schema: T, value: string, field: string): z.infer<T> {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new AppError("VALIDATION_ERROR", { details: [{ field, message: "Valor inválido" }] });
  }
  return result.data;
}
