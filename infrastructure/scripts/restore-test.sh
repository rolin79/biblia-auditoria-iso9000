#!/bin/sh
# Prueba de restauración en un contenedor PostgreSQL TEMPORAL y desechable (no toca producción).
#   ./restore-test.sh /opt/hea-iso/backups/hea_iso_db_<fecha>.dump
# Comprueba checksum, restauración completa y conteos del catálogo; luego elimina el contenedor.
set -eu
DUMP="${1:?Uso: restore-test.sh <archivo.dump>}"
[ -f "$DUMP.sha256" ] && sha256sum -c "$DUMP.sha256"
NAME="hea-iso-restore-test-$$"
PW="$(head -c 24 /dev/urandom | od -An -tx1 | tr -d ' \n')"
cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT INT TERM

docker run -d --name "$NAME" --network none -e POSTGRES_PASSWORD="$PW" -e POSTGRES_DB=restore_check \
  postgres:17.12-alpine >/dev/null
i=0; until docker exec "$NAME" pg_isready -h 127.0.0.1 -U postgres -d restore_check >/dev/null 2>&1; do
  i=$((i + 1)); [ "$i" -gt 60 ] && { echo "restore-test: PostgreSQL temporal no arrancó" >&2; exit 1; }; sleep 1
done
# (-h 127.0.0.1: el servidor temporal de initdb solo escucha por socket; así se espera al definitivo.)
# Las políticas RLS y los GRANT nombran los roles: se crean sin LOGIN en el contenedor temporal.
docker exec "$NAME" psql -U postgres -d restore_check -v ON_ERROR_STOP=1 -q \
  -c "CREATE ROLE hea_iso_migrator NOLOGIN; CREATE ROLE hea_iso_app NOLOGIN;"
docker exec -i "$NAME" pg_restore -U postgres -d restore_check --no-owner --exit-on-error < "$DUMP"
GOT="$(docker exec "$NAME" psql -U postgres -d restore_check -At -v ON_ERROR_STOP=1 -c "
  select 'fichas=' || (select count(*) from audit_cards)
    || ' aprobadas=' || (select count(*) from audit_cards where validation_status='verified' and reviewed_by is not null)
    || ' evidencias=' || (select count(*) from evidence_items)
    || ' relaciones=' || (select count(*) from card_relationships)
    || ' migraciones=' || (select count(*) from _prisma_migrations where finished_at is not null and rolled_back_at is null)
    || ' fallidas=' || (select count(*) from _prisma_migrations where finished_at is null or rolled_back_at is not null);")"
echo "restore-test: $GOT"
# Valores esperados del catálogo aprobado (se pueden ajustar por entorno si el catálogo cambia).
EXPECTED="${EXPECTED:-fichas=88 aprobadas=88 evidencias=295 relaciones=59 migraciones=5 fallidas=0}"
if [ "$GOT" != "$EXPECTED" ]; then
  echo "restore-test: FALLO. Esperado: $EXPECTED" >&2
  exit 1
fi
echo "restore-test: restauración correcta y conteos esperados; contenedor temporal eliminado al salir."
