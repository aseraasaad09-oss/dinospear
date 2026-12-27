#!/bin/bash
# Runs sql/planet_v01.sql on a throwaway local Postgres with small stand-ins for the tables that already exist, then checks the rules.
set -e; cd "$(dirname "$0")/../.."; BIN=$(ls -d /usr/lib/postgresql/*/bin | tail -1); D=$(mktemp -d); chmod 777 "$D"; RUN=""; [ "$(id -u)" = 0 ] && RUN="runuser -u postgres --"
trap '$RUN $BIN/pg_ctl -D $D/db -m immediate stop >/dev/null 2>&1; rm -rf "$D"' EXIT
$RUN $BIN/initdb -D $D/db -A trust >/dev/null; $RUN $BIN/pg_ctl -D $D/db -o "-k $D -p 5499 -c listen_addresses=''" -w start >/dev/null
P="psql -h $D -p 5499 -U postgres -v ON_ERROR_STOP=1 -qAt"
$P -f tools/planet/stubs.sql; $P -f sql/planet_v01.sql > $D/c1; $P -f sql/planet_v01.sql > $D/c2; CODE=$(tail -1 $D/c2); OLD=$(tail -1 $D/c1); $P -v code="$CODE" -v old="$OLD" -f tools/planet/test.sql
