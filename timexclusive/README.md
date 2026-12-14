# TIM Exclusive Gardens, nieuwe homepage

Vernieuwde homepage voor TIM Exclusive Gardens (bureau voor exclusieve tuinen, Doetinchem), gebouwd op 14 november 2026 als voorproef voor de eigenaar: één pagina die laat zien hoe de volledige site eruit zou zien. Gebouwd: `index.html` en `inspiratiesessie.html`; knoppen naar project-, dienst- en juridische pagina's doen bewust nog niets (zie Open punten).

## Concept

**Jouw exclusieve tuin, van schets tot laatste steen.** Tims eigen woorden, en de belofte van Design & Build: wie tekent, bouwt ook. Het ene idee dat alles draagt is **van dag naar avond**. De site is donker navy met goud, als een tuin na zonsondergang, met ivoren secties als daglicht ertussen. De signatuur is de dag/avond-schuif: de bezoeker zet zelf het licht aan in een ontwerp. Dat is letterlijk wat in hun design package zit (animatie dag- en avondbeeld).

- **Hero:** crossfade van vijf avondprojecten (Ken Burns, 7 s per foto), projectkiezer met gouden lijnen.
- **Drie passe-partoutkaarten (USP):** ivoor met gouden verloopomlijning, Romeinse nummering.
- **Portfolio:** editorial raster van vijf uitgelichte projecten met hun eigen Engelse taglines.
- **Dag en avond (signatuur):** schuif over twee renders van hetzelfde standpunt (project Connected living garden); glijdt bij binnenkomst één keer van dag naar avond.
- **Inspire, Design, Build:** hun eigen "Process beats promises" als band.
- **Inspiratiesessie:** gratis, 2 tot 3 uur, in Doetinchem, met de zes stappen van hun landingspagina en het citaat van Mark & Linda.
- **Exclusive Design Package:** City € 7.000, Villa € 11.000, Landscape en Limitless op aanvraag, met wat erin zit en de vuistregels (circa € 400 per m2, vanaf 150K). Alles letterlijk van de huidige homepage en FAQ.
- **Team TIM, Instagram-collage (9 echte posts), opdrachtgevers aan het woord, slot-CTA met het aanvraagformulier van de inspiratiesessie, footer.**
- Mobiel: vaste actiebalk (bellen, WhatsApp, inspiratiesessie). Desktop: WhatsApp-widget naar Tims persoonlijke nummer.

## Huisstijl

- Kleur: navy `#151945` en goud `#9d8e5d` uit hun logo, met `#0e1130` als diepere basis, `#d3bd80` als goud voor tekst op donker en `#56481f` als goud voor tekst op licht (7:1). Ivoor `#f4f1ea` voor de lichte secties.
- Typografie: Tenor Sans (koppen, strakke elegante schreefloze; het accentwoord alleen in goud, niet cursief) en Jost (tekst), zelf gehost in `assets/fonts/`. Oranienbaum is na feedback van 7 dec vervangen (schreefletter met cursieve accenten oogde "AI-achtig"). Vorm: scherp (2 px), gouden haarlijnen, dubbele lijst als passe-partout.
- Logo: `assets/logo-tim.svg` is hun eigen SVG zonder de navy achtergrondrect, met goud als `currentColor`, als symbool (`#logo`) herbruikbaar in header, footer en widget. Favicons zijn een vereenvoudigd monogram; vervang ze door een export van het echte logo.

## Beeld

- Alles van de huidige site (`wp-content/uploads`, 1600 px) en van hun Instagram (640 px, 9 posts). Geen stock. Bron en herkomst per beeld in `_bouw/dossier.md`; originelen in `_bouw/bron/`, `_bouw/insta/`, `_bouw/dagnacht/`.
- De renders dragen hun eigen TM-watermerk in de hoek; dat is hun content en is zo gelaten.

## Draaien en uitrollen

```bash
node websites/timexclusive-website/server.js
```

Dan http://localhost:8975 (8971 was al bezet door een andere site). Ook geregistreerd in `.claude/launch.json` als `timexclusive-website`. Uitrollen: de map als statische site naar Vercel (`vercel.json` staat klaar), geen build-stap. Met `?foto=1` achter de URL staat alles statisch.

## Keuring (14 nov 2026)

- `keuring.mjs`: 0 fouten. Waarschuwingen die bewust blijven: `og.jpg` blijft jpg (sociale media lezen geen webp-OG), en "geen duidelijke knop in de hero" is een meetfout van het script (de hero heeft twee grote knoppen; het script leest de sectie niet tot het einde).
- `contrast.js` op 1440 en 390: 0 problemen in de statische stand.
- `meten.js`: alle regels groen, op de "verborgen blokken" na (dat is het dichtgeklapte mobiele menu) en de leesbreedte-schatting op mobiel (meetartefact van het script).
- Gerepareerd na de eerste ronde: hero-kop van drie naar twee regels, reviewsectie kreeg de lichte kleurset (label stond goud op ivoor), topbalk op één regel, hero-bullet op één regel op 375 px, tikdoelen van chip en vinkje naar 44 px, poort 8971 was bezet.

## Ronde 2 (7 dec 2026, na feedback)

- **Nieuwe pagina `inspiratiesessie.html`**, bedoeld als verkoopbare USP: wat de sessie oplevert (zien wat kan, weten wat het kost, weten of het klikt), zes dingen die je mee naar huis neemt, voor wie (vier fases uit hun eigen formulier), de zes stappen, wie er aan tafel zit, een voorbereidingschecklist, een planner met dagdelen, en een FAQ met de prijzen en vuistregels van de huidige site. Alle inhoud komt van hun site; niets verzonnen.
- **Planner** op de homepage en de sessiepagina: dag (dinsdag tot en met vrijdag, vanaf volgende week, acht dagen) en dagdeel (ochtend 09.30-12.30 of middag 13.30-16.30). Beschikbaarheid is **fictief**; het gekozen dagdeel gaat mee in de mail. Voor echt: koppelen aan de agenda van team TIM.
- Hero: tekst links tegen de paginamarge en hoog in beeld; elke bullet een eigen icoon; kop op twee regels met Tenor Sans.
- Koppen letterlijk gemaakt (bijvoorbeeld "Het Exclusive Design Package en de prijzen", "Team TIM: zeven specialisten, één regisseur", "Claim je gratis inspiratiesessie").
- Gecontroleerd met animaties aan op beide pagina's, contrast 0 problemen op 1440 en 390.

## Open punten voor de eigenaar

1. **Reviews.** Twee Google-reviews (Dennis Kemper, Jeanine Claessens) zijn aangeleverd; de overige citaten komen van de klantverhalen en de inspiratiesessiepagina van de huidige site. Zodra er meer Google-reviews zijn, vervang je de klantverhaal-citaten en vul je de score en het aantal in. De reviewknop linkt nu naar een Google-zoekopdracht; vervang door de echte profiel-URL.
2. **WhatsApp** staat op Tims persoonlijke nummer (06 21662452, dat op de Limitless-pagina staat). Bevestigen dat dit het gewenste kanaal is, of omzetten naar een zakelijk nummer.
3. **Instagram-volgers** (14,5K) zijn op 14 november 2026 afgelezen; dat getal veroudert. Zelfde voor "7 mensen" in het team.
4. **Prijzen** van het design package zijn overgenomen van de huidige homepage en de FAQ; vóór livegang bevestigen.
5. **Inspiratiesessie:** de site noemt zowel "2 uur" als "2 tot 3 uur", en de oude "Designdate" van 45 minuten staat nog in de FAQ. Wij hebben 2 tot 3 uur aangehouden.
6. **Formulier en planner** maken een e-mail klaar in het mailprogramma van de bezoeker (fail-open); de dagdelen zijn fictief. Voor de volledige site: een echt aanvraagsysteem gekoppeld aan de agenda, met bevestiging, of de bestaande Ninja Forms-koppeling met Mailchimp.
7. **Knoppen zonder bestemming:** projecten, "alle 60 projecten", de juridische links en Excellent Partners (`data-toekomst`). Die pagina's horen bij de volledige site.
8. **Dag/avond-renders**: nu van het project Connected living garden. Een paar renders van een recent project, exact hetzelfde standpunt overdag en bij avond, maken de schuif nog sterker.
9. **Logo in vector zonder achtergrond**: nu uit hun SVG gehaald; een export van de ontwerper (ook voor de favicon) is netter.
