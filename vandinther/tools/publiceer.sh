#!/bin/bash
# Zet de site online via de repo github.com/tinasheplmn-dev/vandinther-woninginrichting.
#
#   bash tools/publiceer.sh          voorbeeldlink (GitHub Pages, branch main)
#   bash tools/publiceer.sh live     livesite (branch live, voor Cloudflare Pages, Vercel of Netlify)
#
# Voorbeeld: elke pagina krijgt noindex, zodat Google de voorbeeldlink niet als
# tweede site ziet. Live: precies de site zoals hij in deze map staat.
# Voorbeeld staat een minuut later op https://tinasheplmn-dev.github.io/vandinther-woninginrichting/
set -e

MODUS="${1:-voorbeeld}"
BRON="$(cd "$(dirname "$0")/.." && pwd)"
REPO="https://github.com/tinasheplmn-dev/vandinther-woninginrichting.git"

if [ "$MODUS" = "live" ]; then
  KLOON="$HOME/vandinther-live"; TAK="live"
else
  KLOON="$HOME/vandinther-publiek"; TAK="main"
fi

if [ ! -d "$KLOON/.git" ]; then
  echo "Map ophalen ($TAK)..."
  git clone -q "$REPO" "$KLOON"
  if [ "$TAK" = "live" ]; then
    if git -C "$KLOON" ls-remote --exit-code --heads origin live >/dev/null 2>&1; then
      git -C "$KLOON" checkout -q live
    else
      git -C "$KLOON" checkout -q --orphan live
      git -C "$KLOON" rm -rq . >/dev/null 2>&1 || true
    fi
  fi
else
  git -C "$KLOON" checkout -q "$TAK"
  git -C "$KLOON" pull -q --ff-only origin "$TAK" 2>/dev/null || true
fi

node "$BRON/_bouw/genereer/genereer.mjs" >/dev/null

rsync -a --delete \
  --exclude='.git' --exclude='.nojekyll' --exclude='node_modules' --exclude='.DS_Store' \
  --exclude='_bouw' --exclude='server.js' --exclude='tools' \
  "$BRON/" "$KLOON/"
# Interne notities (open punten, keuzes) horen niet op de publieke site.
rm -f "$KLOON/README.md"
# macOS maakt .DS_Store aan in de kloonmap zelf; die verraadt mapinhoud en hoort niet online.
find "$KLOON" -name '.DS_Store' -delete

if [ "$MODUS" != "live" ]; then
  touch "$KLOON/.nojekyll"
  # Voorbeeldlink: niet indexeren.
  find "$KLOON" -name '*.html' -exec sed -i '' 's|<meta name="robots" content="[^"]*">|<meta name="robots" content="noindex, nofollow">|' {} +
  # De 404 gebruikt paden vanaf de root; op GitHub Pages staat de site in een submap.
  sed -i '' -E 's#(href|src)="/#\1="/vandinther-woninginrichting/#g' "$KLOON/404.html"
  printf 'User-agent: *\nDisallow: /\n' > "$KLOON/robots.txt"
  # GitHub Pages bouwt niet met een .well-known-map erin; de voorbeeldlink heeft hem niet nodig.
  rm -rf "$KLOON/.well-known" "$KLOON/.htaccess"
fi

cd "$KLOON"
git add -A
if git diff --cached --quiet; then
  echo "Niets gewijzigd, $TAK is al bij."
  exit 0
fi
git commit -q -m "Site bijgewerkt ($TAK) op $(date '+%-d %B %Y, %H:%M')"
git push -q origin "$TAK"
if [ "$MODUS" = "live" ]; then
  echo "Klaar. Branch live is bijgewerkt; de host zet hem binnen een paar minuten online."
else
  echo "Klaar. Over ongeveer een minuut staat het op:"
  echo "https://tinasheplmn-dev.github.io/vandinther-woninginrichting/"
fi
