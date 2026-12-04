import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const partialsDir = resolve(root, 'src/partials');
const siteFile = resolve(root, 'src/data/site.json');

const pages = ['index', 'templates', 'tutorials', 'about', 'doc', '404'];

const escapeHtml = (value = '') =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Parse `key="value"` pairs from an include comment. */
const parseAttrs = (raw = '') => {
  const attrs = {};
  for (const [, key, value] of raw.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[key] = value;
  return attrs;
};

/** Contact links are rendered at build time from src/data/site.json. */
const renderSocialLinks = (site) => {
  const links = site.social.map(({ label, url, icon }) => {
    const text = `<span>${escapeHtml(label)}</span><span class="social-btn__icon" aria-hidden="true">${escapeHtml(icon)}</span>`;
    if (!url) {
      return `<span class="social-btn is-disabled" aria-disabled="true" title="Próximamente">${text}<small class="social-btn__soon">PRÓXIMAMENTE</small></span>`;
    }
    return `<a class="social-btn" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
  });

  const email = site.email
    ? `<a class="social-btn social-btn--wide" href="mailto:${escapeHtml(site.email)}"><span>ENVIAR CORREO</span><span class="social-btn__icon" aria-hidden="true">✉</span></a>`
    : `<span class="social-btn social-btn--wide is-disabled" aria-disabled="true"><span>CORREO</span><small class="social-btn__soon">PRÓXIMAMENTE</small></span>`;

  return [...links, email].join('\n');
};

/**
 * Tiny include system: `<!-- @include header active="home" -->` is replaced by
 * src/partials/header.html. Inside a partial:
 *   {{key}}         -> attribute value (or "" if missing)
 *   {{key|default}} -> attribute value or the default
 *   {{nav:home}}    -> active link attributes when active="home"
 *   {{social}}      -> social links from site.json
 */
function htmlIncludes() {
  const render = (name, attrs, site, depth = 0) => {
    if (depth > 5) throw new Error(`@include too deep at "${name}"`);
    let html = readFileSync(resolve(partialsDir, `${name}.html`), 'utf8');
    html = html.replace(/<!--\s*@include\s+([\w-]+)([^>]*?)-->/g, (_, n, a) =>
      render(n, { ...attrs, ...parseAttrs(a) }, site, depth + 1),
    );
    return html.replace(/\{\{\s*([\w:-]+)(?:\|([^}]*))?\s*\}\}/g, (_, key, fallback = '') => {
      if (key.startsWith('nav:')) {
        return attrs.active === key.slice(4) ? ' class="is-active" aria-current="page"' : '';
      }
      if (key === 'social') return renderSocialLinks(site);
      if (key === 'year') return String(new Date().getFullYear());
      if (key.startsWith('site:')) return escapeHtml(site[key.slice(5)] ?? fallback);
      return escapeHtml(attrs[key] ?? fallback);
    });
  };

  return {
    name: 'html-includes',
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        const site = JSON.parse(readFileSync(siteFile, 'utf8'));
        return html.replace(/<!--\s*@include\s+([\w-]+)([^>]*?)-->/g, (_, name, attrs) =>
          render(name, parseAttrs(attrs), site),
        );
      },
    },
    configureServer(server) {
      server.watcher.add([partialsDir, siteFile]);
      server.watcher.on('change', (file) => {
        if (file.startsWith(partialsDir) || file === siteFile) server.ws.send({ type: 'full-reload' });
      });
    },
  };
}

export default defineConfig({
  plugins: [htmlIncludes()],
  build: {
    rollupOptions: {
      input: Object.fromEntries(pages.map((p) => [p, resolve(root, `${p}.html`)])),
    },
  },
});
