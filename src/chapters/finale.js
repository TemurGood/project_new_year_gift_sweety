import { ASSETS_CONFIG, getCharacter } from '../config/assets.js';
import { bindImageFallbacks, escapeHtml, faceInner, illustrationMarkup } from '../ui.js';

export function mountFinale(ctx) {
  const slides = ASSETS_CONFIG.story.finale;
  const mama = getCharacter('mama');
  let index = Math.max(0, Math.min(ctx.slide || 0, slides.length - 1));
  let transformed = false;

  function familyMarkup() {
    const finalArt = ASSETS_CONFIG.familyFinal;
    if (finalArt.image) {
      return `<img class="family-photo" src="${escapeHtml(finalArt.image)}" alt="${escapeHtml(finalArt.caption)}" data-fallback="${escapeHtml(finalArt.emoji)}" />`;
    }
    const faces = ASSETS_CONFIG.cast.familyCollage
      .map((id) => getCharacter(id))
      .map(
        (person) =>
          `<div class="portrait${person.id === 'mehrinur' ? ' is-hero' : ''}" style="--p1:${person.colors[0]};--p2:${person.colors[1]}">${faceInner(person)}</div>`,
      )
      .join('');
    return `<div class="collage">${faces}</div>`;
  }

  function openPhoto() {
    const finalArt = ASSETS_CONFIG.familyFinal;
    const existing = ctx.screen.querySelector('.modal');
    if (existing) existing.remove();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML = `<div class="modal-card" role="dialog" aria-label="${escapeHtml(finalArt.caption)}">
      <h2>${escapeHtml(finalArt.caption)}</h2>
      ${familyMarkup()}
      <button class="btn" type="button" data-action="close-photo">✨ Закрыть</button>
    </div>`;
    ctx.screen.querySelector('.finale-play').appendChild(modal);
    bindImageFallbacks(modal);
    ctx.audio.play('magic');
    const close = () => modal.remove();
    modal.addEventListener('click', (event) => {
      if (event.target === modal) close();
    });
    modal.querySelector('[data-action="close-photo"]').onclick = close;
  }

  function paint() {
    ctx.setSlide(index);
    const slide = slides[index];
    const isWand = slide.kind === 'wand';
    const isFinale = slide.kind === 'finale';
    const dots = slides.map((_, dot) => `<i class="${dot === index ? 'on' : ''}"></i>`).join('');
    let visual = illustrationMarkup(slide.ill);
    if (isWand) {
      visual = `<div class="ill-stack">
        ${illustrationMarkup(slide.ill)}
        <div class="morph${transformed ? ' show-mama' : ''}">
          <div class="morph-face morph-dragon">🐉<small>Ледяной Дракон</small></div>
          <div class="morph-face morph-mama" style="--p1:${mama.colors[0]};--p2:${mama.colors[1]}">
            ${faceInner(mama)}
            <small>${escapeHtml(mama.displayName)}</small>
          </div>
        </div>
      </div>`;
    }

    let actions = '';
    if (isWand && !transformed) {
      actions = `<button class="btn btn-magic" type="button" data-action="wand">✨ Взмахнуть Волшебной Палочкой! ✨</button>`;
    } else if (isFinale) {
      actions = `<button class="btn" type="button" data-action="photo">🎁 Посмотреть семейное фото</button>
        <button class="btn btn-ghost" type="button" data-action="replay">🔄 Сыграть ещё раз</button>`;
    } else {
      actions = `<button class="btn btn-ghost" type="button" data-action="listen">🔊 Послушать</button>
        <button class="btn" type="button" data-action="next">Дальше ➔</button>`;
    }

    ctx.screen.innerHTML = `<section class="story finale-play screen-in">
      <div class="panel">
        <header class="topbar">
          <span class="kicker">Глава 5 · Тайна Дракона</span>
          <div class="dots">${dots}</div>
        </header>
        ${visual}
        <p class="story-text">${escapeHtml(slide.text)}</p>
        <div class="actions">${actions}</div>
      </div>
    </section>`;
    bindImageFallbacks(ctx.screen);
    if (!(isWand && transformed)) ctx.speech.say(slide.text, slide.voice);

    const listen = ctx.screen.querySelector('[data-action="listen"]');
    if (listen) {
      listen.onclick = () => {
        ctx.audio.play('click');
        ctx.speech.say(slide.text, slide.voice);
      };
    }
    const next = ctx.screen.querySelector('[data-action="next"]');
    if (next) {
      next.onclick = () => {
        ctx.audio.play('click');
        if (index < slides.length - 1) {
          index += 1;
          transformed = false;
          paint();
        }
      };
    }
    const wand = ctx.screen.querySelector('[data-action="wand"]');
    if (wand) wand.onclick = castSpell;
    const photo = ctx.screen.querySelector('[data-action="photo"]');
    if (photo) {
      photo.onclick = () => {
        ctx.audio.play('click');
        openPhoto();
      };
    }
    const replay = ctx.screen.querySelector('[data-action="replay"]');
    if (replay) {
      replay.onclick = () => {
        ctx.audio.play('magic');
        ctx.goto('prologue', 0);
      };
    }
  }

  function castSpell() {
    if (transformed) return;
    transformed = true;
    ctx.audio.play('harp');
    ctx.flash();
    ctx.fireworks();
    ctx.haptic('success');
    const morph = ctx.screen.querySelector('.morph');
    morph?.classList.add('show-mama');
    const text = ctx.screen.querySelector('.story-text');
    if (text) text.textContent = 'Чары растаяли. Это была Мама!';
    const caption = ctx.screen.querySelector('.ill figcaption');
    if (caption) caption.textContent = 'Мама свободна!';
    ctx.speech.say('Это Мама!');
    const actions = ctx.screen.querySelector('.actions');
    actions.innerHTML = `<button class="btn" type="button" data-action="next">Дальше ➔</button>`;
    actions.querySelector('[data-action="next"]').onclick = () => {
      ctx.audio.play('click');
      index += 1;
      transformed = false;
      paint();
    };
  }

  paint();
  const offDev = ctx.onDevComplete(() => {
    const slide = slides[index];
    if (slide.kind === 'wand' && !transformed) {
      castSpell();
      return;
    }
    if (index >= slides.length - 1) {
      openPhoto();
      return;
    }
    index += 1;
    transformed = false;
    paint();
  });

  return () => offDev();
}
