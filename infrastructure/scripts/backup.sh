#!/bin/sh
# Copia de seguridad lógica de la BD del aplicativo ISO (formato custom de pg_dump).
#   BACKUP_DIR=/opt/hea-iso/backups ./backup.sh
# - Se ejecuta DENTRO del contenedor hea-iso-db (no hay puertos publicados).
# - No imprime contraseñas: usa el superusuario local del contenedor por socket.
# - Retención: KEEP copias (por defecto 14). Permisos 600.
set -eu
CONTAINER="${CONTAINER:-hea-iso-db}"
BACKUP_DIR="${BACKUP_DIR:?Falta BACKUP_DIR}"
KEEP="${KEEP:-14}"
umask 077
mkdir -p "$BACKUP_DIR"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
OUT="$BACKUP_DIR/hea_iso_db_$STAMP.dump"

docker exec "$CONTAINER" sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" --format=custom --no-owner' > "$OUT.part"
# Verificación mínima: el archivo es un volcado legible y contiene la tabla de fichas.
docker exec -i "$CONTAINER" pg_restore --list < "$OUT.part" | grep -q "TABLE public audit_cards"
mv "$OUT.part" "$OUT"
sha256sum "$OUT" > "$OUT.sha256"
echo "backup: $OUT ($(wc -c < "$OUT") bytes)"

# Retención: se conservan las KEEP más recientes.
ls -1t "$BACKUP_DIR"/hea_iso_db_*.dump 2>/dev/null | tail -n +"$((KEEP + 1))" | while read -r old; do
  rm -f "$old" "$old.sha256"
done
