import '../styles/main.css';
import { qs, qsa, hasFinePointer, prefersReducedMotion } from './lib/dom.js';
import { initMenu } from './lib/menu.js';
import { initReveal } from './lib/reveal.js';
import { initScramble } from './lib/scramble.js';
import { initTypewriter } from './lib/typewriter.js';
import { initTilt } from './lib/tilt.js';

/**
 * Sticky header gets a solid background after scrolling a bit. Only its look
 * changes (never its height) and the two thresholds differ, so it cannot flicker.
 */
function initHeader() {
  const header = qs('[data-header]');
  if (!header) return;
  let scrolled = false;
  let frame = 0;
  const update = () => {
    const y = window.scrollY;
    const next = scrolled ? y > 16 : y > 48;
    if (next !== scrolled) header.classList.toggle('is-scrolled', (scrolled = next));
  };
  update();
  window.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
}

/** Live clock in the top system bar. */
function initClock() {
  const el = qs('[data-clock]');
  if (!el) return;
  const fmt = new Intl.DateTimeFormat('es-GT', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: 'America/Guatemala',
  });
  const tick = () => (el.textContent = `GT ${fmt.format(new Date())}`);
  tick();
  setInterval(tick, 1000);
}

/** Background glow follows the cursor (desktop only). */
function initCursorGlow() {
  if (!hasFinePointer() || prefersReducedMotion()) return;
  let frame = 0;
  window.addEventListener(
    'pointermove',
    (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        document.body.style.setProperty('--cx', `${e.clientX}px`);
        document.body.style.setProperty('--cy', `${e.clientY}px`);
      });
    },
    { passive: true },
  );
}

/** Images marked data-fallback swap to a placeholder if missing. */
function initImageFallbacks() {
  qsa('img[data-fallback]').forEach((img) => {
    const fail = () => img.parentElement?.classList.add('is-fallback');
    if (img.complete && img.naturalWidth === 0) fail();
    else img.addEventListener('error', fail, { once: true });
  });
}

/** Mark external links so they open safely in a new tab. */
function initExternalLinks(root = document) {
  qsa('a[href^="http"]', root).forEach((a) => {
    if (a.host === window.location.host) return;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
  });
}

export function initCommon() {
  initHeader();
  initMenu();
  initClock();
  initCursorGlow();
  initImageFallbacks();
  initExternalLinks();
  initTypewriter();
  initScramble();
  initReveal();
  initTilt();
}

// Pages that only need the shared behaviour (e.g. 404) load this file directly.
if (document.body.dataset.page === '404') initCommon();
