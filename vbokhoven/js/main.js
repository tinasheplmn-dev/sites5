/* Van Bokhoven: site-eigen interactie. motion.js doet reveals, menu, header en actiebalk. */
(function () {
  'use strict';

  /* ---------- tabs: tuinwensen en seizoenen ---------- */
  document.querySelectorAll('[data-wens-tabs], [data-seizoen-tabs]').forEach(function (lijst) {
    var tabs = [].slice.call(lijst.querySelectorAll('[role="tab"]'));
    function kies(tab, focus) {
      tabs.forEach(function (t) {
        var aan = t === tab;
        t.setAttribute('aria-selected', aan);
        t.tabIndex = aan ? 0 : -1;
        var paneel = document.getElementById(t.getAttribute('aria-controls'));
        if (paneel) paneel.toggleAttribute('data-wens-dicht', !aan);
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { kies(t); });
      t.addEventListener('keydown', function (e) {
        var n = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (!n) return;
        e.preventDefault();
        kies(tabs[(i + n + tabs.length) % tabs.length], true);
      });
    });
  });

  /* ---------- carrousel-pijlen op mobiel ---------- */
  document.querySelectorAll('[data-carrousel]').forEach(function (rij) {
    var knoppen = rij.parentElement.querySelector('.carrousel-knoppen');
    if (!knoppen) return;
    function stap(r) {
      var kaart = rij.firstElementChild;
      var breedte = kaart ? kaart.getBoundingClientRect().width + 16 : rij.clientWidth * 0.8;
      rij.scrollBy({ left: r * breedte, behavior: 'smooth' });
    }
    knoppen.querySelector('[data-car-vorige]').addEventListener('click', function () { stap(-1); });
    knoppen.querySelector('[data-car-volgende]').addEventListener('click', function () { stap(1); });
  });

  /* ---------- formulieren naar het eigen aanvraagsysteem (Mettafel) ---------- */
  function fout(form, tekst) {
    var el = form.querySelector('[data-formfout]');
    if (!el) return;
    el.textContent = tekst || '';
    el.hidden = !tekst;
  }
  function controleer(form) {
    var leeg = [].slice.call(form.querySelectorAll('[required]')).filter(function (v) {
      var mis = !v.value.trim();
      v.setAttribute('aria-invalid', mis);
      return mis;
    });
    if (leeg.length) {
      fout(form, 'Vul je naam en telefoonnummer in, dan kunnen we je bereiken.');
      leeg[0].focus();
      return false;
    }
    fout(form, '');
    return true;
  }
  function verstuur(form, data, klaar) {
    var knop = form.querySelector('button[type="submit"]');
    knop.disabled = true;
    fetch('/api/aanvraag', { method: 'POST', body: data })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (u) {
        knop.disabled = false;
        if (!u.ok || !u.j.ok) throw new Error(u.j.fout || 'mislukt');
        klaar(u.j);
      })
      .catch(function () {
        knop.disabled = false;
        fout(form, 'Versturen lukte niet. Bel ons gerust op 073-6149679 of mail naar info@vbokhoven.nl.');
      });
  }

  var terugbel = document.querySelector('[data-terugbel]');
  if (terugbel) {
    terugbel.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(terugbel)) return;
      var data = new FormData(terugbel);
      data.append('soort_aanvraag', 'terugbellen');
      data.append('pagina', location.pathname);
      verstuur(terugbel, data, function () {
        [].slice.call(terugbel.querySelectorAll('.veld, button')).forEach(function (el) { el.hidden = true; });
        terugbel.querySelector('[data-klaar]').hidden = false;
      });
    });
  }

  var aanvraag = document.querySelector('[data-aanvraag]');
  if (aanvraag) {
    /* voorinvullen vanuit de tuinwens-kiezer en de dienstpagina's */
    var q = new URLSearchParams(location.search);
    ['wens', 'dienst'].forEach(function (naam) {
      var waarde = q.get(naam);
      if (!waarde) return;
      var vak = aanvraag.querySelector('input[name="' + naam + '"][value="' + waarde + '"]');
      if (vak) vak.checked = true;
    });

    var invoer = aanvraag.querySelector('input[type="file"]');
    var lijst = aanvraag.querySelector('[data-upload-lijst]');
    var gekozen = [];
    function toon() {
      lijst.innerHTML = '';
      gekozen.forEach(function (f) {
        var li = document.createElement('li');
        var im = document.createElement('img');
        im.alt = f.name;
        im.src = URL.createObjectURL(f);
        li.appendChild(im);
        lijst.appendChild(li);
      });
    }
    function voegToe(bestanden) {
      [].slice.call(bestanden).forEach(function (f) {
        if (/^image\//.test(f.type) && gekozen.length < 5) gekozen.push(f);
      });
      toon();
    }
    invoer.addEventListener('change', function () { voegToe(invoer.files); invoer.value = ''; });
    var vlak = aanvraag.querySelector('.upload');
    ['dragenter', 'dragover'].forEach(function (t) { vlak.addEventListener(t, function (e) { e.preventDefault(); vlak.classList.add('sleept'); }); });
    ['dragleave', 'drop'].forEach(function (t) { vlak.addEventListener(t, function (e) { e.preventDefault(); vlak.classList.remove('sleept'); }); });
    vlak.addEventListener('drop', function (e) { voegToe(e.dataTransfer.files); });

    aanvraag.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(aanvraag)) return;
      var data = new FormData();
      ['naam', 'telefoon', 'email', 'plaats', 'bericht'].forEach(function (n) { data.append(n, aanvraag.elements[n].value.trim()); });
      data.append('diensten', [].slice.call(aanvraag.querySelectorAll('input[name="dienst"]:checked')).map(function (v) { return v.value; }).join(', '));
      data.append('wensen', [].slice.call(aanvraag.querySelectorAll('input[name="wens"]:checked')).map(function (v) { return v.value; }).join(', '));
      data.append('soort_aanvraag', 'tuinplan');
      gekozen.forEach(function (f, i) { data.append('foto' + i, f, f.name); });
      verstuur(aanvraag, data, function (j) {
        [].slice.call(aanvraag.children).forEach(function (el) { if (!el.hasAttribute('data-klaar')) el.hidden = true; });
        var k = aanvraag.querySelector('[data-klaar]');
        k.querySelector('[data-aanvraagnr]').textContent = j.id;
        k.hidden = false;
        aanvraag.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
  }
})();
