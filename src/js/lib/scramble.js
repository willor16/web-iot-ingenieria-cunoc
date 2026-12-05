import { prefersReducedMotion } from './dom.js';
import { reveal } from './reveal.js';

const GLYPHS = '!<>-_\\/[]{}—=+*^?#01ABCDEF';
const running = new WeakMap();

/**
 * "Decode" effect: each character cycles through random glyphs before settling.
 * Preserves the element's final text exactly and never changes its size:
 * unresolved characters stay in place (transparent) with the glyph drawn on top.
 */
export function scramble(el, { duration = 900 } = {}) {
  if (!el || prefersReducedMotion()) return Promise.resolve();
  const finalText = el.dataset.scrambleText ?? el.textContent;
  el.dataset.scrambleText = finalText;
  if (!el.hasAttribute('aria-label') && el.matches('h1, h2, h3')) {
    el.setAttribute('aria-label', finalText.trim());
  }

  cancelAnimationFrame(running.get(el));
  const chars = [...finalText];
  const start = performance.now();
  // Each char resolves at a random point in the timeline, left-biased.
  const resolveAt = chars.map((_, i) => (i / chars.length) * 0.6 + Math.random() * 0.4);

  return new Promise((resolve) => {
    const frame = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const out = document.createDocumentFragment();
      let pending = '';
      chars.forEach((ch, i) => {
        if (ch === ' ' || ch === '\n' || t >= resolveAt[i]) {
          pending += ch;
        } else {
          if (pending) out.append(pending);
          pending = '';
          // Keep the real character (invisible) so the line never reflows.
          const span = document.createElement('span');
          span.className = 'scramble-char';
          span.dataset.glyph = GLYPHS[(Math.random() * GLYPHS.length) | 0];
          span.textContent = ch;
          out.append(span);
        }
      });
      if (pending) out.append(pending);
      el.replaceChildren(out);

      if (t < 1) running.set(el, requestAnimationFrame(frame));
      else {
        el.textContent = finalText;
        resolve();
      }
    };
    running.set(el, requestAnimationFrame(frame));
  });
}

export function initScramble(root = document) {
  root.querySelectorAll('[data-scramble]').forEach((el) => {
    // Hero titles start immediately; the rest when they enter the viewport.
    const inHero = el.closest('.hero, .not-found');
    if (inHero) scramble(el, { duration: 1100 });
    else reveal(el, () => scramble(el));
  });

  root.querySelectorAll('[data-scramble-hover]').forEach((el) => {
    let busy = false;
    const target = el.closest('a') ?? el;
    target.addEventListener('mouseenter', async () => {
      if (busy) return;
      busy = true;
      await scramble(el, { duration: 450 });
      busy = false;
    });
  });
}
