import { initCommon } from '../main.js';
import { qs, qsa, prefersReducedMotion } from '../lib/dom.js';
import { reveal } from '../lib/reveal.js';

/** Terminal "whoami" lines appear one by one. */
function initTerminal() {
  const lines = qsa('[data-terminal-lines] li');
  const show = () =>
    lines.forEach((li, i) =>
      setTimeout(() => li.classList.add('is-visible'), prefersReducedMotion() ? 0 : 900 + i * 280),
    );
  show();
}

/** Stat bars fill when the panel enters the viewport. */
function initStats() {
  const stats = qs('.tech-stats');
  if (stats) reveal(stats);
}

/** Timeline line draws as you scroll; nodes light up when passed. */
function initTimeline() {
  const timeline = qs('[data-timeline]');
  if (!timeline) return;
  const entries = qsa('.log-entry', timeline);

  let frame = 0;
  const update = () => {
    const rect = timeline.getBoundingClientRect();
    const anchor = window.innerHeight * 0.65;
    const progress = Math.min(Math.max((anchor - rect.top) / rect.height, 0), 1);
    timeline.style.setProperty('--progress', progress.toFixed(3));
    entries.forEach((entry) => {
      entry.classList.toggle('is-lit', entry.getBoundingClientRect().top < anchor);
    });
  };

  if (prefersReducedMotion()) {
    timeline.style.setProperty('--progress', '1');
    entries.forEach((e) => e.classList.add('is-lit'));
    return;
  }
  update();
  window.addEventListener(
    'scroll',
    () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    },
    { passive: true },
  );
  window.addEventListener('resize', update, { passive: true });
}

initTerminal();
initStats();
initTimeline();
initCommon();
