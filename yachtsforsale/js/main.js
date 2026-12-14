/* Van der Vliet: register filter, film strip, gallery, results search
   and the forms. Alles vanilla en fail-open: zonder
   JavaScript staat alle inhoud gewoon op de pagina. */
(function () {
  'use strict';
  var NL = document.documentElement.lang === 'nl';
  var T = function (nl, en) { return NL ? nl : en; };

  /* ---------- mobiel menu: sluitknop ---------- */
  var sluitMenu = document.querySelector('[data-menuknop-sluit]');
  var menuKnop = document.querySelector('[data-menuknop]');
  if (sluitMenu && menuKnop) sluitMenu.addEventListener('click', function () { if (menuKnop.getAttribute('aria-expanded') === 'true') menuKnop.click(); });

  /* ---------- filterchips (steiger en aanbod) ---------- */
  document.querySelectorAll('.filterchips').forEach(function (groep) {
    var doel = document.querySelector('[data-register]');
    if (!doel) return;
    var geen = document.querySelector('[data-geen]');
    groep.querySelectorAll('[data-filter]').forEach(function (knop) {
      knop.addEventListener('click', function () {
        groep.querySelectorAll('[data-filter]').forEach(function (k) { k.setAttribute('aria-pressed', String(k === knop)); });
        var f = knop.dataset.filter, zichtbaar = 0;
        doel.querySelectorAll('.jacht').forEach(function (b) {
          var toon = f === 'alles' || b.dataset.soort === f;
          b.hidden = !toon; if (toon) zichtbaar++;
        });
        if (geen) geen.hidden = zichtbaar > 0;
        
      });
    });
  });

  /* ---------- film: arrows ---------- */
  var film = document.querySelector('[data-film]');
  if (film) {
    var stap = function (r) { var k = film.firstElementChild; var w = k ? k.getBoundingClientRect().width + 16 : 300; film.scrollBy({ left: r * w * 2, behavior: 'smooth' }); };
    var t = document.querySelector('[data-film-terug]'), v = document.querySelector('[data-film-verder]');
    if (t) t.addEventListener('click', function () { stap(-1); });
    if (v) v.addEventListener('click', function () { stap(1); });
  }

  /* ---------- galerij en lichtbak ---------- */
  var galerij = document.querySelector('[data-galerij]');
  if (galerij) {
    var duimen = [].slice.call(galerij.querySelectorAll('[data-foto]'));
    var hoofd = galerij.querySelector('.galerij-hoofd img');
    var nr = galerij.querySelector('[data-nr]');
    var huidig = 0, bak = null;
    var toon = function (i) {
      huidig = (i + duimen.length) % duimen.length;
      var d = duimen[huidig];
      hoofd.removeAttribute('srcset');
      hoofd.src = d.dataset.foto; hoofd.alt = d.dataset.alt;
      duimen.forEach(function (x, j) { x.setAttribute('aria-current', String(j === huidig)); });
      if (nr) nr.textContent = huidig + 1;
      if (bak) { var bi = bak.querySelector('img'); bi.src = d.dataset.foto; bi.alt = d.dataset.alt; }
    };
    duimen.forEach(function (d, i) { d.addEventListener('click', function () { toon(i); }); });
    galerij.querySelector('[data-vorige]').addEventListener('click', function () { toon(huidig - 1); });
    galerij.querySelector('[data-volgende]').addEventListener('click', function () { toon(huidig + 1); });
    var sluitBak = function () { if (!bak) return; bak.remove(); bak = null; document.body.style.overflow = ''; galerij.querySelector('[data-vergroot]').focus(); };
    galerij.querySelector('[data-vergroot]').addEventListener('click', function () {
      bak = document.createElement('div');
      bak.className = 'lichtbak'; bak.setAttribute('role', 'dialog'); bak.setAttribute('aria-modal', 'true'); bak.setAttribute('aria-label', T('Foto groot bekijken', 'View photo'));
      bak.innerHTML = '<img alt=""><button class="sluit" aria-label="Close"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-sluit"/></svg></button>' +
        '<button class="galerij-pijl vorige" aria-label="Previous photo"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-pijl-l"/></svg></button>' +
        '<button class="galerij-pijl volgende" aria-label="Next photo"><svg class="ik" aria-hidden="true"><use href="assets/iconen.svg#i-pijl"/></svg></button>';
      document.body.appendChild(bak); document.body.style.overflow = 'hidden';
      bak.querySelector('.sluit').addEventListener('click', sluitBak);
      bak.querySelector('.vorige').addEventListener('click', function () { toon(huidig - 1); });
      bak.querySelector('.volgende').addEventListener('click', function () { toon(huidig + 1); });
      bak.addEventListener('click', function (e) { if (e.target === bak) sluitBak(); });
      toon(huidig); bak.querySelector('.sluit').focus();
    });
    document.addEventListener('keydown', function (e) {
      if (!bak) return;
      if (e.key === 'Escape') sluitBak();
      if (e.key === 'ArrowLeft') toon(huidig - 1);
      if (e.key === 'ArrowRight') toon(huidig + 1);
    });
    /* vegen op de hoofdfoto */
    var x0 = null;
    galerij.querySelector('.galerij-hoofd').addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    galerij.querySelector('.galerij-hoofd').addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) toon(huidig + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- results: search and show more ----------
     All sold yachts are in the HTML; we show 16 first and grow per click. */
  var archief = document.querySelector('[data-archief]');
  if (archief) {
    var kaarten = [].slice.call(archief.children);
    var zoek = document.querySelector('[data-archief-zoek]');
    var teller = document.querySelector('[data-archief-teller]');
    var meer = document.querySelector('[data-archief-meer]');
    var max = 16, q = '';
    var toon = function () {
      var raak = 0;
      kaarten.forEach(function (k) {
        var ok = !q || (k.dataset.zoek || '').indexOf(q) !== -1;
        if (ok) raak++;
        k.hidden = !ok || raak > max;
      });
      teller.textContent = raak === 0 ? T('Geen jachten gevonden. Probeer een andere werf.', 'No yachts found. Try another yard.') : Math.min(raak, max) + ' ' + T('van', 'of') + ' ' + raak + ' ' + T('jachten', 'yachts');
      meer.hidden = raak <= max;
    };
    if (zoek) zoek.addEventListener('input', function () { q = zoek.value.trim().toLowerCase(); max = 16; toon(); });
    meer.addEventListener('click', function () { max += 24; toon(); });
    toon();
  }

  /* ---------- contact: onderwerp uit de link ---------- */
  var onderwerp = new URLSearchParams(location.search).get('onderwerp');
  var sel = document.querySelector('[data-formulier="contact"] select[name="onderwerp"]');
  if (onderwerp && sel) [].forEach.call(sel.options, function (o) { if (o.text === onderwerp) sel.value = o.text; });

  /* ---------- formulieren ---------- */
  document.querySelectorAll('[data-formulier]').forEach(function (f) {
    var soort = f.dataset.formulier;
    var bevestiging = f.nextElementSibling && f.nextElementSibling.hasAttribute('data-bevestiging') ? f.nextElementSibling : null;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var goed = true, eerste = null;
      f.querySelectorAll('.veld').forEach(function (v) { v.classList.remove('mis'); var o = v.querySelector('.fout'); if (o) o.remove(); });
      f.querySelectorAll('[required]').forEach(function (inp) {
        var leeg = inp.type === 'radio' ? !f.querySelector('input[name="' + inp.name + '"]:checked') : !inp.value.trim();
        var fout = '';
        if (leeg) fout = inp.type === 'radio' ? T('Maak een keuze.', 'Please choose one.') : T('Vul dit veld in.', 'Please fill in this field.');
        else if (inp.type === 'email' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) fout = T('Dit e-mailadres klopt nog niet helemaal.', 'This email address does not look right yet.');
        else if (inp.type === 'tel' && inp.value.replace(/\D/g, '').length < 9) fout = T('Vul een telefoonnummer in waarop we je kunnen bereiken.', 'Please enter a phone number we can reach you on.');
        if (fout) {
          goed = false;
          var veld = inp.closest('.veld');
          if (veld && !veld.querySelector('.fout')) { veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = fout; veld.appendChild(p); }
          if (!eerste) eerste = inp;
        }
      });
      f.querySelectorAll('input[type="email"]:not([required])').forEach(function (inp) {
        if (inp.value.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(inp.value)) { goed = false; var veld = inp.closest('.veld'); veld.classList.add('mis'); var p = document.createElement('p'); p.className = 'fout'; p.textContent = T('Dit e-mailadres klopt nog niet helemaal.', 'This email address does not look right yet.'); veld.appendChild(p); if (!eerste) eerste = inp; }
      });
      if (!goed) { eerste.focus(); return; }
      var knop = f.querySelector('button[type="submit"]');
      var oud = knop.innerHTML; knop.disabled = true; knop.textContent = T('Even geduld...', 'One moment...');
      var data = { pagina: location.pathname };
      new FormData(f).forEach(function (v, k) { if (typeof v === 'string') data[k] = data[k] ? data[k] + ', ' + v : v; });
      fetch('/api/' + soort, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json(); })
        .then(function (j) {
          if (!j.ok) throw new Error(j.fout || 'mislukt');
          if (bevestiging) {
            var n = bevestiging.querySelector('[data-nummer]'); if (n && j.id) n.textContent = j.id;
            f.hidden = true; bevestiging.hidden = false; bevestiging.focus();
          }
        })
        .catch(function () {
          knop.disabled = false; knop.innerHTML = oud;
          var p = f.querySelector('.verzendfout') || document.createElement('p');
          p.className = 'verzendfout fout vol'; p.setAttribute('role', 'alert');
          p.innerHTML = T('Versturen lukte niet. Bel ons op', 'Sending failed. Call us on') + ' <a href="tel:+31294261264">+31 (0)294 261 264</a> ' + T('of mail', 'or email') + ' <a href="mailto:info@yachtsforsale.nl">info@yachtsforsale.nl</a>.';
          f.appendChild(p);
        });
    });
  });
})();
