# Jachtbouw Zijlmans, nieuwe website

Gebouwd op 14 november 2026 met de website-bouwen skill, op basis van zijlmans.nl, de zustersite bootverhuurdrimmelen.nl en de 26 Google-reviews uit de bijlage.

## Bekijken

```bash
node websites/zijlmans-website/server.js
```

Open daarna http://localhost:8890. Uitrollen kan zo naar Vercel (statisch, `vercel.json` staat klaar). Pagina's opnieuw bouwen na een tekstwijziging: `node _bouw/bouw.mjs` (inhoud staat in dat bestand; `css/style.css` en `js/main.js` zijn handwerk).

## Concept

**Kernbelofte:** jouw stalen motorjacht, gebouwd naar jouw wens, op een familiewerf aan de Biesbosch die daarna ook je onderhoud doet.

**Het idee: de bouwtekening.** De site spreekt de taal van een werf: maatlijnen met eindstreepjes als label en als bewijsstrook onder de hero, werfplaatjes van messing met klinknagels als USP-kaarten, en specificaties op een messing typeplaat. Werfblauw (#1f1d9c) komt uit het oude logo en de oude koppen, messing (#c9a04f) is nieuw en hoort bij een jacht.

**Wow-moment:** de hero is de echte promofilm van de Eagle 1500 Elegance (twee fragmenten, 2,4 MB). Verderop de **brugmeter**: schuif naar de laagste brug op je route en de Eagles die eronder passen blijven oplichten, met een brug die meezakt boven een Eagle-silhouet. Dat speelt in op het sterkste argument uit de oude teksten: de lage doorvaarthoogte (vanaf 2,70 m) voor de Franse kanalen.

**Typografie:** Outfit (koppen, strak en schreefloos, accentwoord alleen in kleur) en Commissioner (tekst). Beide zelf gehost. De eerdere schreefletter is op 7 december 2026 vervangen: die oogde te AI-achtig.

## Pagina's

Home, Eagle-overzicht met modelkiezer, 10 modelpagina's (alle specificaties van de oude site, galerij met lichtbak, indelingstekeningen), occasions plus 3 occasionpagina's, service, de werf, boot kopen (koopadvies en verzekeren uit de oude blogs), verhuur (alle 16 huurboten met dagprijs, reserveren gaat via bootverhuurdrimmelen.nl), contact, privacy.

## Beeld

- Hero en stills: frames uit de twee promofilms op zijlmans.nl (1920 en 1280 breed). Dat is het scherpste materiaal dat er is.
- Modelfoto's: van zijlmans.nl. De meeste zijn maar 520 x 390 pixels; ze staan daarom in kleine kaders, nooit schermvullend.
- Verhuurboten: van bootverhuurdrimmelen.nl (zelfde adres, bootverhuur@zijlmans.nl).
- Stock (Unsplash, gratis licentie): Biesbosch-achtige kreek, vonken bij staal snijden. Bronnen in `_bouw/stock/bronnen.md`.
- Het logo is als vector nagetekend (de Z uit de oude huisstijl) met een woordmerk in Commissioner. Vervangen kan in de functie `logoZ` in `_bouw/bouw.mjs`.

## Keuring

`keuring.mjs`: 0 fouten. Opgelost tijdens de controle: lichtbakbeeld zonder maten, twee films van 14 en 16 MB teruggebracht tot korte rondgangen van 1,5 MB, te lange meta-omschrijvingen, drie beelden boven 300 kB. Blijven staan, met reden:
- "Geen duidelijke knop in de hero": vals alarm, de hero heeft twee knoppen (Eagle-modellen, bel de werf).
- Sitemap 21 van 22: de privacypagina staat er bewust niet in.
- Media samen 22 MB: komt door de volledige galerijen per model en occasion; elke pagina laadt alleen zijn eigen beelden, lazy.

Contrast en maten zijn in de browser gemeten op 1440 en 375 breed. De contrastmeldingen die overbleven gaan over tekst op foto's en verlopen, die het script niet kan zien; die zijn met het oog gecontroleerd. Geen horizontale scroll op mobiel.

## Open punten (eigenaar bevestigt of levert aan)

1. **Openingstijden zondag.** De footer van de oude site zegt "oktober t/m april gesloten, anders geopend", de contactpagina zegt "zondag gesloten". Nu staat er: zondag mei t/m september 09.00-18.00. Klopt dat?
2. **Prijzen nieuwbouw.** Alle Eagles staan op "prijs op aanvraag", net als nu. Een "vanaf"-prijs per model zou veel bezoekers helpen.
3. **Occasionprijzen** (€ 37.500, € 24.950, € 24.900) en de verhuurprijzen per dag zijn overgenomen van de huidige sites; graag bevestigen voor livegang.
4. **Eagle 1500 Cabrio:** de oude tekst zegt dat er "twee schepen van dit type in aanbouw" zijn. Op de nieuwe site staat dat dit op de vorige site stond; graag actualiseren of schrappen.
5. **Beeld:** nieuwe foto's van de werf, het team en Marcel (portret) zouden de site sterk verbeteren. Ook grotere foto's van de Eagle 1200, 1400, 1500 Sundance en Triqual (nu 520 pixels breed).
6. **Volledige films:** de modelpagina's van de 1500 Elegance en 1700 Cabrio tonen nu een rondgang van 28 seconden. De hele film (2 minuten, met muziek) kan op YouTube en dan worden ingesloten.
7. **Google-profiel:** de score en het aantal reviews zijn niet gemeten, dus die staan er niet op. De knop "Lees alle reviews op Google" wijst naar het Maps-profiel.
8. **Contactformulier** zet het bericht klaar in het mailprogramma van de bezoeker. Een eigen verzendsysteem (Mettafel) kan later.
9. **Geen 06-nummer** op de huidige site gevonden, dus geen WhatsApp-widget. Is er een mobiel nummer of WhatsApp Business? Dan bouwen we hem erbij.
10. **KvK-nummer** staat nergens; graag aanleveren voor de footer.
