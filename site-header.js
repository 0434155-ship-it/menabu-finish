(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const syncHeight = () => {
    document.documentElement.style.setProperty('--site-header-height', Math.ceil(header.getBoundingClientRect().height + 12) + 'px');
  };
  syncHeight();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeight).observe(header);

  if (header.hasAttribute('data-static-menu')) {
    const menu = header.querySelector('#mobileNav');
    const toggle = header.querySelector('#menuToggle');
    function setMenu(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    }
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    header.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  function showLinkedCart() {
    if (location.hash === '#cart') header.querySelector('#cartBtn')?.click();
  }
  showLinkedCart();
  window.addEventListener('hashchange', showLinkedCart);
})();
