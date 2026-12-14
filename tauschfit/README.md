# Tausch Fit, nieuwe website

Kickboksen, pads, bokszak, fitness en personal training van Pascal Tausch in Elshout, vlak bij Drunen. Gebouwd op 5 november 2026 met de skill `website-bouwen`, zonder vragenronde (de opdrachtgever sliep en liet de keuzes aan mij).

## Bekijken

```bash
cd websites/tauschfit-website && node server.js
```

Daarna http://localhost:8481. In de app: preview `tauschfit-website` uit `.claude/launch.json`.

Pagina's aanpassen in `_bouw/paginas/*.html` (header, footer, score en contactgegevens staan één keer in `_bouw/bouw.mjs`), daarna `node _bouw/bouw.mjs`.

Uitrollen: map uploaden naar Vercel (of elke statische host). `vercel.json` zet nette URL's aan; `.vercelignore` houdt `_bouw` en de server buiten de upload.

## Concept: kick je fit, til je sterker

Twee disciplines onder één schild, precies zoals de twee silhouetten in hun logo (de vrouw die tilt, de man die trapt).

- **Beeldtaal: donker staal met een ijsblauwe gloed.** Zwart als de nieuwe zaal; alles wat licht geeft is ijsblauw, uit het schild van het logo.
- **Hero:** de headervideo van tauschfit.nl over de volle breedte. De tekstoverlays "Kickboksen Drunen" zijn eruit geknipt, de beelden zijn staalblauw gekleurd en er ligt een blauwe gloed overheen. Op mobiel een staande versie uit hun video van de nieuwe locatie. Achter het vrijstaande schild draaien de stralen uit het logo mee met de scroll.
- **Signatuur, het schild:** bullets, avatars en eyebrows zijn kleine schildjes; de drie USP's zijn schilden met een verloop-omlijning en een foto erin.
- **Bento met zeven trainingen**, elke tegel met leeftijd en dagen, en een gloed bij hover.
- **Combi-kiezer:** vink kickboksen en/of fitness aan en je ziet direct je abonnement en prijs (beide = Alles-in-1 voor €46,50, je bespaart €9,50; niets = personal coaching). Zonder JavaScript staat de combi er gewoon.
- **Rooster** met vandaag uitgelicht en in de hero een live chip met de eerstvolgende les.
- **De zaal:** hun eigen film in een staand kader, met twee zwevende foto's van de nieuwe fitnessruimte.

**Kleur:** inkt #090c0f, staalblauw #5a8da4 (het schild, ongewijzigd), ijsblauw #93c9e0 (knoppen en accent), #224859 voor staalblauw op licht, papier #edf2f5 voor de prijzensectie.
**Typografie:** Alumni Sans 800 in hoofdletters (smal en zwaar, als de letters van het logo) en Be Vietnam Pro. Beide zelf gehost.
**Iconen:** eigen set in `assets/iconen.svg` (trap, pads, bokszak, halter, schild, wissel, appel, enzovoort).

## Pagina's

| Pagina | Doel |
|---|---|
| `index.html` | Overtuigen en naar de proefles |
| `trainingen.html` | Alle trainingen met tijden, prijzen en het 12 wekenprogramma |
| `rooster.html` | Weekrooster en de weg naar de Tausch Gym-app |
| `prijzen.html` | Combi-kiezer, volledige prijslijst, vragen |
| `over-ons.html` | Pascal, de gym, Roos van Bijsterveld |
| `proefles.html` | De proeflesplanner, met FAQ |
| `contact.html` | Vraagformulier via WhatsApp of mail, beide locaties, FAQ |

## Proeflesplanner (alleen de voorkant)

Op `proefles.html`, script in `js/planner.js`, rooster en teksten in `PLANNER` bovenin `_bouw/bouw.mjs`.

1. Gegevens (voornaam, e-mail, 13+ of kind van 7-12, ervaring): het account ontstaat hier, zonder wachtwoord. Kiest iemand "kind", dan staat Kids kickboksen alvast aan.
2. Training kiezen, daarna alleen de momenten van díe training in de komende twee weken.
3. Bevestigen.
4. Mijn proefles: kaartje met de datum in een schild, agenda-bestand (.ics), route naar het adres van die training, verplaatsen, annuleren en een voorbeeld van de vier automatische mails.

Het is een voorbeeld: account en proefles staan in `localStorage`, er gaan geen mails uit. Let op: de starttijden komen uit de Tausch Gym-app, de eindtijden zijn een aanname (een uur, kids 45 minuten), en de fitnessmomenten zijn een voorbeeldindeling (fitness heeft geen vaste lessen). Voor de echte versie: opslag en mails via `assets/mettafel-backend.js`, of een koppeling met hun Trainin-app.

## Feedbackronde 8 december 2026

- Het embleem in de hero staat nu precies in het midden van de stralencirkel (de stralen hangen aan het schild zelf, de muisbeweging is eruit).
- Proeflesplanner ingebouwd; alle proeflesknoppen wijzen ernaar.
- Titels van subpagina's ingekort en op één regel; bullets in subpagina-headers naast elkaar.

Bestaand systeem overgenomen: lidmaatschap en reserveren lopen via hun Trainin-app (`tauschgym.trainin.app`); de site linkt erheen, bouwt niets na.

## Beeld

- Video's: `_bouw/bron/` bevat de originelen van tauschfit.nl. Verwerkt tot `hero-breed.mp4` (2,1 MB), `hero-staand.mp4` (2,0 MB) en `zaal.mp4` (1,5 MB, laadt pas als hij in beeld komt).
- Let op: de headervideo is opgenomen in de oude zaal (shirts van kickboksendrunen.nl). Door de kleurbehandeling valt dat nauwelijks op, maar nieuwe opnames in de zaal in Elshout zouden de hero nog sterker maken.
- Foto's: eigen site (studioreeks 2023, zaalfoto's 2023, kids, dames, Pascal, Roos), licht koeler gemaakt. Geen stockbeeld.
- Logo: vrijstaand gemaakt. In header en hero staat het schild zonder letters met een witte stickerrand (leesbaar op donker), met "Tausch Fit" als tekst ernaast. Het complete logo staat als `assets/img/logo.png`.

## Keuring

- `keuring.mjs`: 0 fouten na reparatie (zaalvideo was 4 MB, nu 1,5 MB). Waarschuwing "geen duidelijke knop in de hero" klopt niet (twee knoppen aanwezig). `logo.png` heeft geen webp-versie: alleen gebruikt in structured data.
- Variatie: het ijsblauw lijkt op vier eerdere sites in andere branches en plaatsen. Bewust gelaten, want het komt rechtstreeks uit hun schild. Radius naar 2 px gezet.
- Browsermeting op 1440 en 375, alle zes pagina's: contrast schoon, geen horizontale scroll, alle bullets op één regel, menu, kiezer en formulier doorgeklikt.
- Gerepareerd: prijsbon nam de grijze tekstkleur van de lichte sectie over, glaseffect op de header weggehaald, bento-rijen begrensd, lange bullets ingekort, kruimelpad-tikdoelen vergroot, staalblauw iets dieper voor 7:1 op licht.

## Open punten (voor Pascal)

1. **Locaties.** De oude site noemt Scheidingstraat 1 (Hal C) voor fitness en Veilingstraat 20 voor kickboksen, pads, bokszak en personal training; Google kent alleen Scheidingstraat. Klopt dit nog? Dan blijven beide staan, anders gaat Veilingstraat eruit.
2. **Naam.** Tausch Fit of Tausch Gym? Site en logo zeggen Fit, Google, app en Instagram zeggen Gym. De site gebruikt Tausch Fit en noemt de app Tausch Gym-app.
3. **Openingstijden fitness.** "Elke dag open" komt uit de fitnessblokken in Trainin (ook za en zo). Graag de echte openingstijden, dan komen die in de footer.
4. **Rooster** komt uit Trainin, week van 2 november 2026 (ook de basis van de planner; eindtijden en fitnessmomenten zijn een aanname). Ladies only staat als lesvorm in de app maar had die week geen tijd.
5. **Tarieven bevestigen** (overgenomen van de site). Inschrijfgeld, contractduur en opzegtermijn staan nergens; graag aanvullen.
6. **12 wekenprogramma en voedingsadvies:** prijs en opzet ontbreken.
7. **Krav Maga, poweryoga en sportmassage** staan nog op de oude site maar niet in het rooster; daarom weggelaten. Zijn ze er nog?
8. **Reviews:** de review van Tim van Dinther noemde nog "Kickboksen Drunen"; licht aangepast naar de huidige naam. Twee reviews staan in het Engels, bewust zo gelaten.
9. KvK-nummer voor de footer.
