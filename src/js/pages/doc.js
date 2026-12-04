import { initCommon } from '../main.js';
import { h, qs, qsa, safeUrl, slug } from '../lib/dom.js';
import { reveal } from '../lib/reveal.js';
import { scramble } from '../lib/scramble.js';
import { createVideo } from '../lib/youtube-lite.js';
import docs from '../../data/docs.json';
import tutorials from '../../data/tutorials.json';
import templates from '../../data/templates.json';

const DIFFICULTY = { Easy: 'BÁSICO', Medium: 'INTERMEDIO', Hard: 'AVANZADO' };

const params = new URLSearchParams(window.location.search);
const id = params.get('id');
const isTemplate =
  params.get('type') === 'template' ||
  (!!id && templates.some((t) => t.id === id) && !tutorials.some((t) => t.id === id));

/**
 * Builds the page model. docs.json has the full manual; if an id only exists
 * in tutorials.json / templates.json we still show its title, summary and video.
 */
function resolveDoc(docId) {
  if (!docId) return null;
  const doc = docs.find((d) => d.id === docId);
  const meta = isTemplate
    ? templates.find((t) => t.id === docId)
    : (tutorials.find((t) => t.id === docId) ?? templates.find((t) => t.id === docId));
  if (!doc && !meta) return null;

  return {
    id: docId,
    title: doc?.title ?? meta?.title ?? docId,
    intro: doc?.intro ?? meta?.desc ?? '',
    youtubeId: doc?.youtubeId ?? meta?.youtubeId ?? '',
    level: meta?.level ?? DIFFICULTY[meta?.difficulty] ?? meta?.difficulty ?? doc?.type ?? '',
    tags: meta?.tags ?? [meta?.hardware, meta?.platform].filter(Boolean),
    requirements: doc?.requirements ?? [],
    steps: doc?.steps ?? [],
    resources: doc?.resources ?? [],
  };
}

function codeBlock(code, label = 'CODE') {
  const copy = h('button', { type: 'button', class: 'copy-btn' }, 'COPIAR');
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code);
      copy.textContent = 'COPIADO ✓';
      copy.classList.add('is-copied');
    } catch {
      copy.textContent = 'ERROR';
    }
    setTimeout(() => {
      copy.textContent = 'COPIAR';
      copy.classList.remove('is-copied');
    }, 1800);
  });

  return h(
    'div',
    { class: 'code-block' },
    h('div', { class: 'code-block__bar tech-font' }, h('span', {}, label), copy),
    h('pre', {}, h('code', {}, code)),
  );
}

/** Guess a label for a code block from its content. */
const codeLabel = (code) =>
  /#include|void setup/.test(code) ? 'C++ / ARDUINO' : /^\s*[{[]/.test(code) ? 'JSON' : 'TERMINAL';

function renderVideo(model) {
  const container = qs('#video-container');
  if (model.youtubeId || !isTemplate) {
    const placeholder = (text = '> VIDEO_EN_PRODUCCIÓN // PRÓXIMAMENTE') =>
      h('div', { class: 'video-placeholder tech-font' }, text);
    container.replaceChildren(placeholder('> CONECTANDO_CON_STREAM...'));
    createVideo(model.youtubeId, model.title, () => placeholder()).then((node) =>
      container.replaceChildren(node),
    );
  } else {
    container.remove();
    const link = qs('[data-toc-for="video-section"] a');
    if (link) link.textContent = '> INICIO';
  }
}

function renderRequirements(list) {
  const el = qs('#req-list');
  el.replaceChildren(...(list.length ? list : ['Sin requisitos registrados']).map((req) => h('li', {}, req)));
}

function renderResources(resources) {
  const section = qs('#resources-section');
  if (!resources.length || isTemplate) return;
  const variants = ['', '', '', 'download-btn--cyan'];
  qs('#resource-list').replaceChildren(
    ...resources.map((res, i) => {
      const url = safeUrl(res.url);
      const cls = `download-btn ${variants[i % variants.length]}`;
      return url
        ? h('a', { class: cls, href: url, target: '_blank', rel: 'noopener' }, `▼ ${res.label}`)
        : h(
            'span',
            { class: `${cls} is-disabled`, 'aria-disabled': 'true', title: 'Próximamente' },
            `▼ ${res.label}`,
          );
    }),
  );
  section.hidden = false;
}

function renderSteps(steps) {
  if (!steps.length) return;
  qs('#steps-container').replaceChildren(
    ...steps.map((step) =>
      h(
        'div',
        { class: 'step-block' },
        h('h3', { class: 'step-title' }, step.stepTitle),
        step.content ? h('p', { class: 'step-text' }, step.content) : null,
        step.code ? codeBlock(step.code, codeLabel(step.code)) : null,
      ),
    ),
  );
  qs('#instructions-section').hidden = false;
  qsa('.step-block').forEach((el) => {
    el.dataset.reveal = '';
    reveal(el);
  });
}

function renderNotFound(reason) {
  qs('#doc-title').textContent = 'ERROR 404: MANUAL NO ENCONTRADO';
  qs('#doc-intro').replaceChildren(
    h(
      'span',
      { class: 'doc-error' },
      reason,
      ' ',
      h('a', { href: isTemplate ? '/templates' : '/tutorials' }, 'Volver al catálogo →'),
    ),
  );
  qs('#video-container')?.remove();
  renderRequirements([]);
}

/** Highlight the TOC entry for the section in view and hide entries for hidden sections. */
function initToc() {
  const items = qsa('[data-toc-for]');
  const sections = [];
  for (const li of items) {
    const section = document.getElementById(li.dataset.tocFor);
    if (!section || section.hidden) li.hidden = true;
    else sections.push(section);
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        items.forEach((li) => li.classList.toggle('is-current', li.dataset.tocFor === entry.target.id));
      }
    },
    { rootMargin: '-30% 0px -60% 0px' },
  );
  sections.forEach((s) => observer.observe(s));
}

function initReadProgress() {
  const bar = qs('[data-read-progress]');
  if (!bar) return;
  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.setProperty('--progress', max > 0 ? String(Math.min(window.scrollY / max, 1)) : '0');
  };
  update();
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update, { passive: true });
}

function init() {
  const back = qs('[data-back-link]');
  if (isTemplate && back) {
    back.href = '/templates';
    back.textContent = '← VOLVER A PLANTILLAS';
  }

  const model = resolveDoc(id);
  if (!model) {
    renderNotFound(
      id ? `El documento "${id}" no existe en la base de datos.` : 'No se especificó ningún documento.',
    );
  } else {
    document.title = `${model.title} | WilMechWare`;
    const title = qs('#doc-title');
    title.textContent = model.title;
    scramble(title, { duration: 800 });

    const meta = [model.id, model.level, ...model.tags.slice(0, 2)].filter(Boolean).join(' // ');
    qs('[data-doc-meta]').textContent = `> ${meta}`;
    qs('#doc-intro').textContent = model.intro || 'Tutorial en video.';

    document.body.dataset.level = slug(model.level);
    renderVideo(model);
    renderRequirements(model.requirements);
    renderResources(model.resources);
    renderSteps(model.steps);
  }

  initToc();
  initReadProgress();
  initCommon();
}

init();
