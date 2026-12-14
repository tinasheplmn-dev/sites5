# The Punch Boxing Tilburg, website

Nieuwe site voor The Punch Boxing, Ringbaan-Noord 105C in Tilburg. Gebouwd op 4 en 5 november 2026 met de skill `website-bouwen`.

## Concept

**De ring.** Je stapt de site binnen zoals je de zaal binnenstapt: eerst donker en filmisch (de aangeleverde video van Harold op de pads), daarna wit en koningsblauw zoals de echte ruimte. De drie ringtouwen in rood, wit en blauw zijn de signatuur:

- Onder de hero hangen drie touwen tussen twee hoekpalen. Ze veren mee met je scrollsnelheid (een kleine veersimulatie in `js/main.js`) en krijgen een duw als de kop "inslaat".
- De kop slaat in met een korte schok.
- Logo, eyebrows, footer en loopband dragen dezelfde drie lijnen.
- Knoppen en kaarten hebben een afgesneden hoek, als een ringhoek.

Kopregel: **Leer boksen zoals het hoort.** Dat sluit aan op wat leden steeds zeggen ("geen poespas, een echte boksschool", "elke les een leerdoel").
Kleur: koningsblauw #2350b4 (het blauw van #3463ae, een tint dieper zodat wit erop 7,3:1 haalt), blauwzwart #0a0c11, koel wit #f2f4f8, touwrood #e0383e alleen decoratief.
Typografie: Teko (affiche-letter zoals op de boksaffiches aan hun muur) en Radio Canada voor tekst. Zelf gehost.

## Pagina's

| Pagina | Doel |
|---|---|
| `index.html` | Video-hero, scorebord (4 rondes), drie affiche-kaarten, drie lessen, Harold, weekrooster, loopband met hun eigen muurtekst, reviews, drie rondes naar je eerste les |
| `lessen.html` | Elite boksen 16+, Jeugdboksen 12+, Boxercise (vrouwen), wedstrijdboksen, personal training, wat neem je mee, huisregels |
| `rooster.html` | Weekrooster met vandaag uitgelicht en per groep |
| `tarieven.html` | Alle tarieven met de bestaande PaynPlan-inschrijflinks, FAQ |
| `ons-verhaal.html` | Kees de Beer, Harold, waar ze voor staan, de zaal |
| `proefles.html` | De eigen proeflesplanner (zie hieronder), plus veelgestelde vragen |
| `contact.html` | Bellen, mailen, route, kaart, FAQ |
| `algemene-voorwaarden.html` | Volledig overgenomen |

## Techniek

Platte HTML, CSS en JavaScript, geen dependencies. Pagina's worden gebouwd met `node _bouw/bouw.mjs` uit `_bouw/paginas/*.html`; menu, footer en JSON-LD staan op één plek.
Het rooster staat ook als data bovenin `js/main.js` (voor de live chip "volgende training"); pas bij een roosterwijziging beide aan.

### Lokaal bekijken

```bash
node websites/thepunch-website/server.js
```

Daarna http://localhost:8451 (ook in `.claude/launch.json` als `thepunch-website`).

### Uitrollen

Statische host (Vercel, Netlify, Cloudflare Pages). `vercel.json` zet nette URL's aan; `.vercelignore` houdt `_bouw/` buiten de upload.

## Proeflesplanner (toegevoegd op 8 december 2026)

Op `proefles.html` staat een eigen planner volgens de vaste opzet uit de skill:

1. **Gegevens eerst**: voornaam, e-mail, mobiel (niet verplicht) en twee keuzes: leeftijd (16 of ouder, 12 tot en met 15) en ervaring. Het account ontstaat hier, zonder wachtwoord.
2. **Les, dan tijd**: de bezoeker kiest een les en ziet alleen de trainingen van die les, met in één zin wanneer die les is. Wisselt hij van les, dan wisselen de tijden mee.
3. **Bevestigen**: samenvatting en één vinkje.
4. **Mijn proefles**: een toegangskaart met de drie ringtouwen, knoppen voor agenda (echt `.ics`-bestand), route, verplaatsen en annuleren, de lijst "dit neem je mee" en een voorbeeld van de vier automatische mails (direct, 24 uur vooraf, 2 uur vooraf, de dag erna met het aanbod om lid te worden).

Regels die erin zitten: de momenten komen uit het echte rooster, voor de komende twee weken en minstens twee uur vooruit; een gratis proefles plan je één keer (wie er een heeft, kan alleen verplaatsen of annuleren en ziet "Mijn proefles" in het menu); zonder JavaScript staat er het telefoonnummer.

**Dit is alleen de voorkant.** Account en proefles staan in `localStorage` van de browser van de bezoeker; er gaat niets naar een server en er gaan geen mails uit. Onder de planner staat daarom de regel "Voorbeeld". Die verdwijnt met `demo: false` in `js/proefles-config.js`.

Om hem echt te maken is nodig: opslag van de aanmeldingen, het versturen van de vier mails, een lijst voor de club met wie er komt, en opvolging als iemand niet komt opdagen. Dat sluit aan op `assets/mettafel-backend.js` uit de skill en vraagt een Node-host in plaats van een statische host.

Bestanden: `js/proefles.js` (de kern, op beide sites gelijk), `js/proefles-config.js` (lessen, sluitingsdagen en mailteksten van deze club).

Lestijden van de planner aanpassen: de `slots` per les in `js/proefles-config.js`. Let op: het rooster staat ook op de pagina's zelf en bovenin `js/main.js` (voor de chip "volgende training"); pas bij een wijziging alle drie aan. Wie 12 tot en met 15 is, krijgt alleen Jeugdboksen te zien; 16 en ouder ziet alle drie de lessen.

## Beeld

- **Video (aangeleverd):** 1276x720, 20 seconden. Gekozen boven de foto omdat het echt beeld van Harold in de eigen ring is en de donkere, filmische sfeer de site meteen karakter geeft. Gedempt opnieuw gecodeerd: `hero.webm` 1,0 MB en `hero.mp4` 2,3 MB, met poster. Bij Save-Data of "minder beweging" speelt hij niet automatisch; er is een pauzeknop.
- **Foto 1.webp (aangeleverd):** donkere versie van de zakkenfoto, gebruikt als achtergrond van de slotband.
- **Zaalfoto's** (8 stuks, 1920 px) van de huidige site: ringhoek, zakkenrij, zaaloverzicht, fotomuur, knipsels, handschoenen.
- Stills uit de video in de kaarten. Geen stock en geen AI-beeld.

## Wat de keuring meldde en wat ik herstelde

- Keuring: 0 fouten. "Geen duidelijke knop in de hero" is vals alarm (twee knoppen aanwezig). "Geen webp naast og.jpg" is bewust: sociale media willen een jpg.
- Variatie (`--streng`): het touwrood lijkt op eerdere sites; het is een klein decoratief accent, het merk draagt het blauw. Gelaten.
- Contrastmeting, 8 pagina's op 1440 en 375: **echte fout gevonden en hersteld**: op de donkere paginakoppen en slotbanden stond donkerblauwe tekst. Daarnaast het "vandaag"-label (wit op rood, 4,4:1) en de kaartachtergronden. Nu 0 meldingen.
- Ontwerpmeting: tekst onder 16 px opgehoogd, leesbreedte begrensd, tikdoelen in topbalk en footer naar 44 px.
- Mobiel: de hero liep breder dan het scherm door te lange bullets; bullets ingekort en de grid begrensd.

## Open punten voor de eigenaar

1. **Tarieven bevestigen** (€54,95 / €49,95 / €44,95 voor 16+, €49,95 / €44,95 / €39,95 voor jeugd en Boxercise). Overgenomen van de huidige site.
2. **WhatsApp:** niet op de oude site gevonden. Is 06 164 394 27 ook WhatsApp? Dan voeg ik WhatsApp toe aan de actiebalk en het formulier.
3. **Proeflesplanner echt maken:** de planner is nu alleen de voorkant (zie "Proeflesplanner"). Voor de echte versie zijn opslag, mails en een lijst voor Harold nodig.
4. **Portret van Harold en foto's van lessen met leden:** er zijn alleen zaalfoto's. Een fotoshoot tijdens een training tilt de site verder op.
5. **Logo:** er is geen logobestand, alleen het merk op het ringkleed. Ik heb een woordmerk gemaakt met de drie touwen (één component, `logo()` in `bouw.mjs`). Lever het echte logo aan, dan wissel ik het in één keer.
6. **Google-reviews:** score en link niet kunnen uitlezen. Op de site staat "vijf sterren van onze leden" zonder getal. Graag de Google-link en score.
7. **Personal training:** wordt in reviews genoemd maar niet op de oude site. Ik noem het als "vraag naar de mogelijkheden". Graag bevestigen en eventueel prijs.
8. **Wedstrijdgroep:** reviews noemen een wedstrijdteam dat door Europa reist en "Coach van het jaar" staat op de knipselmuur. Niet als feit op de site gezet; lever details aan, dan maak ik er een sectie van.
9. **Adres Bokhamerstraat 5a** (op de oude contactpagina als "voor informatie") niet overgenomen; alleen het zaaladres staat erop.
10. **PaynPlan-link 32596** stond leeg op de oude tarievenpagina; niet overgenomen.
11. **Sluitingsdagen:** van The Punch zijn geen vakanties of sluitingsdagen bekend, dus de planner biedt elke lesdag aan (ook rond kerst). Geef de dagen door, dan zet ik ze in `gesloten` in `js/proefles-config.js`.
12. **Leeftijd per les in de planner:** Jeugdboksen is nu te kiezen vanaf 12 jaar, Elite en Boxercise vanaf 16. Klopt dat voor Boxercise?
