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

export function bindImageFallbacks(root, fallback = '✨') {
  root.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', () => {
      const stand = document.createElement('span');
      stand.className = 'img-fallback';
      stand.textContent = fallback;
      img.replaceWith(stand);
    });
  });
}
