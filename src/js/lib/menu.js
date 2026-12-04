import { qs } from './dom.js';

/** Accessible full-screen mobile menu: aria-expanded, Esc to close, focus trap, scroll lock. */
export function initMenu() {
  const toggle = qs('[data-menu-toggle]');
  const menu = qs('[data-menu]');
  if (!toggle || !menu) return;

  const closeBtn = qs('[data-menu-close]', menu);
  const focusables = () => [...menu.querySelectorAll('a[href], button:not([disabled])')];
  let lastFocus = null;

  const open = () => {
    lastFocus = document.activeElement;
    menu.hidden = false;
    // Next frame so the transition runs from the hidden state.
    requestAnimationFrame(() => menu.classList.add('is-open'));
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    focusables()[0]?.focus({ preventScroll: true });
    document.addEventListener('keydown', onKey);
  };

  const close = ({ restoreFocus = true } = {}) => {
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    const hide = () => {
      if (!menu.classList.contains('is-open')) menu.hidden = true;
    };
    menu.addEventListener('transitionend', hide, { once: true });
    setTimeout(hide, 600);
    if (restoreFocus) (lastFocus ?? toggle).focus({ preventScroll: true });
  };

  function onKey(event) {
    if (event.key === 'Escape') close();
    if (event.key !== 'Tab') return;
    const items = focusables();
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  toggle.addEventListener('click', () => (menu.classList.contains('is-open') ? close() : open()));
  closeBtn?.addEventListener('click', () => close());
  menu.addEventListener('click', (event) => {
    if (event.target === menu) close();
    if (event.target.closest('a')) close({ restoreFocus: false });
  });

  // Close if the viewport grows past the mobile breakpoint.
  window.matchMedia('(min-width: 901px)').addEventListener('change', (e) => {
    if (e.matches && menu.classList.contains('is-open')) close({ restoreFocus: false });
  });
}
