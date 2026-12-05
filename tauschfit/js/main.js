/* Tausch Fit: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder dit script staat alle inhoud er gewoon. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;

  /* ---------- Hero-video ---------- */
  var video = document.querySelector('[data-hero-video]');
  if (video) {
    if (window.matchMedia('(max-width: 640px)').matches) video.setAttribute('poster', 'assets/img/hero-poster-staand.webp');
    if (kalm) { video.removeAttribute('autoplay'); video.pause(); }
    else { var p = video.play && video.play(); if (p && p.catch) p.catch(function () {}); }
  }

  /* ---------- Stralen draaien mee met de scroll, schild volgt de muis ---------- */
  var stralen = document.querySelector('.stralen');
  if (stralen && !kalm) {
    var draai = function () { stralen.style.setProperty('--draai', (window.scrollY * 0.06).toFixed(2)); };
    window.addEventListener('scroll', draai, { passive: true });
    draai();
  }
  var hero = document.querySelector('.hero');
  var schild = document.querySelector('.hero-schild');
  if (hero && schild && muis && !kalm) {
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      schild.style.setProperty('--mx', ((e.clientX - r.left) / r.width - .5) * 2);
      schild.style.setProperty('--my', ((e.clientY - r.top) / r.height - .5) * 2);
    }, { passive: true });
  }

  /* ---------- Rooster: vandaag uitlichten + eerstvolgende les in de hero ---------- */
  var nu = new Date();
  var dag = nu.getDay();
  document.querySelectorAll('.dag[data-dag="' + dag + '"]').forEach(function (el) {
    el.classList.add('vandaag');
    var naam = el.querySelector('.dag-naam');
    if (naam && !naam.querySelector('small')) {
      var s = document.createElement('small');
      s.textContent = 'Vandaag';
      naam.appendChild(s);
    }
  });
  var chip = document.querySelector('[data-volgende-les]');
  var dagen = document.querySelectorAll('.dag[data-dag]');
  if (chip && dagen.length) {
    var namen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
    var minuten = nu.getHours() * 60 + nu.getMinutes();
    var gevonden = null;
    for (var stap = 0; stap < 7 && !gevonden; stap++) {
      var d = (dag + stap) % 7;
      var blok = document.querySelector('.dag[data-dag="' + d + '"]');
      if (!blok) continue;
      var lessen = blok.querySelectorAll('.les');
      for (var k = 0; k < lessen.length; k++) {
        var t = lessen[k].querySelector('b').textContent.split('.');
        var m = parseInt(t[0], 10) * 60 + parseInt(t[1], 10);
        if (stap > 0 || m > minuten) {
          gevonden = { stap: stap, d: d, tijd: lessen[k].querySelector('b').textContent, naam: lessen[k].querySelector('span').textContent };
          break;
        }
      }
    }
    if (gevonden) {
      var wanneer = gevonden.stap === 0 ? 'Vandaag' : gevonden.stap === 1 ? 'Morgen' : namen[gevonden.d].charAt(0).toUpperCase() + namen[gevonden.d].slice(1);
      chip.querySelector('span:last-child').textContent = 'Volgende les: ' + wanneer.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + gevonden.tijd + ', ' + gevonden.naam.replace(' 13+', '').toLowerCase();
    }
  }

  /* ---------- Combi-kiezer ---------- */
  var kiezer = document.querySelector('[data-kiezer]');
  if (kiezer) {
    var kick = kiezer.querySelector('input[name="kick"]');
    var fit = kiezer.querySelector('input[name="fit"]');
    var naamEl = kiezer.querySelector('[data-bon-naam]');
    var prijsEl = kiezer.querySelector('[data-bon-prijs]');
    var perEl = kiezer.querySelector('[data-bon-per]');
    var winstEl = kiezer.querySelector('[data-bon-winst]');
    var lijstEl = kiezer.querySelector('[data-bon-lijst]');
    var vink = '<svg class="ic ic-klein" aria-hidden="true"><use href="assets/iconen.svg#i-check"/></svg>';
    var lijst = function (regels) { lijstEl.innerHTML = regels.map(function (r) { return '<li>' + vink + r + '</li>'; }).join(''); };
    var euro = function (v) { return '€' + (Math.abs(v - Math.round(v)) < .001 ? String(Math.round(v)) : v.toFixed(2).replace('.', ',')); };
    var tel = function (el, doel) {
      var start = parseFloat((el.textContent.match(/[\d,]+/) || ['0'])[0].replace(',', '.'));
      if (kalm || isNaN(start)) { el.textContent = euro(doel); return; }
      var t0 = null;
      var stapje = function (t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 380, 1);
        var v = start + (doel - start) * (1 - Math.pow(1 - p, 3));
        el.textContent = '€' + v.toFixed(2).replace('.', ',');
        if (p < 1) requestAnimationFrame(stapje); else el.textContent = euro(doel);
      };
      requestAnimationFrame(stapje);
      setTimeout(function () { el.textContent = euro(doel); }, 600);
    };
    var werkBij = function () {
      var k = kick.checked, f = fit.checked;
      winstEl.hidden = !(k && f);
      if (k && f) {
        naamEl.textContent = 'Alles-in-1 Combi'; tel(prijsEl, 46.5); perEl.textContent = 'per maand';
        lijst(['Onbeperkt alle groepslessen', 'Onbeperkt fitness, elke dag', 'Gratis proefles vooraf']);
      } else if (k) {
        naamEl.textContent = 'Kickboksen, pads en bokszak'; tel(prijsEl, 30.5); perEl.textContent = 'per maand';
        lijst(['Alle groepslessen, onbeperkt', 'Kickboksen, pads en bokszak', 'Gratis proefles vooraf']);
      } else if (f) {
        naamEl.textContent = 'Fitness'; tel(prijsEl, 25.5); perEl.textContent = 'per maand';
        lijst(['Vrij trainen, elke dag', 'Nieuwe apparaten en een schema', 'Gratis proefles vooraf']);
      } else {
        naamEl.textContent = 'Personal coaching'; tel(prijsEl, 60); perEl.textContent = 'per uur';
        lijst(['Eén op één met Pascal', '2e persoon €20 per uur extra', 'Gericht op jouw doel']);
      }
    };
    kick.addEventListener('change', werkBij);
    fit.addEventListener('change', werkBij);
  }

  /* ---------- Zaalvideo speelt alleen als hij in beeld is ---------- */
  var zaal = document.querySelector('[data-zaal-video]');
  if (zaal && !kalm && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (items) {
      items.forEach(function (it) {
        if (it.isIntersecting) { var q = zaal.play(); if (q && q.catch) q.catch(function () {}); }
        else zaal.pause();
      });
    }, { threshold: .35 }).observe(zaal);
  }

  /* ---------- Carrousel-pijlen ---------- */
  function schuif(id, richting) {
    var rij = document.getElementById(id);
    if (!rij) return;
    var kaart = rij.firstElementChild;
    var stap = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * .8;
    rij.scrollBy({ left: stap * richting, behavior: kalm ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('[data-carrousel-verder]').forEach(function (b) {
    b.addEventListener('click', function () { schuif(b.getAttribute('data-carrousel-verder'), 1); });
  });
  document.querySelectorAll('[data-carrousel-terug]').forEach(function (b) {
    b.addEventListener('click', function () { schuif(b.getAttribute('data-carrousel-terug'), -1); });
  });

  /* ---------- Rooster op mobiel: begin bij vandaag ---------- */
  var rooster = document.querySelector('.rooster');
  var vandaag = rooster && rooster.querySelector('.dag.vandaag');
  if (rooster && vandaag && window.matchMedia('(max-width: 860px)').matches) {
    rooster.scrollLeft = vandaag.offsetLeft - rooster.offsetLeft - 20;
  }

  /* ---------- Proefles-formulier: bericht klaarzetten voor WhatsApp of mail ---------- */
  var form = document.querySelector('[data-proefles]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var keuze = params.get('training') || params.get('doel');
    var select = form.querySelector('[name="training"]');
    if (keuze && select) [].forEach.call(select.options, function (o) { if (o.value === keuze) select.value = keuze; });
    var bericht = function () {
      var d = new FormData(form);
      var regels = [
        'Hoi Pascal, ik wil graag een gratis proefles bij Tausch Fit.',
        '',
        'Naam: ' + (d.get('naam') || '').trim(),
        'Telefoon: ' + (d.get('telefoon') || '').trim(),
        'Training: ' + (select ? select.options[select.selectedIndex].text : ''),
        'Voorkeur: ' + (d.get('voorkeur') || 'maakt niet uit')
      ];
      var opm = (d.get('opmerking') || '').trim();
      if (opm) regels.push('Opmerking: ' + opm);
      return regels.join('\n');
    };
    var controleer = function () {
      var ok = true;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var fout = document.getElementById(veld.getAttribute('aria-describedby'));
        var mis = !veld.value.trim() || (veld.type === 'tel' && veld.value.replace(/\D/g, '').length < 9);
        veld.setAttribute('aria-invalid', mis ? 'true' : 'false');
        if (fout) fout.hidden = !mis;
        if (mis && ok) { veld.focus(); ok = false; }
      });
      return ok;
    };
    var klaar = function () {
      form.hidden = true;
      var b = document.querySelector('[data-bevestiging]');
      if (b) { b.hidden = false; b.focus(); }
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer()) return;
      window.open('https://wa.me/31611236437?text=' + encodeURIComponent(bericht()), '_blank', 'noopener');
      klaar();
    });
    var mail = form.querySelector('[data-mail]');
    if (mail) mail.addEventListener('click', function () {
      if (!controleer()) return;
      location.href = 'mailto:info@tauschfit.nl?subject=' + encodeURIComponent('Proefles Tausch Fit') + '&body=' + encodeURIComponent(bericht());
      klaar();
    });
  }
})();
