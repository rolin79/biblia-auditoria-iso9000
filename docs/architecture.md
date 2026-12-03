# Arquitectura

Este documento resume la arquitectura del aplicativo.

## Versiones

Verificadas con `npm view <paquete> version` y `dist-tags` el **2026-12-02**. Se fijan versiones exactas. En las bibliotecas de shadcn queda `^` y el lockfile las fija.

| Componente | Versión | Nota |
|---|---|---|
| Node.js | 24.14.0 (`.nvmrc` = 24) | LTS |
| pnpm | 10.34.9 | ADR-0007 |
| Next.js / eslint-config-next | 16.4.6 | App Router, Turbopack. La plantilla trae `cacheComponents` y `partialPrefetching` activos |
| React / React DOM | 19.3.1 | |
| TypeScript | 6.0.3 | **No 7.0.2:** typescript-eslint 8.x exige `<6.1.0` |
| ESLint | 9.39.5 | **No 10.16.0:** `eslint-plugin-react`, `jsx-a11y` e `import` (dentro de eslint-config-next 16.4.6) declaran como máximo `^9` |
| Tailwind CSS / @tailwindcss/turbopack | 4.3.5 | |
| shadcn (CLI) | 4.23.1 | Estilo `new-york`, base Radix (`radix-ui`), utilidad `cn` (paquete oficial de shadcn) |
| Prisma / @prisma/client / @prisma/adapter-pg | 7.10.1 | **No 8.0.0-rc.36:** el tag `latest` de `prisma` apunta a una RC. Se usa `prisma.config.ts`, el generator `prisma-client` (salida en `src/generated/prisma`) y el adapter pg |
| pg | 8.23.1 | Driver del adapter |
| Zod | 4.6.7 | |
| TanStack Query | 5.108.4 | |
| pino | 10.4.0 | |
| lucide-react | 1.86.0 | |
| Vitest / @vitest/coverage-v8 | 5.1.2 | |
| Playwright | 1.65.2 | Se configura en la Fase 7 |
| tsx | 4.23.15 | Scripts (seed y validación de contenido) |
| PostgreSQL (imagen) | `postgres:17.12-alpine` | Última 17.x publicada (17.13 no existe al 2026-12-02) |
| Docker Desktop / Engine / Compose | 4.101.0 / 29.10.1 / v5.8.1 | ADR-0003 |

## Notas de Next.js 16.4 relevantes para las fases siguientes
- La documentación de la versión instalada está en `node_modules/next/dist/docs/` y es la referencia.
- El antiguo `middleware.ts` ahora es **`proxy.ts`** (`01-app/01-getting-started/16-proxy.md`). La Fase 4 usa ese nombre.
- `cacheComponents: true`: los datos dinámicos (consultas a la BD) van dentro de `<Suspense>` o con `"use cache"`. Revisar `01-getting-started/08-caching.md` antes de la Fase 5.
