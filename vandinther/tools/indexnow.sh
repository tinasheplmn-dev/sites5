#!/bin/bash
# Meldt alle pagina's bij IndexNow (Bing, en daarmee ook Copilot en ChatGPT zoeken, plus Yandex en Seznam).
# Draai dit pas als de site live op het eigen domein staat, en opnieuw na grote wijzigingen.
#   bash tools/indexnow.sh
cd "$(dirname "$0")/.."
SLEUTEL=$(cat _bouw/genereer/indexnow-sleutel.txt)
URLS=$(python3 -I -c 'import json,sys; print(json.dumps([l.strip() for l in open(sys.argv[1]) if l.strip()]))' _bouw/indexnow-urls.txt)
curl -s -o /dev/null -w "IndexNow antwoordt %{http_code} (200 of 202 is goed)\n" -X POST "https://api.indexnow.org/indexnow" \
  -H "Content-Type: application/json; charset=utf-8" \
  -d "{\"host\":\"vandintherwoninginrichting.nl\",\"key\":\"$SLEUTEL\",\"keyLocation\":\"https://vandintherwoninginrichting.nl/$SLEUTEL.txt\",\"urlList\":$URLS}"
