# ADR-0005 — Roles separados y Row Level Security para la publicación

- **Estado:** Aceptada (2026-12-02)
- **Decisión:**
  - BD dedicada `hea_iso_db` con el esquema `public` y `REVOKE CREATE ON SCHEMA public FROM PUBLIC` (se evita `multiSchema` de Prisma).
  - `hea_iso_migrator` es dueño del esquema y de las tablas, y ejecuta `prisma migrate deploy` y el seed. Se usa por `DIRECT_URL`.
  - `hea_iso_app` tiene `USAGE` en el esquema y `SELECT` en las tablas de contenido y en `mv_card_search`; nada más. Se usa por `DATABASE_URL`.
  - RLS habilitada en `audit_cards` (y en las tablas hijas, por join) con una política para `hea_iso_app`: `USING (validation_status = 'verified' AND published_at IS NOT NULL)`. Es defensa en profundidad: aunque un repositorio olvide el filtro, lo no verificado no sale.
  - CHECK `published_at IS NULL OR validation_status = 'verified'`.
  - El superusuario `postgres` solo se usa en el script de inicialización del contenedor (`db-init/01-roles.sql`), nunca en tiempo de ejecución.
- **Consecuencias:** Las pruebas de seguridad verifican que `hea_iso_app` no pueda hacer INSERT, UPDATE, DELETE ni DDL, y que no vea fichas `draft`.
