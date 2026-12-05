/* Site-eigen gedrag van Van der Maazen. Alles fail-open: zonder dit script staat alles gewoon in beeld. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Film: alleen laden op groot scherm en zonder minder-beweging. Zonder dit script staat er gewoon de poster */
  var film = document.querySelector('[data-film]');
  if (film) {
    var filmKnop = document.querySelector('[data-film-knop]');
    if (!kalm && window.matchMedia('(min-width: 861px)').matches) {
      film.innerHTML = '<source src="' + film.dataset.bron + '" type="video/mp4">';
      film.load();
      var p = film.play(); if (p && p.catch) p.catch(function () {});
      if (filmKnop) {
        filmKnop.hidden = false;
        filmKnop.addEventListener('click', function () {
          if (film.paused) film.play(); else film.pause();
          filmKnop.setAttribute('aria-label', film.paused ? 'Film afspelen' : 'Film pauzeren');
          filmKnop.querySelector('use').setAttribute('href', 'assets/iconen.svg#' + (film.paused ? 'i-speel' : 'i-pauze'));
        });
      }
    }
  }

  /* WhatsApp-widget */
  var waKnop = document.querySelector('[data-wa-knop]');
  var waKaart = document.getElementById('wa-kaart');
  if (waKnop && waKaart) {
    var waZet = function (open) { waKaart.hidden = !open; waKnop.setAttribute('aria-expanded', String(open)); };
    waKnop.addEventListener('click', function () { waZet(waKaart.hidden); });
    var x = document.querySelector('[data-wa-sluit]');
    if (x) x.addEventListener('click', function () { waZet(false); waKnop.focus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') waZet(false); });
  }

  /* Carrousel-pijlen */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var sectie = rij.closest('section'); if (!sectie) return;
    var stap = function (r) { var k = rij.firstElementChild; rij.scrollBy({ left: r * (k ? k.getBoundingClientRect().width + 14 : 300), behavior: kalm ? 'auto' : 'smooth' }); };
    var v = sectie.querySelector('[data-vorige]'), n = sectie.querySelector('[data-volgende]');
    if (v) v.addEventListener('click', function () { stap(-1); });
    if (n) n.addEventListener('click', function () { stap(1); });
  });

  /* Projectfilter */
  var filter = document.querySelector('[data-filter]');
  if (filter) {
    var kaarten = [].slice.call(document.querySelectorAll('[data-projecten] .pk'));
    filter.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      filter.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      kaarten.forEach(function (k) { k.hidden = !(b.dataset.f === 'alles' || k.dataset.soort === b.dataset.f); });
    });
  }

  /* Lichtbak voor foto's: zonder JavaScript opent de link gewoon het beeld */
  var groepen = document.querySelectorAll('[data-lichtdoos]');
  if (groepen.length && window.HTMLDialogElement) {
    var doos = document.createElement('dialog');
    doos.className = 'licht-doos';
    doos.setAttribute('aria-label', 'Foto groot bekijken');
    var pijl = function (d) { return '<svg class="icoon" width="24" height="24" aria-hidden="true"><use href="assets/iconen.svg#' + d + '"/></svg>'; };
    doos.innerHTML = '<img alt=""><button class="sluit" aria-label="Sluiten">' + pijl('i-sluit') + '</button><button class="vorige" aria-label="Vorige foto">' + pijl('i-pijl-l') + '</button><button class="volgende" aria-label="Volgende foto">' + pijl('i-pijl') + '</button>';
    document.body.appendChild(doos);
    var groot = doos.querySelector('img'), links = [], huidig = 0;
    var toon = function (i) { huidig = (i + links.length) % links.length; groot.src = links[huidig].href; groot.alt = (links[huidig].querySelector('img') || {}).alt || ''; };
    groepen.forEach(function (g) {
      var eigen = [].slice.call(g.querySelectorAll('[data-licht]'));
      eigen.forEach(function (a, i) {
        a.addEventListener('click', function (e) { e.preventDefault(); links = eigen; toon(i); doos.showModal(); });
      });
    });
    doos.querySelector('.sluit').addEventListener('click', function () { doos.close(); });
    doos.querySelector('.vorige').addEventListener('click', function () { toon(huidig - 1); });
    doos.querySelector('.volgende').addEventListener('click', function () { toon(huidig + 1); });
    doos.addEventListener('click', function (e) { if (e.target === doos) doos.close(); });
    doos.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') toon(huidig - 1); if (e.key === 'ArrowRight') toon(huidig + 1); });
  }

  /* Contactformulier: bericht klaarzetten in WhatsApp of mail */
  var form = document.querySelector('[data-contactform]');
  if (form) {
    var via = 'wa';
    form.querySelectorAll('[data-via]').forEach(function (b) { b.addEventListener('click', function () { via = b.dataset.via; }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['naam', 'tel'].forEach(function (id) {
        var veld = form.querySelector('#' + id), fout = veld.parentElement.querySelector('.fout'), leeg = !veld.value.trim();
        if (fout) fout.hidden = !leeg; veld.setAttribute('aria-invalid', String(leeg));
        if (leeg && ok) { veld.focus(); ok = false; }
      });
      if (!ok) return;
      var d = new FormData(form);
      var aan = d.get('wie') === 'Sjef' ? 'Sjef' : 'Veerle';
      var tekst = 'Hoi ' + aan + ',\n\nOnderwerp: ' + d.get('onderwerp') + '\n' + (String(d.get('bericht') || '').trim() ? d.get('bericht') + '\n' : '') + '\nNaam: ' + d.get('naam') + '\nBereikbaar via: ' + d.get('tel');
      if (via === 'wa') window.open('https://wa.me/31631535663?text=' + encodeURIComponent(tekst), '_blank', 'noopener');
      else location.href = (aan === 'Sjef' ? 'mailto:sjef@vandermaazen.nl' : 'mailto:veerle@vandermaazen.nl') + '?subject=' + encodeURIComponent('Vraag via de website: ' + d.get('onderwerp')) + '&body=' + encodeURIComponent(tekst);
      form.hidden = true;
      var bedankt = document.querySelector('[data-bedankt]'); if (bedankt) { bedankt.hidden = false; bedankt.focus(); }
    });
  }
})();
