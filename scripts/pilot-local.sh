#!/usr/bin/env bash
# Sessão de demonstração isolada, sem porta TCP para o banco.
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
unset PGHOSTADDR PGSERVICE PGSERVICEFILE
export PATH="$(pg_config --bindir):$PATH"
if [[ -n "${VERCEL:-}" || "${NODE_ENV:-}" = production ]]; then exit 1; fi
if [[ "${1:-}" == verify ]]; then
  PILOT_TEST=fresh
  PILOT_PASSWORD="$(openssl rand -hex 24)"
fi
if [[ -z "${PILOT_PASSWORD:-}" ]]; then
  read -rsp 'Crie uma senha local para as contas fictícias (mínimo de 10 caracteres): ' PILOT_PASSWORD
  echo
fi
[[ ${#PILOT_PASSWORD} -ge 10 ]] || exit 1
export PILOT_PASSWORD
mkdir -p .pilot-local
cluster="$PWD/.pilot-local/demo"
if [[ "${PILOT_TEST:-}" == 1 ]]; then cluster="$PWD/.pilot-local/db-v2"; fi
if [[ "${PILOT_TEST:-}" == fresh ]]; then cluster="$(mktemp -d "$PWD/.pilot-local/ensaio.XXXXXXXX")"; fi
if [[ ! -e "$cluster/PG_VERSION" ]]; then
  initdb -D "$cluster" --auth-local=peer --auth-host=reject --encoding=UTF8 --locale=C >/dev/null
fi
export PILOT_SOCKET="$(mktemp -d /tmp/fm-pilot.XXXXXXXX)"
pg_ctl -D "$cluster" -l "$PWD/.pilot-local/postgres.log" -o "-k $PILOT_SOCKET -h '' -p 5432" -w start
trap 'pg_ctl -D "$cluster" -m fast -w stop; rmdir "$PILOT_SOCKET"' EXIT
if ! psql -X -h "$PILOT_SOCKET" -p 5432 -U "$(id -un)" -d postgres -Atc "SELECT 1 FROM pg_database WHERE datname='fm_pilot'" | grep -qx 1; then
  createdb -h "$PILOT_SOCKET" -p 5432 -U "$(id -un)" fm_pilot
fi
export DATABASE_URL="postgresql://$(id -un)@localhost/fm_pilot?host=$PILOT_SOCKET"
export DIRECT_URL="$DATABASE_URL" JWT_SECRET="$(openssl rand -hex 32)"
export PILOT_QUEUE_KEY="$(openssl rand -hex 32)"
node_modules/.bin/prisma generate
node_modules/.bin/prisma migrate deploy
node --import tsx scripts/seed-pilot.ts
unset PILOT_PASSWORD
if [[ "${1:-}" == verify ]]; then
  export PGHOST="$PILOT_SOCKET" PGPORT=5432 PGUSER="$(id -un)"
  # O cluster acabado de criar é exclusivo deste ensaio. Nenhum banco prévio é substituído.
  createdb fm_restore
  pg_dump -Fc fm_pilot | pg_restore --exit-on-error -d fm_restore
  compare_table() {
    psql -XAt -v ON_ERROR_STOP=1 -d "$1" -c "SELECT row_to_json(t)::text FROM public.\"$2\" t ORDER BY 1" | sha256sum
  }
  tables=$(psql -XAt -v ON_ERROR_STOP=1 -d fm_pilot -c "SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY 1")
  [[ -n "$tables" ]]
  for table in $tables; do
    source_digest=$(compare_table fm_pilot "$table")
    restored_digest=$(compare_table fm_restore "$table")
    [[ "$source_digest" == "$restored_digest" ]] || { echo "Divergência em $table"; exit 1; }
  done
  echo "Restauração conferida em $(wc -w <<< "$tables") tabelas."
  node --import tsx scripts/verify-rehearsal.ts
  exit 0
fi
if ! node --import tsx scripts/prepare-voice.ts | python3 scripts/pilot-voice.py; then
  echo "Voz alternativa indisponível. O piloto ainda aceita a voz local do navegador."
fi
echo "Professor: professor@piloto.test • Coordenação: coordenacao@piloto.test • Alunos: ITA2026.0002 e ITA2026.0005"
node_modules/.bin/next dev --webpack -H 127.0.0.1 -p 3102
