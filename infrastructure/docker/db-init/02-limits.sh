#!/bin/sh
# Límites del rol de la aplicación (AUD-04). Se ejecuta una sola vez, con el volumen vacío,
# después de 01-roles.sh. Una consulta de búsqueda anómala no puede ocupar la BD indefinidamente.
set -eu
TIMEOUT="${HEA_ISO_APP_STATEMENT_TIMEOUT:-5s}"
case "$TIMEOUT" in
  *[!0-9a-z]*|"") echo "db-init: HEA_ISO_APP_STATEMENT_TIMEOUT inválido" >&2; exit 1 ;;
esac
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  -v t="$TIMEOUT" <<'SQL'
ALTER ROLE hea_iso_app SET statement_timeout = :'t';
ALTER ROLE hea_iso_app SET idle_in_transaction_session_timeout = '30s';
ALTER ROLE hea_iso_app CONNECTION LIMIT 20;
SQL
echo "db-init: límites aplicados a hea_iso_app (statement_timeout=$TIMEOUT)."
