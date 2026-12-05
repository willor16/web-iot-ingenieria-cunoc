import { prefersReducedMotion } from './dom.js';

/**
 * Types the element's text one character at a time with a blinking caret.
 * The untyped part stays in the layout (invisible), so the element keeps its
 * final size from the start and nothing below it moves.
 */
export function typewrite(el, { speed = 32, delay = 150 } = {}) {
  const text = el.textContent;
  if (prefersReducedMotion()) return Promise.resolve();

  el.setAttribute('aria-label', text.trim());
  const typed = document.createTextNode('');
  const caret = document.createElement('span');
  caret.className = 'tw-caret';
  caret.setAttribute('aria-hidden', 'true');
  const rest = document.createElement('span');
  rest.className = 'tw-rest';
  rest.setAttribute('aria-hidden', 'true');
  rest.textContent = text;
  el.replaceChildren(typed, caret, rest);

  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      i += 1;
      typed.data = text.slice(0, i);
      rest.textContent = text.slice(i);
      if (i < text.length) setTimeout(tick, speed + Math.random() * speed * 0.6);
      else {
        rest.remove();
        setTimeout(() => caret.remove(), 1600);
        resolve();
      }
    };
    setTimeout(tick, delay);
  });
}

export function initTypewriter(root = document) {
  root.querySelectorAll('[data-typewriter]').forEach((el) => typewrite(el));
}
