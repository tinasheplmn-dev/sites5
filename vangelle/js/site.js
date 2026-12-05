/* site.js: de eigen onderdelen van Podotherapie van Gellecom.
   Drukmeting in de hero, de afwikkeling, de lichaamskaart, openstatus,
   carrouselknoppen en het terugbelformulier. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Drukmeting: twee voeten van meetpunten die afwikkelen ---------- */
  var plaat = document.querySelector('[data-drukmeting]');
  if (plaat && plaat.querySelector('canvas') && plaat.querySelector('canvas').getContext) {
    var cv = plaat.querySelector('canvas');
    var ctx = cv.getContext('2d');
    var punten = [];
    var W = 0, H = 0, stap = 0;

    var STOPS = [[0, [18, 58, 107]], [.18, [31, 75, 129]], [.42, [26, 161, 181]], [.66, [95, 174, 116]], [.88, [202, 212, 0]], [1, [236, 242, 120]]];
    function kleur(t) {
      for (var i = 1; i < STOPS.length; i++) {
        if (t <= STOPS[i][0]) {
          var a = STOPS[i - 1], b = STOPS[i], f = (t - a[0]) / (b[0] - a[0]);
          return 'rgb(' + Math.round(a[1][0] + (b[1][0] - a[1][0]) * f) + ',' + Math.round(a[1][1] + (b[1][1] - a[1][1]) * f) + ',' + Math.round(a[1][2] + (b[1][2] - a[1][2]) * f) + ')';
        }
      }
      return 'rgb(236,242,120)';
    }
    function ell(u, v, cu, cv2, ru, rv) { var x = (u - cu) / ru, y = (v - cv2) / rv; return x * x + y * y; }
    /* u: -0.5 (binnenkant, grote teen) tot 0.5 (buitenkant); v: 0 hiel tot 1 tenen */
    function gewicht(u, v) {
      var w = 0;
      if (ell(u, v, .03, .13, .25, .135) <= 1) w = Math.max(w, 1 - .25 * ell(u, v, .03, .12, .25, .135));
      if (ell(u, v, .13, .38, .14, .2) <= 1) w = Math.max(w, .32);
      if (ell(u, v, -.01, .67, .37, .12) <= 1) w = Math.max(w, .62 + (u < -.05 ? .28 : 0) - .15 * ell(u, v, -.01, .67, .37, .12));
      var tenen = [[-.24, .84, .085, .9], [-.08, .885, .052, .45], [.05, .875, .048, .42], [.16, .845, .045, .38], [.26, .8, .041, .34]];
      for (var i = 0; i < tenen.length; i++) {
        var t = tenen[i];
        if (ell(u, v, t[0], t[1], t[2], t[2] * .95) <= 1) w = Math.max(w, t[3]);
      }
      return w;
    }
    function bouw() {
      var r = plaat.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stap = W / 46;
      punten = [];
      var voetH = H * .82, voetB = voetH * .46, bodem = H * .93;
      var voeten = [{ cx: W * .31, links: true, hoek: -.07 }, { cx: W * .69, links: false, hoek: .07 }];
      for (var gy = stap / 2; gy < H; gy += stap) {
        for (var gx = stap / 2; gx < W; gx += stap) {
          var p = { x: gx, y: gy, w: 0, v: 0, voet: -1, piek: 0 };
          for (var f = 0; f < 2; f++) {
            var vt = voeten[f];
            var dx = gx - vt.cx, dy = bodem - gy;
            var c = Math.cos(vt.hoek), s = Math.sin(vt.hoek);
            var lx = dx * c - dy * s, ly = dx * s + dy * c;
            var u = (vt.links ? -lx : lx) / voetB;
            var v = ly / voetH;
            if (v < 0 || v > 1 || u < -.5 || u > .5) continue;
            var w = gewicht(u, v);
            if (w > 0) { p.w = w; p.v = v; p.voet = f; }
          }
          punten.push(p);
        }
      }
    }
    var CYCLUS = 2800;
    function teken(tijd) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < punten.length; i++) {
        var p = punten[i];
        if (p.voet < 0) {
          ctx.fillStyle = 'rgba(201,214,232,.07)';
          ctx.beginPath(); ctx.arc(p.x, p.y, stap * .14, 0, 6.283); ctx.fill();
          continue;
        }
        var waarde;
        if (tijd === null) {
          waarde = p.w;
        } else {
          var fase = ((tijd / CYCLUS) + (p.voet === 1 ? .5 : 0)) % 1;
          var nu = 0;
          if (fase < .66) {
            var voortgang = -.12 + (fase / .66) * 1.3;
            var d = p.v - voortgang;
            nu = p.w * Math.exp(-(d * d) / (2 * .028));
          }
          p.piek = Math.max(nu, p.piek * .985);
          waarde = Math.max(nu, p.piek * .45, p.w * .2);
        }
        var t = Math.min(1, waarde);
        ctx.fillStyle = kleur(t);
        ctx.globalAlpha = .45 + .55 * t;
        ctx.beginPath(); ctx.arc(p.x, p.y, stap * (.26 + .2 * t), 0, 6.283); ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    var loopt = false, zichtbaar = true, start = null;
    function frame(ts) {
      if (start === null) start = ts;
      if (zichtbaar) teken(ts - start);
      if (loopt) requestAnimationFrame(frame);
    }
    try {
      bouw();
      plaat.classList.add('loopt');
      if (kalm || /[?&]statisch=1/.test(location.search)) {
        teken(null);
      } else {
        loopt = true;
        requestAnimationFrame(frame);
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(function (e) { zichtbaar = e[0].isIntersecting; }).observe(plaat);
        }
      }
      var rt;
      window.addEventListener('resize', function () {
        clearTimeout(rt);
        rt = setTimeout(function () { bouw(); if (kalm) teken(null); }, 150);
      });
    } catch (e) {
      plaat.classList.remove('loopt');
    }
  }

  /* ---------- Afwikkeling: de stap die in beeld is licht op in de voetzool ---------- */
  var stappen = [].slice.call(document.querySelectorAll('[data-stap]'));
  var zones = [].slice.call(document.querySelectorAll('[data-stapzone]'));
  if (stappen.length && zones.length) {
    var bijwerken = function () {
      var grens = window.innerHeight * .62, actief = 0;
      stappen.forEach(function (s, i) { if (s.getBoundingClientRect().top < grens) actief = i + 1; });
      stappen.forEach(function (s, i) { s.classList.toggle('aan', i + 1 === actief); });
      zones.forEach(function (z) {
        var n = +z.getAttribute('data-stapzone');
        z.classList.toggle('aan', n === actief);
        z.classList.toggle('was', n < actief);
      });
    };
    var wacht = false;
    window.addEventListener('scroll', function () {
      if (wacht) return; wacht = true;
      requestAnimationFrame(function () { bijwerken(); wacht = false; });
    }, { passive: true });
    bijwerken();
  }

  /* ---------- Lichaamskaart: hotspot en zone lichten samen op ---------- */
  document.querySelectorAll('[data-zone]').forEach(function (h) {
    var kaart = document.querySelector('[data-zonekaart="' + h.getAttribute('data-zone') + '"]');
    if (!kaart) return;
    var aan = function () { h.classList.add('actief'); kaart.classList.add('actief'); };
    var uit = function () { h.classList.remove('actief'); kaart.classList.remove('actief'); };
    [h, kaart].forEach(function (el) {
      el.addEventListener('mouseenter', aan); el.addEventListener('mouseleave', uit);
      el.addEventListener('focusin', aan); el.addEventListener('focusout', uit);
    });
  });

  /* ---------- Openstatus per locatie ---------- */
  var DAGEN = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  function minuten(t) { var d = t.split(':'); return +d[0] * 60 + +d[1]; }
  function weeknummer(d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var dag = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dag);
    var j = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - j) / 864e5 + 1) / 7);
  }
  document.querySelectorAll('[data-openstatus]').forEach(function (loc) {
    var schema;
    try { schema = JSON.parse(loc.getAttribute('data-openstatus')); } catch (e) { return; }
    var chip = loc.querySelector('[data-status]');
    var nu = new Date();
    var dag = nu.getDay();
    var m = nu.getHours() * 60 + nu.getMinutes();
    var vandaagRij = loc.querySelector('[data-dag="' + dag + '"]');
    if (vandaagRij) vandaagRij.classList.add('vandaag');
    function blokken(d, datum) {
      var b = schema[String(d)] || [];
      if (d === 3 && loc.hasAttribute('data-oneven-woensdag') && weeknummer(datum) % 2 === 1) b = [[b[0][0], loc.getAttribute('data-oneven-woensdag')]];
      return b;
    }
    var vandaag = blokken(dag, nu);
    var tekst = '', klasse = 'dicht';
    for (var i = 0; i < vandaag.length; i++) {
      var o = minuten(vandaag[i][0]), s = minuten(vandaag[i][1]);
      if (m >= o && m < s) { tekst = 'Nu geopend, tot ' + vandaag[i][1]; klasse = 'open'; break; }
      if (m < o) { tekst = i === 0 ? 'Vandaag open vanaf ' + vandaag[i][0] : 'Pauze, om ' + vandaag[i][0] + ' weer open'; klasse = i === 0 ? 'dicht' : 'open'; break; }
    }
    if (!tekst) {
      for (var k = 1; k <= 7; k++) {
        var dd = (dag + k) % 7;
        var datum = new Date(nu.getTime() + k * 864e5);
        var b = blokken(dd, datum);
        if (b.length) { tekst = 'Gesloten, ' + (k === 1 ? 'morgen' : DAGEN[dd]) + ' open vanaf ' + b[0][0]; break; }
      }
    }
    if (chip && tekst) { chip.textContent = tekst; chip.classList.add(klasse); }
  });

  /* ---------- Carrouselknoppen ---------- */
  var rij = document.querySelector('[data-carrousel]');
  if (rij) {
    var schuif = function (r) {
      var kaart = rij.firstElementChild;
      var breedte = kaart ? kaart.getBoundingClientRect().width + 16 : 300;
      rij.scrollBy({ left: r * breedte, behavior: kalm ? 'auto' : 'smooth' });
    };
    var v = document.querySelector('[data-vorige]'), n = document.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { schuif(-1); });
    if (n) n.addEventListener('click', function () { schuif(1); });
  }

  /* ---------- Lange lijsten op mobiel inklappen (alle open in de HTML) ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    document.querySelectorAll('details[data-mobiel-dicht]').forEach(function (d) { d.open = false; });
  }

  /* ---------- Jaartal ---------- */
  document.querySelectorAll('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Terugbelverzoek (powered by Mettafel) ---------- */
  var form = document.querySelector('form[data-aanvraag]');
  if (form) {
    var bevestiging = document.querySelector('[data-bevestiging]');
    var melding = form.querySelector('[data-melding]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = veld.closest('.veld') && veld.closest('.veld').querySelector('.fout');
        var leeg = !veld.value.trim();
        var mailFout = veld.type === 'email' && veld.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(veld.value);
        if (fout) fout.hidden = !(leeg || mailFout);
        if (leeg || mailFout) { if (ok) veld.focus(); ok = false; veld.setAttribute('aria-invalid', 'true'); }
        else veld.removeAttribute('aria-invalid');
      });
      if (!ok) return;
      var data = {};
      new FormData(form).forEach(function (waarde, sleutel) { data[sleutel] = waarde; });
      var knop = form.querySelector('[type="submit"]');
      knop.disabled = true;
      fetch(form.getAttribute('action'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); })
        .then(function (antwoord) {
          form.hidden = true;
          if (bevestiging) {
            var nr = bevestiging.querySelector('[data-nummer]');
            if (nr && antwoord && antwoord.id) nr.textContent = antwoord.id;
            bevestiging.hidden = false;
            bevestiging.focus();
          }
        })
        .catch(function () {
          knop.disabled = false;
          if (melding) melding.hidden = false;
        });
    });
  }
})();
