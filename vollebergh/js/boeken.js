/* Boekingssysteem Vollebergh Kappers, powered by Mettafel.
   Vier stappen: behandeling, kapper, dag en tijd, gegevens. Beschikbaarheid komt
   van de eigen server (/api/beschikbaar), de boeking gaat naar /api/boeking.
   Fail-open: zonder server tonen we een nette melding met telefoon en WhatsApp. */
(function () {
  'use strict';
  var root = document.querySelector('[data-boeken]');
  if (!root) return;
  var paneel = root.querySelector('[data-paneel]');
  var knoppen = root.querySelectorAll('[data-stapknop]');
  var sv = function (k) { return root.querySelector('[data-sv="' + k + '"]'); };
  var TEL = '073 613 6458', TELLINK = 'tel:+31736136458', WA = 'https://wa.me/31645217235';
  var DAGNAMEN = ['zo', 'ma', 'di', 'wo', 'do', 'vr', 'za'];
  var DAGVOL = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];

  /* Behandelduren in minuten: aanname, te bevestigen door de salon (zie README). */
  function duurVan(cat, naam) {
    var n = naam.toLowerCase();
    if (cat === 'dames') return /lang haar/.test(n) ? 60 : /föhnen$/.test(n) && !/knippen/.test(n) ? 30 : 45;
    if (cat === 'heren') return 30;
    if (cat === 'kleuren') return /full head/.test(n) ? 180 : /3\/4|balayage/.test(n) ? 150 : /1\/2/.test(n) ? 120 : /duo|1\/4/.test(n) ? 105 : /uitgroei/.test(n) ? 90 : 60;
    if (cat === 'treatment') return 30;
    if (cat === 'opsteken') return 60;
    return 45;
  }
  var data = null;
  var keuze = { behandeling: null, medewerker: null, datum: null, tijd: null, tijdMedewerker: null };
  var stap = 1;
  var weekStart = 0;
  var ico = function (n) { return '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#i-' + n + '"></use></svg>'; };
  var euro = function (p) { return p == null ? 'op aanvraag' : '€ ' + p.toFixed(2).replace('.', ','); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  function prijsVoor(beh, medewerker) {
    if (!beh) return null;
    if (medewerker && medewerker.tarief) {
      var lijst = data.tarieven.filter(function (c) { return c.key === medewerker.tarief; })[0];
      var norm = function (s) { return s.toLowerCase().replace(' kleuren', '').replace(/\s+/g, ' ').trim(); };
      var m = lijst && lijst.regels.filter(function (r) { return norm(r[0]) === norm(beh.naam); })[0];
      if (m) return m[1];
    }
    return beh.prijs;
  }
  function samenvatting() {
    var med = keuze.medewerker;
    sv('behandeling').textContent = keuze.behandeling ? keuze.behandeling.naam : 'Nog niet gekozen';
    sv('medewerker').textContent = med === 'geen' ? (keuze.tijdMedewerker ? naamVan(keuze.tijdMedewerker) : 'Geen voorkeur') : med ? med.naam : 'Nog niet gekozen';
    sv('wanneer').textContent = keuze.datum && keuze.tijd ? datumTekst(keuze.datum) + ', ' + keuze.tijd.replace(':', '.') + ' uur' : keuze.datum ? datumTekst(keuze.datum) : 'Nog niet gekozen';
    var p = prijsVoor(keuze.behandeling, med === 'geen' ? null : med);
    sv('prijs').textContent = keuze.behandeling ? (keuze.behandeling.cat === 'kleuren' && keuze.behandeling.naam.indexOf('vanaf') !== -1 ? 'vanaf ' : '') + euro(p) : '·';
  }
  function naamVan(key) { var t = data.team.filter(function (m) { return m.key === key; })[0]; return t ? t.naam : key; }
  function datumTekst(iso) { var d = new Date(iso + 'T12:00:00'); return DAGVOL[d.getDay()] + ' ' + d.getDate() + ' ' + MAANDEN[d.getMonth()]; }
  function isoVan(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }

  function zetStap(n) {
    stap = n;
    knoppen.forEach(function (k) {
      var i = +k.dataset.stapknop;
      k.classList.toggle('actief', i === n);
      k.classList.toggle('klaar', i < n);
      k.disabled = i > n && !(i === 2 && keuze.behandeling) && !(i === 3 && keuze.medewerker) && !(i === 4 && keuze.tijd);
    });
    if (n === 1) toonBehandelingen();
    if (n === 2) toonMedewerkers();
    if (n === 3) toonDagen();
    if (n === 4) toonGegevens();
    samenvatting();
    if (window.innerWidth < 1020) paneel.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }
  knoppen.forEach(function (k) { k.addEventListener('click', function () { if (!k.disabled) zetStap(+k.dataset.stapknop); }); });

  function toonBehandelingen() {
    var cats = data.tarieven.filter(function (c) { return ['dames', 'heren', 'kleuren', 'treatment', 'opsteken'].indexOf(c.key) !== -1; });
    var html = '<h2>Wat wil je laten doen?</h2><p class="uitleg">Kleurbehandelingen vraag je hier aan; we bevestigen ze persoonlijk zodat we genoeg tijd inplannen. Extensions: bel voor een prijsindicatie.</p>';
    cats.forEach(function (c) {
      html += '<div class="groepkop">' + esc(c.naam) + (c.key === 'kleuren' ? ' <small class="dim" style="font-family:var(--body);font-size:.85rem;font-weight:600">(op aanvraag)</small>' : '') + '</div><div class="keuzes">';
      c.regels.forEach(function (r) {
        var aan = keuze.behandeling && keuze.behandeling.cat === c.key && keuze.behandeling.naam === r[0];
        html += '<button type="button" class="keuze' + (aan ? ' gekozen' : '') + '" data-cat="' + c.key + '" data-naam="' + esc(r[0]) + '"><strong>' + esc(r[0]) + '</strong><small>ongeveer ' + duurVan(c.key, r[0]) + ' min</small><span class="prijs">' + euro(r[1]) + '</span></button>';
      });
      html += '</div>';
    });
    paneel.innerHTML = html;
    paneel.querySelectorAll('.keuze').forEach(function (b) {
      b.addEventListener('click', function () {
        var c = data.tarieven.filter(function (x) { return x.key === b.dataset.cat; })[0];
        var r = c.regels.filter(function (x) { return x[0] === b.dataset.naam; })[0];
        keuze.behandeling = { cat: c.key, naam: r[0], prijs: r[1], duur: duurVan(c.key, r[0]), soort: c.key === 'kleuren' ? 'kleur' : 'knip' };
        keuze.tijd = null; keuze.datum = null;
        zetStap(2);
      });
    });
  }

  function werktOp(m, dag) { return m.dagen.indexOf(dag) !== -1; }
  function toonMedewerkers() {
    var html = '<h2>Bij wie wil je zitten?</h2><p class="uitleg">Elke kapper heeft eigen werkdagen. Geen voorkeur? Dan zoeken we de eerste vrije tijd.</p><div class="keuzes">';
    html += '<button type="button" class="keuze medewerker' + (keuze.medewerker === 'geen' ? ' gekozen' : '') + '" data-key="geen"><span class="bol">' + ico('groep') + '</span><strong>Geen voorkeur</strong><small>Eerste vrije tijd bij een van de kappers</small></button>';
    data.team.filter(function (m) { return m.boekbaar !== false; }).forEach(function (m) {
      var dagen = m.dagen.map(function (d) { return DAGNAMEN[d]; }).join(', ');
      var p = prijsVoor(keuze.behandeling, m);
      html += '<button type="button" class="keuze medewerker' + (keuze.medewerker && keuze.medewerker.key === m.key ? ' gekozen' : '') + '" data-key="' + m.key + '"><span class="foto"><img src="assets/img/' + m.foto + '" alt="" width="54" height="54" loading="lazy"></span><strong>' + esc(m.naam) + (m.tarief ? ' <span style="font-weight:600;color:var(--oker-tekst)">' + euro(p) + '</span>' : '') + '</strong><small>' + esc(m.rol) + ' · ' + dagen + (m.tot ? ' tot ' + m.tot.replace(':', '.') : '') + '</small></button>';
    });
    html += '</div><div class="boek-voet"><button type="button" class="terug" data-terug>' + ico('terug') + ' Andere behandeling</button></div>';
    paneel.innerHTML = html;
    paneel.querySelector('[data-terug]').addEventListener('click', function () { zetStap(1); });
    paneel.querySelectorAll('.keuze').forEach(function (b) {
      b.addEventListener('click', function () {
        keuze.medewerker = b.dataset.key === 'geen' ? 'geen' : data.team.filter(function (m) { return m.key === b.dataset.key; })[0];
        keuze.tijd = null; keuze.datum = null; keuze.tijdMedewerker = null; weekStart = 0;
        zetStap(3);
      });
    });
  }

  function dagOpen(d) { return !!data.tijden[(d.getDay() + 6) % 7][1]; }
  function beschikbareDag(d) {
    if (!dagOpen(d)) return false;
    if (keuze.medewerker === 'geen') return data.team.some(function (m) { return m.boekbaar !== false && werktOp(m, d.getDay()); });
    return werktOp(keuze.medewerker, d.getDay());
  }
  function toonDagen() {
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    var html = '<h2>Wanneer komt het je uit?</h2><p class="uitleg">Kies een dag, daarna zie je de vrije tijden' + (keuze.medewerker === 'geen' ? ' met de kapper erbij' : ' van ' + keuze.medewerker.naam) + '.</p>';
    html += '<div class="weeknav"><button type="button" data-week="-1"' + (weekStart === 0 ? ' disabled' : '') + '>' + ico('terug') + ' Vorige week</button><span class="dim" data-weeklabel></span><button type="button" data-week="1"' + (weekStart >= 5 ? ' disabled' : '') + '>Volgende week ' + ico('pijl') + '</button></div><div class="dagen">';
    var start = new Date(vandaag); start.setDate(start.getDate() + weekStart * 7);
    var label = '';
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var iso = isoVan(d);
      var kan = beschikbareDag(d);
      if (i === 0) label = d.getDate() + ' ' + MAANDEN[d.getMonth()];
      if (i === 6) label += ' tot ' + d.getDate() + ' ' + MAANDEN[d.getMonth()];
      html += '<button type="button" class="dag' + (keuze.datum === iso ? ' gekozen' : '') + '" data-datum="' + iso + '"' + (kan ? '' : ' disabled') + '><span>' + DAGNAMEN[d.getDay()] + '</span><b>' + d.getDate() + '</b><span>' + MAANDEN[d.getMonth()] + '</span></button>';
    }
    html += '</div><div data-tijden style="margin-top:1.2rem"></div><div class="boek-voet"><button type="button" class="terug" data-terug>' + ico('terug') + ' Andere kapper</button></div>';
    paneel.innerHTML = html;
    paneel.querySelector('[data-weeklabel]').textContent = label;
    paneel.querySelector('[data-terug]').addEventListener('click', function () { zetStap(2); });
    paneel.querySelectorAll('[data-week]').forEach(function (b) { b.addEventListener('click', function () { weekStart = Math.max(0, Math.min(5, weekStart + (+b.dataset.week))); toonDagen(); }); });
    paneel.querySelectorAll('.dag:not(:disabled)').forEach(function (b) {
      b.addEventListener('click', function () {
        keuze.datum = b.dataset.datum; keuze.tijd = null; keuze.tijdMedewerker = null;
        paneel.querySelectorAll('.dag').forEach(function (x) { x.classList.toggle('gekozen', x === b); });
        samenvatting(); laadTijden();
      });
    });
    if (keuze.datum) laadTijden();
  }
  function laadTijden() {
    var vak = paneel.querySelector('[data-tijden]');
    vak.innerHTML = '<p class="dim">Vrije tijden ophalen voor ' + datumTekst(keuze.datum) + '.</p>';
    var med = keuze.medewerker === 'geen' ? 'geen' : keuze.medewerker.key;
    fetch('/api/beschikbaar?datum=' + keuze.datum + '&medewerker=' + med + '&duur=' + keuze.behandeling.duur)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j.ok) throw new Error(j.fout || 'fout');
        if (!j.slots.length) { vak.innerHTML = '<div class="leeg-melding">Deze dag is vol' + (keuze.medewerker !== 'geen' ? ' bij ' + keuze.medewerker.naam : '') + '. Kies een andere dag, of bel <a href="' + TELLINK + '">' + TEL + '</a>.</div>'; return; }
        var html = '<div class="groepkop">Vrije tijden op ' + datumTekst(keuze.datum) + '</div><div class="tijden-raster">';
        j.slots.forEach(function (s) {
          html += '<button type="button" class="tijd' + (keuze.tijd === s.tijd ? ' gekozen' : '') + '" data-tijd="' + s.tijd + '" data-med="' + s.medewerker + '">' + s.tijd.replace(':', '.') + (keuze.medewerker === 'geen' ? '<span class="met">' + esc(naamVan(s.medewerker)) + '</span>' : '') + '</button>';
        });
        html += '</div><div class="boek-voet"><span></span><button type="button" class="knop knop-vol" data-verder' + (keuze.tijd ? '' : ' disabled') + '>Naar je gegevens ' + ico('pijl') + '</button></div>';
        vak.innerHTML = html;
        vak.querySelectorAll('.tijd').forEach(function (b) {
          b.addEventListener('click', function () {
            keuze.tijd = b.dataset.tijd; keuze.tijdMedewerker = b.dataset.med;
            vak.querySelectorAll('.tijd').forEach(function (x) { x.classList.toggle('gekozen', x === b); });
            vak.querySelector('[data-verder]').disabled = false;
            samenvatting();
          });
        });
        vak.querySelector('[data-verder]').addEventListener('click', function () { if (keuze.tijd) zetStap(4); });
      })
      .catch(function () {
        vak.innerHTML = '<div class="leeg-melding">De agenda is even niet bereikbaar. Bel <a href="' + TELLINK + '">' + TEL + '</a> of stuur een <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>, dan plannen we je in.</div>';
      });
  }

  function toonGegevens() {
    var kleur = keuze.behandeling.soort === 'kleur';
    var html = '<h2>Je gegevens</h2><p class="uitleg">' + (kleur ? 'We bevestigen je kleurafspraak persoonlijk, meestal dezelfde werkdag. Bij een eerste bezoek plannen we het intakegesprek erbij.' : 'Je afspraak staat direct vast. Je krijgt meteen een bevestiging.') + '</p>';
    html += '<form class="formulier" data-boekformulier novalidate><div class="rij-2"><div class="veld"><label for="b-naam">Je naam</label><input id="b-naam" name="naam" type="text" autocomplete="name" required></div><div class="veld"><label for="b-tel">Telefoonnummer</label><input id="b-tel" name="telefoon" type="tel" autocomplete="tel" required></div></div>';
    html += '<div class="veld"><label for="b-mail">E-mailadres (voor de bevestiging, mag leeg)</label><input id="b-mail" name="email" type="email" autocomplete="email"></div>';
    html += '<div class="veld"><label for="b-opm">Wil je ons nog iets laten weten? (mag leeg)</label><textarea id="b-opm" name="opmerking" placeholder="Bijvoorbeeld: eerste keer kleuren, of een foto van het kapsel dat je in gedachten hebt breng je mee."></textarea></div>';
    html += '<div class="boek-voet"><button type="button" class="terug" data-terug>' + ico('terug') + ' Andere tijd</button><button class="knop knop-vol knop-groot" type="submit">' + (kleur ? 'Vraag deze afspraak aan' : 'Bevestig je afspraak') + ' ' + ico('pijl') + '</button></div>';
    html += '<p class="nadien">Verzetten of annuleren kan tot twee werkdagen vooraf. Je gegevens gebruiken we alleen voor deze afspraak.</p></form>';
    paneel.innerHTML = html;
    paneel.querySelector('[data-terug]').addEventListener('click', function () { zetStap(3); });
    var form = paneel.querySelector('[data-boekformulier]');
    try { var oud = JSON.parse(localStorage.getItem('vollebergh-klant') || 'null'); if (oud) { form.naam.value = oud.naam || ''; form.telefoon.value = oud.telefoon || ''; form.email.value = oud.email || ''; } } catch (e) {}
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var v = veld.closest('.veld'); var f = v.querySelector('.fout'); if (f) f.remove(); v.classList.remove('mis');
        if (!veld.value.trim()) { goed = false; v.classList.add('mis'); var s = document.createElement('span'); s.className = 'fout'; s.textContent = veld.type === 'tel' ? 'We hebben je nummer nodig om je te bereiken als er iets verandert.' : 'Vul je naam in.'; v.appendChild(s); }
      });
      if (!goed) return;
      var med = keuze.medewerker === 'geen' ? keuze.tijdMedewerker : keuze.medewerker.key;
      var body = {
        naam: form.naam.value.trim(), telefoon: form.telefoon.value.trim(), email: form.email.value.trim(), opmerking: form.opmerking.value.trim(),
        behandeling: keuze.behandeling.naam, categorie: keuze.behandeling.cat, soort: keuze.behandeling.soort, duur: keuze.behandeling.duur,
        prijs: prijsVoor(keuze.behandeling, keuze.medewerker === 'geen' ? null : keuze.medewerker),
        medewerker: med, datum: keuze.datum, tijd: keuze.tijd, voorkeur: keuze.medewerker === 'geen' ? 'geen' : keuze.medewerker.key,
      };
      var knop = form.querySelector('[type="submit"]'); knop.disabled = true; knop.textContent = 'Even geduld';
      fetch('/api/boeking', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.fout || 'mislukt');
          try { localStorage.setItem('vollebergh-klant', JSON.stringify({ naam: body.naam, telefoon: body.telefoon, email: body.email })); } catch (e) {}
          toonBevestiging(j, body);
        })
        .catch(function (err) {
          knop.disabled = false; knop.innerHTML = 'Probeer opnieuw ' + ico('pijl');
          var m = document.createElement('div'); m.className = 'leeg-melding'; m.style.marginTop = '1rem';
          m.innerHTML = (err.message && /bezet|vol/i.test(err.message) ? 'Deze tijd is net vergeven. Kies een andere tijd.' : 'Het boeken lukte even niet.') + ' Bel gerust <a href="' + TELLINK + '">' + TEL + '</a> of stuur een <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.';
          form.appendChild(m);
        });
    });
  }

  function icsVan(body, id) {
    var start = body.datum.replace(/-/g, '') + 'T' + body.tijd.replace(':', '') + '00';
    var e = new Date(body.datum + 'T' + body.tijd + ':00'); e.setMinutes(e.getMinutes() + body.duur);
    var eind = isoVan(e).replace(/-/g, '') + 'T' + String(e.getHours()).padStart(2, '0') + String(e.getMinutes()).padStart(2, '0') + '00';
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Vollebergh Kappers//Mettafel//NL', 'BEGIN:VEVENT', 'UID:' + id + '@volleberghkappers.nl', 'DTSTART:' + start, 'DTEND:' + eind,
      'SUMMARY:Kapper: ' + body.behandeling + ' bij ' + naamVan(body.medewerker), 'LOCATION:Vollebergh Kappers, Brede Haven 8, 5211 TL \'s-Hertogenbosch',
      'DESCRIPTION:Verzetten of annuleren tot twee werkdagen vooraf via 073 613 6458.', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function toonBevestiging(j, body) {
    var kleur = body.soort === 'kleur';
    var ics = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(icsVan(body, j.id));
    paneel.innerHTML = '<div class="bevestiging"><h3>' + (kleur ? 'Je aanvraag is binnen, ' : 'Gelukt, ') + esc(body.naam.split(' ')[0]) + '!</h3>' +
      '<p><strong>' + esc(body.behandeling) + '</strong> bij ' + esc(naamVan(body.medewerker)) + ' op <strong>' + datumTekst(body.datum) + ' om ' + body.tijd.replace(':', '.') + ' uur</strong>. Afspraaknummer ' + esc(j.id) + '.</p>' +
      '<p>' + (kleur ? 'We bellen of appen je om de kleurafspraak te bevestigen, meestal dezelfde werkdag. Kom je voor het eerst kleuren, dan bespreken we meteen je wensen en de prijs.' : 'Je afspraak staat vast. Kun je toch niet? Laat het ons minimaal twee werkdagen vooraf weten.') + '</p>' +
      '<div class="knoppen" style="display:flex;gap:.8rem;flex-wrap:wrap"><a class="knop knop-vol" href="' + ics + '" download="afspraak-vollebergh-kappers.ics">' + ico('kalender') + ' Zet in je agenda</a><a class="knop knop-lijn" href="index.html">Terug naar de site</a></div>' +
      '<p class="powered">Powered by Mettafel</p></div>';
    knoppen.forEach(function (k) { k.classList.add('klaar'); k.classList.remove('actief'); k.disabled = true; });
    root.querySelector('[data-samenvatting]').hidden = true;
  }

  fetch('assets/boekdata.json').then(function (r) { return r.json(); }).then(function (j) {
    data = j;
    var vooraf = new URLSearchParams(location.search);
    zetStap(1);
    if (vooraf.get('soort') === 'kleur') { var k = paneel.querySelector('.keuze[data-cat="kleuren"]'); if (k) k.scrollIntoView({ block: 'center' }); }
  }).catch(function () {
    paneel.innerHTML = '<div class="leeg-melding">Het boekingssysteem laadt niet. Bel <a href="' + TELLINK + '">' + TEL + '</a> of stuur een <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.</div>';
  });
})();
