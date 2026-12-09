/* motion.js: de motion- en interactielaag. Uitbreiding op reveal.js.
   Kopieer dit naar js/main.js en bouw er de site-eigen dingen omheen.
   Hoort bij assets/motion.css.

   Wat erin zit (alles vanilla, alles fail-open, alles uit bij reduced motion):
   - de vier vangnetten voor reveals uit reveal.js, met een slimmer vierde
   - stagger voor kinderen ([data-stagger], zet --i per kind)
   - scroll-voortgang: --scroll op <html>, --sectie-p per [data-sectie-p]
   - muis-parallax ([data-parallax] met [data-laag]-kinderen), alleen pointer: fine
   - 3D-kantel op hover ([data-kantel]), alleen pointer: fine
   - zwevende lagen ([data-zweef]) met een eigen fase per element
   - hero-opening ([data-hero]) en crossfade ([data-hero-dia])
   - header-schaduw en header die zich terugtrekt, mobiel menu, tellers,
     mobiele actiebalk, accordeon (ongewijzigd uit reveal.js)

   Uitgangspunt: zichtbaarheid hangt nooit van één mechanisme af.
   Gaat JavaScript stuk, dan staat er gewoon een complete, leesbare site. */
(function () {
  'use strict';

  var html = document.documentElement;
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var muis = window.matchMedia('(pointer: fine)').matches;

  /* ?foto=1 zet alles statisch neer, handig voor screenshots.
     De js-klasse is de schakelaar: zonder JavaScript blijft alles zichtbaar,
     want de verbergregels in CSS staan achter html.js:not(.klaar). */
  var foto = /[?&]foto=1/.test(location.search);
  if (!foto) html.classList.add('js');

  /* Geeft het script op (fout, of iets dat in beeld hoort te zijn blijft
     verborgen), dan zet .klaar alles zichtbaar. Liever een gemiste animatie
     dan een onzichtbare kop. */
  function geefOp() { html.classList.add('klaar'); }
  window.addEventListener('error', geefOp);
  window.addEventListener('beforeprint', geefOp);

  /* rAF-throttle: één uitvoering per frame, hoe vaak het event ook vuurt */
  function perFrame(fn) {
    var bezig = false;
    return function () {
      if (bezig) return;
      bezig = true;
      requestAnimationFrame(function () { bezig = false; fn(); });
    };
  }

  /* ---------- Header ---------- */
  var balk = document.querySelector('[data-balk]');
  var vorigeY = 0;
  function balkStand() {
    if (!balk) return;
    var y = window.scrollY;
    balk.classList.toggle('zweeft', y > 10);
    /* trekt zich terug bij scrollen omlaag voorbij 700 px, komt terug bij omhoog */
    if (balk.hasAttribute('data-balk-verstopt')) {
      var menuOpen = document.body.classList.contains('menu-open');
      balk.classList.toggle('verstopt', y > 700 && y > vorigeY && !menuOpen);
    }
    vorigeY = y;
  }
  window.addEventListener('scroll', perFrame(balkStand), { passive: true });
  balkStand();

  /* ---------- Mobiel menu ---------- */
  var knop = document.querySelector('[data-menuknop]');
  var menu = document.querySelector('[data-menu]');
  if (knop && menu) {
    var sluit = function () {
      knop.setAttribute('aria-expanded', 'false');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
      document.body.style.overflow = '';
    };
    knop.addEventListener('click', function () {
      var open = knop.getAttribute('aria-expanded') === 'true';
      if (open) { sluit(); return; }
      knop.setAttribute('aria-expanded', 'true');
      menu.classList.add('open');
      document.body.classList.add('menu-open');
      document.body.style.overflow = 'hidden';
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', sluit);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') sluit();
    });
  }

  /* ---------- Tellers ----------
     De eindwaarde staat in de HTML. De animatie telt er alleen naartoe,
     dus draait de animatie niet, dan staat het juiste getal er gewoon. */
  function tel(el) {
    if (el.dataset.geteld) return;
    el.dataset.geteld = '1';
    var doelTekst = el.dataset.tel;
    var doel = parseFloat(doelTekst.replace(',', '.'));
    if (isNaN(doel)) return;
    var komma = doelTekst.indexOf(',') !== -1;
    if (kalm) { el.textContent = doelTekst; return; }
    var start = null;
    var duur = 1600;
    function stapje(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / duur, 1);
      var z = 1 - Math.pow(1 - p, 3);
      var n = doel * z;
      el.textContent = komma ? n.toFixed(1).replace('.', ',') : Math.round(n);
      if (p < 1) requestAnimationFrame(stapje);
      else el.textContent = doelTekst;
    }
    requestAnimationFrame(stapje);
  }

  /* ---------- Stagger: --i per kind ----------
     De CSS vertraagt elk kind met --i keer --stap. Hier alleen nummeren. */
  document.querySelectorAll('[data-stagger]').forEach(function (ouder) {
    [].slice.call(ouder.children).forEach(function (kind, i) {
      kind.style.setProperty('--i', i);
    });
  });
  document.querySelectorAll('[data-hero]').forEach(function (hero) {
    hero.querySelectorAll('[data-hero-item]').forEach(function (item, i) {
      if (!item.style.getPropertyValue('--i')) item.style.setProperty('--i', i);
    });
  });

  /* ---------- Reveals, fail-open ----------
     Vier vangnetten:
     1. controle direct bij laden (alles binnen beeld verschijnt meteen)
     2. controle bij scroll, resize, load en pageshow
     3. IntersectionObserver waar beschikbaar
     4. een waakhond: elke 800 ms een rect-controle (vangt gemiste
        scroll-events), en na 1,2 s de toets of iets dat in beeld hoort te
        zijn nog verborgen is. Zo ja, dan geeft het script op en toont
        .klaar alles.

     Verschil met reveal.js: dat toonde na 1,2 s hoe dan ook ALLES, ook
     onder de vouw, waardoor daar niets meer bewoog bij het scrollen. */
  var wachtend = [].slice.call(document.querySelectorAll('[data-rev]'));

  /* Na de reveal (600 ms plus maximaal 560 ms stagger) zet .af de
     reveal-transitie uit, zodat .lift en [data-kantel] hun eigen korte
     transitie terugkrijgen. */
  function rondAf(el) {
    setTimeout(function () { el.classList.add('af'); }, 1300);
  }

  function onthul(el) {
    el.classList.add('in');
    rondAf(el);
    [].slice.call(el.querySelectorAll('[data-tel]')).forEach(tel);
    if (el.hasAttribute('data-tel')) tel(el);
  }

  function inBeeld(el, grens) {
    var r = el.getBoundingClientRect();
    return r.top < grens && r.bottom > -40;
  }

  function controleer() {
    if (!wachtend.length) return;
    var grens = window.innerHeight * 0.92;
    wachtend = wachtend.filter(function (el) {
      if (inBeeld(el, grens)) { onthul(el); return false; }
      return true;
    });
  }

  /* Bij verminder-beweging draaien de reveals gewoon mee: de CSS maakt er
     dan zachte fades zonder verplaatsing van (de fade-variant). Alleen
     ?foto=1 zet alles direct neer. */
  if (foto) {
    wachtend.forEach(onthul);
    wachtend = [];
    geefOp();
  } else {
    var vraagControle = perFrame(controleer);
    window.addEventListener('scroll', vraagControle, { passive: true });
    window.addEventListener('resize', vraagControle, { passive: true });
    window.addEventListener('load', vraagControle);
    window.addEventListener('pageshow', vraagControle);

    if ('IntersectionObserver' in window) {
      var kijker = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (!it.isIntersecting) return;
          var i = wachtend.indexOf(it.target);
          if (i !== -1) wachtend.splice(i, 1);
          onthul(it.target);
          kijker.unobserve(it.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
      wachtend.forEach(function (el) { kijker.observe(el); });
    }

    controleer();

    /* Vangnet 4a: waakhond */
    var waakhond = setInterval(function () {
      controleer();
      if (!wachtend.length) clearInterval(waakhond);
    }, 800);

    /* Vangnet 4b: na 1,2 s mag niets dat in beeld staat nog verborgen zijn.
       Is dat toch zo, dan is er iets mis en tonen we alles. */
    setTimeout(function () {
      var vast = [].slice.call(document.querySelectorAll('[data-rev]:not(.in)'))
        .some(function (el) { return inBeeld(el, window.innerHeight); });
      if (vast) {
        document.querySelectorAll('[data-rev]:not(.in)').forEach(onthul);
        wachtend = [];
        geefOp();
      }
    }, 1200);
  }

  /* ---------- Hero-opening ----------
     .in binnen twee frames, en hoe dan ook na 400 ms. */
  var hero = document.querySelector('[data-hero]');
  if (hero) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () { hero.classList.add('in'); });
    });
    setTimeout(function () { hero.classList.add('in'); }, 400);
    rondAf(hero);

    /* crossfade van meerdere hero-beelden: het eerste staat al .aan in de HTML */
    var dias = hero.querySelectorAll('[data-hero-dia]');
    if (dias.length > 1 && !kalm) {
      var huidig = 0;
      dias[0].classList.add('aan');
      setInterval(function () {
        dias[huidig].classList.remove('aan');
        huidig = (huidig + 1) % dias.length;
        dias[huidig].classList.add('aan');
      }, 5000);
    }
  }

  /* ---------- Scroll-voortgang: --scroll en --sectie-p ----------
     --scroll (0 tot 1) op <html>: voor de voortgangsbalk.
     --sectie-p (0 tot 1) per [data-sectie-p]: 0 als de bovenkant net
     onderin beeld komt, 1 als de onderkant net bovenaan verdwijnt.
     Formule uit Bazen: (vh - top) / (vh + hoogte). */
  var secties = [].slice.call(document.querySelectorAll('[data-sectie-p]'));
  var balkje = document.querySelector('.scroll-balk');
  if (!kalm && (secties.length || balkje)) {
    var voortgang = function () {
      var vh = window.innerHeight;
      if (balkje) {
        var max = html.scrollHeight - html.clientHeight;
        html.style.setProperty('--scroll', max > 0 ? (html.scrollTop / max).toFixed(4) : 0);
      }
      secties.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) return;   /* ver buiten beeld: overslaan */
        var p = (vh - r.top) / (vh + r.height);
        p = Math.max(0, Math.min(1, p));
        el.style.setProperty('--sectie-p', p.toFixed(4));
      });
    };
    var vraagVoortgang = perFrame(voortgang);
    window.addEventListener('scroll', vraagVoortgang, { passive: true });
    window.addEventListener('resize', vraagVoortgang, { passive: true });
    window.addEventListener('load', vraagVoortgang);
    voortgang();
  }

  /* ---------- Muis-parallax (alleen met muis) ----------
     Zet --mx en --my (van -1 tot 1) op de container. De CSS vermenigvuldigt
     per laag met --laag. De waarde loopt met een lerp van 0,08 achter de
     muis aan (Bazen) en de loop stopt zichzelf als hij stilstaat. */
  if (muis && !kalm) {
    document.querySelectorAll('[data-parallax]').forEach(function (zone) {
      var dx = 0, dy = 0, x = 0, y = 0, raf = null;
      var loop = function () {
        x += (dx - x) * 0.08;
        y += (dy - y) * 0.08;
        zone.style.setProperty('--mx', x.toFixed(3));
        zone.style.setProperty('--my', y.toFixed(3));
        if (Math.abs(dx - x) > 0.002 || Math.abs(dy - y) > 0.002) raf = requestAnimationFrame(loop);
        else raf = null;
      };
      var tik = function () { if (!raf) raf = requestAnimationFrame(loop); };
      zone.addEventListener('pointermove', function (e) {
        var r = zone.getBoundingClientRect();
        dx = ((e.clientX - r.left) / r.width) * 2 - 1;
        dy = ((e.clientY - r.top) / r.height) * 2 - 1;
        tik();
      });
      zone.addEventListener('pointerleave', function () { dx = 0; dy = 0; tik(); });
    });
  }

  /* ---------- 3D-kantel op hover (alleen met muis) ----------
     Maximaal --kantel-max graden (standaard 6). Tijdens het volgen staat
     .kantelt aan (korte transition), bij verlaten valt hij zacht terug. */
  if (muis && !kalm) {
    document.querySelectorAll('[data-kantel]').forEach(function (el) {
      var max = parseFloat(el.dataset.kantel) || 6;
      var raf = null, ex = 0, ey = 0;
      var zet = function () {
        raf = null;
        var r = el.getBoundingClientRect();
        var px = (ex - r.left) / r.width;      /* 0 tot 1 */
        var py = (ey - r.top) / r.height;
        el.style.setProperty('--ry', ((px - 0.5) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((0.5 - py) * 2 * max).toFixed(2) + 'deg');
        el.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
      };
      el.addEventListener('pointerenter', function () { el.classList.add('kantelt'); });
      el.addEventListener('pointermove', function (e) {
        ex = e.clientX; ey = e.clientY;
        if (!raf) raf = requestAnimationFrame(zet);
      });
      el.addEventListener('pointerleave', function () {
        el.classList.remove('kantelt');
        el.style.setProperty('--rx', '0deg');
        el.style.setProperty('--ry', '0deg');
      });
    });
  }

  /* ---------- Zwevende lagen ----------
     Elk [data-zweef] krijgt .zweef plus een eigen fase en duur, zodat
     meerdere zwevers nooit in de maat bewegen. Deterministisch op index,
     dus bij elke lading hetzelfde. */
  if (!kalm) {
    document.querySelectorAll('[data-zweef]').forEach(function (el, i) {
      var afstand = parseFloat(el.dataset.zweef);
      if (!isNaN(afstand)) el.style.setProperty('--zweef-afstand', (-Math.abs(afstand)) + 'px');
      el.style.setProperty('--zweef-fase', (-(i * 1.3) % 6).toFixed(2) + 's');
      el.style.setProperty('--zweef-duur', (5.5 + (i % 3) * 0.8).toFixed(1) + 's');
      el.classList.add('zweef');
    });
  }

  /* ---------- Vaste actiebalk op mobiel ----------
     Verschijnt zodra de hero uit beeld is, verdwijnt bij de footer. */
  var actiebalk = document.querySelector('[data-mobielcta]');
  if (actiebalk && hero) {
    var toon = function () {
      var voorbij = hero.getBoundingClientRect().bottom < 0;
      var footer = document.querySelector('footer');
      var bijFooter = footer && footer.getBoundingClientRect().top < window.innerHeight;
      actiebalk.classList.toggle('zichtbaar', voorbij && !bijFooter);
    };
    window.addEventListener('scroll', perFrame(toon), { passive: true });
    window.addEventListener('resize', perFrame(toon), { passive: true });
    toon();
  }

  /* ---------- Accordeon (veelgestelde vragen) ---------- */
  document.querySelectorAll('[data-vouw]').forEach(function (kop) {
    kop.addEventListener('click', function () {
      var open = kop.getAttribute('aria-expanded') === 'true';
      kop.setAttribute('aria-expanded', String(!open));
      var paneel = document.getElementById(kop.getAttribute('aria-controls'));
      if (paneel) paneel.hidden = open;
    });
  });
})();

/* Site-eigen gedrag Thomas de Gier. Komt na motion.js in js/main.js. Alles fail-open. */
(function () {
  'use strict';
  var kalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var foto = /[?&]foto=1/.test(location.search);
  var isMobiel = window.matchMedia('(max-width: 640px)').matches;

  /* ---------- De lift: deuren sluiten, kamer wisselt, deuren open ---------- */
  var lift = document.querySelector('[data-lift]');
  if (lift) {
    var kamers = [].slice.call(lift.querySelectorAll('.kamer'));
    var knoppen = [].slice.call(lift.querySelectorAll('.lift-panel button'));
    var disp = lift.querySelector('[data-display]');
    var nu = 0, bezig = false, klok = null;
    var laad = function (k, klaar) {
      var im = k.querySelector('img');
      var doel = isMobiel && im.dataset.srcM ? im.dataset.srcM : im.dataset.src;
      if (!doel || im.getAttribute('src') === doel) return klaar();
      im.onload = klaar; im.onerror = klaar; im.src = doel;
    };
    var toonInfo = function (i) {
      var k = kamers[i];
      if (disp) {
        disp.href = k.dataset.link;
        disp.querySelector('b').textContent = k.dataset.vloer;
        disp.querySelector('span').textContent = k.dataset.naam;
      }
      knoppen.forEach(function (b, n) { b.setAttribute('aria-current', n === i ? 'true' : 'false'); });
    };
    /* De deuren openen alleen bij het laden van de pagina. Daarna wisselt
       het project met een rustige overvloeier en loopt de reeks vanzelf door. */
    var straks = null;
    var naar = function (i) {
      if (bezig) { straks = i; return; }
      if (i === nu) return;
      bezig = true;
      var oud = kamers[nu], nieuw = kamers[i];
      var klaar = false;
      var wissel = function () {
        if (klaar) return;
        klaar = true;
        toonInfo(i);
        nieuw.classList.add('komt');
        requestAnimationFrame(function () { requestAnimationFrame(function () { nieuw.classList.add('aan'); }); });
        setTimeout(function () {
          oud.classList.remove('aan');
          nieuw.classList.remove('komt');
          nu = i; bezig = false;
          if (straks !== null) { var v = straks; straks = null; naar(v); }
        }, kalm ? 700 : 1500);
      };
      laad(nieuw, wissel);
      setTimeout(wissel, 2500);
    };
    var start = function () {
      clearInterval(klok);
      if (foto) return;
      klok = setInterval(function () {
        if (document.hidden || bezig || lift.getBoundingClientRect().bottom < 0) return;
        naar((nu + 1) % kamers.length);
      }, 6000);
    };
    knoppen.forEach(function (b, n) { b.addEventListener('click', function () { naar(n); start(); }); });
    start();
  }

  /* ---------- Kies je verdieping ---------- */
  var verd = [].slice.call(document.querySelectorAll('.verd'));
  var verdBeeld = [].slice.call(document.querySelectorAll('.verd-beeld img'));
  verd.forEach(function (v, i) {
    var aan = function () {
      verd.forEach(function (x, n) { x.classList.toggle('aan', n === i); });
      verdBeeld.forEach(function (x, n) { x.classList.toggle('aan', n === i); });
    };
    v.addEventListener('pointerenter', aan);
    v.addEventListener('focus', aan);
  });

  /* ---------- Gastenboek ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.gast-tab'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      tabs.forEach(function (x) {
        var geselecteerd = x === t;
        x.setAttribute('aria-selected', geselecteerd ? 'true' : 'false');
        document.getElementById(x.getAttribute('aria-controls')).hidden = !geselecteerd;
      });
    });
  });
  document.querySelectorAll('[data-gast]').forEach(function (g) {
    var groot = g.querySelector('.gast-beeld > img');
    var duimen = [].slice.call(g.querySelectorAll('.gast-duim button'));
    duimen.forEach(function (d) {
      d.addEventListener('click', function () {
        groot.src = d.dataset.groot;
        duimen.forEach(function (x) { x.setAttribute('aria-current', x === d ? 'true' : 'false'); });
      });
    });
  });

  /* ---------- Rekenhulp ---------- */
  var rek = document.querySelector('[data-rekenaar]');
  if (rek) {
    var inv = rek.querySelector('input');
    var uit = rek.querySelector('output');
    var cellen = [].slice.call(rek.querySelectorAll('[data-prijs]'));
    var geld = function (n) { return '€ ' + n.toLocaleString('nl-NL'); };
    var reken = function () {
      var m2 = parseInt(inv.value, 10);
      uit.textContent = m2 + ' m²';
      cellen.forEach(function (c) { c.textContent = geld(m2 * parseInt(c.dataset.prijs, 10)); });
    };
    inv.addEventListener('input', reken);
    reken();
  }

  /* ---------- Rotonde: Instagram rondom je heen ---------- */
  var ring = document.querySelector('[data-ring]');
  if (ring) {
    var hoek = 0, doelSnelheid = kalm ? 0 : -0.035, snelheid = doelSnelheid, gepauzeerd = false, inBeeld = false, sprong = 0;
    var plek = ring.parentNode;
    plek.addEventListener('pointerenter', function () { gepauzeerd = true; });
    plek.addEventListener('pointerleave', function () { gepauzeerd = false; });
    plek.addEventListener('focusin', function () { gepauzeerd = true; });
    plek.addEventListener('focusout', function () { gepauzeerd = false; });
    var stap = function () {
      if (inBeeld) {
        if (sprong !== 0) { var d = sprong * 0.09; hoek += d; sprong -= d; if (Math.abs(sprong) < 0.05) sprong = 0; }
        else if (!gepauzeerd) hoek += snelheid;
        ring.style.setProperty('--hoek', hoek.toFixed(3) + 'deg');
      }
      requestAnimationFrame(stap);
    };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (it) { inBeeld = it[0].isIntersecting; }, { rootMargin: '100px' }).observe(plek);
    } else { inBeeld = true; }
    requestAnimationFrame(stap);
    document.querySelectorAll('[data-rotonde]').forEach(function (b) {
      b.addEventListener('click', function () { sprong += parseFloat(b.dataset.rotonde); });
    });
    var sx = null;
    plek.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; gepauzeerd = true; }, { passive: true });
    plek.addEventListener('touchmove', function (e) {
      if (sx === null) return;
      var dx = e.touches[0].clientX - sx; sx = e.touches[0].clientX; hoek -= dx * 0.08;
    }, { passive: true });
    plek.addEventListener('touchend', function () { sx = null; gepauzeerd = false; }, { passive: true });
  }

  /* ---------- Projectfilters ---------- */
  var filters = [].slice.call(document.querySelectorAll('.filter'));
  var items = [].slice.call(document.querySelectorAll('[data-soort]'));
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      var s = f.dataset.filter;
      items.forEach(function (it) { it.hidden = !(s === 'alles' || it.dataset.soort === s); });
    });
  });

  /* ---------- Lichtbak ---------- */
  var galerij = [].slice.call(document.querySelectorAll('[data-galerij] a'));
  if (galerij.length) {
    var bak = null, huidig = 0;
    var toon = function (i) {
      huidig = (i + galerij.length) % galerij.length;
      bak.querySelector('img').src = galerij[huidig].href;
      bak.querySelector('img').alt = galerij[huidig].querySelector('img').alt;
      bak.querySelector('.lb-teller').textContent = (huidig + 1) + ' / ' + galerij.length;
    };
    var sluit = function () { if (bak) { bak.remove(); bak = null; document.body.style.overflow = ''; document.removeEventListener('keydown', toets); galerij[huidig].focus(); } };
    var toets = function (e) {
      if (e.key === 'Escape') sluit();
      if (e.key === 'ArrowRight') toon(huidig + 1);
      if (e.key === 'ArrowLeft') toon(huidig - 1);
    };
    var maak = function (naam, cls, icoon, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'icoonknop ' + cls; b.setAttribute('aria-label', naam);
      b.innerHTML = '<svg aria-hidden="true"><use href="assets/iconen.svg#' + icoon + '"></use></svg>';
      b.addEventListener('click', fn);
      return b;
    };
    galerij.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        bak = document.createElement('div');
        bak.className = 'lichtbak';
        bak.setAttribute('role', 'dialog');
        bak.setAttribute('aria-modal', 'true');
        bak.setAttribute('aria-label', 'Foto vergroot');
        bak.innerHTML = '<img alt=""><div class="lb-teller"></div>';
        bak.appendChild(maak('Sluiten', 'lb-sluit', 'i-sluit', sluit));
        bak.appendChild(maak('Vorige foto', 'lb-vorige', 'i-links', function () { toon(huidig - 1); }));
        bak.appendChild(maak('Volgende foto', 'lb-volgende', 'i-pijl', function () { toon(huidig + 1); }));
        bak.addEventListener('click', function (ev) { if (ev.target === bak) sluit(); });
        var sx2 = null;
        bak.addEventListener('touchstart', function (ev) { sx2 = ev.touches[0].clientX; }, { passive: true });
        bak.addEventListener('touchend', function (ev) {
          if (sx2 === null) return;
          var d = ev.changedTouches[0].clientX - sx2;
          if (Math.abs(d) > 50) toon(huidig + (d < 0 ? 1 : -1));
          sx2 = null;
        }, { passive: true });
        document.body.appendChild(bak);
        document.body.style.overflow = 'hidden';
        document.addEventListener('keydown', toets);
        toon(i);
        bak.querySelector('.lb-sluit').focus();
      });
    });
  }

  /* ---------- Video in een eigen venster ---------- */
  var vd = document.querySelector('[data-video-dialoog]');
  if (vd && vd.showModal) {
    var speler = vd.querySelector('iframe');
    document.querySelectorAll('[data-vimeo]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        speler.src = 'https://player.vimeo.com/video/' + b.dataset.vimeo + '&autoplay=1&title=0&byline=0&portrait=0';
        vd.showModal();
      });
    });
    vd.addEventListener('close', function () { speler.removeAttribute('src'); });
    vd.addEventListener('click', function (e) { if (e.target === vd) vd.close(); });
  }

  /* ---------- Contactformulier ---------- */
  var form = document.querySelector('[data-kennismaking]');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var geldig = true;
      form.querySelectorAll('[required]').forEach(function (v) {
        var fout = v.parentNode.querySelector('.fout');
        var goed = v.checkValidity();
        if (fout) fout.hidden = goed;
        if (!goed && geldig) { v.focus(); geldig = false; }
      });
      if (!geldig) return;
      var d = new FormData(form);
      var regels = ['Naam: ' + d.get('naam'), 'Telefoon: ' + d.get('telefoon'), 'E-mail: ' + d.get('email'), 'Particulier of zakelijk: ' + d.get('soort'), '', d.get('bericht')];
      var link = 'mailto:info@thomasdegier.com?subject=' + encodeURIComponent('Kennismaking: ' + d.get('naam')) + '&body=' + encodeURIComponent(regels.join('\n'));
      var bevestig = document.querySelector('[data-bevestiging]');
      bevestig.querySelector('a').href = link;
      form.hidden = true;
      bevestig.hidden = false;
      bevestig.scrollIntoView({ behavior: kalm ? 'auto' : 'smooth', block: 'center' });
      window.location.href = link;
    });
  }
})();
