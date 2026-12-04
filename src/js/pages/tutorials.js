import { initCommon } from '../main.js';
import { h, qs, slug, cardCorners } from '../lib/dom.js';
import { revealGroup } from '../lib/reveal.js';
import { initFilters } from '../lib/filters.js';
import { youtubeThumb, checkThumb } from '../lib/youtube-lite.js';
import tutorials from '../../data/tutorials.json';

function thumbnail(tut) {
  const thumb = h(
    'div',
    { class: 'video-card__thumb' },
    h('span', { class: 'video-card__soon tech-font' }, 'VIDEO_PRÓXIMAMENTE'),
    h('span', { class: 'tag' }, tut.id),
    h('span', { class: 'play-icon', 'aria-hidden': 'true' }, '▶'),
  );
  if (!tut.youtubeId) {
    thumb.classList.add('is-missing');
    return thumb;
  }
  const img = h('img', {
    src: youtubeThumb(tut.youtubeId, 'mqdefault'),
    alt: '',
    loading: 'lazy',
    decoding: 'async',
    width: 320,
    height: 180,
  });
  checkThumb(img, () => thumb.classList.add('is-missing'));
  thumb.prepend(img);
  return thumb;
}

function tutorialCard(tut) {
  const firstTag = tut.tags?.[0] ?? 'IOT';
  const href = `/doc?id=${encodeURIComponent(tut.id)}`;

  return h(
    'a',
    { class: 'card video-card', href },
    cardCorners(),
    thumbnail(tut),
    h(
      'div',
      { class: 'card-header tech-font' },
      h('span', { class: `level--${slug(tut.level)}` }, `[${tut.level}]`),
      h('span', {}, firstTag),
    ),
    h('h3', {}, tut.title),
    h('p', {}, tut.desc),
    h(
      'div',
      { class: 'card__footer' },
      h(
        'div',
        { class: 'tags' },
        (tut.tags ?? []).slice(1).map((t) => h('span', { class: 'tag' }, t)),
      ),
      h('span', { class: 'download-btn video-card__cta' }, 'VER TUTORIAL ►'),
    ),
  );
}

const grid = qs('#tutorials-grid');

function render(list) {
  if (!list.length) {
    grid.replaceChildren(h('p', { class: 'grid__empty tech-font' }, '> SIN_VIDEOS_EN_ESTE_NIVEL'));
    return;
  }
  grid.replaceChildren(...list.map(tutorialCard));
}

const filters = initFilters({
  grid,
  items: tutorials,
  param: 'nivel',
  match: (t, value) => t.level === value,
  render,
  countLabel: (n) => `${n} MÓDULO${n === 1 ? '' : 'S'}`,
});
filters.apply(filters.initial, { animate: false });
revealGroup(grid);
initCommon();
