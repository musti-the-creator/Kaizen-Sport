#!/bin/bash
# Kaizen System – einmaliges Setup + Deploy auf Vercel
set -e
cd "$(dirname "$0")"
echo "[SYSTEM] 1/5 Vercel-Login & Projekt verknüpfen …"
npx -y vercel@latest link --yes

echo "[SYSTEM] 2/5 Push-Schlüssel erzeugen …"
KEYS=$(npx -y web-push@3 generate-vapid-keys --json)
PUB=$(node -e "console.log(JSON.parse(process.argv[1]).publicKey)" "$KEYS")
PRIV=$(node -e "console.log(JSON.parse(process.argv[1]).privateKey)" "$KEYS")
SECRET=$(openssl rand -hex 24)
setenv () { npx -y vercel@latest env rm "$1" production -y >/dev/null 2>&1 || true; printf "%s" "$2" | npx -y vercel@latest env add "$1" production >/dev/null; echo "  $1 gesetzt"; }
if [ -z "$SKIP_KEYS" ]; then
  setenv VAPID_PUBLIC_KEY "$PUB"
  setenv VAPID_PRIVATE_KEY "$PRIV"
  setenv CRON_SECRET "$SECRET"
fi

echo "[SYSTEM] 3/5 Datenbank (Upstash Redis, kostenlos) anbinden …"
if ! npx -y vercel@latest integration add upstash; then
  echo ""
  echo "  Automatisch ging's nicht. Bitte kurz im Browser:"
  echo "  vercel.com → dein Projekt → Storage → Create Database → Upstash for Redis (Free) → mit Projekt verbinden."
  read -p "  Fertig? Enter drücken … "
fi

echo "[SYSTEM] 4/5 Deploy …"
npx -y vercel@latest --prod

echo "[SYSTEM] 5/5 Fertig. Öffne die URL oben in Safari → Teilen → „Zum Home-Bildschirm“."
