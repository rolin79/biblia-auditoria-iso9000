#!/bin/sh
# Crea los roles de la aplicación (ADR-0005). PostgreSQL ejecuta este script UNA sola vez,
# cuando el volumen hea_iso_pgdata está vacío. Las contraseñas vienen de variables de
# entorno y se pasan a psql como variables (:'var'), nunca concatenadas en el SQL.
set -eu

: "${HEA_ISO_MIGRATOR_PASSWORD:?Falta HEA_ISO_MIGRATOR_PASSWORD}"
: "${HEA_ISO_APP_PASSWORD:?Falta HEA_ISO_APP_PASSWORD}"
# "true" solo en desarrollo: permite a prisma migrate dev crear su BD sombra.
MIGRATOR_CREATEDB="${HEA_ISO_MIGRATOR_CREATEDB:-false}"

psql -v ON_ERROR_STOP=1 \
  --username "$POSTGRES_USER" \
  --dbname "$POSTGRES_DB" \
  -v db="$POSTGRES_DB" \
  -v migrator_pw="$HEA_ISO_MIGRATOR_PASSWORD" \
  -v app_pw="$HEA_ISO_APP_PASSWORD" <<'SQL'
-- Rol de migraciones: crea y altera objetos. No es superusuario.
CREATE ROLE hea_iso_migrator LOGIN PASSWORD :'migrator_pw' NOSUPERUSER NOCREATEROLE NOINHERIT;
-- Rol de la app: solo lectura (los GRANT de tablas y la RLS van en la migración SQL).
CREATE ROLE hea_iso_app LOGIN PASSWORD :'app_pw' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;

-- Nadie más puede conectarse ni crear objetos en public.
REVOKE ALL ON DATABASE :"db" FROM PUBLIC;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;

GRANT CONNECT, TEMPORARY ON DATABASE :"db" TO hea_iso_migrator;
-- CREATE en la BD permite instalar extensiones confiables (unaccent, pg_trgm).
GRANT CREATE ON DATABASE :"db" TO hea_iso_migrator;
GRANT USAGE, CREATE ON SCHEMA public TO hea_iso_migrator;

GRANT CONNECT ON DATABASE :"db" TO hea_iso_app;
GRANT USAGE ON SCHEMA public TO hea_iso_app;
SQL

if [ "$MIGRATOR_CREATEDB" = "true" ]; then
  psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
    -c "ALTER ROLE hea_iso_migrator CREATEDB;"
fi

echo "db-init: roles hea_iso_migrator y hea_iso_app creados en $POSTGRES_DB."
