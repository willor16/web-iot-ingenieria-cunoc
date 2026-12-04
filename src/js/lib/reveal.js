import { prefersReducedMotion } from './dom.js';

let observer;
const callbacks = new WeakMap();

function getObserver() {
  if (observer) return observer;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.add('is-visible');
        callbacks.get(el)?.forEach((fn) => fn(el));
        observer.unobserve(el);

        // Cards: once revealed, drop the stagger delay so hover/tilt feels instant.
        if (el.classList.contains('card')) {
          const settle = () => el.classList.add('is-settled');
          el.addEventListener('transitionend', settle, { once: true });
          setTimeout(settle, 1500);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  return observer;
}

/** Reveal a single element when it scrolls into view. */
export function reveal(el, onVisible) {
  if (!el) return;
  if (onVisible) callbacks.set(el, [...(callbacks.get(el) ?? []), onVisible]);
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    el.classList.add('is-visible', 'is-settled');
    onVisible?.(el);
    return;
  }
  getObserver().observe(el);
}

/** Reveal the direct children of a group with a stagger (`--i`). */
export function revealGroup(group) {
  [...group.children].forEach((child, i) => {
    child.style.setProperty('--i', String(i % 6));
    reveal(child);
  });
}

export function initReveal(root = document) {
  root.querySelectorAll('[data-reveal]').forEach((el) => reveal(el));
  root.querySelectorAll('[data-reveal-group]').forEach(revealGroup);
}
