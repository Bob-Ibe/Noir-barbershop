// Prijslijst vullen, de stoel aan het scrollen koppelen, blokken laten inkomen.
(function () {
  const Z = window.ZAAK, $ = (s) => document.querySelector(s);
  const euro = (p) => '€ ' + p;
  const pl = $('#prijzen');
  if (pl) pl.innerHTML = Z.diensten.map((d, i) => `<li><button type="button" data-kies="${d.id}"><em>${String(i + 1).padStart(2, '0')}</em><b>${d.naam}</b><span>${d.tekst}</span><i>${d.min} min</i><strong>${euro(d.prijs)}</strong><u>Boek</u></button></li>`).join('');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-kies]'); if (!b) return;
    const f = document.querySelector('[data-boeken]'); f.kies(b.dataset.kies);
    f.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  // de opening: scrollstand naar de stoel en de twee teksten
  const op = $('.opening');
  function scrol() {
    if (!op) return;
    const r = op.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
    if (window.NOIRstoel) NOIRstoel.zet(p);
    op.style.setProperty('--p', p.toFixed(4)); op.classList.toggle('twee', p > 0.5);
    document.body.classList.toggle('los', scrollY > innerHeight * 0.6);
  }
  addEventListener('scroll', scrol, { passive: true }); addEventListener('resize', scrol); scrol();
  window.NOIRscrol = scrol;
  if ('IntersectionObserver' in window && !window.ZAAK_FILM) {
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.15 });
    document.querySelectorAll('.rv').forEach((e) => io.observe(e));
  } else document.querySelectorAll('.rv').forEach((e) => e.classList.add('in'));
  const j = $('#jaar'); if (j) j.textContent = new Date().getFullYear();
})();
