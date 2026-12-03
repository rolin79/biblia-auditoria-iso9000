import type { MetadataRoute } from "next";
import { STANDARD_CODES } from "@/schemas/api";

/**
 * Mapa del sitio con las rutas estáticas y las normas. No consulta la BD (el build no la
 * tiene); las fichas se descubren desde la consulta y los enlaces internos.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const paths = ["/", "/consulta", "/normas", "/actualizaciones-2026", "/acerca-de", ...STANDARD_CODES.map((code) => `/normas/${code}`)];
  return paths.map((path) => ({ url: `${appUrl}${path === "/" ? "" : path}` }));
}
