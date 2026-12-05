#!/bin/bash
# Test na de livegang of elke oude WordPress-URL met een 301 op de juiste nieuwe pagina uitkomt.
#   bash tools/test-doorverwijzingen.sh                         (live domein)
#   bash tools/test-doorverwijzingen.sh https://iets.pages.dev  (testadres van de host)
BASIS="${1:-https://vandintherwoninginrichting.nl}"
# Tweede argument: een IP-adres om naartoe te verbinden. Handig vlak na een livegang, als de
# DNS-cache van deze computer nog naar de oude server wijst.
HOST="${BASIS#*://}"; HOST="${HOST%%/*}"
if [ -n "$2" ]; then CURLOPT=(--resolve "$HOST:443:$2" --resolve "$HOST:80:$2"); else CURLOPT=(); fi
cd "$(dirname "$0")/.."
goed=0; fout=0
while read -r van naar code; do
  [ -z "$van" ] || [ "${van:0:1}" = "#" ] && continue
  uit=$(curl -s "${CURLOPT[@]}" -o /dev/null -w "%{http_code} %{redirect_url}" "$BASIS$van")
  status=${uit%% *}; doel=${uit#* }
  doel=${doel#$BASIS}
  if [[ "$status" =~ ^30[178]$ ]] && [ "$doel" = "$naar" ]; then goed=$((goed+1)); else fout=$((fout+1)); echo "FOUT  $van  ->  $status $doel  (verwacht $naar)"; fi
done < _redirects
for p in / /vloeren /raambekleding /zonwering /wand-en-plafond /projectstoffering /projecten /showroom /contact /blog /privacy /pvc-vloer-in-den-bosch /visgraat-pvc-vloer /woonwinkel-den-bosch /de-juiste-zonwering-voor-uw-huis /sitemap.xml /robots.txt /llms.txt /feed.xml; do
  s=$(curl -s "${CURLOPT[@]}" -o /dev/null -w "%{http_code}" "$BASIS$p"); [ "$s" = "200" ] && goed=$((goed+1)) || { fout=$((fout+1)); echo "FOUT  $p geeft $s"; }
done
s=$(curl -s "${CURLOPT[@]}" -o /dev/null -w "%{http_code}" "$BASIS/bestaat-niet-$$"); [ "$s" = "404" ] && goed=$((goed+1)) || { fout=$((fout+1)); echo "FOUT  onbekende pagina geeft $s in plaats van 404"; }
echo "$goed goed, $fout fout"
