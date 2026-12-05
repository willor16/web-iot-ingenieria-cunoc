import { qs, qsa, prefersReducedMotion } from './dom.js';

/**
 * Generic filter bar.
 * @param {object} opts
 * @param {HTMLElement} opts.grid        container the items render into
 * @param {Array} opts.items             full data list
 * @param {(item, value) => boolean} opts.match
 * @param {(list) => void} opts.render   renders a list into the grid
 * @param {string} opts.param            URL query param that stores the filter
 * @param {(n) => string} [opts.countLabel]
 */
export function initFilters({ grid, items, match, render, param, countLabel }) {
  const buttons = qsa('.filter-btn');
  const counter = qs('[data-filter-count]');
  const values = buttons.map((b) => b.dataset.filter);
  let release = 0;

  const apply = (value, { animate = true } = {}) => {
    const list = value === 'all' ? items : items.filter((item) => match(item, value));

    buttons.forEach((btn) => {
      const on = btn.dataset.filter === value;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    if (counter) counter.textContent = countLabel ? countLabel(list.length) : `${list.length} RESULTADOS`;

    const url = new URL(window.location.href);
    if (value === 'all') url.searchParams.delete(param);
    else url.searchParams.set(param, value);
    history.replaceState(null, '', url);

    if (!animate || prefersReducedMotion()) {
      render(list);
      return;
    }

    // Leave → swap → enter (staggered). The grid keeps its height during the
    // swap so the page does not collapse for a frame and jump the scroll.
    clearTimeout(release);
    grid.style.minHeight = `${grid.offsetHeight}px`;
    grid.classList.remove('is-entering');
    grid.classList.add('is-leaving');
    setTimeout(() => {
      render(list);
      [...grid.children].forEach((child, i) => {
        child.style.setProperty('--i', String(i));
        child.classList.add('is-visible', 'is-settled');
      });
      grid.classList.remove('is-leaving');
      grid.classList.add('is-entering');
      setTimeout(() => grid.classList.remove('is-entering'), 900);
      release = setTimeout(() => (grid.style.minHeight = ''), 700);
    }, 180);
  };

  buttons.forEach((btn) => btn.addEventListener('click', () => apply(btn.dataset.filter)));

  const initial = new URL(window.location.href).searchParams.get(param);
  const start = values.includes(initial) ? initial : 'all';
  return { initial: start, apply: (v, o) => apply(v, o) };
}
