import { HEROES_GALLERY, type HeroCard } from '../data/heroesGallery.ts';

type HeroesScrollOptions = {
  host: HTMLElement;
  playSfx?: (name: string) => void;
};

let root: HTMLElement | null = null;
let hostEl: HTMLElement | null = null;
let lightboxIndex = -1;
let touchStartX = 0;

function resetHostScroll() {
  if (!hostEl) return;
  hostEl.scrollTop = 0;
  hostEl.scrollLeft = 0;
}

function lockHostScroll() {
  resetHostScroll();
}

function playSafe(playSfx: HeroesScrollOptions['playSfx'], name: string) {
  try {
    playSfx?.(name);
  } catch {
    // Sound is optional for the heroes scroll.
  }
}

function cardMarkup(hero: HeroCard, index: number) {
  return `
    <button class="heroes-card" type="button" data-index="${index}">
      <span class="heroes-card-glow" aria-hidden="true"></span>
      <img class="select-none" src="${hero.src}" alt="${hero.name}. ${hero.title}" draggable="false">
      <strong>${hero.name}</strong>
      <em>${hero.title}</em>
    </button>`;
}

function galleryMarkup() {
  const cards = HEROES_GALLERY.map((hero, index) => cardMarkup(hero, index)).join('');
  return `<div class="heroes-grid">${cards}</div>`;
}

function paintLightbox() {
  if (!root || lightboxIndex < 0) return;
  const hero = HEROES_GALLERY[lightboxIndex];
  const box = root.querySelector('.heroes-lightbox');
  if (!box || !hero) return;
  box.hidden = false;
  const image = box.querySelector('img');
  const name = box.querySelector('strong');
  const title = box.querySelector('em');
  if (image) {
    image.src = hero.src;
    image.alt = hero.name;
  }
  if (name) name.textContent = hero.name;
  if (title) title.textContent = hero.title;
}

function closeLightbox() {
  lightboxIndex = -1;
  const box = root?.querySelector('.heroes-lightbox');
  if (box) box.hidden = true;
}

function stepLightbox(delta: number, playSfx?: HeroesScrollOptions['playSfx']) {
  if (lightboxIndex < 0) return;
  const total = HEROES_GALLERY.length;
  lightboxIndex = (lightboxIndex + delta + total) % total;
  paintLightbox();
  playSafe(playSfx, 'sfx_page');
}

export function closeHeroesScroll() {
  closeLightbox();
  hostEl?.removeEventListener('scroll', lockHostScroll);
  root?.remove();
  root = null;
  resetHostScroll();
  hostEl = null;
}

export function openHeroesScroll({ host, playSfx }: HeroesScrollOptions) {
  closeHeroesScroll();
  hostEl = host;
  resetHostScroll();
  hostEl.addEventListener('scroll', lockHostScroll, { passive: true });
  playSafe(playSfx, 'sfx_magic_dress');

  root = document.createElement('div');
  root.className = 'heroes-scroll';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Наши Герои');
  root.innerHTML = `
    <div class="heroes-scroll-sheet">
      <header class="heroes-scroll-head">
        <h2>👑 Наши Герои 👑</h2>
        <button class="heroes-close" type="button" aria-label="Назад">⬅️ Назад</button>
      </header>
      <div class="heroes-scroll-body">
        ${galleryMarkup()}
      </div>
    </div>
    <div class="heroes-lightbox" hidden>
      <button class="heroes-lightbox-close" type="button" aria-label="Закрыть">✕</button>
      <button class="heroes-lightbox-nav is-prev" type="button" aria-label="Предыдущий герой">⬅️</button>
      <div class="heroes-lightbox-card">
        <img class="select-none" alt="" draggable="false">
        <strong></strong>
        <em></em>
      </div>
      <button class="heroes-lightbox-nav is-next" type="button" aria-label="Следующий герой">➡️</button>
    </div>`;

  root.querySelector('.heroes-close')?.addEventListener('click', () => {
    closeHeroesScroll();
  });

  root.querySelectorAll('.heroes-card').forEach((button) => {
    button.addEventListener('click', () => {
      lightboxIndex = Number((button as HTMLElement).dataset.index) || 0;
      paintLightbox();
      playSafe(playSfx, 'sfx_magic_dress');
    });
  });

  const lightbox = root.querySelector('.heroes-lightbox');
  lightbox?.addEventListener('click', (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  root.querySelector('.heroes-lightbox-close')?.addEventListener('click', () => {
    closeLightbox();
  });
  root.querySelector('.heroes-lightbox-nav.is-prev')?.addEventListener('click', () => {
    stepLightbox(-1, playSfx);
  });
  root.querySelector('.heroes-lightbox-nav.is-next')?.addEventListener('click', () => {
    stepLightbox(1, playSfx);
  });

  lightbox?.addEventListener('touchstart', (event) => {
    const touch = (event as TouchEvent).changedTouches[0];
    touchStartX = touch?.clientX || 0;
  }, { passive: true });
  lightbox?.addEventListener('touchend', (event) => {
    const touch = (event as TouchEvent).changedTouches[0];
    const dx = (touch?.clientX || 0) - touchStartX;
    if (Math.abs(dx) < 40) return;
    stepLightbox(dx < 0 ? 1 : -1, playSfx);
  }, { passive: true });

  host.append(root);
  resetHostScroll();
  root.addEventListener('click', resetHostScroll);
}
