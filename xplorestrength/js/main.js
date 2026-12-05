/* Xplorestrength: site-eigen gedrag. motion.js doet reveals, menu, tellers, scroll-voortgang en actiebalk. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menu sluiten met het kruisje */
  var sluit = document.querySelector('[data-menusluit]');
  if (sluit) sluit.addEventListener('click', function () { var k = document.querySelector('[data-menuknop]'); if (k) k.click(); });

  /* live openstatus. Zonder JavaScript blijft de vaste tekst staan. */
  var U = window.XS_UREN;
  var chips = document.querySelectorAll('[data-open]');
  if (U && chips.length) {
    var DAG = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
    var nu = new Date(), d = nu.getDay(), m = nu.getHours() * 60 + nu.getMinutes();
    var min = function (t) { var p = t.split('.'); return +p[0] * 60 + +p[1]; };
    var tekst, open = false;
    if (U[d] && m >= min(U[d][0]) && m < min(U[d][1])) { open = true; tekst = 'Nu bereikbaar, tot ' + U[d][1] + ' uur'; }
    else if (U[d] && m < min(U[d][0])) { tekst = 'Vandaag bereikbaar vanaf ' + U[d][0] + ' uur'; }
    else {
      for (var i = 1; i < 8; i++) { var n = (d + i) % 7; if (U[n]) { tekst = (i === 1 ? 'Morgen' : DAG[n].charAt(0).toUpperCase() + DAG[n].slice(1)) + ' weer bereikbaar vanaf ' + U[n][0] + ' uur'; break; } }
      if (d === 6 || d === 0) tekst = 'Weekend op afspraak, ' + tekst.charAt(0).toLowerCase() + tekst.slice(1);
    }
    chips.forEach(function (c) { c.innerHTML = '<span class="stip' + (open ? '' : ' dicht') + '" aria-hidden="true"></span><span>' + tekst + '</span>'; });
  }

  /* headervideo: pauzeerknop, en stil bij reduced motion */
  var video = document.querySelector('[data-video]');
  var vknop = document.querySelector('[data-videoknop]');
  if (video) {
    var zetKnop = function () {
      if (!vknop) return;
      var gepauzeerd = video.paused;
      vknop.setAttribute('aria-label', gepauzeerd ? 'Video afspelen' : 'Video pauzeren');
      vknop.innerHTML = '<svg class="ikoon" aria-hidden="true"><use href="assets/iconen.svg#' + (gepauzeerd ? 'i-speel' : 'i-pauze') + '"/></svg>';
    };
    if (kalm) { video.removeAttribute('autoplay'); video.pause(); }
    video.addEventListener('play', zetKnop); video.addEventListener('pause', zetKnop);
    if (vknop) vknop.addEventListener('click', function () { if (video.paused) video.play(); else video.pause(); });
    zetKnop();
  }

  /* carrousel-pijlen */
  document.querySelectorAll('[data-schuif]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = document.getElementById(knop.dataset.schuif);
      if (!rij) return;
      if (rij.scrollWidth <= rij.clientWidth + 4) { rij.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
      var kind = rij.children[1] || rij.firstElementChild;
      var b = kind ? kind.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: b * (+knop.dataset.richting), behavior: 'smooth' });
    });
  });

  /* FAQ: op mobiel alleen de eerste open */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('.faq').forEach(function (f) { f.querySelectorAll('details').forEach(function (d, k) { if (k > 0) d.open = false; }); });
  }
})();
