/* Jachtbouw Zijlmans: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript staan alle modellen zichtbaar, is de hero een foto
   en is het formulier een gewoon formulier met een mailadres erbij. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- openstatus: ma-za 9-18, zondag alleen mei t/m september ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), m = nu.getMonth(), uur = nu.getHours() + nu.getMinutes() / 60;
    var zondagOpen = m >= 4 && m <= 8;
    var openVandaag = d !== 0 || zondagOpen;
    var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
    var tekst, open = false;
    if (openVandaag && uur >= 9 && uur < 18) { tekst = 'Werf nu open, tot 18.00 uur'; open = true; }
    else if (openVandaag && uur < 9) tekst = 'Vandaag open vanaf 09.00 uur';
    else {
      var volgende = (d + 1) % 7;
      if (volgende === 0 && !zondagOpen) volgende = 1;
      tekst = 'Gesloten, ' + (volgende === (d + 1) % 7 ? 'morgen' : dagen[volgende]) + ' open vanaf 09.00 uur';
    }
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- hero-film: alleen op een breed scherm en zonder 'minder beweging' ---------- */
  var film = $('[data-hero-video]');
  if (film && !kalm && window.matchMedia('(min-width: 641px)').matches && !(navigator.connection && navigator.connection.saveData)) {
    film.src = film.getAttribute('data-src');
    film.preload = 'auto';
    var speel = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
    film.addEventListener('canplay', speel, { once: true });
    film.load();
  }

  /* ---------- modelkiezer: brughoogte en lijn ---------- */
  var schuif = $('[data-brug-schuif]');
  if (schuif) {
    var uit = $('[data-brug-uit]'), label = $('[data-brug-label]'), brug = $('[data-brug]'), telling = $('[data-telling]');
    var modellen = $$('[data-model]');
    var lijn = 'Alle';
    var komma = function (n) { return n.toFixed(2).replace('.', ','); };
    var werkBij = function () {
      var h = parseFloat(schuif.value), passend = 0, inLijn = 0;
      modellen.forEach(function (m) {
        var dv = parseFloat(m.getAttribute('data-dv'));
        var juisteLijn = lijn === 'Alle' || m.getAttribute('data-lijn') === lijn;
        m.hidden = !juisteLijn;
        if (!juisteLijn) return;
        inLijn++;
        var past = dv <= h + 0.001;
        if (past) passend++;
        m.classList.toggle('past-niet', !past);
        var regel = $('[data-past] span', m);
        if (regel) regel.textContent = past ? 'Past onder jouw brug van ' + komma(h) + ' m' : 'Te hoog: ' + komma(dv) + ' m nodig';
      });
      uit.textContent = komma(h);
      if (label) label.textContent = komma(h) + ' m';
      /* de brug zakt mee: 4,60 m bovenaan, 2,60 m net boven de stuurhut */
      if (brug) brug.style.transform = 'translateY(' + ((4.6 - h) / 2 * 64).toFixed(1) + 'px)';
      telling.textContent = passend === inLijn
        ? (inLijn === modellen.length ? 'Alle ' + inLijn + ' modellen passen' : 'Alle ' + inLijn + ' modellen in deze lijn passen')
        : passend + ' van de ' + inLijn + ' modellen passen eronder';
    };
    schuif.addEventListener('input', werkBij);
    $$('[data-lijnfilter] button').forEach(function (b) {
      b.addEventListener('click', function () {
        lijn = b.getAttribute('data-l');
        $$('[data-lijnfilter] button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
        werkBij();
      });
    });
    werkBij();
  }

  /* ---------- carrouselpijlen ---------- */
  $$('[data-vorige],[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var rij = document.getElementById(b.getAttribute('data-vorige') || b.getAttribute('data-volgende'));
      if (!rij) return;
      var stap = rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
    });
  });

  /* ---------- lichtbak voor galerijen (links werken ook zonder JS) ---------- */
  var bak = $('[data-lichtbak]');
  if (bak && typeof bak.showModal === 'function') {
    var bakImg = $('[data-lichtbak-img]', bak), reeks = [], nr = 0;
    var toon = function (i) { nr = (i + reeks.length) % reeks.length; var a = reeks[nr]; bakImg.src = a.getAttribute('href'); bakImg.alt = ($('img', a) || {}).alt || ''; };
    $$('[data-galerij]').forEach(function (g) {
      var links = $$('[data-groot]', g);
      links.forEach(function (a, i) {
        a.addEventListener('click', function (e) { e.preventDefault(); reeks = links; toon(i); bak.showModal(); });
      });
    });
    $('[data-lichtbak-sluit]', bak).addEventListener('click', function () { bak.close(); });
    $('[data-lichtbak-vorige]', bak).addEventListener('click', function () { toon(nr - 1); });
    $('[data-lichtbak-volgende]', bak).addEventListener('click', function () { toon(nr + 1); });
    bak.addEventListener('click', function (e) { if (e.target === bak) bak.close(); });
    document.addEventListener('keydown', function (e) { if (!bak.open) return; if (e.key === 'ArrowLeft') toon(nr - 1); if (e.key === 'ArrowRight') toon(nr + 1); });
  }

  /* ---------- formulier: vooraf invullen en klaarzetten in het mailprogramma ---------- */
  var form = $('[data-formulier]');
  if (form) {
    var q = new URLSearchParams(location.search), keuze = $('[data-model-keuze]', form);
    var gewenst = q.get('model') || q.get('onderwerp');
    if (gewenst && keuze) {
      var optie = [].slice.call(keuze.options).filter(function (o) { return o.text === gewenst; })[0];
      if (!optie && /bezichtiging/i.test(gewenst)) optie = [].slice.call(keuze.options).filter(function (o) { return o.text === 'Een occasion'; })[0];
      if (!optie && /verkopen/i.test(gewenst)) optie = [].slice.call(keuze.options).filter(function (o) { return o.text === 'Boot verkopen'; })[0];
      if (!optie && /service/i.test(gewenst)) optie = [].slice.call(keuze.options).filter(function (o) { return o.text === 'Service of refit'; })[0];
      if (optie) keuze.value = optie.value;
      if (q.get('onderwerp') && /bezichtiging/i.test(gewenst)) $('textarea', form).value = 'Ik wil graag een bezichtiging plannen: ' + gewenst.replace(/^Bezichtiging\s*/i, '') + '.';
      if (q.get('model')) { var off = form.querySelector('input[value="Offerte"]'); if (off) off.checked = true; }
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var leeg = $$('[required]', form).filter(function (el) { return !el.value.trim(); });
      if (leeg.length) { leeg[0].focus(); leeg[0].setAttribute('aria-invalid', 'true'); return; }
      var regels = [];
      $$('input, select, textarea', form).forEach(function (el) {
        if (!el.name || (el.type === 'radio' && !el.checked)) return;
        var v = (el.value || '').trim(); if (v) regels.push(el.name + ': ' + v);
      });
      var onderwerp = 'Aanvraag via de website: ' + (keuze ? keuze.value : 'contact');
      location.href = 'mailto:info@zijlmans.nl?subject=' + encodeURIComponent(onderwerp) + '&body=' + encodeURIComponent(regels.join('\n'));
      $('[data-bedankt]', form).hidden = false;
    });
  }
})();
