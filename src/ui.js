import { ASSETS_CONFIG } from './config/assets.js';

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function illustrationMarkup(key) {
  const illustration = ASSETS_CONFIG.illustrations[key];
  const caption = escapeHtml(illustration.caption);
  if (illustration.image) {
    return `<figure class="ill">
      <img src="${escapeHtml(illustration.image)}" alt="${caption}" data-fallback="${escapeHtml(illustration.emoji)}" />
      <figcaption>${caption}</figcaption>
    </figure>`;
  }
  return `<figure class="ill ill-ph" style="--g1:${illustration.colors[0]};--g2:${illustration.colors[1]}">
    <div class="ill-emoji" aria-hidden="true">${illustration.emoji}</div>
    <figcaption>${caption}</figcaption>
  </figure>`;
}

export function faceInner(person) {
  if (person.photo) {
    return `<img src="${escapeHtml(person.photo)}" alt="${escapeHtml(person.displayName)}" data-fallback="${escapeHtml(person.emoji)}" />`;
  }
  return `<span class="medal-emoji portrait-emoji" aria-hidden="true">${person.emoji}</span>`;
}

export function medalMarkup(person, { labels = true, tag = 'button' } = {}) {
  const name = labels
    ? `<span class="medal-name">${escapeHtml(person.displayName)}</span>${
        person.subtitle ? `<span class="medal-sub">${escapeHtml(person.subtitle)}</span>` : ''
      }`
    : '';
  const typeAttr = tag === 'button' ? ' type="button"' : '';
  return `<${tag}${typeAttr} class="medal" data-id="${person.id}" style="--p1:${person.colors[0]};--p2:${person.colors[1]}">
    <span class="medal-face">${faceInner(person)}</span>
    ${name}
  </${tag}>`;
}

export function bindImageFallbacks(root) {
  root.querySelectorAll('img[data-fallback]').forEach((image) => {
    image.addEventListener('error', () => {
      const fallback = document.createElement('span');
      fallback.className = 'portrait-emoji';
      fallback.textContent = image.dataset.fallback || '✨';
      image.replaceWith(fallback);
    });
  });
}

export function pipsMarkup(total, filled) {
  return `<div class="pips" aria-hidden="true">${Array.from({ length: total }, (_, index) => `<i class="${index < filled ? 'on' : ''}"></i>`).join('')}</div>`;
}

export function ornamentMarkup(ornament) {
  const title = escapeHtml(ornament.name);
  if (ornament.image) {
    return `<img src="${escapeHtml(ornament.image)}" alt="${title}" />`;
  }
  if (ornament.kind === 'ball') {
    return `<svg viewBox="0 0 64 64" aria-label="${title}">
      <defs>
        <radialGradient id="ball-${ornament.id}" cx="35%" cy="30%" r="70%">
          <stop offset="0" stop-color="${ornament.accent}"/>
          <stop offset="55%" stop-color="${ornament.color}"/>
          <stop offset="100%" stop-color="#2a1020"/>
        </radialGradient>
      </defs>
      <rect x="28" y="4" width="8" height="8" rx="2" fill="#f0c14a"/>
      <circle cx="32" cy="36" r="22" fill="url(#ball-${ornament.id})"/>
      <path d="M24 24c6 4 12 4 18-2" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none"/>
    </svg>`;
  }
  if (ornament.kind === 'gift') {
    return `<svg viewBox="0 0 64 64" aria-label="${title}">
      <rect x="10" y="26" width="44" height="30" rx="4" fill="${ornament.color}"/>
      <rect x="8" y="18" width="48" height="12" rx="3" fill="${ornament.accent}"/>
      <rect x="29" y="18" width="6" height="38" fill="#f0c14a"/>
      <path d="M32 18c-8-12-20-8-16 0M32 18c8-12 20-8 16 0" stroke="#f0c14a" stroke-width="3" fill="none"/>
    </svg>`;
  }
  if (ornament.kind === 'garland') {
    return `<svg viewBox="0 0 64 64" aria-label="${title}">
      <path d="M6 24c10 16 16 16 26 0s16-16 26 0" stroke="${ornament.color}" stroke-width="4" fill="none"/>
      <circle cx="16" cy="34" r="5" fill="#ff5d73"/>
      <circle cx="32" cy="22" r="5" fill="#ffd76a"/>
      <circle cx="48" cy="34" r="5" fill="#7dffa6"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 64 64" aria-label="${title}">
    <polygon points="32,4 39,24 60,24 43,36 50,58 32,44 14,58 21,36 4,24 25,24" fill="${ornament.color}" stroke="#fff4c8" stroke-width="2"/>
  </svg>`;
}
