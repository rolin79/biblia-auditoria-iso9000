# ADR-0003 — Entorno local: Docker con PostgreSQL 17 en contenedor

- **Estado:** Aceptada (2026-12-02).
- **Contexto:** El equipo de desarrollo no tenía Docker ni PostgreSQL, y sí otros motores de bases de datos nativos que no debían verse afectados. Se necesitaba una base de datos local aislada y reproducible.
- **Decisión:**
  - La BD corre como `postgres:17-alpine` (versión menor fijada en `compose.yaml`) con Docker Compose, en el proyecto `hea-iso`, con el volumen `hea_iso_pgdata` y la red interna `hea_iso_internal`.
  - En desarrollo, el puerto se publica solo en `127.0.0.1:5433`; se usa 5433 para no chocar con otra instancia de PostgreSQL.
  - La aplicación se ejecuta en el host con `pnpm dev` o como contenedor.
- **Requisitos para reproducir el entorno:**
  1. Docker Desktop. En Windows, con el backend WSL 2 y virtualización habilitada.
  2. Recomendado en Windows: limitar los recursos de WSL en `%UserProfile%\.wslconfig` (por ejemplo `memory=4GB`, `processors=4`, `swap=2GB`).
  3. Vigilar el espacio del disco virtual de Docker con `docker system df`.
- **Consecuencias:** las pruebas de integración usan una BD propia (`hea_iso_test`) en el mismo contenedor local; la crea `tests/integration/global-setup.ts`. No se usa Testcontainers.
