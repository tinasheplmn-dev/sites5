/* Usaha: site-eigen interactie bovenop motion.js. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;

  /* ---------- H1-regels stempelen na elkaar in ---------- */
  document.querySelectorAll('.hero h1 .regel').forEach(function (r, i) { r.style.setProperty('--d', (0.25 + i * 0.16) + 's'); });

  /* ---------- Rondeklok: elke sectie [data-ronde] is een ronde van 3:00.
     De klok telt af terwijl je door die sectie scrolt; bij een nieuwe
     ronde tikt de bel. Alleen decor: zonder JS is er niets aan de hand. */
  var klok = document.querySelector('[data-rondeklok]');
  var rondes = [].slice.call(document.querySelectorAll('[data-ronde]'));
  var heroKaart = document.querySelector('[data-hero-klok]');
  if (klok && rondes.length) {
    var elRonde = klok.querySelector('[data-r]'), elTijd = klok.querySelector('[data-t]'), elNaam = klok.querySelector('[data-n]');
    var huidig = -1, bezig = false;
    var tijd = function (p) { var s = Math.max(0, Math.round(180 * (1 - p))); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); };
    var stand = function () {
      bezig = false;
      var vh = window.innerHeight, actief = -1, p = 0;
      rondes.forEach(function (sec, i) {
        var r = sec.getBoundingClientRect();
        if (r.top < vh * 0.5 && r.bottom > vh * 0.5) { actief = i; p = Math.min(1, Math.max(0, (vh * 0.5 - r.top) / r.height)); }
      });
      klok.classList.toggle('aan', actief > 0);
      if (actief < 0) return;
      if (actief !== huidig) {
        huidig = actief;
        elRonde.textContent = 'Ronde ' + (actief + 1);
        elNaam.textContent = rondes[actief].getAttribute('data-ronde');
        if (!kalm) { klok.classList.remove('ding'); void klok.offsetWidth; klok.classList.add('ding'); }
      }
      elTijd.textContent = tijd(p);
    };
    window.addEventListener('scroll', function () { if (!bezig) { bezig = true; requestAnimationFrame(stand); } }, { passive: true });
    window.addEventListener('resize', stand, { passive: true });
    stand();
  }
  /* de klok in de hero loopt echt: een ronde van 3:00 die rustig aftelt */
  if (heroKaart && !kalm) {
    var t0 = Date.now(), elT = heroKaart.querySelector('[data-t]'), balkje = heroKaart.querySelector('.balkje');
    setInterval(function () {
      var s = 180 - Math.floor(((Date.now() - t0) / 1000) % 180);
      if (s === 180) s = 180;
      elT.textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
      balkje.style.setProperty('--p', ((180 - s) / 180).toFixed(3));
    }, 1000);
  }

  /* ---------- Fight card: foto volgt de muis ---------- */
  var kaart = document.querySelector('[data-fightcard]');
  var beeld = document.querySelector('[data-bout-beeld]');
  if (kaart && beeld && muis && !kalm) {
    var imgs = beeld.querySelectorAll('img');
    var x = 0, y = 0, tx = 0, ty = 0, loopt = false;
    var loop = function () {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      beeld.style.left = x + 'px'; beeld.style.top = y + 'px';
      if (Math.abs(tx - x) > 0.3 || Math.abs(ty - y) > 0.3) requestAnimationFrame(loop); else loopt = false;
    };
    kaart.querySelectorAll('.bout').forEach(function (b, i) {
      b.addEventListener('pointerenter', function (e) {
        imgs.forEach(function (im, j) { im.classList.toggle('zicht', j === i); });
        if (!beeld.classList.contains('aan')) { x = tx = e.clientX + 170; y = ty = e.clientY; }
        beeld.classList.add('aan');
      });
    });
    kaart.addEventListener('pointermove', function (e) { tx = e.clientX + 170; ty = e.clientY; if (!loopt) { loopt = true; requestAnimationFrame(loop); } });
    kaart.addEventListener('pointerleave', function () { beeld.classList.remove('aan'); });
  }

  /* ---------- Rooster: vandaag uitlichten ---------- */
  var dagen = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
  var vandaag = dagen[new Date().getDay()];
  document.querySelectorAll('[data-dag="' + vandaag + '"]').forEach(function (d) { d.classList.add('vandaag'); });

  /* ---------- Live chip: wanneer is de volgende les? ----------
     Zonder JavaScript staat er de vaste regel "Les op ma t/m do en za". */
  var chip = document.querySelector('[data-les-chip]');
  if (chip) {
    var les = { 1: [19 * 60, 20 * 60 + 15], 2: [19 * 60], 3: [19 * 60, 20 * 60 + 15], 4: [19 * 60], 6: [9 * 60 + 30] };
    var nu = new Date(), min = nu.getHours() * 60 + nu.getMinutes(), d = nu.getDay();
    var fmt = function (m) { return Math.floor(m / 60) + '.' + ('0' + (m % 60)).slice(-2); };
    var tekst = '';
    var vandaagLes = (les[d] || []).filter(function (m) { return m > min - 5; });
    if (vandaagLes.length) tekst = (d === 6 ? 'Vanochtend' : 'Vanavond') + ' les om ' + fmt(vandaagLes[0]) + ' uur';
    else {
      for (var i = 1; i < 8; i++) { var dd = (d + i) % 7; if (les[dd]) { tekst = (i === 1 ? 'Morgen' : dagen[dd].charAt(0).toUpperCase() + dagen[dd].slice(1)) + ' les om ' + fmt(les[dd][0]) + ' uur'; break; } }
    }
    if (tekst) chip.lastChild.textContent = ' ' + tekst;
  }

  /* ---------- Reel speelt alleen als hij in beeld is ---------- */
  var reel = document.querySelector('[data-reel]');
  if (reel && 'IntersectionObserver' in window && !kalm) {
    new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { var p = reel.play(); if (p && p.catch) p.catch(function () {}); } else reel.pause(); });
    }, { threshold: 0.25 }).observe(reel);
  }

  /* ---------- Carrousel-pijlen ---------- */
  document.querySelectorAll('[data-pijlen]').forEach(function (rij) {
    var doel = document.getElementById(rij.dataset.pijlen);
    if (!doel) return;
    rij.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var stap = doel.firstElementChild ? doel.firstElementChild.getBoundingClientRect().width + 16 : 300;
        doel.scrollBy({ left: b.dataset.richting === 'terug' ? -stap : stap, behavior: kalm ? 'auto' : 'smooth' });
      });
    });
  });

  /* ---------- Proefles-formulier: bericht klaarzetten ---------- */
  var form = document.querySelector('[data-aanmelden]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fout = false;
      form.querySelectorAll('[required]').forEach(function (veld) {
        var melding = veld.parentNode.querySelector('.fout');
        var leeg = !veld.value.trim();
        if (melding) melding.hidden = !leeg;
        if (leeg) fout = true;
      });
      if (fout) { var eerste = form.querySelector('.fout:not([hidden])'); if (eerste) eerste.parentNode.querySelector('input,textarea').focus(); return; }
      var g = function (n) { var v = form.querySelector('[name="' + n + '"]'); return v ? v.value.trim() : ''; };
      var soort = form.querySelector('input[name="soort"]:checked');
      var tekst = 'Hoi Usaha, ik wil graag een proefles plannen.\n\n' +
        'Naam: ' + g('naam') + '\n' + 'Telefoon: ' + g('telefoon') + '\n' +
        (g('email') ? 'E-mail: ' + g('email') + '\n' : '') +
        'Interesse: ' + (soort ? soort.value : 'weet ik nog niet') + '\n' +
        (g('toelichting') ? '\n' + g('toelichting') : '');
      var via = e.submitter && e.submitter.dataset.via === 'mail' ? 'mail' : 'whatsapp';
      var url = via === 'mail'
        ? 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent('Proefles aanvragen') + '&body=' + encodeURIComponent(tekst)
        : 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(tekst);
      var klaar = document.querySelector('[data-bevestiging]');
      if (klaar) { form.hidden = true; klaar.hidden = false; klaar.querySelector('[data-opnieuw]').href = url; klaar.scrollIntoView({ block: 'center' }); }
      window.open(url, via === 'mail' ? '_self' : '_blank', 'noopener');
    });
  }
})();
