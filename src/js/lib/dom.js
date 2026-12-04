/** Small DOM helpers. All text goes through textContent, so data from JSON is never parsed as HTML. */

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * Create an element.
 *   h('a', { class: 'btn', href: '/x', dataset: { id: 1 }, onClick: fn }, 'text', otherNode)
 * Attributes with null/undefined/false are skipped.
 */
export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs ?? {})) {
    if (value == null || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key === 'style' && typeof value === 'object') {
      for (const [prop, v] of Object.entries(value)) el.style.setProperty(prop, v);
    } else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, String(value));
  }
  for (const child of children.flat(Infinity)) {
    if (child == null || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

/** "BÁSICO" -> "basico" */
export const slug = (value = '') =>
  String(value)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/** Only allow http(s), mailto and relative URLs from data files. */
export function safeUrl(url) {
  if (!url || url === '#') return '';
  try {
    const parsed = new URL(url, window.location.origin);
    return ['http:', 'https:', 'mailto:'].includes(parsed.protocol) ? url : '';
  } catch {
    return '';
  }
}

export const isExternal = (url) => /^https?:\/\//i.test(url) && !url.startsWith(window.location.origin);

/** Two decorative corner marks used by every card. */
export const cardCorners = () => [
  h('span', { class: 'card__corner card__corner--tr', 'aria-hidden': 'true' }),
  h('span', { class: 'card__corner card__corner--bl', 'aria-hidden': 'true' }),
];
