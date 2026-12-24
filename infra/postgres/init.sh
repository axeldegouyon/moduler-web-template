#!/bin/sh
# Create one database per service, each with an owner that sees no other one. Runs once, when
# the volume is empty.
set -eu

create() {
  psql --username "$POSTGRES_USER" --set ON_ERROR_STOP=1 \
    --set name="$1" --set password="$2" <<'SQL'
CREATE ROLE :"name" LOGIN PASSWORD :'password';
CREATE DATABASE :"name" OWNER :"name";
REVOKE ALL ON DATABASE :"name" FROM PUBLIC;
SQL
}

create medusa "$MEDUSA_DB_PASSWORD"
create umami "$UMAMI_DB_PASSWORD"
create dittofeed "$DITTOFEED_DB_PASSWORD"
# Temporal, which runs Dittofeed's journeys, creates its two databases itself.
psql --username "$POSTGRES_USER" --set ON_ERROR_STOP=1 --command 'ALTER ROLE dittofeed CREATEDB'
