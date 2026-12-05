/* White Whale: site-eigen interactie. Fail-open: zonder dit script werken
   alle links, staat het hele aanbod er en verstuurt de console gewoon een
   zoekopdracht naar aanbod.html. */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var icoon = function (id) { return '<svg class="ico" aria-hidden="true"><use href="assets/iconen.svg#i-' + id + '"/></svg>'; };
  var nl = function (n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); };

  /* ---------- header en menu ---------- */
  var kop = $('[data-kop]');
  if (kop) { var zet = function () { kop.classList.toggle('gescrold', window.scrollY > 8); }; window.addEventListener('scroll', zet, { passive: true }); zet(); }
  var menuKnop = $('.menu-knop'), menu = $('#mobiel-menu');
  if (menuKnop && menu) {
    var sluitKnop = $('.sluit', menu);
    var open = function (aan) { menu.classList.toggle('open', aan); menuKnop.setAttribute('aria-expanded', String(aan)); document.body.style.overflow = aan ? 'hidden' : ''; (aan ? sluitKnop : menuKnop).focus(); };
    menuKnop.addEventListener('click', function () { open(true); });
    sluitKnop.addEventListener('click', function () { open(false); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { open(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) open(false); });
  }

  /* ---------- prijsschaal: logaritmisch van € 5.000 tot € 6.000.000 ---------- */
  var PMIN = 5000, PMAX = 6000000;
  var prijsVan = function (t) { return PMIN * Math.pow(PMAX / PMIN, t / 100); };
  var mooi = function (p) { var s = p < 50000 ? 1000 : p < 250000 ? 5000 : p < 1000000 ? 25000 : 100000; return Math.round(p / s) * s; };
  var kortEuro = function (p) { return p >= 1000000 ? '€ ' + (p / 1000000).toFixed(p % 1000000 ? 1 : 0).replace('.', ',') + ' mln' : '€ ' + nl(p / 1000) + 'k'; };

  /* ---------- de sonarconsole ---------- */
  var con = $('[data-console]');
  var DATA = window.WW ? window.WW.b : [];
  var lees = function () {
    if (!con) return null;
    var f = con.elements;
    var g = function (n) { return f[n] ? Number(f[n].value) : null; };
    var schuif = function (naam) { var s = $('[data-schuif="' + naam + '"]', con); return { min: Number(s.dataset.min), max: Number(s.dataset.max) }; };
    var L = schuif('len'), J = schuif('jaar');
    var c = (con.querySelector('input[name="cat"]:checked') || {}).value || '';
    return {
      cat: c, q: (f.q.value || '').trim().toLowerCase(),
      lv: g('len_van') > L.min ? g('len_van') : null, lt: g('len_tot') < L.max ? g('len_tot') : null,
      pv: g('prijs_van') > 0 ? mooi(prijsVan(g('prijs_van'))) : null, pt: g('prijs_tot') < 100 ? mooi(prijsVan(g('prijs_tot'))) : null,
      jv: g('jaar_van') > J.min ? g('jaar_van') : null, jt: g('jaar_tot') < J.max ? g('jaar_tot') : null,
      kantoor: f.kantoor ? f.kantoor.value : '', mat: f.mat ? f.mat.value : '',
    };
  };
  var past = function (z, cat, naam, len, prijs, jaar, kantoor, mat) {
    if (z.cat && z.cat[0] !== cat) return false;
    if (z.q && naam.indexOf(z.q) < 0) return false;
    if (z.lv != null && (!len || len < z.lv)) return false;
    if (z.lt != null && (!len || len > z.lt)) return false;
    if (z.pv != null && (!prijs || prijs < z.pv)) return false;
    if (z.pt != null && (!prijs || prijs > z.pt)) return false;
    if (z.jv != null && (!jaar || jaar < z.jv)) return false;
    if (z.jt != null && (!jaar || jaar > z.jt)) return false;
    if (z.kantoor && kantoor !== z.kantoor) return false;
    if (z.mat && mat !== z.mat) return false;
    return true;
  };

  var zetSchuif = function (s) {
    var a = s.querySelectorAll('input')[0], b = s.querySelectorAll('input')[1];
    if (Number(a.value) > Number(b.value)) { var t = a.value; a.value = b.value; b.value = t; }
    var min = Number(a.min), max = Number(a.max);
    var l = (a.value - min) / (max - min) * 100, r = (b.value - min) / (max - min) * 100;
    var vul = s.querySelector('.vul'); vul.style.left = l + '%'; vul.style.width = (r - l) + '%';
    var naam = s.dataset.schuif, uit = con.querySelector('[data-uit="' + naam + '"]');
    var aMin = Number(a.value) <= min, bMax = Number(b.value) >= max;
    var fmt = naam === 'prijs' ? function (v) { return kortEuro(mooi(prijsVan(v))); } : naam === 'len' ? function (v) { return String(v).replace('.', ',') + ' m'; } : function (v) { return v; };
    var leeg = { len: 'Alle lengtes', prijs: 'Alle prijzen', jaar: 'Alle jaren' }[naam];
    uit.textContent = aMin && bMax ? leeg : aMin ? 'tot ' + fmt(b.value) : bMax ? 'vanaf ' + fmt(a.value) : fmt(a.value) + ' tot ' + fmt(b.value);
  };

  var sonar = con ? $('[data-sonar]', con) : null;
  var ping = function () { if (!sonar || kalm) return; sonar.classList.remove('ping'); void sonar.offsetWidth; sonar.classList.add('ping'); };
  var vorigeTel = -1;
  var bovenkomers = con ? $('[data-bovenkomers]', con) : null;

  var werkBij = function () {
    var z = lees(); if (!z) return;
    var treffers = DATA.filter(function (b) { return past(z, b[0], b[1], b[2], b[3], b[4], b[5], b[6]); });
    var aanbod = $('[data-aanbod]');
    var n = treffers.length;
    if (aanbod) n = filterKaarten(z);
    $$('[data-telling]').forEach(function (t) { t.textContent = n; });
    if (n !== vorigeTel) { ping(); vorigeTel = n; }
    if (bovenkomers) {
      bovenkomers.innerHTML = treffers.slice(0, 8).map(function (b, i) { return b[7] ? '<a href="' + b[8] + '" tabindex="-1" style="--i:' + i + '"><img src="assets/boten/' + b[7] + '" alt="" loading="lazy" width="92" height="69"></a>' : ''; }).join('');
    }
    if (aanbod) schrijfUrl(z);
  };

  if (con) {
    $$('[data-schuif]', con).forEach(function (s) { zetSchuif(s); s.addEventListener('input', function () { zetSchuif(s); }); });
    con.addEventListener('input', werkBij);
    con.addEventListener('change', werkBij);
    con.addEventListener('submit', function (e) {
      if ($('[data-aanbod]')) { e.preventDefault(); return; }
      e.preventDefault();
      var z = lees(), p = new URLSearchParams();
      if (z.cat) p.set('cat', z.cat); if (z.q) p.set('q', con.elements.q.value.trim());
      ['lv', 'lt', 'pv', 'pt', 'jv', 'jt'].forEach(function (k) { if (z[k] != null) p.set(k, z[k]); });
      location.href = 'aanbod.html' + (p.toString() ? '?' + p : '');
    });
    var uitklap = $('[data-uitklap]', con);
    if (uitklap) uitklap.addEventListener('click', function () { var v = $('[data-velden]', con); var dicht = v.classList.toggle('dicht'); uitklap.setAttribute('aria-expanded', String(!dicht)); });
    $$('[data-wis]').forEach(function (b) { b.addEventListener('click', function (e) { e.preventDefault(); con.reset(); $$('[data-schuif]', con).forEach(zetSchuif); werkBij(); }); });

    /* suggesties voor merk en model */
    var veld = $('[data-zoekveld]', con), lijst = $('#suggesties', con), gekozen = -1;
    var merken = window.WW ? window.WW.m : [];
    var toonSugg = function () {
      var q = veld.value.trim().toLowerCase();
      if (q.length < 2) { lijst.hidden = true; return; }
      var m = merken.filter(function (x) { return x[0].toLowerCase().indexOf(q) === 0; }).slice(0, 4).map(function (x) { return [x[0], x[1] + ' boten']; });
      var b = DATA.filter(function (x) { return x[1].indexOf(q) > -1; }).slice(0, 6).map(function (x) { return [x[9], x[2] ? String(x[2]).replace('.', ',') + ' m' : '']; });
      var alles = m.concat(b);
      if (!alles.length) { lijst.hidden = true; return; }
      gekozen = -1;
      lijst.innerHTML = alles.map(function (x, i) { return '<button type="button" role="option" aria-selected="false" data-i="' + i + '" data-waarde="' + x[0].replace(/"/g, '&quot;') + '">' + x[0] + '<em>' + x[1] + '</em></button>'; }).join('');
      lijst.hidden = false;
    };
    veld.addEventListener('input', toonSugg);
    veld.addEventListener('keydown', function (e) {
      var knoppen = $$('button', lijst); if (lijst.hidden || !knoppen.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); gekozen = (gekozen + (e.key === 'ArrowDown' ? 1 : -1) + knoppen.length) % knoppen.length; knoppen.forEach(function (k, i) { k.setAttribute('aria-selected', String(i === gekozen)); }); }
      if (e.key === 'Enter' && gekozen > -1) { e.preventDefault(); knoppen[gekozen].click(); }
      if (e.key === 'Escape') lijst.hidden = true;
    });
    lijst.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; veld.value = b.getAttribute('data-waarde'); lijst.hidden = true; werkBij(); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.invoer')) lijst.hidden = true; });
  }

  /* ---------- aanbodpagina: kaarten filteren en sorteren ---------- */
  var aanbod = $('[data-aanbod]');
  var raster = aanbod ? $('[data-raster]', aanbod) : null;
  var kaarten = raster ? $$('.boot', raster) : [];
  var toonVerkocht = aanbod ? $('[data-toon-verkocht]', aanbod) : null;
  var sorteer = aanbod ? $('[data-sort]', aanbod) : null;
  function filterKaarten(z) {
    var n = 0;
    kaarten.forEach(function (k) {
      var d = k.dataset;
      var ok = past(z, d.cat[0], d.naam, Number(d.len) || 0, Number(d.prijs) || 0, Number(d.jaar) || 0, d.kantoor, d.mat);
      if (d.status === 'verkocht' && !(toonVerkocht && toonVerkocht.checked)) ok = false;
      if ((z.pv != null || z.pt != null) && !d.prijs) ok = false;
      k.hidden = !ok; if (ok) n++;
    });
    $('[data-leeg]', aanbod).hidden = n > 0;
    var s = sorteer.value, num = function (k, a) { var v = k.dataset[a]; return v === '' ? null : Number(v); };
    kaarten.slice().sort(function (a, b) {
      if (s === 'nieuw') return num(a, 'volg') - num(b, 'volg');
      if (s === 'merk') return a.dataset.naam.localeCompare(b.dataset.naam, 'nl');
      var veld = s.split('-')[0], r = s.split('-')[1] === 'op' ? 1 : -1, x = num(a, veld), y = num(b, veld);
      if (x == null && y == null) return 0; if (x == null) return 1; if (y == null) return -1;
      return (x - y) * r;
    }).forEach(function (k) { raster.appendChild(k); });
    return n;
  }
  function schrijfUrl(z) {
    var p = new URLSearchParams();
    if (z.cat) p.set('cat', z.cat); if (z.q) p.set('q', con.elements.q.value.trim()); if (z.kantoor) p.set('kantoor', z.kantoor); if (z.mat) p.set('mat', z.mat);
    ['lv', 'lt', 'pv', 'pt', 'jv', 'jt'].forEach(function (k) { if (z[k] != null) p.set(k, z[k]); });
    if (sorteer.value !== 'prijs-af') p.set('sort', sorteer.value);
    history.replaceState(null, '', p.toString() ? '?' + p : location.pathname);
  }
  if (aanbod && con) {
    /* zoekopdracht uit de URL in de console zetten */
    var p = new URLSearchParams(location.search), f = con.elements;
    if (p.get('cat')) { var r = con.querySelector('input[name="cat"][value="' + p.get('cat') + '"]'); if (r) r.checked = true; }
    if (p.get('q')) f.q.value = p.get('q');
    if (p.get('kantoor') && f.kantoor) f.kantoor.value = p.get('kantoor');
    if (p.get('mat') && f.mat) f.mat.value = p.get('mat');
    if (p.get('lv')) f.len_van.value = p.get('lv'); if (p.get('lt')) f.len_tot.value = p.get('lt');
    if (p.get('jv')) f.jaar_van.value = p.get('jv'); if (p.get('jt')) f.jaar_tot.value = p.get('jt');
    var terug = function (euro) { return Math.round(Math.log(euro / PMIN) / Math.log(PMAX / PMIN) * 100); };
    if (p.get('pv')) f.prijs_van.value = terug(Number(p.get('pv'))); if (p.get('pt')) f.prijs_tot.value = terug(Number(p.get('pt')));
    if (p.get('sort')) sorteer.value = p.get('sort');
    if (p.get('kantoor') || p.get('mat') || p.get('lv') || p.get('pv') || p.get('jv')) { var v = $('[data-velden]', con); v.classList.remove('dicht'); }
    $$('[data-schuif]', con).forEach(zetSchuif);
    sorteer.addEventListener('change', werkBij);
    if (toonVerkocht) toonVerkocht.addEventListener('change', werkBij);
  }
  if (con) werkBij();

  /* ---------- rail ---------- */
  var baan = $('[data-rail-baan]');
  $$('[data-rail]').forEach(function (b) { b.addEventListener('click', function () { if (!baan) return; var k = baan.firstElementChild; baan.scrollBy({ left: (k ? k.getBoundingClientRect().width + 21 : 300) * Number(b.getAttribute('data-rail')), behavior: kalm ? 'auto' : 'smooth' }); }); });

  /* ---------- kostencalculator met de echte courtage ---------- */
  $$('[data-calc]').forEach(function (c) {
    var r = $('input[type="range"]', c), op = $('[data-calc-prijs]', c), uit = $('[data-calc-uit]', c), uitleg = $('[data-calc-uitleg]', c);
    var reken = function () {
      var prijs = Number(r.value), pct = prijs >= 300000 ? 4 : 5, ex = prijs * pct / 100, min = ex < 3300;
      if (min) ex = 3300;
      op.textContent = '€ ' + nl(prijs);
      uit.textContent = '€ ' + nl(ex * 1.21);
      uitleg.textContent = 'incl. btw (' + (min ? 'minimum' : pct + '%') + ', € ' + nl(ex) + ' excl. btw)';
    };
    r.addEventListener('input', reken); reken();
  });

  /* ---------- reviews: meer tonen ---------- */
  var rv = $('[data-reviews]');
  if (rv) {
    var extra = $$('[data-extra]', rv); extra.forEach(function (x) { x.hidden = true; });
    var meer = $('[data-meer-reviews]', rv);
    if (meer) meer.addEventListener('click', function () { extra.forEach(function (x) { x.hidden = false; }); meer.hidden = true; });
  }

  /* ---------- galerij ---------- */
  var galerij = $('[data-galerij]'), lijstEl = $('[data-fotolijst]');
  if (galerij && lijstEl) {
    var fotos = JSON.parse(lijstEl.textContent), bak = null, nu = 0;
    var toon = function () { $('img', bak).src = fotos[nu]; $('.teller', bak).textContent = (nu + 1) + ' van ' + fotos.length; };
    var dicht = function () { if (bak) { bak.remove(); bak = null; document.body.style.overflow = ''; } };
    $$('[data-foto]', galerij).forEach(function (b) {
      b.addEventListener('click', function () {
        nu = Number(b.getAttribute('data-foto'));
        bak = document.createElement('div'); bak.className = 'lightbox'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-modal', 'true'); bak.setAttribute('aria-label', 'Foto\'s');
        bak.innerHTML = '<button type="button" data-stap="-1" aria-label="Vorige foto">' + icoon('pijl-links') + '</button><img alt=""><button type="button" data-stap="1" aria-label="Volgende foto">' + icoon('pijl') + '</button><button class="sluit" type="button" aria-label="Sluiten">' + icoon('sluit') + '</button><span class="teller"></span>';
        document.body.appendChild(bak); document.body.style.overflow = 'hidden';
        bak.addEventListener('click', function (e) { var k = e.target.closest('button'); if (!k) { if (e.target === bak) dicht(); return; } if (k.classList.contains('sluit')) return dicht(); nu = (nu + Number(k.getAttribute('data-stap')) + fotos.length) % fotos.length; toon(); });
        toon(); $('.sluit', bak).focus();
      });
    });
    document.addEventListener('keydown', function (e) { if (!bak) return; if (e.key === 'Escape') dicht(); if (e.key === 'ArrowRight') { nu = (nu + 1) % fotos.length; toon(); } if (e.key === 'ArrowLeft') { nu = (nu - 1 + fotos.length) % fotos.length; toon(); } });
  }

  /* ---------- formulieren naar het mailprogramma ---------- */
  $$('[data-mailform]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.reportValidity()) return;
      var naar = f.getAttribute('data-naar') || (f.elements.naar && f.elements.naar.value) || 'info@wwy.nl', regels = [];
      $$('input, select, textarea', f).forEach(function (el) { if (!el.name || el.name === 'naar' || !el.value.trim()) return; var l = el.closest('label'); regels.push((l ? l.childNodes[0].textContent.trim() : el.name) + ': ' + el.value.trim()); });
      location.href = 'mailto:' + naar + '?subject=' + encodeURIComponent(f.getAttribute('data-onderwerp') || 'Bericht via de website') + '&body=' + encodeURIComponent(regels.join('\n') + '\n\nVerstuurd via uwjachtmakelaar.nl');
      var bev = document.createElement('div'); bev.className = 'bevestiging'; bev.setAttribute('role', 'status');
      bev.innerHTML = '<strong>Je bericht staat klaar in je mailprogramma</strong><span>Druk daar op verzenden. Een makelaar reageert meestal dezelfde werkdag.</span>';
      (f.querySelector('.console-binnen') || f).appendChild(bev);
    });
  });

  /* ---------- WhatsApp-widget ---------- */
  var wa = $('[data-wa]');
  if (wa) {
    var kaart = $('.wa-kaart', wa), knop = $('[data-wa-open]', wa), keuze = $('[data-wa-keuze]', wa), link = $('[data-wa-link]', wa);
    var zetWa = function (aan) { kaart.hidden = !aan; knop.setAttribute('aria-expanded', String(aan)); if (aan) keuze.focus(); };
    knop.addEventListener('click', function () { zetWa(kaart.hidden); });
    $('[data-wa-dicht]', wa).addEventListener('click', function () { zetWa(false); knop.focus(); });
    keuze.addEventListener('change', function () {
      var o = keuze.options[keuze.selectedIndex];
      link.href = 'https://wa.me/' + keuze.value + '?text=' + encodeURIComponent('Hallo, ik heb een vraag over een boot.');
      $('[data-wa-naam]', wa).textContent = o.getAttribute('data-naam');
      $('[data-wa-kantoor]', wa).textContent = o.getAttribute('data-kantoor');
      var foto = o.getAttribute('data-foto'); var img = $('[data-wa-foto]', wa);
      if (foto) { img.src = 'assets/img/team/' + foto; img.hidden = false; } else img.hidden = true;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !kaart.hidden) { zetWa(false); knop.focus(); } });
  }

  if (window.matchMedia('(max-width: 640px)').matches) $$('.specs details').forEach(function (d, i) { if (i > 0) d.open = false; });
})();
