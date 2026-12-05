/* Studio Fien: site-eigen gedrag. Alles fail-open: zonder dit script staat er een complete pagina. */
(function () {
  'use strict';
  var kalm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* De boog: de full-bleed video trekt bij het scrollen samen tot een boog */
  var baan = document.querySelector('[data-boog]');
  if (baan) {
    var raam = baan.querySelector('[data-boog-raam]');
    var rand = baan.querySelector('[data-boog-rand]');
    var tekst = baan.querySelector('[data-boog-tekst]');
    var zijden = baan.querySelectorAll('.boog-zij');
    var video = baan.querySelector('[data-video]');

    if (video && !kalm) {
      var klein = innerWidth < 900 || (navigator.connection && navigator.connection.saveData);
      video.src = klein ? video.dataset.klein : video.dataset.groot;
      video.preload = 'auto';
      video.addEventListener('canplay', function () { var p = video.play(); if (p && p.catch) p.catch(function () {}); }, { once: true });
      video.load();
    }

    var teken = function () {
      if (kalm) return;
      var w = innerWidth, h = innerHeight;
      var r = baan.getBoundingClientRect();
      var ruimte = baan.offsetHeight - h;
      var p = ruimte > 0 ? Math.min(1, Math.max(0, -r.top / ruimte)) : 0;
      var e = p * p * (3 - 2 * p);
      var mobiel = w < 860;
      var doelB = mobiel ? w * 0.78 : Math.min(w * 0.42, h * 0.68);
      var s = (w - doelB) / 2 * e;
      var t = (mobiel ? 96 : h * 0.13) * e;
      var straal = (doelB / 2) * e;
      raam.style.clipPath = 'inset(' + t.toFixed(1) + 'px ' + s.toFixed(1) + 'px 0px ' + s.toFixed(1) + 'px round ' + straal.toFixed(1) + 'px ' + straal.toFixed(1) + 'px 0 0)';
      raam.style.setProperty('--sluier', (1 - e * 0.92).toFixed(3));
      if (rand) {
        rand.style.cssText = 'top:' + (t - 10).toFixed(1) + 'px;left:' + (s - 10).toFixed(1) + 'px;right:' + (s - 10).toFixed(1) + 'px;bottom:0;border-radius:' + (straal + 10).toFixed(1) + 'px ' + (straal + 10).toFixed(1) + 'px 0 0;opacity:' + Math.min(1, e * 1.6).toFixed(2);
      }
      if (tekst) {
        var uit = Math.min(1, p / 0.42);
        tekst.style.opacity = (1 - uit).toFixed(3);
        tekst.style.transform = 'translate3d(0,' + (-36 * uit).toFixed(1) + 'px,0)';
        tekst.style.visibility = uit >= 1 ? 'hidden' : '';
      }
      var zij = Math.max(0, (p - 0.62) / 0.3);
      zijden.forEach(function (z) { z.style.opacity = Math.min(1, zij).toFixed(2); });
    };
    var wacht = false;
    addEventListener('scroll', function () { if (!wacht) { wacht = true; requestAnimationFrame(function () { wacht = false; teken(); }); } }, { passive: true });
    addEventListener('resize', teken, { passive: true });
    teken();
  }

  /* Pakketten kiezen. Zonder JS staan alle panelen onder elkaar. */
  var pak = document.querySelector('[data-pakketten]');
  if (pak) {
    var knoppen = pak.querySelectorAll('[data-metaal]');
    var panelen = pak.querySelectorAll('[data-paneel]');
    var kies = function (id, focus) {
      knoppen.forEach(function (k) {
        var aan = k.dataset.metaal === id;
        k.setAttribute('aria-selected', aan ? 'true' : 'false');
        k.tabIndex = aan ? 0 : -1;
        if (aan && focus) k.focus();
      });
      panelen.forEach(function (p) { p.hidden = p.dataset.paneel !== id; });
    };
    knoppen.forEach(function (k, i) {
      k.addEventListener('click', function () { kies(k.dataset.metaal); });
      k.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        var n = (i + (e.key === 'ArrowRight' ? 1 : knoppen.length - 1)) % knoppen.length;
        kies(knoppen[n].dataset.metaal, true);
      });
    });
    kies('zilver');
  }

  /* Beursblok: na de beurs verandert de tekst vanzelf */
  var kopB = document.querySelector('[data-beurs-kop]');
  if (kopB && Date.now() > new Date('2026-11-30T00:00:00+01:00').getTime()) {
    kopB.textContent = 'Casa Essenza stond op de beurs';
    var dat = document.querySelector('[data-beurs-datum]');
    if (dat) dat.textContent = 'Excellent Woonbeurs 2026';
  }

  /* WhatsApp-kaartje */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var zet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    waKnop.addEventListener('click', function () { zet(waKaart.hidden); });
    var x = document.querySelector('[data-wa-sluit]');
    if (x) x.addEventListener('click', function () { zet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') zet(false); });
  }

  /* Formulier: bouwt een net bericht en opent WhatsApp of de mailclient */
  var form = document.querySelector('[data-form]');
  if (form) {
    var pakket = new URLSearchParams(location.search).get('pakket');
    var namen = { pastel: 'het pakket Pastel', brons: 'het pakket Brons', zilver: 'het pakket Zilver', goud: 'het pakket Goud', platina: 'het pakket Platina', keuken: 'een keukenontwerp', 'los-ontwerp': 'een los ontwerp', label: 'het Exclusive label' };
    if (pakket && namen[pakket] && form.bericht && !form.bericht.value) form.bericht.value = 'Ik heb interesse in ' + namen[pakket] + '.';
    var via = 'whatsapp';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        var fout = v.parentElement.querySelector('.fout');
        var leeg = !v.value.trim();
        if (fout) fout.hidden = !leeg;
        v.setAttribute('aria-invalid', leeg ? 'true' : 'false');
        if (leeg && goed) { v.focus(); goed = false; }
      });
      if (!goed) return;
      var regels = ['Hoi Studio Fien, ik wil graag een afspraak maken.', '', 'Naam: ' + form.naam.value.trim()];
      if (form.plaats.value.trim()) regels.push('Plaats: ' + form.plaats.value.trim());
      regels.push('Telefoon: ' + form.telefoon.value.trim());
      if (form.email.value.trim()) regels.push('E-mail: ' + form.email.value.trim());
      if (form.bericht.value.trim()) regels.push('', form.bericht.value.trim());
      var t = regels.join('\n');
      if (via === 'mail') location.href = 'mailto:info@studiofien.nl?subject=' + encodeURIComponent('Afspraak via de website') + '&body=' + encodeURIComponent(t);
      else window.open('https://wa.me/31639375555?text=' + encodeURIComponent(t), '_blank', 'noopener');
      var b = form.querySelector('.bevestiging');
      if (b) b.hidden = false;
    });
  }
})();
