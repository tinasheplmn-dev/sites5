/* De Pan: site-eigen interactie. motion.js doet reveals, menu, header, actiebalk en --sectie-p. */
(function () {
  'use strict';
  /* ?foto=1: alles direct laden, voor schermafdrukken */
  if (/[?&]foto=1/.test(location.search)) document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager'; });
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var DEEL = { ochtend: 'Ochtend (08:00 – 12:00 uur)', middag: 'Middag (12:00 – 16:00 uur)', avond: 'Avond (vanaf 16:00 uur)' };
  var DEEL_KORT = { ochtend: 'ochtend', middag: 'middag', avond: 'avond, vanaf 16.00 uur' };
  var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
  var iso = function (x) { return x.getFullYear() + '-' + pad2(x.getMonth() + 1) + '-' + pad2(x.getDate()); };
  var tekstDatum = function (x) { return DAGEN[x.getDay()] + ' ' + x.getDate() + ' ' + MAANDEN[x.getMonth()]; };

  /* ---------- film en seizoensbalk ---------- */
  var video = document.querySelector('[data-video]');
  var seizoenen = [].slice.call(document.querySelectorAll('[data-seizoen]'));
  var videoKnop = document.querySelector('[data-video-knop]');
  if (video) {
    if (kalm) { video.removeAttribute('autoplay'); video.pause(); }
    var tik = function () {
      var t = video.currentTime;
      seizoenen.forEach(function (s) {
        var van = parseFloat(s.dataset.van), tot = parseFloat(s.dataset.tot);
        var aan = t >= van && t < tot;
        s.classList.toggle('aan', aan);
        s.style.setProperty('--p', aan ? ((t - van) / (tot - van)).toFixed(3) : (t >= tot ? 1 : 0));
      });
      if (!video.paused) requestAnimationFrame(tik);
    };
    video.addEventListener('play', function () { requestAnimationFrame(tik); });
    video.addEventListener('seeked', tik);
    /* klik op een seizoen springt naar dat deel van de film */
    seizoenen.forEach(function (s) {
      s.setAttribute('role', 'button'); s.tabIndex = 0;
      var spring = function () { video.currentTime = parseFloat(s.dataset.van) + .05; tik(); };
      s.addEventListener('click', spring);
      s.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spring(); } });
    });
    if (videoKnop) {
      var zet = function () {
        videoKnop.innerHTML = '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#' + (video.paused ? 'i-speel' : 'i-pauze') + '"/></svg>';
        videoKnop.setAttribute('aria-label', video.paused ? 'Speel de film af' : 'Pauzeer de film');
      };
      videoKnop.addEventListener('click', function () { if (video.paused) video.play(); else video.pause(); zet(); });
      video.addEventListener('play', zet); video.addEventListener('pause', zet); zet();
    }
    tik();
  }

  /* ---------- richttijdkiezer ----------
     Gastspelers welkom op alle dagen behalve vrijdag. Greenfee NGF-lid clubgebonden:
     ma-do € 150, za-zo € 165. De aanvraag gaat naar richttijd.html met het echte formulier. */
  document.querySelectorAll('[data-richttijd]').forEach(function (form) {
    var datum = form.querySelector('[name="datum"]');
    var uitslag = form.querySelector('[data-uitslag]');
    var vandaag = new Date(); vandaag.setHours(0, 0, 0, 0);
    var eerste = new Date(vandaag); eerste.setDate(eerste.getDate() + 1);
    if (eerste.getDay() === 5) eerste.setDate(eerste.getDate() + 1);
    datum.min = iso(vandaag); datum.value = iso(eerste);
    form.addEventListener('submit', function (e) {
      var waarde = datum.value ? new Date(datum.value + 'T12:00:00') : null;
      uitslag.hidden = false;
      if (!waarde) { e.preventDefault(); uitslag.className = 'uitslag nee'; uitslag.innerHTML = '<strong>Kies eerst een datum</strong>'; datum.focus(); return; }
      if (waarde < vandaag) { e.preventDefault(); uitslag.className = 'uitslag nee'; uitslag.innerHTML = '<strong>Die datum is al geweest</strong>Kies een dag vanaf vandaag.'; return; }
      if (waarde.getDay() === 5) {
        e.preventDefault();
        var za = new Date(waarde); za.setDate(za.getDate() + 1);
        var do_ = new Date(waarde); do_.setDate(do_.getDate() - 1);
        uitslag.className = 'uitslag nee';
        uitslag.innerHTML = '<strong>Op vrijdag spelen alleen leden</strong>Gastspelers zijn alle andere dagen welkom.<div class="knoppen">' +
          (do_ >= vandaag ? '<button class="knop" type="button" data-zet="' + iso(do_) + '">' + tekstDatum(do_) + '</button>' : '') +
          '<button class="knop lijn" type="button" data-zet="' + iso(za) + '">' + tekstDatum(za) + '</button></div>';
        return;
      }
      /* geldige keuze: door naar de aanvraag, het formulier krijgt de keuze mee */
    });
    uitslag.addEventListener('click', function (e) {
      var k = e.target.closest('[data-zet]');
      if (k) { datum.value = k.getAttribute('data-zet'); uitslag.hidden = true; }
    });
    var spelers = form.querySelector('[name="spelers"]');
    var toonPrijs = function () {
      var w = datum.value ? new Date(datum.value + 'T12:00:00') : null;
      if (!w || w.getDay() === 5) return;
      var weekend = w.getDay() === 0 || w.getDay() === 6, p = weekend ? 165 : 150, n = parseInt(spelers.value, 10);
      uitslag.hidden = false; uitslag.className = 'uitslag';
      uitslag.innerHTML = '<strong>' + tekstDatum(w).charAt(0).toUpperCase() + tekstDatum(w).slice(1) + ' kan</strong>Greenfee voor een NGF-lid (clubgebonden): ' + n + ' x € ' + p + ',- = <b>€ ' + (n * p) + ',-</b>. Andere tarieven op de pagina gastspelers.';
    };
    datum.addEventListener('change', function () { var w = new Date(datum.value + 'T12:00:00'); if (w.getDay() === 5) form.requestSubmit ? form.requestSubmit() : null; else toonPrijs(); });
    spelers.addEventListener('change', toonPrijs);
  });

  /* ---------- richttijd-pagina: keuze tonen en het formulier vooraf invullen ---------- */
  var frame = document.querySelector('[data-jotform]');
  if (frame) {
    var q = new URLSearchParams(location.search);
    var d = q.get('datum'), sp = q.get('spelers'), deel = q.get('dagdeel');
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
      var w = new Date(d + 'T12:00:00');
      var vul = new URLSearchParams();
      vul.set('datum[day]', pad2(w.getDate())); vul.set('datum[month]', pad2(w.getMonth() + 1)); vul.set('datum[year]', String(w.getFullYear()));
      if (DEEL[deel]) vul.set('typEen', DEEL[deel]);
      var url = frame.getAttribute('src') + '?' + vul.toString();
      frame.setAttribute('src', url);
      var link = document.querySelector('[data-jotform-link]'); if (link) link.href = url;
      var keuze = document.querySelector('[data-keuze]');
      if (keuze) {
        keuze.hidden = false;
        var td = tekstDatum(w); keuze.innerHTML = '<strong>Jouw keuze</strong>' + td.charAt(0).toUpperCase() + td.slice(1) + (DEEL_KORT[deel] ? ', ' + DEEL_KORT[deel] : '') + (sp ? ', ' + sp + ' ' + (sp === '1' ? 'speler' : 'spelers') : '') + '. Vul in het formulier per speler naam en handicap in.';
      }
    }
  }

  /* ---------- scorekaart: hole kiezen ---------- */
  var kaart = document.querySelector('[data-scorekaart]');
  var bron = document.getElementById('holes-data');
  if (kaart && bron) {
    var holes = JSON.parse(bron.textContent);
    var KLEUR = ['#ffffff', '#f2c94c', '#2f6fb5', '#c8102e', '#f08a24'];
    var knoppen = [].slice.call(kaart.querySelectorAll('[data-hole]'));
    var guide = kaart.querySelector('[data-guide]'), plaat = kaart.querySelector('[data-guide-img]');
    var kies = function (i) {
      var h = holes[i];
      knoppen.forEach(function (k) { k.setAttribute('aria-pressed', String(parseInt(k.dataset.hole, 10) === i)); });
      guide.classList.add('wissel');
      var nieuw = new Image(); nieuw.src = h.img;
      var klaar = function () { plaat.src = h.img; plaat.removeAttribute('srcset'); plaat.alt = 'Course guide van hole ' + h.n; requestAnimationFrame(function () { guide.classList.remove('wissel'); }); };
      nieuw.decode ? nieuw.decode().then(klaar, klaar) : (nieuw.onload = klaar);
      kaart.querySelector('[data-meta-par]').textContent = 'Par ' + h.par;
      kaart.querySelector('[data-meta-si]').textContent = 'Stroke index ' + h.si;
      kaart.querySelector('[data-meta-m]').textContent = h.t[0] + ' m van wit';
      kaart.querySelector('[data-hole-titel]').textContent = 'Hole ' + h.n + ' · ' + h.titel;
      kaart.querySelector('[data-hole-tekst]').textContent = h.d;
      kaart.querySelector('[data-hole-tees]').innerHTML = h.t.map(function (m, j) { return '<span><span class="tee-stip" style="background:' + KLEUR[j] + '"></span>' + m + ' m</span>'; }).join('');
    };
    knoppen.forEach(function (k) { k.addEventListener('click', function () { kies(parseInt(k.dataset.hole, 10)); }); });
  }

  /* ---------- carrousel-pijlen ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (s) {
    var rij = s.querySelector('.review-raster');
    s.querySelectorAll('[data-schuif]').forEach(function (k) {
      k.addEventListener('click', function () {
        var eerste = rij.firstElementChild, stap = eerste ? eerste.getBoundingClientRect().width + 16 : 300;
        rij.scrollBy({ left: stap * parseInt(k.getAttribute('data-schuif'), 10), behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- lange lijsten op mobiel inklappen (in de HTML staan ze open) ---------- */
  if (window.matchMedia('(max-width: 860px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]:not([data-mobiel-dicht="nee"])').forEach(function (d) { d.open = false; });
  }
})();
