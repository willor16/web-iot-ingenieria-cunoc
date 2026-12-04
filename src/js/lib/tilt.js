import { hasFinePointer, prefersReducedMotion } from './dom.js';

const MAX_TILT = 5; // degrees

/**
 * Cursor spotlight + subtle 3D tilt for every `.card`, using event delegation
 * so cards rendered later (filters) work without re-binding.
 */
export function initTilt(selector = '.card') {
  if (!hasFinePointer()) return;
  const tilt = !prefersReducedMotion();
  let active = null;
  let frame = 0;

  const reset = (card) => {
    card.classList.remove('is-tilting');
    card.style.setProperty('--rx', '0deg');
    card.style.setProperty('--ry', '0deg');
  };

  document.addEventListener(
    'pointermove',
    (event) => {
      const card = event.target.closest?.(selector);
      if (active && active !== card) reset(active);
      active = card;
      if (!card) return;

      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        card.style.setProperty('--mx', `${x * 100}%`);
        card.style.setProperty('--my', `${y * 100}%`);
        if (tilt) {
          card.classList.add('is-tilting');
          card.style.setProperty('--rx', `${(0.5 - y) * MAX_TILT}deg`);
          card.style.setProperty('--ry', `${(x - 0.5) * MAX_TILT}deg`);
        }
      });
    },
    { passive: true },
  );

  document.addEventListener('pointerleave', () => active && reset(active));
  document.addEventListener('scroll', () => active && reset(active), { passive: true });
}
