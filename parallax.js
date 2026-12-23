// Parallax: each layer drifts at its own speed while you scroll.
(() => {
  const off = matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)');
  const layers = [['.hero-bg', .3], ['.hero-copy', .1], ['.ph.big', .08], ['.ph.top', -.14], ['.ph.low', -.07], ['.hero-stamp', -.25]]
    .map(([sel, speed]) => [document.querySelector(sel), speed]).filter(l => l[0]);
  const flower = document.querySelector('.about-flower');
  let queued = false;
  function update() {
    queued = false;
    const y = off.matches ? 0 : scrollY;
    layers.forEach(([el, speed]) => el.style.translate = `0 ${Math.min(y, 700) * speed}px`);
    if (flower) flower.style.translate = off.matches ? '0 0' : `0 ${(flower.parentElement.getBoundingClientRect().top - innerHeight / 2) * .2}px`;
  }
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  update();
})();
