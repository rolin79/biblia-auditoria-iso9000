#!/bin/sh
# Envoltorio para cron (root): entorno, rutas y bloqueo explícitos. Registra en /var/log/hea-iso-backup.log.
#   /etc/cron.d/hea-iso-backup:
#     SHELL=/bin/sh
#     PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
#     0 3 * * * root /opt/hea-iso/infrastructure/scripts/backup-cron.sh
set -eu
export PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
export LC_ALL=C.UTF-8
export CONTAINER=hea-iso-db
export BACKUP_DIR=/opt/hea-iso/backups
export KEEP=14
LOG=/var/log/hea-iso-backup.log
umask 077
exec 9>/run/hea-iso-backup.lock
flock -n 9 || { echo "$(date -u +%FT%TZ) backup ya en curso; se omite" >> "$LOG"; exit 0; }
{
  echo "$(date -u +%FT%TZ) inicio"
  if /bin/sh /opt/hea-iso/infrastructure/scripts/backup.sh; then
    echo "$(date -u +%FT%TZ) fin correcto"
  else
    rc=$?; echo "$(date -u +%FT%TZ) FALLO (código $rc)"; exit "$rc"
  fi
} >> "$LOG" 2>&1
