/* TIM Exclusive Gardens: site-eigen gedrag. motion.js doet reveals, header, menu en actiebalk.
   Alles fail-open: zonder JavaScript staat de eerste projectfoto, staat de dag/avond-schuif op de helft
   en is het formulier een gewoon mailto-formulier. */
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

  /* ---------- openstatus: ma-vr 08-17, za op afspraak ---------- */
  (function () {
    var nu = new Date(), d = nu.getDay(), uur = nu.getHours() + nu.getMinutes() / 60;
    var werkdag = d >= 1 && d <= 5, tekst, open = false;
    if (werkdag && uur >= 8 && uur < 17) { tekst = 'Nu bereikbaar, tot 17.00 uur'; open = true; }
    else if (werkdag && uur < 8) tekst = 'Vandaag bereikbaar vanaf 08.00 uur';
    else if (d === 6) tekst = 'Zaterdag op afspraak, maandag vanaf 08.00 uur';
    else tekst = (d === 5 ? 'Maandag' : 'Morgen') + ' weer bereikbaar vanaf 08.00 uur';
    if (d === 0) tekst = 'Maandag weer bereikbaar vanaf 08.00 uur';
    $$('[data-open-tekst]').forEach(function (el) { el.textContent = tekst; });
    $$('.open-stip').forEach(function (el) { el.classList.toggle('dicht', !open); });
  })();

  /* ---------- hero: wisselende avondprojecten ---------- */
  var dias = $$('[data-dia]'), knoppen = $$('[data-kiezer] .kiezer-knop');
  if (dias.length > 1) {
    var titel = $('[data-dia-titel]'), sub = $('[data-dia-sub]'), nr = $('[data-dia-nr]');
    var huidig = 0, timer = null, DUUR = 7000;
    document.documentElement.style.setProperty('--dia-duur', DUUR + 'ms');
    var toon = function (i) {
      dias[huidig].classList.remove('aan');
      knoppen[huidig] && knoppen[huidig].removeAttribute('aria-current');
      huidig = (i + dias.length) % dias.length;
      dias[huidig].classList.add('aan');
      if (knoppen[huidig]) knoppen[huidig].setAttribute('aria-current', 'true');
      if (titel) titel.textContent = dias[huidig].getAttribute('data-titel');
      if (sub) sub.textContent = dias[huidig].getAttribute('data-sub');
      if (nr) nr.textContent = ('0' + (huidig + 1)).slice(-2);
    };
    var start = function () { if (kalm) return; clearInterval(timer); timer = setInterval(function () { toon(huidig + 1); }, DUUR); };
    knoppen.forEach(function (k, i) { k.addEventListener('click', function () { toon(i); start(); }); });
    document.addEventListener('visibilitychange', function () { if (document.hidden) clearInterval(timer); else start(); });
    start();
  }

  /* ---------- dag en avond: de schuif ---------- */
  var vergelijk = $('[data-vergelijk]');
  if (vergelijk) {
    var schuif = $('input[type="range"]', vergelijk);
    var zet = function (v) { vergelijk.style.setProperty('--split', v + '%'); };
    schuif.addEventListener('input', function () { zet(schuif.value); });
    zet(schuif.value);
    /* bij binnenkomst even van dag naar avond glijden, zodat de bezoeker ziet wat de schuif doet */
    if (!kalm && 'IntersectionObserver' in window) {
      var gedaan = false;
      var io = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting || gedaan) return;
        gedaan = true; io.disconnect();
        var van = 72, naar = 38, t0 = null;
        var stap = function (t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1600), e2 = 1 - Math.pow(1 - p, 3);
          var v = van + (naar - van) * e2;
          schuif.value = v; zet(v);
          if (p < 1) requestAnimationFrame(stap);
        };
        setTimeout(function () { requestAnimationFrame(stap); }, 500);
      }, { threshold: .5 });
      io.observe(vergelijk);
    }
  }

  /* ---------- WhatsApp-widget ---------- */
  var waKnop = $('[data-wa-knop]'), waKaart = $('#wa-kaart');
  if (waKnop && waKaart) {
    var toonWa = function (aan) { waKaart.hidden = !aan; waKnop.setAttribute('aria-expanded', String(aan)); };
    waKnop.addEventListener('click', function (e) { e.preventDefault(); toonWa(waKaart.hidden); });
    $('[data-wa-sluit]', waKaart).addEventListener('click', function () { toonWa(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !waKaart.hidden) toonWa(false); });
  }

  /* ---------- formulier inspiratiesessie: nette mail samenstellen ---------- */
  var form = $('[data-formulier]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = function (n) { return (form.elements[n] && form.elements[n].value || '').trim(); };
      var tekst = 'Beste team TIM,\n\nIk wil graag een inspiratiesessie claimen.\n\nNaam: ' + v('naam') + '\nAdres: ' + v('adres') + ', ' + v('plaats') + '\nTelefoon: ' + v('telefoon') + '\nE-mail: ' + v('email') + '\nInteresse: ' + v('interesse') + '\nFase: ' + v('fase') + '\n\nWensen:\n' + (v('wensen') || '(nog niet ingevuld)') + '\n\nMet vriendelijke groet,\n' + v('naam');
      window.location.href = 'mailto:info@tim-exclusivegardens.com?subject=' + encodeURIComponent('Inspiratiesessie: ' + v('interesse')) + '&body=' + encodeURIComponent(tekst);
      var ok = $('[data-form-ok]', form); if (ok) ok.hidden = false;
    });
  }
})();
