# Van Lokven Tuinen, nieuwe homepage

Vernieuwde homepage voor Van Lokven Tuinen (hoveniersbedrijf, Heesch), gebouwd op 14 november 2026 als voorproef voor de eigenaar: één pagina die laat zien hoe de volledige site eruit zou zien. Alleen `index.html` is gebouwd; knoppen naar dienstpagina's en de juridische pagina's doen bewust nog niets (zie Open punten).

## Concept

**Een strakke tuin, precies zoals afgesproken.** Dat is de zin uit de reviews en uit hun eigen bedrijfsfilm ("Afspraak is gewoon afspraak"), en daar draait de pagina om. Het ene idee dat alles draagt is **het tuinpad van stapstenen**: de hero wisselt projecten via stapstenen, de drie USP's zijn tegels, en de werkwijze is een pad dat zich tekent terwijl je scrolt, met vijf stapstenen die oplichten.

- **Hero:** full-bleed crossfade van vijf eigen projectfoto's (Ken Burns, 6,5 s per foto), met projectnaam, teller en stapstenen als kiezer.
- **USP-tegels:** drie donkere tegels met mint verloopomlijning en stills uit de bedrijfsfilm.
- **Diensten:** bento-raster van zes diensten met eigen beeld.
- **Filmstrook:** stille loop van 17 seconden met schone fragmenten uit hun YouTube-bedrijfsfilm, plus knop naar de hele film met geluid.
- **Werkwijze:** vijf stappen langs het tuinpad (signatuur, scroll-gekoppeld).
- **Familiebedrijf, reviews (uitgelicht plus raster, carrousel op mobiel), slot-CTA met formulier, footer.**
- Mobiel: vaste actiebalk (bellen, WhatsApp, gratis gesprek). Desktop: WhatsApp-widget rechtsonder.

## Huisstijl

- Kleur: navy `#161a26` en mint `#7fd3a0` uit hun eigen logo en film (de Webflow-blauwen van de oude site waren framework-restanten). Nieuw: koel groenig papier `#f2f5f1` zodat de foto's ademen, en `#1a5637` als mint-op-licht voor tekst (7:1). Mint als knopkleur met donkere tekst, zoals in hun film.
- Typografie: Epilogue (koppen, 700-800) en DM Sans (tekst), zelf gehost in `assets/fonts/`.
- Logo: uit het slotframe van de bedrijfsfilm (1080p) geknipt als luminantiemasker (`assets/img/logo-boom-mask.png`, `logo-volledig-mask.png`). Daardoor is het in elke kleur te tonen via CSS `mask`. Het oude logobestand van de site was maar 270 px breed. Zodra de eigenaar een vectorlogo levert, vervang je alleen de twee maskers en `favicon.svg`.

## Beeld

- `assets/img/project-1..5`: de vijf aangeleverde PNG's (1672 px), opgeschaalde versies van projectfoto's van de oude site.
- `assets/video/werk-strook.mp4` en stills (`team-ploeg`, `team-kruiwagen`, `tegels-leggen`, `handen-stenen`): uit de YouTube-bedrijfsfilm `isn_RiNohNc`, bijgesneden tot het beeldvlak zonder logo-band en icoonbalk. Bron in `_bouw/video/`.
- Overige foto's (`*-568.webp`, `tuin-pergola-gazon`): van de oude site, alleen de foto's die eruitzien als eigen werk. De stockfoto's en het AI-beeld van de oude site zijn niet gebruikt.
- `assets/og.jpg`, favicons: gegenereerd uit project 1 en het logomasker.

## Draaien en uitrollen

```bash
node websites/vanlokven-website/server.js
```

Dan http://localhost:8970. Ook geregistreerd in `.claude/launch.json` als `vanlokven-website`. Uitrollen: de map als statische site naar Vercel (`vercel.json` staat klaar), geen build-stap. Met `?foto=1` achter de URL staat alles statisch (voor screenshots).

## Keuring (14 nov 2026)

- `keuring.mjs`: 0 fouten. Waarschuwingen die bewust blijven: `og.jpg` blijft jpg omdat sociale media geen webp-OG lezen, en "geen duidelijke knop in de hero" is een meetfout van het script (de hero heeft twee grote knoppen; het script leest de sectie niet tot het einde).
- `contrast.js` op 1440 en 390: 0 problemen (in de statische stand; tijdens de reveal-animatie meet het script tijdelijk opacity 0, dat is verwacht).
- `meten.js`: alle regels groen behalve twee meetartefacten: de spatiëring-regel ziet "sans-serif" in de fallback aan voor een serif (Epilogue is een grotesk, -0,02em is correct), en de leesbreedte-schatting gebruikt een afwijkende letterbreedte. De verborgen blokken die het script telt zijn het dichtgeklapte mobiele menu.
- Gerepareerd na de eerste ronde: hero-kop van vier naar twee regels, projectkiezer viel achter de USP-tegels, videostill met ondertitel vervangen, dienstenraster naar twaalf kolommen (geen wees), reviews-wees weg, badge in de werkwijze overschreven door motion.css, sticky kolom op mobiel, tikdoelen van de stapstenen naar 44 px, hero-bullets op één regel op 375 px.

## Ronde 2 (7 dec 2026, na feedback)

- Hero: titel, bullets en knoppen staan nu links tegen de paginamarge en hoog in beeld (niet meer in een gecentreerde kolom onderaan). Elke hero-bullet heeft een eigen icoon (schep, prijslabel, team, garantiezegel).
- Familiebedrijf-sectie opnieuw ingericht: licht, één scherpe projectfoto (druivenpergola) met "Sinds 2014"-badge, drie punten met icoon en drie feiten. De videostill van de bouwplaats is weg.
- Afspraakplanner in het formulier: de bezoeker kiest een dag (zeven dagen vooruit, geen zondag) en een tijd (08.00, 10.30, 13.00, 15.30, 18.00; zaterdag tot 13.00). Beschikbaarheid is nu **fictief** (vaste bezetting per datum). Het gekozen moment gaat mee in de mail; zonder keuze wijst het formulier erop. Voor echt: koppelen aan de agenda van Jeffrey (Mettafel of Google Agenda).
- Koppen letterlijk gemaakt ("Tuinaanleg, onderhoud, houtwerk, bestrating en gazon", "Zo verloopt je tuinproject, in vijf stappen", "Klanten over Van Lokven Tuinen", "Plan een gratis gesprek over je tuin").
- Gecontroleerd met animaties aan (geen verborgen blokken na scrollen), contrast 0 problemen op 1440 en 390.

## Open punten voor de eigenaar

1. **Google-score en aantal reviews.** De 23 reviews komen uit de bijlage; score en totaal konden we niet verifiëren. De reviewknoppen linken nu naar een Google-zoekopdracht; vervang door de echte profiel-URL (Google Bedrijfsprofiel, "Reviews delen").
2. **Openingstijden.** De oude site is inconsistent (header: za tot 20.00, footer: za tot 15.00). We hebben de footer aangehouden: ma t/m vr 06.00-20.00, za 06.00-15.00.
3. **Logo in vector.** Nu geknipt uit de film. Een SVG of groot PNG van de ontwerper maakt het scherper op grote schermen.
4. **Projectnamen en plaatsen** bij de vijf hero-foto's zijn beschrijvend ingevuld (wat er te zien is), niet met echte projectnamen of plaatsen. Graag aanvullen.
5. **Teamnamen.** In de tekst staat "Jeffrey en zijn vaste ploeg"; reviews noemen Mike, Peter en Vince. Bevestigen wie er nu in het team zit, dan kan er een teamfoto en voorstelblok bij.
6. **Formulier en planner** maken nu een e-mail klaar in het mailprogramma van de bezoeker (fail-open); de beschikbare tijden zijn fictief. Voor de volledige site: een echt aanvraagsysteem (Mettafel) gekoppeld aan de agenda, met bevestiging.
7. **Knoppen zonder bestemming:** de zes dienstkaarten, de vacature en de juridische links (`data-toekomst`). Die pagina's horen bij de volledige site.
8. **Erkend leerbedrijf** (Stagemarkt, 14 nov 2024) staat als chip in de hero; bevestigen dat dit nog actueel is.
9. De bedrijfsfilm bevat de slogan "Een droomtuin is vakmanschap" en twee andere; die staan letterlijk op de filmstrook. Akkoord?
