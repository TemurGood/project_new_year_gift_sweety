import { ASSETS_CONFIG, getCharacter } from '../config/assets.js';
import { bindImageFallbacks, escapeHtml, illustrationMarkup } from '../ui.js';

function panel({ kicker, dots, body, actions }) {
  const dotRow = dots
    ? `<div class="dots" aria-hidden="true">${dots.map((on) => `<i class="${on ? 'on' : ''}"></i>`).join('')}</div>`
    : '';
  return `<section class="story screen-in">
    <div class="panel">
      <header class="topbar">
        <span class="kicker">${escapeHtml(kicker)}</span>
        ${dotRow}
      </header>
      ${body}
      <div class="actions">${actions}</div>
    </div>
  </section>`;
}

export function mountTitle(ctx) {
  const heroine = getCharacter('mehrinur');
  const face = heroine.photo
    ? `<img src="${escapeHtml(heroine.photo)}" alt="${escapeHtml(heroine.displayName)}" data-fallback="${heroine.emoji}" />`
    : heroine.emoji;
  ctx.screen.innerHTML = `<section class="story screen-in">
    <div class="panel">
      <div class="title-wrap">
        <p class="title-kicker">Новогодняя сказка</p>
        <div class="hero-medal" style="--p1:${heroine.colors[0]};--p2:${heroine.colors[1]}">${face}</div>
        <h1>Принцесса-Рыцарь Мехринур</h1>
        <p class="subtitle">и Тайна Новогодней Луны</p>
        <span class="chip">для Мехринур</span>
        <button class="btn" type="button" data-action="start">✨ Начать сказку ✨</button>
      </div>
    </div>
  </section>`;
  bindImageFallbacks(ctx.screen);
  ctx.screen.querySelector('[data-action="start"]').onclick = () => {
    ctx.audio.unlock();
    ctx.audio.play('click');
    ctx.goto('prologue', 0);
  };
  return ctx.onDevComplete(() => ctx.goto('prologue', 0));
}

export function mountSlides(ctx, { kicker, slides, onDone }) {
  let index = Math.max(0, Math.min(ctx.slide || 0, slides.length - 1));

  function paint() {
    ctx.setSlide(index);
    const slide = slides[index];
    const label = slide.button || 'Дальше ➔';
    ctx.screen.innerHTML = panel({
      kicker,
      dots: slides.map((_, dot) => dot === index),
      body: `${illustrationMarkup(slide.ill)}<p class="story-text">${escapeHtml(slide.text)}</p>`,
      actions: `<button class="btn btn-ghost" type="button" data-action="listen">🔊 Послушать</button>
        <button class="btn" type="button" data-action="next">${escapeHtml(label)}</button>`,
    });
    bindImageFallbacks(ctx.screen);
    ctx.speech.say(slide.text, slide.voice);
    ctx.screen.querySelector('[data-action="listen"]').onclick = () => {
      ctx.audio.play('click');
      ctx.speech.say(slide.text, slide.voice);
    };
    ctx.screen.querySelector('[data-action="next"]').onclick = () => {
      ctx.audio.play('click');
      if (index >= slides.length - 1) onDone();
      else {
        index += 1;
        paint();
      }
    };
  }

  const off = ctx.onDevComplete(() => {
    if (index >= slides.length - 1) onDone();
    else {
      index += 1;
      paint();
    }
  });
  paint();
  return () => off();
}

export function mountCard(ctx, { kicker, ill, text, voice, button, onNext }) {
  ctx.screen.innerHTML = panel({
    kicker,
    body: `${illustrationMarkup(ill)}<p class="story-text">${escapeHtml(text)}</p>`,
    actions: `<button class="btn btn-ghost" type="button" data-action="listen">🔊 Послушать</button>
      <button class="btn" type="button" data-action="next">${escapeHtml(button)}</button>`,
  });
  bindImageFallbacks(ctx.screen);
  ctx.speech.say(text, voice);
  ctx.screen.querySelector('[data-action="listen"]').onclick = () => {
    ctx.audio.play('click');
    ctx.speech.say(text, voice);
  };
  ctx.screen.querySelector('[data-action="next"]').onclick = () => {
    ctx.audio.play('click');
    onNext();
  };
  const off = ctx.onDevComplete(onNext);
  return () => off();
}

export function mountPrologue(ctx) {
  return mountSlides(ctx, {
    kicker: 'Пролог',
    slides: ASSETS_CONFIG.story.prologue,
    onDone: () => ctx.goto('ch1-intro'),
  });
}

export function mountChapterIntro(ctx, key, next) {
  const chapter = ASSETS_CONFIG.story.chapters[key];
  return mountCard(ctx, {
    ...chapter,
    onNext: () => ctx.goto(next),
  });
}
