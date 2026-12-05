/* ZAZOES — Zijde & Glans
   Progressieve verrijking: alles werkt ook zonder JS (html.geen-js fallback). */
(function () {
  'use strict';

  const html = document.documentElement;
  html.classList.remove('geen-js');
  html.classList.add('js');

  // Vastleg-modus (screenshots/SEO-crawlers zonder scroll): alles direct zichtbaar
  const vastleggen = navigator.webdriver || document.visibilityState === 'hidden';
  if (vastleggen) html.classList.add('vastleggen');

  const beperkt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA_NUMMER = '31732032477';

  /* ---------- openingstijden ---------- */
  const TIJDEN = [
    { dag: 'Zondag', open: null },
    { dag: 'Maandag', open: '10:30', dicht: '14:00' },
    { dag: 'Dinsdag', open: '08:30', dicht: '18:00' },
    { dag: 'Woensdag', open: null },
    { dag: 'Donderdag', open: '08:30', dicht: '14:00' },
    { dag: 'Vrijdag', open: '08:30', dicht: '14:00' },
    { dag: 'Zaterdag', open: 'afspraak' },
  ];

  function renderTijden() {
    const vandaag = new Date().getDay();
    document.querySelectorAll('[data-tijden]').forEach((tabel) => {
      const volgorde = [1, 2, 3, 4, 5, 6, 0]; // ma t/m zo
      tabel.innerHTML = volgorde.map((i) => {
        const t = TIJDEN[i];
        const isVandaag = i === vandaag;
        let uren;
        if (t.open === null) uren = 'Gesloten';
        else if (t.open === 'afspraak') uren = 'Op afspraak';
        else uren = `${t.open} – ${t.dicht}`;
        return `<tr class="${t.open === null ? 'dicht' : ''} ${isVandaag ? 'vandaag' : ''}"><td>${t.dag}</td><td>${uren}</td></tr>`;
      }).join('');
    });

    // status-chip in hero
    const noot = document.querySelector('[data-open-status]');
    if (noot) {
      const nu = new Date();
      const t = TIJDEN[nu.getDay()];
      const stip = noot.querySelector('.stip');
      let tekst;
      if (t.open && t.open !== 'afspraak') {
        const [oh, om] = t.open.split(':').map(Number);
        const [dh, dm] = t.dicht.split(':').map(Number);
        const minuten = nu.getHours() * 60 + nu.getMinutes();
        if (minuten >= oh * 60 + om && minuten < dh * 60 + dm) {
          tekst = `Nu open · vandaag tot ${t.dicht} uur`;
        } else if (minuten < oh * 60 + om) {
          tekst = `Vandaag open van ${t.open} tot ${t.dicht} uur`;
        } else {
          tekst = 'Vandaag gesloten · plan alvast via WhatsApp';
          if (stip) stip.classList.add('toe');
        }
      } else if (t.open === 'afspraak') {
        tekst = 'Zaterdag: op afspraak · vraag naar de mogelijkheden';
        if (stip) stip.classList.add('toe');
      } else {
        tekst = 'Vandaag gesloten · plan alvast via WhatsApp';
        if (stip) stip.classList.add('toe');
      }
      noot.querySelector('span:last-child').textContent = tekst;
    }
  }
  renderTijden();
  document.querySelectorAll('[data-jaar]').forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- intro: de knip (1x per sessie, alleen home) ---------- */
  const intro = document.querySelector('.intro');
  if (intro) {
    const alGezien = sessionStorage.getItem('zazoes-intro') || beperkt || vastleggen;
    if (alGezien) {
      intro.remove();
      html.classList.remove('intro-actief');
    } else {
      sessionStorage.setItem('zazoes-intro', '1');
      intro.classList.add('spelen');
      setTimeout(() => intro.classList.add('klaar'), 1250);
      setTimeout(() => {
        intro.remove();
        html.classList.remove('intro-actief');
      }, 2150);
      // paneel-animatie einde → pagina zichtbaar
      setTimeout(() => html.classList.remove('intro-actief'), 1300);
    }
  } else {
    html.classList.remove('intro-actief');
  }

  /* ---------- header & kniplijn ---------- */
  const kop = document.querySelector('.site-kop');
  const kniplijn = document.querySelector('.kniplijn');
  let vorigeY = 0;
  function bijScroll() {
    const y = window.scrollY;
    if (kop) {
      kop.classList.toggle('dicht', y > 40);
      kop.classList.toggle('weg', y > 340 && y > vorigeY && !document.body.classList.contains('menu-open'));
      vorigeY = y;
    }
    if (kniplijn) {
      const hoogte = document.documentElement.scrollHeight - window.innerHeight;
      const p = hoogte > 0 ? Math.min(100, (y / hoogte) * 100) : 0;
      kniplijn.style.setProperty('--knip', p.toFixed(2) + '%');
    }
  }
  window.addEventListener('scroll', bijScroll, { passive: true });
  bijScroll();

  /* ---------- mobiel menu ---------- */
  const menuknop = document.querySelector('.menuknop');
  if (menuknop) {
    menuknop.addEventListener('click', () => {
      const open = document.body.classList.toggle('menu-open');
      menuknop.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.mobielmenu a').forEach((a) =>
      a.addEventListener('click', () => document.body.classList.remove('menu-open'))
    );
  }

  /* ---------- reveals ---------- */
  const onthullers = document.querySelectorAll('[data-onthul], .boog, .draad');
  if ('IntersectionObserver' in window && !vastleggen) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('gezien');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    onthullers.forEach((el, i) => {
      if (el.hasAttribute('data-stagger')) {
        [...el.children].forEach((kind, j) => {
          kind.setAttribute('data-onthul', '');
          kind.style.setProperty('--wacht', `${j * 0.09}s`);
          io.observe(kind);
        });
      }
      io.observe(el);
    });
  } else {
    onthullers.forEach((el) => el.classList.add('gezien'));
  }

  /* ---------- draad-swash: tekent zichzelf bij zichtbaarheid ---------- */
  document.querySelectorAll('svg.draad path').forEach((pad) => {
    const lengte = pad.getTotalLength();
    pad.style.strokeDasharray = lengte;
    pad.style.strokeDashoffset = vastleggen || beperkt ? 0 : lengte;
    pad.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(.22,.8,.3,1) .2s';
    const svg = pad.closest('svg');
    new MutationObserver(() => {
      if (svg.classList.contains('gezien')) pad.style.strokeDashoffset = 0;
    }).observe(svg, { attributes: true, attributeFilter: ['class'] });
    if (svg.classList.contains('gezien')) pad.style.strokeDashoffset = 0;
  });

  /* ---------- video's: spelen in beeld ---------- */
  document.querySelectorAll('video[data-inbeeld]').forEach((v) => {
    if (beperkt) { v.removeAttribute('autoplay'); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { v.play().catch(() => {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    io.observe(v);
  });

  /* ---------- zijdedoek: canvas met vloeiende glans ---------- */
  function zijdedoek(canvas) {
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.6);
    let w, h, raf, tijd = Math.random() * 100;
    const muis = { x: 0.72, y: 0.3, tx: 0.72, ty: 0.3 };
    const mobiel = window.matchMedia('(max-width: 760px)').matches;
    const banen = mobiel ? 4 : 6;

    function maat() {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    maat();
    window.addEventListener('resize', maat);

    canvas.parentElement.addEventListener('pointermove', (e) => {
      const r = canvas.getBoundingClientRect();
      muis.tx = (e.clientX - r.left) / r.width;
      muis.ty = (e.clientY - r.top) / r.height;
    });

    function teken() {
      tijd += 0.0042;
      muis.x += (muis.tx - muis.x) * 0.035;
      muis.y += (muis.ty - muis.y) * 0.035;
      ctx.clearRect(0, 0, w, h);

      // zijden banen
      for (let i = 0; i < banen; i++) {
        const fase = tijd + i * 1.35;
        const yBasis = (i + 0.5) / banen * h;
        ctx.beginPath();
        ctx.moveTo(-60, yBasis);
        for (let x = -60; x <= w + 60; x += 34) {
          const y = yBasis
            + Math.sin(x * 0.0035 + fase) * h * 0.075
            + Math.sin(x * 0.0011 - fase * 0.7) * h * 0.05;
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w + 60, h + 80);
        ctx.lineTo(-60, h + 80);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, yBasis - h * 0.14, 0, yBasis + h * 0.3);
        const warm = i % 2 === 0;
        g.addColorStop(0, warm ? 'rgba(234,223,206,0.0)' : 'rgba(244,236,229,0.0)');
        g.addColorStop(0.45, warm ? 'rgba(233,220,201,0.5)' : 'rgba(196,16,142,0.045)');
        g.addColorStop(1, 'rgba(251,247,241,0.0)');
        ctx.fillStyle = g;
        ctx.fill();
      }

      // spekulaire glans die de muis volgt
      const gx = muis.x * w, gy = muis.y * h;
      const straal = Math.max(w, h) * 0.42;
      const glans = ctx.createRadialGradient(gx, gy, 0, gx, gy, straal);
      glans.addColorStop(0, 'rgba(255,253,250,0.75)');
      glans.addColorStop(0.35, 'rgba(255,250,242,0.28)');
      glans.addColorStop(1, 'rgba(255,253,250,0)');
      ctx.fillStyle = glans;
      ctx.fillRect(0, 0, w, h);

      // subtiele fuchsia-gloed onderin
      const gloed = ctx.createRadialGradient(w * 0.12, h * 1.05, 0, w * 0.12, h * 1.05, h * 0.8);
      gloed.addColorStop(0, 'rgba(196,16,142,0.07)');
      gloed.addColorStop(1, 'rgba(196,16,142,0)');
      ctx.fillStyle = gloed;
      ctx.fillRect(0, 0, w, h);

      raf = requestAnimationFrame(teken);
    }

    if (beperkt || vastleggen) { tijd = 4; muis.x = muis.tx; teken(); cancelAnimationFrame(raf); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) raf = requestAnimationFrame(teken);
        else cancelAnimationFrame(raf);
      });
    });
    io.observe(canvas);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
    });
  }
  document.querySelectorAll('canvas.zijdedoek').forEach(zijdedoek);

  /* ---------- lint (marquee): baan verdubbelen ---------- */
  document.querySelectorAll('.lint .baan').forEach((baan) => {
    baan.innerHTML += baan.innerHTML;
  });

  /* ---------- index-hover preview ---------- */
  const zweef = document.querySelector('.zweefbeeld');
  if (zweef && window.matchMedia('(hover: hover)').matches) {
    const beeld = zweef.querySelector('img');
    let zichtbaar = false;
    document.querySelectorAll('.index-item').forEach((item) => {
      item.addEventListener('pointerenter', () => {
        const src = item.getAttribute('data-beeld');
        if (!src) return;
        beeld.src = src;
        zweef.classList.add('actief');
        zichtbaar = true;
      });
      item.addEventListener('pointerleave', () => {
        zweef.classList.remove('actief');
        zichtbaar = false;
      });
    });
    window.addEventListener('pointermove', (e) => {
      if (!zichtbaar) return;
      zweef.style.left = Math.min(e.clientX + 28, window.innerWidth - 260) + 'px';
      zweef.style.top = Math.min(e.clientY - 120, window.innerHeight - 340) + 'px';
    }, { passive: true });
  }

  /* ---------- testimonials ---------- */
  document.querySelectorAll('.stemmen').forEach((blok) => {
    const stemmen = blok.querySelectorAll('.stem');
    const stippenHouder = blok.querySelector('.stippen');
    let actief = 0, timer;
    if (!stemmen.length) return;
    stemmen.forEach((_, i) => {
      const s = document.createElement('button');
      s.className = 'stip' + (i === 0 ? ' actief' : '');
      s.setAttribute('aria-label', `Review ${i + 1}`);
      s.addEventListener('click', () => toon(i));
      stippenHouder.appendChild(s);
    });
    const stippen = stippenHouder.querySelectorAll('.stip');
    function toon(i) {
      actief = (i + stemmen.length) % stemmen.length;
      stemmen.forEach((s, j) => s.classList.toggle('actief', j === actief));
      stippen.forEach((s, j) => s.classList.toggle('actief', j === actief));
      herstart();
    }
    function herstart() {
      clearInterval(timer);
      if (!beperkt && !vastleggen) timer = setInterval(() => toon(actief + 1), 7000);
    }
    blok.querySelector('.pijl--terug')?.addEventListener('click', () => toon(actief - 1));
    blok.querySelector('.pijl--verder')?.addEventListener('click', () => toon(actief + 1));
    herstart();
  });

  /* ---------- keratine-rekenaar ---------- */
  const schuif = document.querySelector('[data-keratine-schuif]');
  if (schuif) {
    const bedrag = document.querySelector('[data-keratine-bedrag]');
    const mlLabel = document.querySelector('[data-keratine-ml]');
    function bereken() {
      const ml = Number(schuif.value);
      const prijs = 250 + ((ml - 50) / 10) * 25;
      bedrag.textContent = '€ ' + prijs.toLocaleString('nl-NL');
      mlLabel.textContent = ml + ' ml';
    }
    schuif.addEventListener('input', bereken);
    bereken();
  }

  /* ---------- afspraakflow ---------- */
  const flow = document.querySelector('[data-afspraak]');
  if (flow) {
    const stappen = [...flow.querySelectorAll('.stap')];
    const keuzes = { behandeling: null, dagen: [], dagdeel: [] };
    let huidige = 0;

    function toonStap(i) {
      huidige = i;
      stappen.forEach((s, j) => {
        s.classList.toggle('actief', j === i);
        s.classList.toggle('af', j < i);
      });
      if (i > 0) stappen[i].scrollIntoView({ behavior: beperkt ? 'auto' : 'smooth', block: 'center' });
    }

    stappen.forEach((stap, i) => {
      stap.querySelector('.stap-kop').addEventListener('click', () => {
        if (i < huidige) toonStap(i);
      });
    });

    // stap 1: behandeling (één keuze)
    flow.querySelectorAll('[data-behandeling]').forEach((k) => {
      k.addEventListener('click', () => {
        flow.querySelectorAll('[data-behandeling]').forEach((x) => x.setAttribute('aria-pressed', 'false'));
        k.setAttribute('aria-pressed', 'true');
        keuzes.behandeling = k.dataset.behandeling;
        stappen[0].querySelector('.samenvatting').textContent = keuzes.behandeling;
        setTimeout(() => toonStap(1), 260);
      });
    });

    // stap 2: dagen + dagdeel (meerdere)
    function toggelGroep(selector, lijst) {
      flow.querySelectorAll(selector).forEach((k) => {
        k.addEventListener('click', () => {
          const v = k.dataset.waarde;
          const idx = lijst.indexOf(v);
          if (idx >= 0) { lijst.splice(idx, 1); k.setAttribute('aria-pressed', 'false'); }
          else { lijst.push(v); k.setAttribute('aria-pressed', 'true'); }
          stappen[1].querySelector('.samenvatting').textContent =
            [...keuzes.dagen, ...keuzes.dagdeel].join(', ');
        });
      });
    }
    toggelGroep('[data-dag]', keuzes.dagen);
    toggelGroep('[data-dagdeel]', keuzes.dagdeel);
    flow.querySelector('[data-naar-stap3]')?.addEventListener('click', () => toonStap(2));
    flow.querySelectorAll('[data-terug]').forEach((b) =>
      b.addEventListener('click', () => toonStap(huidige - 1))
    );

    // stap 3: bericht bouwen
    const naamVeld = flow.querySelector('#naam');
    const telVeld = flow.querySelector('#telefoon');
    const opmVeld = flow.querySelector('#opmerking');
    const preview = flow.querySelector('.wa-preview');
    const verstuur = flow.querySelector('[data-verstuur]');

    function bericht() {
      const regels = ['Hoi Zazoes!'];
      regels.push(`Ik wil graag een afspraak maken voor: ${keuzes.behandeling || 'een behandeling'}.`);
      if (keuzes.dagen.length || keuzes.dagdeel.length) {
        const moment = [keuzes.dagen.join(' of '), keuzes.dagdeel.join(' / ')].filter(Boolean).join(', ');
        regels.push(`Voorkeur: ${moment}.`);
      }
      if (opmVeld.value.trim()) regels.push(`Opmerking: ${opmVeld.value.trim()}`);
      const wie = [naamVeld.value.trim(), telVeld.value.trim()].filter(Boolean).join(' · ');
      if (wie) regels.push(`Groetjes, ${wie}`);
      return regels.join('\n');
    }
    function ververs() {
      preview.textContent = bericht();
      verstuur.href = `https://wa.me/${WA_NUMMER}?text=${encodeURIComponent(bericht())}`;
      const ok = naamVeld.value.trim().length > 1 && keuzes.behandeling;
      verstuur.classList.toggle('uit', !ok);
      verstuur.setAttribute('aria-disabled', !ok);
    }
    [naamVeld, telVeld, opmVeld].forEach((v) => v.addEventListener('input', ververs));
    verstuur.addEventListener('click', (e) => {
      if (verstuur.getAttribute('aria-disabled') === 'true') {
        e.preventDefault();
        naamVeld.focus();
      }
    });
    ververs();
    toonStap(0);
  }
})();
