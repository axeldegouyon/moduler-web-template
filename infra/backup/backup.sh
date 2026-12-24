#!/bin/sh
# Back up the databases and the uploaded files, encrypted, to a place off the server.
#
# Usage: backup now | test | restore <folder> | schedule
#   now       back up, then forget what is older than the retention
#   test      restore the last backup into a temporary Postgres and count the orders
#   restore   write the last backup to a folder of the container
#   schedule  back up every day at BACKUP_AT (UTC), and test on the first of the month
set -eu

at=${BACKUP_AT:-02:30}

work=$(mktemp -d)
# Always the same path, so that restic compares a dump with the one of the day before.
dumps=/tmp/dumps
server="$work/postgres"
trap 'pg_ctl --pgdata "$server" --mode immediate stop >/dev/null 2>&1 || true; rm -rf "$work" "$dumps"' EXIT
export RESTIC_CACHE_DIR=/tmp/restic-cache

# Tell the uptime checks how a job went.
report() {
  [ -n "${BACKUP_REPORT_TOKEN:-}" ] || return 0
  wget --quiet --output-document /dev/null --timeout 10 --post-data '' \
    --header "Authorization: Bearer $BACKUP_REPORT_TOKEN" \
    "http://gatus:8080/api/v1/endpoints/jobs_backup/external?success=$1" || true
}

dump() {
  PGPASSWORD=$2 pg_dump --host postgres --username "$1" --format custom --file "$dumps/$1.dump" "$1"
}

backup() {
  restic cat config >/dev/null 2>&1 || restic init
  mkdir -p "$dumps"
  dump medusa "$MEDUSA_DB_PASSWORD"
  # The databases of tools that never started are empty, and that is fine.
  dump umami "$UMAMI_DB_PASSWORD"
  dump dittofeed "$DITTOFEED_DB_PASSWORD"
  restic backup --quiet --host store "$dumps" /uploads
  restic forget --quiet --host store --group-by host --prune \
    --keep-daily "${BACKUP_KEEP_DAILY:-14}" --keep-weekly "${BACKUP_KEEP_WEEKLY:-8}" \
    --keep-monthly "${BACKUP_KEEP_MONTHLY:-12}"
}

check() {
  restic check --quiet
  restic restore latest --quiet --host store --target "$work/restored"
  initdb --pgdata "$server" --auth trust --username postgres --no-locale >/dev/null 2>&1
  pg_ctl --pgdata "$server" --wait --log "$work/log" \
    --options "-c listen_addresses= -c unix_socket_directories=$work" start >/dev/null
  createdb --host "$work" --username postgres medusa
  file=$(find "$work/restored" -name medusa.dump)
  pg_restore --host "$work" --username postgres --dbname medusa --no-owner --exit-on-error "$file"
  orders=$(psql --host "$work" --username postgres --dbname medusa --tuples-only --no-align \
    --command 'SELECT count(*) FROM "order"')
  pg_ctl --pgdata "$server" stop >/dev/null
  echo "The last backup can be restored; it holds $orders orders."
}

# Run in a new shell, because `set -e` has no effect on the left of `||`.
run() {
  if "$0" "$1"; then
    touch /state/last-success
    report true
  else
    echo "The $1 of the backup failed" >&2
    report false
  fi
}

case "${1:-}" in
  now) backup ;;
  test) check ;;
  restore) restic restore latest --host store --target "$2" ;;
  schedule)
    # Seconds since midnight; the leading zeros would mean an octal number.
    hours=${at%:*} minutes=${at#*:}
    start=$((${hours#0} * 3600 + ${minutes#0} * 60))
    while true; do
      now=$(date +%s)
      wait=$(((86400 + start - now % 86400) % 86400))
      # At least a minute, so that a run that ends within its own minute does not start again.
      sleep $((wait > 60 ? wait : wait + 86400))
      run now
      [ "$(date +%d)" != 01 ] || run test
    done
    ;;
  *)
    echo "Usage: backup now | test | restore <folder> | schedule" >&2
    exit 64
    ;;
esac
