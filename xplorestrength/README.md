# Xplorestrength, nieuwe website

Bokstherapie, ACT, EMDR, trainingen en opleidingen in Veghel (Yiucho Chau). Gebouwd op 5 november 2026.

## Bekijken

```bash
node server.js
```

Daarna http://localhost:8491. De server ondersteunt Range-verzoeken, zodat de video ook in Safari afspeelt. Uitrollen: de map zoals hij is naar Vercel (of een andere statische host); `vercel.json` zet nette URL's aan. `_bouw/` en `_meet/` horen niet online (robots.txt sluit `_bouw` uit).

Pagina's opnieuw genereren na een wijziging in teksten, prijzen of reviews: `node _bouw/bouw.mjs`. Beeld opnieuw maken: `zsh _bouw/beeld.sh` (regels in `_bouw/beeld.txt`).

## Concept

**Mentaal sterker door te boksen.** De koptekst van de header (gekozen op 8 december 2026; eerder "Van denken naar doen", dat volgens de opdrachtgever te weinig zei over wat de praktijk doet). Alles draait om het moment waarop praten stopt en het lichaam het overneemt.

- **Header (bijgewerkt 8 december 2026).** Het getekende kruis over de header is op verzoek verwijderd, ook op de subpagina's. De titel is kleiner, de inhoud staat hoger (verticaal gecentreerd) en de video is iets ingezoomd, zodat de lichte streep bovenaan buiten beeld valt en de bokser rechts van de tekst staat.
- **Headervideo.** De bestaande headervideo (Pexels, koolshooters) is bewerkt: kleurcorrectie naar diep nachtblauw en violet met warme gouden hooglichten, 18 procent vertraagd voor een rustiger, filmisch gevoel, en een naadloze lus (crossfade van 1,2 seconde, geen harde knip meer). Twee versies: 1080p (3,1 MB) en 540p voor mobiel (0,9 MB), plus een poster. Pauzeknop rechtsonder; bij "minder beweging" speelt hij niet af.
- **USP's: Verken, Verleg, Versterk.** De slogan van de praktijk, als drie kaarten met verloop-omlijning: zien wat je doet onder spanning, veilige zorg door een BIG-geregistreerd verpleegkundige, en snel starten (intake binnen 1 tot 2 weken).
- **Kleur:** nachtblauw `#090a18` als basis, blauw `#4c6fff`, violet `#8a6bff` en goud `#e6bb6a` (het taupe-goud van het logo) als verloop. Goud is ook de knopkleur.
- **Type:** Marcellus (verwant aan de klassieke kapitalen van het logo) voor koppen, Plus Jakarta Sans voor tekst. Beide zelf gehost.
- **Logo:** het bestaande logo is opgesplitst in het schild (in goud) en het woordmerk, zodat het als horizontale header werkt. Bronbestanden in `_bouw/logo/`.

## Pagina's

| Pagina | Inhoud |
|---|---|
| index | Video-hero, Verken/Verleg/Versterk, statement "Trauma zit niet alleen in je hoofd", traject in vier stappen, vier ingangen, Yiucho, reviews, partners |
| bokstherapie | Bokstherapie, ACT (zes kernprocessen), EMDR (vier stappen), PGB-begeleiding, tarieven, alle FAQ's |
| trainen | Personal training, small group (rooster), doelgroepen, prijzen, proefles |
| organisaties | Nuk Soo Workout (pakket A/B/C), projecten, zorgpartners, Breaking Point (vier pakketten) |
| opleiding | Opleiding, data, incompany, gratis oefening (PDF lokaal), masterclass, handboeken, Bokstherapie Collectief, Xplorecommunity |
| over | Verhaal van Yiucho, tijdlijn, registraties, de praktijk |
| contact | Bellen, WhatsApp, mail, openingstijden, kaart |
| zorginformatie | Letterlijk overgenomen: zorgaanbod, wachttijden, klachtenregeling, BIG, zorgpartners, onderscheid zorg/training, privacy, tarieven en voorwaarden |
| kennis + 5 artikelen | De blogs van de huidige site, letterlijk |

Het menu is teruggebracht van achttien items naar zes plus de knop "Plan een intake". Alle inhoud van de oude site staat er nog, gegroepeerd per doelgroep.

## Beeld

- Eigen beeld van de huidige site (`_bouw/bron/foto/`): praktijk, sessie, trainingen, groepen, de trainer in de zaal.
- Stock die de huidige site al gebruikte (Pexels, rechtenvrij): de koolshooters-serie van dezelfde bokster als in de video, plus losse sfeerbeelden.
- Alles is omgezet naar dezelfde kleurwereld als de video (`grade n` in `beeld.sh`).
- Handboekomslagen en de inkt-illustratie (kompas) komen van de huidige site.

## Keuring

`keuring.mjs`: 0 fouten. Opgelost: een holle zin, twee te lange meta-omschrijvingen, te lange titels van de artikelen. Blijft staan: "geen duidelijke knop in de hero" (vals alarm, de knoppen staan er wel) en de accentkleur lijkt op een paar eerdere sites (blauw is hier opgelegd door de klant).
Op 8 december 2026 zijn beide homepages ook met animaties aan doorgescrold: niets blijft onzichtbaar.
Browsermeting op 1440 en 375 breed op alle hoofdpagina's: geen horizontale scroll, koppen op hoogstens twee regels, contrast in orde. Opgelost: avatars met te weinig contrast, te kleine tikdoelen in de topbalk, een citaat dat te klein werd weergegeven, bullets die op mobiel naar twee regels liepen.

## Open punten (graag bevestigen vóór livegang)

1. **Tarieven bokstherapie.** De oude bokstherapiepagina noemt €110 (intake) en €80 (sessie), de tarievenpagina €90 en €70 excl. btw. Op de site staat nu €90 en €70. Welke klopt?
2. **PGB-tarief €72**: per uur of per sessie?
3. **Foto van Yiucho.** De foto van de man met de armen over elkaar in de sportzaal (foto-04) is gebruikt als Yiucho. Klopt dat? Een recente, professionele portretfoto is welkom.
4. **Groepsfoto's** tonen deelnemers van klantorganisaties. Graag bevestigen dat ze gebruikt mogen worden.
5. **Leden Bokstherapie Collectief** staan met voornaam, plaats en organisatie, zoals op de huidige site. Toestemming nagaan.
6. **Masterclass-data** op de oude site zijn verlopen; op de nieuwe site staat "nieuwe data op aanvraag". Graag nieuwe data aanleveren.
7. **Kickbokspilot De Wa Kwai** (4 september t/m 16 oktober) is weggelaten omdat hij voorbij is.
8. **EMDR-FAQ "Heb ik een verwijzing van de huisarts nodig?"** had op de oude site geen antwoord en is weggelaten.
9. **Breaking Point**: data, locatie van de retreat en namen van de hypnotherapeut, ademcoach en vitaliteitscoach ontbreken.
10. **Handboekprijzen** staan alleen in de SumUp-shop; de knoppen linken daarheen.
11. **Schematherapie** werd op de oude site één keer genoemd, zonder onderbouwing; niet overgenomen.
12. **Katja** (portret op de oude site) is niet gebruikt, er stond geen rol bij.
13. **Openingstijden** wijken af van Google (site: tot 18.00 en woensdag tot 21.00; Google: ma t/m vr 9-17). Graag Google gelijktrekken.
14. Instagram linkt nu naar @xplorestrength.nl (de oude site linkte naar /yiucho). WhatsApp-link is gerepareerd (wa.me/31624140868).
15. Er is geen online boekingssysteem: "Plan een intake" gaat naar bellen, WhatsApp of mail.
