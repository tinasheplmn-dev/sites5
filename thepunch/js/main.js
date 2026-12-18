/* The Punch Boxing: site-eigen gedrag bovenop motion.js.
   - ringtouwen die meeveren met je scrollsnelheid (signatuur)
   - herovideo met pauzeknop, spaart data bij Save-Data en minder beweging
   - rooster: vandaag uitgelicht, live chip met de volgende training
   - carrouselknoppen voor reviews op mobiel
   - menuknop wordt "Mijn proefles" voor wie er een heeft gepland (de planner zelf: js/proefles.js)
   Alles fail-open: zonder JavaScript staat er een complete pagina. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* Engelse homepage (en/index.html): teksten in het Engels, paden één map hoger */
  var EN = document.documentElement.lang === 'en';
  var PAD = EN ? '../' : '';
  var LESNAAM = { 'Jeugdboksen 12+': 'Youth boxing 12+', 'Boxercise vrouwen': 'Boxercise for women', 'Elite boksen 16+': 'Elite boxing 16+' };
  function les(n) { return EN ? (LESNAAM[n] || n) : n; }

  /* ---------- Rooster als data (zelfde als op de pagina's) ---------- */
  var ROOSTER = {
    1: [['18:30', '19:30', 'Jeugdboksen 12+'], ['19:45', '20:45', 'Boxercise vrouwen']],
    2: [['19:30', '20:45', 'Elite boksen 16+']],
    3: [['18:30', '19:30', 'Jeugdboksen 12+'], ['19:45', '21:00', 'Elite boksen 16+']],
    4: [['18:45', '19:45', 'Boxercise vrouwen'], ['20:00', '21:15', 'Elite boksen 16+']]
  };
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function minuten(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  if (EN) DAGEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  function punt(t) { return EN ? t : t.replace(':', '.'); }

  var nu = new Date();
  var dag = nu.getDay();
  var m = nu.getHours() * 60 + nu.getMinutes();

  document.querySelectorAll('[data-dag="' + dag + '"]').forEach(function (el) { el.classList.add('vandaag'); });

  var chip = document.querySelector('[data-vandaag-chip]');
  if (chip) {
    var tekst = null;
    var vandaag = ROOSTER[dag] || [];
    for (var i = 0; i < vandaag.length; i++) {
      var s = vandaag[i];
      if (m >= minuten(s[0]) && m < minuten(s[1])) { tekst = (EN ? 'In the ring now: ' + les(s[2]) + ', until ' : 'Nu in de ring: ' + s[2] + ', tot ') + punt(s[1]); break; }
      if (m < minuten(s[0])) { tekst = (EN ? 'Tonight: ' + les(s[2]) + ' at ' : 'Vanavond: ' + s[2] + ' om ') + punt(s[0]); break; }
    }
    if (!tekst) {
      for (var d = 1; d <= 7; d++) {
        var dd = (dag + d) % 7;
        if (ROOSTER[dd]) { tekst = (EN ? 'Next training: ' : 'Volgende training: ') + DAGEN[dd] + ' ' + punt(ROOSTER[dd][0][0]); break; }
      }
    }
    if (tekst) chip.innerHTML = '<span class="stip" aria-hidden="true"></span>' + tekst;
  }

  /* ---------- Herovideo ---------- */
  var video = document.querySelector('[data-hero-video]');
  var vknop = document.querySelector('[data-video-knop]');
  if (video) {
    var zuinig = navigator.connection && navigator.connection.saveData;
    if (kalm || zuinig) { video.removeAttribute('autoplay'); video.pause(); video.preload = 'none'; }
    var zetKnop = function () {
      if (!vknop) return;
      var speelt = !video.paused;
      vknop.setAttribute('aria-label', speelt ? (EN ? 'Pause video' : 'Video pauzeren') : (EN ? 'Play video' : 'Video afspelen'));
      vknop.querySelector('use').setAttribute('href', PAD + 'assets/iconen.svg#' + (speelt ? 'i-pauze' : 'i-speel'));
    };
    video.addEventListener('play', zetKnop);
    video.addEventListener('pause', zetKnop);
    if (vknop) vknop.addEventListener('click', function () { if (video.paused) video.play(); else video.pause(); });
    zetKnop();
  }

  /* ---------- Ringtouwen: veren mee met scrollsnelheid ---------- */
  var touwSets = [].slice.call(document.querySelectorAll('[data-touwen]'));
  if (touwSets.length && !kalm) {
    var Y = [20, 60, 100];
    var sets = touwSets.map(function (svg) { return { paden: [].slice.call(svg.querySelectorAll('path')), s: 0, v: 0 }; });
    var doel = 0, vorigeY = window.scrollY, loopt = false;
    var teken = function (set) {
      set.paden.forEach(function (p, n) {
        var zak = set.s * (1 + n * .22);
        p.setAttribute('d', 'M0 ' + Y[n] + ' Q500 ' + (Y[n] + zak).toFixed(2) + ' 1000 ' + Y[n]);
      });
    };
    var stap = function () {
      var actief = false;
      doel *= .86;
      sets.forEach(function (set) {
        set.v += (doel - set.s) * .12;
        set.v *= .82;
        set.s += set.v;
        if (Math.abs(set.v) > .02 || Math.abs(set.s - doel) > .02) actief = true;
        teken(set);
      });
      if (actief || Math.abs(doel) > .05) requestAnimationFrame(stap); else loopt = false;
    };
    var start = function () { if (!loopt) { loopt = true; requestAnimationFrame(stap); } };
    window.addEventListener('scroll', function () {
      var y = window.scrollY, dy = y - vorigeY; vorigeY = y;
      doel = Math.max(-26, Math.min(26, doel + dy * .35));
      start();
    }, { passive: true });
    /* de klap: als de kop landt, krijgen de touwen een duw */
    var stoot = function (kracht) { sets.forEach(function (set) { set.v += kracht; }); start(); };
    setTimeout(function () { stoot(9); }, 1150);
    document.querySelectorAll('.hero .knop, .slotband .knop').forEach(function (k) {
      k.addEventListener('mouseenter', function () { stoot(4); });
    });
  }

  /* ---------- Carrousel-knoppen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var ouder = rij.parentElement;
    var vorige = ouder.querySelector('[data-carrousel-vorige]');
    var volgende = ouder.querySelector('[data-carrousel-volgende]');
    var breedte = function () { var k = rij.firstElementChild; return k ? k.getBoundingClientRect().width + 16 : 300; };
    if (vorige) vorige.addEventListener('click', function () { rij.scrollBy({ left: -breedte(), behavior: kalm ? 'auto' : 'smooth' }); });
    if (volgende) volgende.addEventListener('click', function () { rij.scrollBy({ left: breedte(), behavior: kalm ? 'auto' : 'smooth' }); });
  });

  /* ---------- Lange lijsten op mobiel inklappen (fail-open) ---------- */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });
  }

  /* ---------- Wie al een proefles heeft staan, ziet "Mijn proefles" in het menu ---------- */
  try {
    var pl = JSON.parse(localStorage.getItem('punch-proefles') || 'null');
    if (pl && pl.account && pl.boeking) {
      document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = EN ? 'My trial class' : 'Mijn proefles'; });
    }
  } catch (e) {}
})();
