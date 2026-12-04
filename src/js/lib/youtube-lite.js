import { h } from './dom.js';

export const youtubeThumb = (id, quality = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${quality}.jpg`;

/**
 * YouTube answers unknown ids with a grey 120x90 image. Resolves true when the
 * thumbnail is real, so placeholders can be shown for videos not uploaded yet.
 */
export const isRealThumb = (img) => img.naturalWidth > 120;

export function checkThumb(img, onMissing) {
  const verify = () => !isRealThumb(img) && onMissing();
  if (img.complete && img.naturalWidth) verify();
  else {
    img.addEventListener('load', verify, { once: true });
    img.addEventListener('error', onMissing, { once: true });
  }
}

/** Resolve the YouTube lite embed, or a placeholder if the id has no real video. */
export function createVideo(id, title, placeholder) {
  return new Promise((resolve) => {
    if (!id) return resolve(placeholder());
    const probe = new Image();
    probe.onload = () => resolve(isRealThumb(probe) ? createYouTubeLite(id, title) : placeholder());
    probe.onerror = () => resolve(placeholder());
    probe.src = youtubeThumb(id, 'mqdefault');
  });
}

/**
 * Lightweight YouTube embed: shows the thumbnail and only loads the
 * (privacy-enhanced) iframe when the user clicks play.
 */
export function createYouTubeLite(id, title = 'Video') {
  const wrapper = h(
    'button',
    {
      type: 'button',
      class: 'yt-lite',
      'aria-label': `Reproducir video: ${title}`,
      style: { 'background-image': `url("${youtubeThumb(id, 'hqdefault')}")` },
    },
    h('span', { class: 'play-icon', 'aria-hidden': 'true' }, '▶'),
  );

  const load = () => {
    if (wrapper.classList.contains('is-loaded')) return;
    const iframe = h('iframe', {
      src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`,
      title,
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture',
      allowfullscreen: true,
      referrerpolicy: 'strict-origin-when-cross-origin',
    });
    // Swap the button for a plain container so the iframe is not inside a <button>.
    const box = h('div', { class: 'yt-lite is-loaded' }, iframe);
    wrapper.replaceWith(box);
  };

  wrapper.addEventListener('click', load, { once: true });
  // Warm up the connection on intent.
  wrapper.addEventListener(
    'pointerenter',
    () => {
      for (const href of ['https://www.youtube-nocookie.com', 'https://i.ytimg.com']) {
        if (document.querySelector(`link[rel=preconnect][href="${href}"]`)) continue;
        document.head.append(h('link', { rel: 'preconnect', href }));
      }
    },
    { once: true },
  );
  return wrapper;
}
