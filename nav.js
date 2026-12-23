// Accessible responsive navigation for home and recipe pages.
(() => {
  const header = document.querySelector('.topbar');
  const nav = document.querySelector('#site-nav');
  const button = document.querySelector('.menu-btn');
  const shade = document.querySelector('.menu-shade');
  if (!header || !nav || !button || !shade) return;

  const mobile = window.matchMedia('(max-width: 600px)');
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';

  function setOpen(open) {
    const shouldOpen = Boolean(open && mobile.matches);
    button.setAttribute('aria-expanded', String(shouldOpen));
    button.setAttribute('aria-label', shouldOpen ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', shouldOpen);
    shade.classList.toggle('open', shouldOpen);
    shade.hidden = !shouldOpen;
    document.body.classList.toggle('menu-lock', shouldOpen);
  }

  button.addEventListener('click', () => setOpen(!isOpen()));
  shade.addEventListener('click', () => setOpen(false));

  document.addEventListener('click', event => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });

  nav.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isOpen()) {
      setOpen(false);
      button.focus();
    }
  });

  mobile.addEventListener('change', () => setOpen(false));
  setOpen(false);
})();
