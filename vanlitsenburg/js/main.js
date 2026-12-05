/* Van Litsenburg: site-eigen interactie. Fail-open: zonder JS is alles leesbaar en werken de links. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var foto = /[?&]foto=1/.test(location.search);
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- hero: de pannen klappen weg, rij voor rij van onder naar boven ---------- */
  var pannen = document.querySelector('[data-pannen]');
  if (pannen && !kalm && !foto) {
    var breed = window.innerWidth < 640;
    var kol = breed ? 6 : 12, rijen = breed ? 9 : 7, html = '';
    for (var r = 0; r < rijen; r++) for (var c = 0; c < kol; c++) {
      var vanOnder = rijen - 1 - r;
      html += '<i style="--r:' + vanOnder + ';--c:' + (r % 2 ? kol - c : c) + '"></i>';
    }
    pannen.style.setProperty('--k', kol);
    pannen.innerHTML = html;
    setTimeout(function () { pannen.remove(); }, 2600);
  } else if (pannen) pannen.remove();

  /* ---------- uitklapmenu diensten: aria-expanded bijhouden ---------- */
  document.querySelectorAll('.nav-diensten').forEach(function (n) {
    var b = n.querySelector('button');
    var zet = function (open) { b.setAttribute('aria-expanded', String(open)); };
    n.addEventListener('mouseenter', function () { zet(true); });
    n.addEventListener('mouseleave', function () { zet(false); });
    n.addEventListener('focusin', function () { zet(true); });
    n.addEventListener('focusout', function (e) { if (!n.contains(e.relatedTarget)) zet(false); });
    b.addEventListener('click', function () { var a = n.querySelector('.uitklap a'); if (a) a.focus(); });
    n.addEventListener('keydown', function (e) { if (e.key === 'Escape') { zet(false); b.focus(); b.blur(); } });
  });

  /* ---------- dakcheck ---------- */
  var check = document.querySelector('[data-dakcheck]');
  if (check) {
    var punten = JSON.parse(document.getElementById('dakcheck-data').textContent);
    var knoppen = [].slice.call(check.querySelectorAll('[data-punt]'));
    var beeld = check.querySelector('[data-check-beeld]');
    var veld = function (n) { return check.querySelector('[data-check-' + n + ']'); };
    var vooraf = {};
    var toon = function (i) {
      var p = punten[i];
      knoppen.forEach(function (k, j) { k.setAttribute('aria-pressed', String(j === i)); });
      veld('nr').textContent = 'Punt ' + (i + 1) + ' van ' + punten.length;
      veld('titel').textContent = p.titel;
      veld('ziet').textContent = p.ziet;
      veld('doen').textContent = p.doen;
      var link = veld('link');
      link.href = p.link;
      link.firstChild.textContent = 'Meer over ' + p.dienst + ' ';
      beeld.style.opacity = '0';
      var nieuw = new Image();
      nieuw.onload = function () { beeld.src = nieuw.src; beeld.alt = p.titel; beeld.style.opacity = '1'; };
      nieuw.src = 'assets/img/' + p.beeld + '-700.webp';
    };
    beeld.style.transition = 'opacity .25s ease';
    knoppen.forEach(function (k, i) {
      k.addEventListener('click', function () { toon(i); });
      k.addEventListener('pointerenter', function () { if (!vooraf[i]) { vooraf[i] = new Image(); vooraf[i].src = 'assets/img/' + punten[i].beeld + '-700.webp'; } });
    });
  }

  /* ---------- formulieren ---------- */
  function veldFout(input, tekst) {
    var v = input.closest('.veld') || input.parentNode;
    v.classList.toggle('fout', !!tekst);
    var m = v.querySelector('.foutmelding');
    if (tekst) {
      if (!m) { m = document.createElement('p'); m.className = 'foutmelding'; v.appendChild(m); }
      m.textContent = tekst; input.setAttribute('aria-invalid', 'true');
    } else { if (m) m.remove(); input.removeAttribute('aria-invalid'); }
  }
  function toets(input) {
    var w = (input.value || '').trim();
    if (input.required && !w) return 'Vul dit veld in.';
    if (w && input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(w)) return 'Dit e-mailadres klopt nog niet.';
    if (w && input.type === 'tel' && w.replace(/\D/g, '').length < 10) return 'Vul een telefoonnummer van 10 cijfers in.';
    return '';
  }
  function controleer(form) {
    var eerste = null;
    form.querySelectorAll('input[required], textarea[required], input[type="email"], input[type="tel"]').forEach(function (i) {
      var f = toets(i); veldFout(i, f); if (f && !eerste) eerste = i;
    });
    if (eerste) eerste.focus();
    return !eerste;
  }
  document.querySelectorAll('form[novalidate]').forEach(function (f) {
    f.addEventListener('focusout', function (e) { if (e.target.matches('input, textarea') && e.target.value) veldFout(e.target, toets(e.target)); });
  });

  /* terugbelverzoek */
  document.querySelectorAll('[data-terugbel]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(form)) return;
      var knop = form.querySelector('[type="submit"]'), fout = form.querySelector('[data-formfout]');
      knop.disabled = true; fout.hidden = true;
      var g = { soort: 'Terugbelverzoek', naam: form.naam.value.trim(), telefoon: form.telefoon.value.trim(), pagina: location.pathname };
      fetch('/api/aanvraag', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(g) })
        .then(function (r) { if (!r.ok) throw new Error(); return r.json(); })
        .then(function () { form.querySelectorAll('.veld, [type="submit"]').forEach(function (x) { x.hidden = true; }); form.querySelector('[data-klaar]').hidden = false; })
        .catch(function () { knop.disabled = false; fout.hidden = false; fout.innerHTML = 'Versturen lukte niet. Bel ons gerust: <a class="tekstlink" href="tel:+31852129560">085-2129560</a>.'; });
    });
  });

  /* aanvraag met foto's */
  var aanvraag = document.querySelector('[data-aanvraag]');
  if (aanvraag) {
    var spoed = aanvraag.querySelector('[data-spoed]');
    var gevraagd = new URLSearchParams(location.search).get('soort');
    if (gevraagd) { var r0 = aanvraag.querySelector('[data-soort="' + gevraagd + '"]'); if (r0) r0.checked = true; }
    var werkSoort = function () { var s = aanvraag.querySelector('input[name="soort"]:checked'); spoed.hidden = !s || s.dataset.soort !== 'lekkage'; };
    aanvraag.addEventListener('change', werkSoort); werkSoort();

    var fotos = [];
    var invoer = aanvraag.querySelector('[data-fotos]'), voorbeelden = aanvraag.querySelector('[data-voorbeelden]'), zone = aanvraag.querySelector('[data-upload]');
    var tekenFotos = function () {
      voorbeelden.innerHTML = '';
      fotos.forEach(function (f) { var img = document.createElement('img'); img.alt = f.name; img.src = URL.createObjectURL(f); voorbeelden.appendChild(img); });
      zone.querySelector('small').textContent = fotos.length ? fotos.length + ' foto' + (fotos.length > 1 ? "'s" : '') + ' gekozen. Klik om er meer toe te voegen.' : "Tot 5 foto's. Zo kunnen we vaak al iets zeggen voor we langskomen.";
    };
    var voegToe = function (lijst) {
      [].slice.call(lijst).forEach(function (f) { if (/^image\//.test(f.type) && fotos.length < 5 && f.size < 12 * 1024 * 1024) fotos.push(f); });
      tekenFotos();
    };
    invoer.addEventListener('change', function () { voegToe(invoer.files); invoer.value = ''; });
    ['dragenter', 'dragover'].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.add('slepen'); }); });
    ['dragleave', 'drop'].forEach(function (t) { zone.addEventListener(t, function (e) { e.preventDefault(); zone.classList.remove('slepen'); }); });
    zone.addEventListener('drop', function (e) { voegToe(e.dataTransfer.files); });

    aanvraag.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controleer(aanvraag)) return;
      var knop = aanvraag.querySelector('[type="submit"]'), fout = aanvraag.querySelector('[data-formfout]');
      knop.disabled = true; fout.hidden = true;
      var d = new FormData();
      ['soort', 'naam', 'telefoon', 'email', 'adres', 'plaats', 'bericht'].forEach(function (n) {
        var el = n === 'soort' ? aanvraag.querySelector('input[name="soort"]:checked') : aanvraag.elements[n];
        d.append(n, el ? el.value.trim() : '');
      });
      fotos.forEach(function (f, i) { d.append('foto' + (i + 1), f, f.name); });
      fetch('/api/aanvraag', { method: 'POST', body: d })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.ok) throw new Error(j.fout || ''); return j; }); })
        .then(function (j) {
          aanvraag.querySelectorAll('.soort-keuze, .velden, .form-acties, [data-spoed], h2').forEach(function (x) { x.hidden = true; });
          var k = aanvraag.querySelector('[data-klaar]'); k.hidden = false;
          k.querySelector('[data-klaar-tekst]').textContent = 'Je aanvraag (' + j.id + ') is binnen' + (fotos.length ? ', met ' + fotos.length + ' foto' + (fotos.length > 1 ? "'s" : '') : '') + '. Binnen 24 uur bellen of mailen we je om een moment te plannen.';
          k.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' });
        })
        .catch(function () {
          knop.disabled = false; fout.hidden = false;
          fout.innerHTML = 'Versturen lukte niet. Bel ons op <a class="tekstlink" href="tel:+31852129560">085-2129560</a> of <a class="tekstlink" href="mailto:info@vanlitsenburgdakentimmerwerken.nl?subject=Aanvraag&body=' + encodeURIComponent(aanvraag.elements.bericht.value) + '">mail je aanvraag</a>.';
        });
    });
  }
})();
