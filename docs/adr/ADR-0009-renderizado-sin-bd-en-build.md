# ADR-0009 — Renderizado: lecturas de BD en cada petición y build sin BD

- **Estado:** Aceptada (2026-12-02)
- **Contexto:** `cacheComponents` (Next 16.4) prerenderiza en `next build` todo lo que no lea datos de la petición. Si un Server Component consulta PostgreSQL sin más, el build intenta conectarse a la BD. En CI y al construir la imagen Docker (Fase 8) no hay BD, y el contenido cambia con cada `seed`.
- **Decisión:**
  - Los componentes que leen la BD llaman a `await connection()` y van dentro de `<Suspense>` con un skeleton.
  - El *shell* estático (encabezado, textos y fallbacks) se prerenderiza; los datos se transmiten en streaming en cada petición (Partial Prerender, `◐` en la salida del build).
  - No se usa `"use cache"` sobre consultas a la BD: el build no debe depender de ella.
  - El buscador (`/consulta`) es un Client Component que consume `/api/v1/search` y `/api/v1/cards` con TanStack Query. Esas respuestas ya llevan `Cache-Control: s-maxage=300` para la caché del proxy.
  - `usePathname()`, que resalta la sección activa del menú, también va dentro de `<Suspense>`; el fallback es el mismo menú sin resaltar.
- **Consecuencias:**
  - `pnpm build` funciona sin BD (verificado el 2026-12-02).
  - Cada visita consulta la BD. Las consultas están indexadas (ADR-0004) y el volumen es académico. Si hiciera falta, se puede añadir `"use cache"` + `cacheLife` con invalidación por `cacheTag` al final del seed.
  - Un `notFound()` dentro de un bloque en streaming responde HTTP 200 con `<meta name="robots" content="noindex">` y la página 404, porque el estado ya se envió. La API (`/api/v1/cards/{slug}`) sí responde 404.
- **Hallazgo de las pruebas:** con el panel del navegador oculto, `requestAnimationFrame` no corre y React no revela ni hidrata los bloques en streaming. Es una condición del entorno de prueba (pestaña en segundo plano), no de la app; con el panel visible todo funciona.
