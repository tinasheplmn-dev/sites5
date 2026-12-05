/* Zazoes · hoofdpagina: kaarten kantelen licht mee met de muis. */
(function () {
  const muis = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const rustig = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!muis || rustig) return;

  document.querySelectorAll('[data-kantel]').forEach((kaart) => {
    kaart.addEventListener('pointerenter', () => { kaart.style.setProperty('--wacht', '0s'); });
    kaart.addEventListener('pointermove', (e) => {
      const r = kaart.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      kaart.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
      kaart.style.setProperty('--rx', `${(-y * 7).toFixed(2)}deg`);
    });
    kaart.addEventListener('pointerleave', () => {
      kaart.style.setProperty('--rx', '0deg');
      kaart.style.setProperty('--ry', '0deg');
    });
  });
})();
