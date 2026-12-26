#!/usr/bin/env bash
# Copies the PRODUCTION Supabase `public` schema + data into the LOCAL Supabase stack.
# Read-only against production (pg_dump). Wipes and rebuilds the local database.
#
# Production connection: put PROD_DB_URL in .env.prod.local (gitignored), e.g.
#   PROD_DB_URL="postgresql://postgres.<ref>:<password>@aws-0-<region>.pooler.supabase.com:5432/postgres"
# (Dashboard → Connect → Session pooler). Falls back to `supabase link` if unset.
set -euo pipefail
cd "$(dirname "$0")/.."

[ -f .env.prod.local ] && { set -a; . ./.env.prod.local; set +a; }
if [ -n "${PROD_DB_URL:-}" ]; then SRC=(--db-url "$PROD_DB_URL"); else SRC=(--linked); fi

docker info >/dev/null 2>&1 || { echo "Docker is not running. Start Docker Desktop first."; exit 1; }

mkdir -p supabase/dumps
echo "→ Dumping production schema (public)…"
npx supabase db dump "${SRC[@]}" --schema public -f supabase/dumps/schema.sql
echo "→ Dumping production data (public)…"
npx supabase db dump "${SRC[@]}" --schema public --data-only -f supabase/dumps/data.sql

npx supabase status >/dev/null 2>&1 || { echo "→ Starting local Supabase…"; npx supabase start; }

echo "→ Rebuilding local database from dumps…"
npx supabase db reset --local

echo "✓ Local database now mirrors production. Studio: http://127.0.0.1:55323"
