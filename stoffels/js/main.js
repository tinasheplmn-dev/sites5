/* Stoffels Makelaardij: site-eigen gedrag bovenop motion.js.
   Alles fail-open: zonder dit script is elke woning, review en elk formulier gewoon bruikbaar. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- het bord: klapt om van TE KOOP naar VERKOCHT ---------- */
  $$('[data-bord]').forEach(function (bord) {
    var auto = bord.hasAttribute('data-bord-auto');
    var wissel = function () { bord.classList.toggle('om'); bord.setAttribute('aria-pressed', bord.classList.contains('om')); };
    bord.addEventListener('click', wissel);
    bord.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); wissel(); } });
    if (!auto) return;
    if (kalm) { bord.classList.add('om'); return; }
    var gedaan = false;
    var start = function () { if (gedaan) return; gedaan = true; setTimeout(function () { bord.classList.add('om'); bord.setAttribute('aria-pressed', 'true'); }, 1500); };
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { start(); io.disconnect(); } }, { threshold: .5 });
      io.observe(bord);
    } else start();
  });

  /* ---------- tabs boven de rail (te koop / verkocht) ---------- */
  $$('[data-tabs]').forEach(function (groep) {
    var knoppen = $$('[role="tab"]', groep);
    knoppen.forEach(function (k) {
      k.addEventListener('click', function () {
        knoppen.forEach(function (x) {
          var aan = x === k;
          x.setAttribute('aria-selected', aan);
          var p = document.getElementById(x.getAttribute('aria-controls'));
          if (p) p.hidden = !aan;
        });
      });
    });
  });

  /* ---------- pijlen bij een horizontale rij ---------- */
  $$('[data-pijlen]').forEach(function (p) {
    var doel = function () {
      var id = p.getAttribute('data-pijlen');
      var lijst = $$('#' + id + ', [data-rij="' + id + '"]');
      return lijst.filter(function (el) { return !el.hidden && el.offsetParent !== null; })[0];
    };
    $$('button', p).forEach(function (b) {
      b.addEventListener('click', function () {
        var rij = doel(); if (!rij) return;
        var stap = (rij.firstElementChild ? rij.firstElementChild.getBoundingClientRect().width : 300) + 24;
        rij.scrollBy({ left: b.hasAttribute('data-vorige') ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- aanbod filteren ---------- */
  var filter = $('[data-aanbodfilter]');
  if (filter) {
    var kaarten = $$('[data-woning]');
    var stand = { status: 'alle', plaats: '', prijs: '', soort: '', sorteer: 'nieuw' };
    var telling = $('[data-telling]');
    var leeg = $('[data-geen]');
    var raster = $('[data-raster]');
    var lees = function () {
      var q = new URLSearchParams(location.search);
      ['status', 'plaats', 'prijs', 'soort', 'sorteer'].forEach(function (k) { if (q.get(k)) stand[k] = q.get(k); });
    };
    var schrijf = function () {
      var q = new URLSearchParams();
      Object.keys(stand).forEach(function (k) { if (stand[k] && !(k === 'status' && stand[k] === 'alle') && !(k === 'sorteer' && stand[k] === 'nieuw')) q.set(k, stand[k]); });
      var s = q.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
    };
    var pas = function () {
      var n = 0;
      kaarten.forEach(function (k) {
        var d = k.dataset, prijs = +d.prijs;
        var ok = (stand.status === 'alle' || d.status === stand.status) &&
          (!stand.plaats || d.plaats === stand.plaats) &&
          (!stand.soort || d.soort === stand.soort);
        if (ok && stand.prijs) {
          var g = stand.prijs.split('-'); var lo = +g[0], hi = g[1] ? +g[1] : Infinity;
          ok = prijs >= lo && prijs < hi;
        }
        k.hidden = !ok; if (ok) n++;
      });
      var volgorde = kaarten.slice().sort(function (a, b) {
        if (stand.sorteer === 'prijs-op') return a.dataset.prijs - b.dataset.prijs;
        if (stand.sorteer === 'prijs-af') return b.dataset.prijs - a.dataset.prijs;
        if (stand.sorteer === 'opp') return b.dataset.opp - a.dataset.opp;
        return a.dataset.volgorde - b.dataset.volgorde;
      });
      volgorde.forEach(function (k) { raster.appendChild(k); });
      if (telling) telling.textContent = n === 1 ? '1 woning' : n + ' woningen';
      if (leeg) leeg.hidden = n > 0;
      $$('[data-status-knop]', filter).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.statusKnop === stand.status); });
      $$('select', filter).forEach(function (s) { s.value = stand[s.name] || ''; });
      schrijf();
    };
    $$('[data-status-knop]', filter).forEach(function (b) { b.addEventListener('click', function () { stand.status = b.dataset.statusKnop; pas(); }); });
    $$('select', filter).forEach(function (s) { s.addEventListener('change', function () { stand[s.name] = s.value; pas(); }); });
    $$('[data-wis]').forEach(function (b) { b.addEventListener('click', function () { stand = { status: 'alle', plaats: '', prijs: '', soort: '', sorteer: 'nieuw' }; pas(); }); });
    lees(); pas();
  }

  /* ---------- ervaringen filteren ---------- */
  var efilter = $('[data-ervaringfilter]');
  if (efilter) {
    var borden = $$('[data-ervaring]');
    var et = $('[data-ervaring-telling]');
    $$('button', efilter).forEach(function (b) {
      b.addEventListener('click', function () {
        var w = b.dataset.filter, n = 0;
        $$('button', efilter).forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        borden.forEach(function (el) {
          var ok = w === 'alle' || el.dataset.makelaar === w || el.dataset.soort === w;
          el.hidden = !ok; if (ok) n++;
        });
        if (et) et.textContent = n + (n === 1 ? ' ervaring' : ' ervaringen');
      });
    });
  }

  /* ---------- lichtbak voor foto's en plattegronden ---------- */
  var bak = $('[data-lichtbak]');
  if (bak) {
    var img = $('img', bak), teller = $('[data-teller]', bak), onder = $('[data-onder]', bak);
    var reeks = [], i = 0, vorigeFocus = null;
    var toon = function () {
      var it = reeks[i];
      img.src = it.src; img.alt = it.alt || '';
      teller.textContent = (i + 1) + ' / ' + reeks.length;
      onder.textContent = it.alt || '';
      var volgende = reeks[(i + 1) % reeks.length];
      if (volgende) { var v = new Image(); v.src = volgende.src; }
    };
    var open = function (groep, start) {
      reeks = $$('[data-groot][data-groep="' + groep + '"]').map(function (b) { return { src: b.dataset.groot, alt: b.dataset.alt }; })
        .filter(function (x, n, arr) { return arr.findIndex(function (y) { return y.src === x.src; }) === n; });
      i = Math.max(0, reeks.findIndex(function (x) { return x.src === start; }));
      vorigeFocus = document.activeElement;
      bak.hidden = false; document.body.classList.add('menu-open');
      toon(); $('[data-sluit]', bak).focus();
    };
    var sluit = function () { bak.hidden = true; document.body.classList.remove('menu-open'); if (vorigeFocus) vorigeFocus.focus(); };
    var stap = function (d) { i = (i + d + reeks.length) % reeks.length; toon(); };
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-groot]');
      if (b) { e.preventDefault(); open(b.dataset.groep, b.dataset.groot); }
      var a = e.target.closest('[data-open-groep]');
      if (a) { e.preventDefault(); var eerste = $('[data-groot][data-groep="' + a.dataset.openGroep + '"]'); if (eerste) open(a.dataset.openGroep, eerste.dataset.groot); }
    });
    $('[data-sluit]', bak).addEventListener('click', sluit);
    $('[data-vorige]', bak).addEventListener('click', function () { stap(-1); });
    $('[data-volgende]', bak).addEventListener('click', function () { stap(1); });
    document.addEventListener('keydown', function (e) {
      if (bak.hidden) return;
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowLeft') stap(-1);
      if (e.key === 'ArrowRight') stap(1);
    });
    var sx = null;
    bak.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    bak.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) stap(dx < 0 ? 1 : -1); sx = null; });
  }

  /* ---------- omschrijving inklappen ---------- */
  $$('[data-omschrijving]').forEach(function (o) {
    if (o.scrollHeight < 700) return;
    o.classList.add('dicht');
    var k = document.createElement('button');
    k.type = 'button'; k.className = 'knop knop-lijn leesverder';
    k.innerHTML = 'Lees de hele omschrijving <svg class="ic" aria-hidden="true"><use href="assets/iconen.svg#i-omlaag"></use></svg>';
    k.setAttribute('aria-expanded', 'false');
    o.after(k);
    k.addEventListener('click', function () {
      var dicht = o.classList.toggle('dicht');
      k.setAttribute('aria-expanded', String(!dicht));
      k.firstChild.textContent = dicht ? 'Lees de hele omschrijving ' : 'Omschrijving inklappen ';
      if (dicht) o.scrollIntoView({ block: 'start' });
    });
  });

  /* ---------- uitklappers alleen op mobiel dicht ---------- */
  if (window.matchMedia('(max-width: 640px)').matches) {
    $$('details[data-mobiel-dicht]').forEach(function (d, n) { if (n > 0) d.open = false; });
  }

  /* ---------- formulieren: eigen aanvraagsysteem (powered by Mettafel) ---------- */
  $$('form[data-aanvraag]').forEach(function (form) {
    var soort = form.dataset.aanvraag;
    var knop = $('button[type="submit"]', form);
    var meld = function (veld, tekst) {
      var w = veld.closest('.veld'); if (!w) return;
      var f = $('.fout', w);
      if (!f) { f = document.createElement('p'); f.className = 'fout'; f.id = veld.id + '-fout'; w.appendChild(f); }
      f.textContent = tekst || '';
      w.classList.toggle('heeft-fout', !!tekst);
      if (tekst) veld.setAttribute('aria-describedby', f.id); else veld.removeAttribute('aria-describedby');
    };
    var controleer = function (veld) {
      var v = veld.value.trim();
      if (veld.required && !v) return 'Vul dit veld even in.';
      if (veld.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Dit e-mailadres klopt nog niet helemaal.';
      if (veld.type === 'tel' && v && v.replace(/\D/g, '').length < 10) return 'Vul een telefoonnummer van tien cijfers in.';
      return '';
    };
    $$('input, select, textarea', form).forEach(function (v) { v.addEventListener('blur', function () { if (v.value) meld(v, controleer(v)); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var eersteFout = null;
      $$('input, select, textarea', form).forEach(function (v) { var f = controleer(v); meld(v, f); if (f && !eersteFout) eersteFout = v; });
      if (eersteFout) { eersteFout.focus(); return; }
      var data = {};
      new FormData(form).forEach(function (w, k) { data[k] = w; });
      data.pagina = location.pathname;
      knop.disabled = true; var oud = knop.innerHTML; knop.textContent = 'Even geduld...';
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok && j.ok, j: j }; }); })
        .then(function (res) {
          if (!res.ok) throw new Error(res.j && res.j.fout);
          var bev = form.parentElement.querySelector('[data-bevestiging]');
          if (bev) {
            var nr = bev.querySelector('[data-nummer]'); if (nr) nr.textContent = res.j.id;
            form.hidden = true; bev.hidden = false; bev.setAttribute('tabindex', '-1'); bev.focus();
          }
        })
        .catch(function () {
          /* Geen server bereikbaar (statische host): open de mail met alles al ingevuld. */
          var regels = Object.keys(data).filter(function (k) { return k !== 'pagina'; }).map(function (k) { return k + ': ' + data[k]; }).join('\n');
          location.href = 'mailto:info@stoffelsmakelaardij.nl?subject=' + encodeURIComponent('Aanvraag ' + soort + (data.woning ? ': ' + data.woning : '')) + '&body=' + encodeURIComponent(regels);
          knop.disabled = false; knop.innerHTML = oud;
        });
    });
  });

  /* ---------- jaartal in de footer ---------- */
  $$('[data-jaar]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
/* sluitknop in het mobiele menu: laat motion.js het menu sluiten via de menuknop */
(function () {
  var s = document.querySelector('[data-menusluit]'), k = document.querySelector('[data-menuknop]');
  if (s && k) s.addEventListener('click', function () { if (k.getAttribute('aria-expanded') === 'true') k.click(); });
})();
