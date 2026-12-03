import { readFile } from "node:fs/promises";
import path from "node:path";
import {
  CONTENT_FILE_PATHS,
  contentFiles,
  type ContentBundle,
  type ContentFileName,
} from "@/schemas/content";

/** Carga y valida la forma de los archivos de `data/`. Solo para scripts de Node (seed, content:*). */
// CONTENT_DATA_DIR permite probar el seed con una copia de data/ (solo pruebas locales).
export const DEFAULT_DATA_DIR = path.resolve(process.cwd(), process.env["CONTENT_DATA_DIR"] ?? "data");

export class ContentLoadError extends Error {
  constructor(public readonly issues: string[]) {
    super(`El contenido de data/ tiene ${issues.length} error(es) de formato`);
    this.name = "ContentLoadError";
  }
}

export async function loadContent(dataDir: string = DEFAULT_DATA_DIR): Promise<ContentBundle> {
  const issues: string[] = [];
  const bundle: Partial<Record<ContentFileName, unknown>> = {};

  for (const name of Object.keys(contentFiles) as ContentFileName[]) {
    const file = CONTENT_FILE_PATHS[name];
    let raw: unknown;
    try {
      raw = JSON.parse(await readFile(path.join(dataDir, file), "utf8"));
    } catch (error) {
      issues.push(`${file}: no se pudo leer o no es JSON válido (${(error as Error).message})`);
      continue;
    }
    const parsed = contentFiles[name].safeParse(raw);
    if (parsed.success) {
      bundle[name] = parsed.data;
    } else {
      for (const issue of parsed.error.issues) {
        issues.push(`${file}: ${formatPath(raw, issue.path)} — ${issue.message}`);
      }
    }
  }

  if (issues.length > 0) throw new ContentLoadError(issues);
  return bundle as ContentBundle;
}

/** Ruta legible: usa el slug del elemento cuando existe ("[iso-9001-…].evidence[2]"). */
function formatPath(raw: unknown, issuePath: PropertyKey[]): string {
  const [first, ...rest] = issuePath;
  let label = String(first ?? "");
  if (typeof first === "number" && Array.isArray(raw)) {
    const item: unknown = raw[first];
    const id =
      item && typeof item === "object"
        ? ((item as Record<string, unknown>)["slug"] ??
          (item as Record<string, unknown>)["code"] ??
          (item as Record<string, unknown>)["url"] ??
          (item as Record<string, unknown>)["number"])
        : undefined;
    label = typeof id === "string" ? `[${id}]` : `[${first}]`;
  }
  return [label, ...rest.map((p) => (typeof p === "number" ? `[${p}]` : `.${String(p)}`))].join("");
}
