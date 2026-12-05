/* Van Lokven Tuinen: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript staat de eerste projectfoto, is het formulier een gewoon
   mailto-formulier en staat de filmstrook als poster. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };

  /* ---------- menu sluiten met het kruisje ---------- */
  var sluitKnop = $('[data-menusluit]'), menuKnop = $('[data-menuknop]');
  if (sluitKnop && menuKnop) sluitKnop.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- knoppen naar pagina's die nog niet bestaan ---------- */
  $$('[data-toekomst]').forEach(function (a) {
    a.setAttribute('title', 'Deze pagina volgt in de volledige site');
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* ---------- openstatus: ma-vr 06-20, za 06-15, zo dicht ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60;
    var tot = d === 0 ? 0 : d === 6 ? 15 : 20;
    var tekst, open = false;
    if (tot && uur >= 6 && uur < tot) { tekst = 'Nu bereikbaar, tot ' + tot + '.00 uur'; open = true; }
    else if (tot && uur < 6) tekst = 'Vandaag bereikbaar vanaf 06.00 uur';
    else tekst = (d === 6 || d === 0) ? 'Maandag weer bereikbaar vanaf 06.00 uur' : 'Morgen weer bereikbaar vanaf 06.00 uur';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- hero: wisselende projecten met stapstenen ---------- */
  var dias = $$('[data-dia]'), stenen = $$('[data-stapstenen] .stapsteen');
  if (dias.length > 1) {
    var titel = $('[data-dia-titel]'), plaats = $('[data-dia-plaats]'), nr = $('[data-dia-nr]');
    var huidig = 0, timer = null, DUUR = 6500;
    document.documentElement.style.setProperty('--dia-duur', DUUR + 'ms');
    var toon = function (i) {
      dias[huidig].classList.remove('aan');
      stenen[huidig] && stenen[huidig].removeAttribute('aria-current');
      huidig = (i + dias.length) % dias.length;
      dias[huidig].classList.add('aan');
      if (stenen[huidig]) stenen[huidig].setAttribute('aria-current', 'true');
      if (titel) titel.textContent = dias[huidig].getAttribute('data-titel');
      if (plaats) plaats.textContent = dias[huidig].getAttribute('data-plaats');
      if (nr) nr.textContent = ('0' + (huidig + 1)).slice(-2);
    };
    var start = function () { if (kalm) return; clearInterval(timer); timer = setInterval(function () { toon(huidig + 1); }, DUUR); };
    stenen.forEach(function (s, i) { s.addEventListener('click', function () { toon(i); start(); }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else start(); });
    start();
  }

  /* ---------- filmstrook: alleen laden zonder 'minder beweging' en zonder databesparing ---------- */
  var film = $('[data-film]');
  if (film && !kalm && !(navigator.connection && navigator.connection.saveData)) {
    var laad = function () {
      if (film.src) return;
      film.src = film.getAttribute('data-src');
      film.preload = 'auto';
      var speel = function () { var p = film.play(); if (p && p.catch) p.catch(function () {}); };
      film.addEventListener('canplay', speel, { once: true });
      film.load();
    };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { laad(); io.disconnect(); } }, { rootMargin: '300px' });
      io.observe(film);
    } else laad();
  }

  /* ---------- het tuinpad: stappen lichten op terwijl je scrolt ---------- */
  var pad = $('[data-pad]');
  if (pad) {
    var stappen = $$('[data-stap]', pad);
    var meet = function () {
      var r = pad.getBoundingClientRect(), mid = window.innerHeight * .62;
      var p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      pad.style.setProperty('--pad-p', p.toFixed(3));
      stappen.forEach(function (s) { var sr = s.getBoundingClientRect(); s.classList.toggle('aan', sr.top + sr.height * .35 < mid); });
    };
    var bezig = false;
    var perFrame = function () { if (bezig) return; bezig = true; requestAnimationFrame(function () { bezig = false; meet(); }); };
    window.addEventListener('scroll', perFrame, { passive: true });
    window.addEventListener('resize', perFrame);
    meet();
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toonWa = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); toonWa(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toonWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toonWa(false); });
  }

  /* ---------- formulier: nette mail samenstellen ---------- */
  var form = $('[data-formulier]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.elements[n] && form.elements[n].value || '').trim(); };
      var tekst = 'Hoi Jeffrey,\n\nIk wil graag een gratis gesprek over onze tuin.\n\nNaam: ' + v('naam') + '\nTelefoon: ' + v('telefoon') + '\nE-mail: ' + v('email') + '\nWaar gaat het om: ' + v('onderwerp') + '\n\nWensen:\n' + (v('wensen') || '(nog niet ingevuld)') + '\n\nGroet,\n' + v('naam');
      window.location.href = 'mailto:info@vanlokventuinen.nl?subject=' + encodeURIComponent('Gratis gesprek: ' + v('onderwerp')) + '&body=' + encodeURIComponent(tekst);
      var ok = $('[data-form-ok]', form); if (ok) ok.hidden = false;
    });
  }
})();
