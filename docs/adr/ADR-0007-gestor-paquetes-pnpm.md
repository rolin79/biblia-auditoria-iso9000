# ADR-0007 — Gestor de paquetes: pnpm

- **Estado:** Aceptada (2026-12-02, a pedido del propietario).
- **Contexto:** El plan suponía npm. El propietario pidió usar pnpm, que ya tiene instalado (10.34.9).
- **Decisión:**
  - pnpm **10.34.9**, fijado con `packageManager` en `package.json` y `engines.pnpm` `>=10 <11`. El lockfile es `pnpm-lock.yaml`; no se versiona `package-lock.json`.
  - pnpm 10 bloquea los scripts de instalación de las dependencias. La lista permitida está en `pnpm-workspace.yaml` (`onlyBuiltDependencies`): Prisma, esbuild, sharp, `@tailwindcss/oxide` y `unrs-resolver`.
  - `pnpm dlx` falla en Windows con `ERR_PNPM_NO_IMPORTER_MANIFEST_FOUND` (comprobado con shadcn). Para CLIs puntuales se usa `npx --yes <cli>@<versión>`. Las dependencias del proyecto se instalan siempre con pnpm.
  - **Pendiente:** el `Dockerfile` (Fase 8) y el CI (`pnpm/action-setup` + `pnpm install --frozen-lockfile`) usarán la misma versión de pnpm.
- **Consecuencias:** Los comandos documentados son `pnpm install`, `pnpm dev`, `pnpm test`, etc. Al instalar se ejecuta `prisma generate` (`postinstall`).
