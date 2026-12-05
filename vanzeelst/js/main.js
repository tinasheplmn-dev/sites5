/* Van Zeelst Sloepverhuur: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript staat de kaart met alle pinnen, zijn de formulieren
   gewone velden, is de WhatsApp-knop een gewone link en staan alle vragen open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var WA = '31642323222', MAIL = 'info@vanzeelstsloepverhuur.nl';
  var euro = function (n) { return '€ ' + n; };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- headervideo: niet afspelen bij minder beweging of databesparing ---------- */
  var video = $('[data-hero-video]');
  if (video) {
    var zuinig = navigator.connection && navigator.connection.saveData;
    if (kalm || zuinig) { video.removeAttribute('autoplay'); video.pause(); }
    else { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toon = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); toon(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toon(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toon(false); });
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

  /* ---------- lange lijsten op mobiel dicht, behalve de eerste ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('.vouwen').forEach(function (g) { $$('details.vouw[open]', g).forEach(function (d, i) { if (i > 0) d.removeAttribute('open'); }); });
  }

  /* ---------- de sloep op de kaart ---------- */
  function zetSloep(sloep, pad, t) {
    if (!sloep || !pad) return;
    var len = pad.getTotalLength(), pt = pad.getPointAtLength(len * t), pt2 = pad.getPointAtLength(Math.min(len, len * t + 2));
    var hoek = Math.atan2(pt2.y - pt.y, pt2.x - pt.x) * 180 / Math.PI;
    var spiegel = Math.abs(hoek) > 90;
    sloep.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') rotate(' + (spiegel ? hoek + 180 : hoek).toFixed(1) + ')' + (spiegel ? ' scale(-1 1)' : ''));
  }

  /* home: de voorbeeldroute tekent zich terwijl je scrolt, de sloep vaart mee */
  var kaartSectie = $('[data-kaart-scroll]');
  if (kaartSectie) {
    var voorbeeld = $('[data-voorbeeld]', kaartSectie), sloepH = $('[data-sloep]', kaartSectie);
    var lengte = voorbeeld.getTotalLength();
    voorbeeld.style.strokeDasharray = lengte;
    var teken = function (t) { voorbeeld.style.strokeDashoffset = (lengte * (1 - t)).toFixed(1); zetSloep(sloepH, voorbeeld, Math.max(t, .001)); };
    if (kalm) teken(1);
    else {
      var bezig = false;
      var meet = function () {
        bezig = false;
        var r = kaartSectie.getBoundingClientRect(), vh = window.innerHeight;
        var t = (vh * .7 - r.top) / Math.max(1, r.height * .75);
        teken(Math.max(0, Math.min(1, t)));
      };
      window.addEventListener('scroll', function () { if (!bezig) { bezig = true; requestAnimationFrame(meet); } }, { passive: true });
      window.addEventListener('resize', meet);
      meet();
    }
  }

  /* vaarroutes: kies een bestemming, de route licht op en de sloep vaart erheen */
  var kiezer = $('[data-routekiezer]');
  if (kiezer) {
    var sloepK = $('[data-sloep]', kiezer), voorbeeldK = $('[data-voorbeeld]', kiezer), anim = null;
    if (voorbeeldK) voorbeeldK.style.display = 'none';
    var kies = function (id, scrollNaarKaart) {
      $$('[data-route]', kiezer).forEach(function (p) { p.classList.toggle('aan', p.getAttribute('data-route') === id); });
      $$('[data-pin]', kiezer).forEach(function (p) { p.classList.toggle('actief', p.getAttribute('data-pin') === id); });
      $$('[data-bestemming]', kiezer).forEach(function (li) { li.classList.toggle('actief', li.getAttribute('data-bestemming') === id); });
      $$('[data-kies]', kiezer).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-kies') === id)); });
      var pad = $('[data-route="' + id + '"]', kiezer);
      if (!pad) return;
      if (anim) cancelAnimationFrame(anim);
      if (kalm) { zetSloep(sloepK, pad, .965); return; }
      var start = null, duur = 1600;
      var stap = function (ts) {
        if (!start) start = ts;
        var t = Math.min(1, (ts - start) / duur), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        zetSloep(sloepK, pad, e * .965);
        if (t < 1) anim = requestAnimationFrame(stap);
      };
      anim = requestAnimationFrame(stap);
      if (scrollNaarKaart && window.innerWidth < 1020) $('.routekiezer-kaart', kiezer).scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $$('[data-kies]', kiezer).forEach(function (b) { b.addEventListener('click', function () { kies(b.getAttribute('data-kies'), true); }); });
    $$('[data-pin]', kiezer).forEach(function (g) {
      var id = g.getAttribute('data-pin');
      g.addEventListener('click', function () { kies(id); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); kies(id); } });
    });
    var start = (location.hash || '').replace('#', '');
    kies($('[data-route="' + start + '"]', kiezer) ? start : 'heusden');
  }

  /* ---------- hotspots aan boord ---------- */
  var hsKnoppen = $$('[data-hotspot]');
  if (hsKnoppen.length) {
    hsKnoppen.forEach(function (b) {
      b.addEventListener('click', function () {
        var n = b.getAttribute('data-hotspot');
        hsKnoppen.forEach(function (x) { x.classList.toggle('actief', x.getAttribute('data-hotspot') === n); });
      });
    });
  }

  /* ---------- formulieren: bericht opbouwen en via WhatsApp of e-mail openen ---------- */
  function verstuur(form, kop, regels) {
    var via = form.getAttribute('data-gekozen') || 'wa';
    var tekst = kop + '\n\n' + regels.join('\n');
    if (via === 'mail') { location.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(kop) + '&body=' + encodeURIComponent(tekst); return; }
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(tekst);
    var w = window.open(url, '_blank', 'noopener');
    if (!w) location.href = url;
  }
  function controleer(form) {
    var fout = $('[data-fout]', form), leeg = $$('[required]', form).filter(function (el) { return !el.value.trim(); });
    $$('[required]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); });
    if (leeg.length) {
      leeg.forEach(function (el) { el.setAttribute('aria-invalid', 'true'); });
      fout.textContent = 'Vul nog even in: ' + leeg.map(function (el) { return el.closest('.veld').querySelector('span').textContent.toLowerCase(); }).join(', ') + '.';
      fout.hidden = false; leeg[0].focus(); return false;
    }
    fout.hidden = true; return true;
  }
  $$('form [data-via]').forEach(function (b) { b.addEventListener('click', function () { b.form.setAttribute('data-gekozen', b.getAttribute('data-via')); }); });

  /* aanvraag met live prijs */
  var form = $('[data-aanvraag]');
  if (form) {
    var datum = $('[data-datum]', form), pers = $('[data-personen]', form);
    var hintDeel = $('[data-hint-deel]', form), hintPers = $('[data-hint-pers]', form);
    var vandaag = new Date(); datum.min = vandaag.toISOString().slice(0, 10);
    var q = new URLSearchParams(location.search).get('sloep');
    if (q) { var r = $('input[name="Sloep"][value="Maril ' + q + '"]', form); if (r) r.checked = true; }
    var bereken = function (vanPersonen) {
      var sloep = $('input[name="Sloep"]:checked', form), tijd = $('input[name="Tijd"]:checked', form);
      var n = parseInt(pers.value, 10) || 0;
      hintPers.hidden = true;
      if (vanPersonen && n > parseInt(sloep.getAttribute('data-pers'), 10)) {
        var past = $$('input[name="Sloep"]', form).filter(function (x) { return parseInt(x.getAttribute('data-pers'), 10) >= n; })[0];
        if (past) { past.checked = true; sloep = past; hintPers.hidden = false; }
      }
      var deel = tijd.getAttribute('data-soort') === 'deel';
      var huur = parseInt(sloep.getAttribute(deel ? 'data-deel' : 'data-dag'), 10);
      $('[data-s-sloep]').textContent = sloep.value;
      $('[data-s-tijd]').textContent = tijd.value.replace(' (', ', ').replace(')', '');
      $('[data-s-huur]').textContent = euro(huur);
      $('[data-s-totaal]').textContent = euro(huur + 250);
      if (datum.value) {
        var d = new Date(datum.value + 'T12:00');
        $('[data-s-datum]').textContent = d.toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
        var dag = d.getDay();
        hintDeel.hidden = !(deel && dag > 0 && dag < 6);
      } else { $('[data-s-datum]').textContent = 'Kies een datum'; hintDeel.hidden = true; }
    };
    form.addEventListener('change', function (e) { bereken(e.target === pers); });
    pers.addEventListener('input', function () { bereken(true); });
    bereken(false);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(form)) return;
      var sloep = $('input[name="Sloep"]:checked', form).value, tijd = $('input[name="Tijd"]:checked', form).value;
      var regels = ['Sloep: ' + sloep, 'Datum: ' + $('[data-s-datum]').textContent, 'Tijd: ' + tijd, 'Personen: ' + pers.value, 'Naam: ' + form.Naam.value.trim(), 'Telefoon: ' + form.Telefoon.value.trim()];
      if (form.Opmerking.value.trim()) regels.push('Opmerking: ' + form.Opmerking.value.trim());
      regels.push('', 'Prijs volgens de site: ' + $('[data-s-huur]').textContent + ' huur plus € 250 borg, contant.');
      verstuur(form, 'Reserveringsaanvraag sloep', regels);
    });
  }

  /* cadeaubon met live voorbeeld */
  var bon = $('[data-bonform]');
  if (bon) {
    var zet = function () {
      $('[data-bon-bedrag]').textContent = $('[data-bon-bedrag-in]', bon).value;
      $('[data-bon-voor]').textContent = $('[data-bon-voor-in]', bon).value.trim() || 'jou';
      $('[data-bon-boodschap]').textContent = $('[data-bon-boodschap-in]', bon).value.trim() || 'Gefeliciteerd! Tijd voor een dag kapitein.';
    };
    bon.addEventListener('input', zet); bon.addEventListener('change', zet);
    bon.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(bon)) return;
      var regels = ['Bedrag: ' + bon.Bedrag.value, 'Voor: ' + bon.Voor.value.trim(), 'Van: ' + bon.Van.value.trim(), 'Telefoon: ' + bon.Telefoon.value.trim()];
      if (bon.Boodschap.value.trim()) regels.push('Boodschap op de bon: ' + bon.Boodschap.value.trim());
      verstuur(bon, 'Aanvraag cadeaubon', regels);
    });
  }
})();
