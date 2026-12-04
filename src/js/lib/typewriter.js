import { prefersReducedMotion } from './dom.js';

/** Types the element's text one character at a time with a blinking caret. */
export function typewrite(el, { speed = 32, delay = 150 } = {}) {
  const text = el.textContent;
  if (prefersReducedMotion()) return Promise.resolve();

  el.setAttribute('aria-label', text.trim());
  el.textContent = '';
  el.classList.add('is-typing');

  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, speed + Math.random() * speed * 0.6);
      else {
        setTimeout(() => el.classList.remove('is-typing'), 1600);
        resolve();
      }
    };
    setTimeout(tick, delay);
  });
}

export function initTypewriter(root = document) {
  root.querySelectorAll('[data-typewriter]').forEach((el) => typewrite(el));
}
