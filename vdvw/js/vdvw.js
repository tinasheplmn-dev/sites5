/* vdvw.js: de fiscale jaarklok, de dienst-tabbladen, carrouselpijlen en het adviesformulier.
   Alles fail-open: zonder dit script staan alle deadlines en alle diensten gewoon open op de pagina. */
(function () {
  'use strict';

  /* ---------- fiscale jaarklok ---------- */
  var klok = document.querySelector('[data-klok]');
  var rijen = [].slice.call(document.querySelectorAll('[data-deadlines] [data-datum]'));
  if (klok && rijen.length) {
    var nu = new Date();
    var jaar = nu.getFullYear();
    var vandaag = new Date(jaar, nu.getMonth(), nu.getDate());
    var volgende = null, datum = null;
    rijen.forEach(function (r) {
      var d = r.getAttribute('data-datum').split('-');
      var dt = new Date(jaar, +d[0] - 1, +d[1]);
      if (dt < vandaag) dt = new Date(jaar + 1, +d[0] - 1, +d[1]);
      if (!datum || dt < datum) { datum = dt; volgende = r; }
    });
    var maanden = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    var dagenTot = Math.round((datum - vandaag) / 864e5);
    volgende.classList.add('volgende');
    var stip = klok.querySelector('[data-stip="' + volgende.getAttribute('data-datum') + '"]');
    if (stip) stip.classList.add('volgende');
    klok.querySelector('[data-klok-titel]').textContent = volgende.querySelector('span').textContent;
    klok.querySelector('[data-klok-datum]').textContent = 'uiterlijk ' + datum.getDate() + ' ' + maanden[datum.getMonth()] + (dagenTot === 0 ? ', vandaag' : ', nog ' + dagenTot + (dagenTot === 1 ? ' dag' : ' dagen'));
    var maandEl = klok.querySelector('[data-maand="' + nu.getMonth() + '"]');
    if (maandEl) maandEl.classList.add('nu');
  }

  /* ---------- tabbladen ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (doos) {
    var tabs = [].slice.call(doos.querySelectorAll('[role="tab"]'));
    var panelen = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    function kies(i, focus) {
      tabs.forEach(function (t, j) {
        var aan = i === j;
        t.setAttribute('aria-selected', aan);
        t.tabIndex = aan ? 0 : -1;
        panelen[j].hidden = !aan;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { kies(i); });
      t.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); kies((i + 1) % tabs.length, true); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); kies((i - 1 + tabs.length) % tabs.length, true); }
      });
    });
    kies(0);
  });

  /* ---------- carrouselpijlen ---------- */
  document.querySelectorAll('[data-carrousel-vorige], [data-carrousel-volgende]').forEach(function (knop) {
    knop.addEventListener('click', function () {
      var rij = document.getElementById(knop.getAttribute('data-carrousel-vorige') || knop.getAttribute('data-carrousel-volgende'));
      if (!rij || !rij.firstElementChild) return;
      var stap = rij.firstElementChild.getBoundingClientRect().width + 16;
      rij.scrollBy({ left: knop.hasAttribute('data-carrousel-vorige') ? -stap : stap, behavior: 'smooth' });
    });
  });

  /* ---------- adviesformulier naar de eigen backend (Mettafel) ---------- */
  var form = document.querySelector('[data-formulier]');
  if (form) {
    var melding = form.querySelector('[data-melding]');
    var bedankt = document.querySelector('[data-bedankt]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      melding.hidden = true;
      var leeg = ['naam', 'telefoon', 'email'].filter(function (n) { return !form.elements[n].value.trim(); });
      var mail = form.elements.email.value.trim();
      if (leeg.length || !/^\S+@\S+\.\S+$/.test(mail)) {
        melding.textContent = leeg.length ? 'Vul je naam, telefoonnummer en e-mailadres in, dan nemen we contact met je op.' : 'Controleer je e-mailadres, daar lijkt iets mis te gaan.';
        melding.hidden = false;
        form.elements[leeg[0] || 'email'].focus();
        return;
      }
      var data = {
        naam: form.elements.naam.value.trim(), telefoon: form.elements.telefoon.value.trim(), email: mail,
        vorm: (form.querySelector('[name="vorm"]:checked') || {}).value || '',
        onderwerp: [].map.call(form.querySelectorAll('[name="hulp"]:checked'), function (x) { return x.value; }).join(', '),
        bericht: form.elements.bericht.value.trim(),
      };
      var knop = form.querySelector('[type="submit"]');
      knop.disabled = true;
      fetch('/api/' + form.getAttribute('data-formulier'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (!j.ok) throw new Error(); form.hidden = true; bedankt.hidden = false; bedankt.focus(); })
        .catch(function () {
          knop.disabled = false;
          melding.innerHTML = 'Versturen lukte niet. Bel ons op <a href="tel:+31418631992">0418-631992</a> of mail naar <a href="mailto:info@vdvw-adviseurs.nl">info@vdvw-adviseurs.nl</a>.';
          melding.hidden = false;
        });
    });
  }
})();
