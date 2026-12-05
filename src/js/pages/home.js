import { initCommon } from '../main.js';
import { h, qs, qsa, safeUrl, cardCorners, prefersReducedMotion } from '../lib/dom.js';
import { revealGroup, reveal } from '../lib/reveal.js';
import projects from '../../data/projects.json';
import templates from '../../data/templates.json';
import tutorials from '../../data/tutorials.json';

function projectCard(project) {
  const url = safeUrl(project.url);
  const variant = { ONLINE: 'online', REPO: 'repo' }[project.status] ?? 'beta';
  const statusClass = `card__status card__status--${variant}`;

  return h(
    url ? 'a' : 'article',
    { class: 'card project-card', href: url || null },
    cardCorners(),
    h(
      'div',
      { class: 'card-header tech-font' },
      h('span', {}, `ID: ${project.id}`),
      h('span', { class: statusClass }, project.status),
    ),
    h('h3', {}, project.title, url ? h('span', { class: 'card__arrow', 'aria-hidden': 'true' }, '↗') : null),
    h('p', {}, project.desc),
    h(
      'div',
      { class: 'card__footer' },
      h(
        'div',
        { class: 'tags' },
        (project.tech ?? []).map((t) => h('span', { class: 'tag' }, t)),
      ),
      url ? h('p', { class: 'card__link-hint tech-font' }, `> ${new URL(url).host}`) : null,
    ),
  );
}

function renderProjects() {
  const grid = qs('#project-grid');
  if (!grid) return;
  grid.replaceChildren(...projects.map(projectCard));
  revealGroup(grid);
}

/** HUD counters animate from 0 to the real totals. */
function initCounters() {
  const totals = { projects: projects.length, templates: templates.length, tutorials: tutorials.length };
  qsa('[data-count]').forEach((el) => {
    const target = totals[el.dataset.count] ?? 0;
    const run = () => {
      if (prefersReducedMotion()) return void (el.textContent = String(target));
      const start = performance.now();
      const step = (now) => {
        const t = Math.min((now - start) / 1200, 1);
        el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 3))));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    reveal(el.closest('.hud-stats'), run);
  });
}

renderProjects();
initCounters();
initCommon();
