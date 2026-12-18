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
  var stralen = document.querySelectorAll('.stralen');
  if (stralen.length && !kalm) {
    var draai = function () { var g = (window.scrollY * 0.06).toFixed(2); stralen.forEach(function (el) { el.style.setProperty('--draai', g); }); };
    window.addEventListener('scroll', draai, { passive: true });
    draai();
  }
  /* ---------- Rooster: vandaag uitlichten + eerstvolgende les in de hero ---------- */
  var EN = document.documentElement.lang === 'en'; /* Engelse homepage: en/index.html */
  var nu = new Date();
  var dag = nu.getDay();
  document.querySelectorAll('.dag[data-dag="' + dag + '"]').forEach(function (el) {
    el.classList.add('vandaag');
    var naam = el.querySelector('.dag-naam');
    if (naam && !naam.querySelector('small')) {
      var s = document.createElement('small');
      s.textContent = EN ? 'Today' : 'Vandaag';
      naam.appendChild(s);
    }
  });
  var chip = document.querySelector('[data-volgende-les]');
  var dagen = document.querySelectorAll('.dag[data-dag]');
  if (chip && dagen.length) {
    var namen = EN ? ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] : ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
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
      var wanneer = gevonden.stap === 0 ? (EN ? 'Today' : 'Vandaag') : gevonden.stap === 1 ? (EN ? 'Tomorrow' : 'Morgen') : namen[gevonden.d].charAt(0).toUpperCase() + namen[gevonden.d].slice(1);
      chip.querySelector('span:last-child').textContent = (EN ? 'Next class: ' : 'Volgende les: ') + wanneer.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }) + ' ' + (EN ? gevonden.tijd.replace('.', ':') : gevonden.tijd) + ', ' + gevonden.naam.replace(' 13+', '').toLowerCase();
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
    var vink = '<svg class="ic ic-klein" aria-hidden="true"><use href="' + (EN ? '../' : '') + 'assets/iconen.svg#i-check"/></svg>';
    var lijst = function (regels) { lijstEl.innerHTML = regels.map(function (r) { return '<li>' + vink + r + '</li>'; }).join(''); };
    var euro = function (v) { return '€' + (Math.abs(v - Math.round(v)) < .001 ? String(Math.round(v)) : (EN ? v.toFixed(2) : v.toFixed(2).replace('.', ','))); };
    var tel = function (el, doel) {
      var start = parseFloat((el.textContent.match(/[\d,.]+/) || ['0'])[0].replace(',', '.'));
      if (kalm || isNaN(start)) { el.textContent = euro(doel); return; }
      var t0 = null;
      var stapje = function (t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / 380, 1);
        var v = start + (doel - start) * (1 - Math.pow(1 - p, 3));
        el.textContent = '€' + (EN ? v.toFixed(2) : v.toFixed(2).replace('.', ','));
        if (p < 1) requestAnimationFrame(stapje); else el.textContent = euro(doel);
      };
      requestAnimationFrame(stapje);
      setTimeout(function () { el.textContent = euro(doel); }, 600);
    };
    var werkBij = function () {
      var k = kick.checked, f = fit.checked;
      winstEl.hidden = !(k && f);
      if (EN) {
        if (k && f) { naamEl.textContent = 'All-in-1 Combi'; tel(prijsEl, 46.5); perEl.textContent = 'per month'; lijst(['Unlimited group classes', 'Unlimited fitness, every day', 'Free trial class first']); }
        else if (k) { naamEl.textContent = 'Kickboxing, pads and heavy bag'; tel(prijsEl, 30.5); perEl.textContent = 'per month'; lijst(['All group classes, unlimited', 'Kickboxing, pads and heavy bag', 'Free trial class first']); }
        else if (f) { naamEl.textContent = 'Fitness'; tel(prijsEl, 25.5); perEl.textContent = 'per month'; lijst(['Train freely, every day', 'New equipment and a training plan', 'Free trial class first']); }
        else { naamEl.textContent = 'Personal coaching'; tel(prijsEl, 60); perEl.textContent = 'per hour'; lijst(['One-to-one with Pascal', '2nd person €20 extra per hour', 'Focused on your goal']); }
        return;
      }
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

  /* ---------- Wie al een proefles heeft staan, ziet in het menu "Mijn proefles" ---------- */
  try {
    var pl = JSON.parse(localStorage.getItem('tauschfit-proefles'));
    if (pl && pl.account && pl.boeking) document.querySelectorAll('[data-proefknop]').forEach(function (k) { k.textContent = 'Mijn proefles'; });
  } catch (e) {}

  /* ---------- Vraagformulier: bericht klaarzetten voor WhatsApp of mail ---------- */
  var form = document.querySelector('[data-vraag]');
  if (form) {
    var bericht = function () {
      var d = new FormData(form);
      return ['Hoi Pascal, ik heb een vraag over Tausch Fit.', '', 'Naam: ' + (d.get('naam') || '').trim(), 'Telefoon: ' + (d.get('telefoon') || '').trim(), 'Vraag: ' + (d.get('vraag') || '').trim()].join('\n');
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
    if (new URLSearchParams(location.search).get('doel') === '12weken') {
      var v = form.querySelector('[name="vraag"]');
      if (v && !v.value) v.value = 'Ik wil meer weten over In 12 weken fit.';
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer()) return;
      window.open('https://wa.me/31611236437?text=' + encodeURIComponent(bericht()), '_blank', 'noopener');
      klaar();
    });
    var mail = form.querySelector('[data-mail]');
    if (mail) mail.addEventListener('click', function () {
      if (!controleer()) return;
      location.href = 'mailto:info@tauschfit.nl?subject=' + encodeURIComponent('Vraag over Tausch Fit') + '&body=' + encodeURIComponent(bericht());
      klaar();
    });
  }
})();
