import { initCommon } from '../main.js';
import { h, qs, safeUrl, cardCorners } from '../lib/dom.js';
import { revealGroup } from '../lib/reveal.js';
import { initFilters } from '../lib/filters.js';
import templates from '../../data/templates.json';

const DIFFICULTY = { Easy: 'BÁSICO', Medium: 'INTERMEDIO', Hard: 'AVANZADO' };

function templateCard(t) {
  const download = safeUrl(t.downloadUrl);
  const demo = safeUrl(t.demoUrl);

  return h(
    'article',
    { class: 'card template-card' },
    cardCorners(),
    h(
      'div',
      { class: 'card-header tech-font' },
      h('span', { class: 'cyan' }, `[${DIFFICULTY[t.difficulty] ?? t.difficulty}]`),
      h('span', {}, `ID: ${t.id}`),
    ),
    h('h3', {}, t.title),
    h('p', {}, t.desc),
    h(
      'div',
      { class: 'tags' },
      [t.hardware, t.platform].filter(Boolean).map((tag) => h('span', { class: 'tag' }, tag)),
    ),
    h(
      'div',
      { class: 'card__actions' },
      h(
        'a',
        {
          class: 'download-btn download-btn--ghost',
          href: `/doc?id=${encodeURIComponent(t.id)}&type=template`,
        },
        'LEER MANUAL',
      ),
      demo
        ? h(
            'a',
            { class: 'download-btn download-btn--cyan', href: demo, target: '_blank', rel: 'noopener' },
            'DEMO ↗',
          )
        : null,
      download
        ? h('a', { class: 'download-btn', href: download, download: '' }, 'DESCARGAR ↓')
        : h('span', { class: 'download-btn is-disabled', 'aria-disabled': 'true' }, 'PRÓXIMAMENTE'),
    ),
  );
}

const grid = qs('#templates-grid');

function render(list) {
  if (!list.length) {
    grid.replaceChildren(h('p', { class: 'grid__empty tech-font' }, '> SIN_RESULTADOS_PARA_ESTE_FILTRO'));
    return;
  }
  grid.replaceChildren(...list.map(templateCard));
}

const filters = initFilters({
  grid,
  items: templates,
  param: 'filtro',
  match: (t, value) => [t.hardware, t.platform].some((field) => String(field).includes(value)),
  render,
  countLabel: (n) => `${n} ARCHIVO${n === 1 ? '' : 'S'}`,
});
filters.apply(filters.initial, { animate: false });
revealGroup(grid);
initCommon();
