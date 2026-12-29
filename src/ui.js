import { IMAGE_SIZES } from './config/imageSizes.js';

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));
}

export function illustrationMarkup(card) {
  if (!card) return '';
  if (card.image) {
    return `<img src="${escapeHtml(card.image)}" alt="${escapeHtml(card.caption || '')}">`;
  }
  return `<div class="ill-ph" style="--g1:${card.colors[0]};--g2:${card.colors[1]}">
      <span class="ill-emoji" aria-hidden="true">${card.emoji}</span>
    </div>
    <figcaption>${escapeHtml(card.caption || '')}</figcaption>`;
}

export function faceMarkup(person) {
  if (!person) return '';
  if (person.photo) {
    return `<img src="${escapeHtml(person.photo)}" alt="${escapeHtml(person.name)}">`;
  }
  return person.emoji;
}

export function prepareImage(img, src, alt) {
  if (!img) return img;
  img.decoding = 'async';
  const path = src || img.getAttribute('src');
  const size = path ? IMAGE_SIZES[path] : null;
  if (size) {
    img.width = size[0];
    img.height = size[1];
  }
  if (src && img.getAttribute('src') !== src) img.src = src;
  if (alt != null) img.alt = alt;
  return img;
}

export function decorateImages(root) {
  root.querySelectorAll('img').forEach((img) => prepareImage(img));
}

export function replayBookImage(img) {
  if (!img) return;
  img.style.animation = 'none';
  void img.offsetWidth;
  img.style.animation = '';
}

export function bindImageFallbacks(root, fallback = '✨') {
  root.querySelectorAll('img').forEach((img) => {
    if (img.dataset.fallbackBound === '1') return;
    img.dataset.fallbackBound = '1';
    img.addEventListener('error', () => {
      const stand = document.createElement('span');
      stand.className = 'img-fallback';
      stand.textContent = fallback;
      img.replaceWith(stand);
    });
  });
}
