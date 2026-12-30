import { COMICS, ASSETS_CONFIG } from './config/assets.js';
import { bindImageFallbacks, prepareImage, replayBookImage } from './ui.js';
import { mountPrologue } from './prologue.js';
import { mountForestStory } from './storybook.js';
import { mountTitle } from './title.js';
import { closeHeroesScroll, openHeroesScroll } from './components/HeroesScrollModal.tsx';
import { closeTrailer } from './components/TrailerModal.tsx';

export function mountComic(ctx, comicId) {
  if (comicId === 'c0') return mountTitle(ctx);
  if (comicId === 'c1') return mountPrologue(ctx);
  if (comicId === 'f1' || comicId === 'c2') return mountForestStory(ctx, comicId);
  const comic = COMICS[comicId];
  let index = Math.min(Math.max(ctx.startFrame || 0, 0), comic.frames.length - 1);
  const timers = [];
  let stopSalute = () => {};
  let shellReady = false;

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      if (ctx.alive()) fn();
    }, ms);
    timers.push(id);
  }

  function clearSalute() {
    stopSalute();
    stopSalute = () => {};
  }

  function playFrameFx(frame) {
    if (frame.fx === 'flash') {
      ctx.whiteFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 16);
    }
    if (frame.fx === 'beast') {
      ctx.play('roar');
      ctx.shake();
      ctx.beastFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.46, 28);
    }
    if (frame.fx === 'human') {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(14);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 18);
    }
    if (frame.fx === 'sparkle') {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(18);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 20);
    }
    if (frame.fx === 'magic') {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.38, 22);
    }
    if (frame.fx === 'ice') {
      ctx.play('whoosh');
      ctx.shake();
      ctx.iceFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.36, 18);
    }
    if (frame.fx === 'boom') {
      ctx.play('roar');
      ctx.shake();
      ctx.whiteFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 30);
    }
    if (frame.fx === 'fireworks') {
      stopSalute = ctx.salute();
      ctx.fireworks();
      ctx.sparkle(12);
    }
    if (frame.fx === 'heart') {
      ctx.play('harp');
      ctx.flash();
      ctx.hearts(12);
      ctx.sparkle(10);
    }
    if (frame.fx === 'roar') {
      ctx.play('roar');
      ctx.shake();
      ctx.beastFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.44, 22);
    }
    if (frame.fx === 'fly') {
      ctx.play('whoosh');
      ctx.flash();
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 18);
    }
    if (frame.fx === 'hit') {
      ctx.play('whoosh');
      ctx.shake();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.46, 16);
    }
  }

  function advance() {
    const frame = comic.frames[index];
    if (frame.action || frame.replay || frame.menu) return;
    ctx.play('click');
    if (index >= comic.frames.length - 1) ctx.gotoNext();
    else {
      index += 1;
      paint();
    }
  }

  function ensureBook() {
    if (shellReady) return;
    shellReady = true;
    ctx.screen.innerHTML = `
      <section class="book">
        <div class="book-art"><img class="book-img" alt=""></div>
        <button class="book-hit" type="button" tabindex="-1" aria-hidden="true"></button>
        <p class="book-bubble is-high is-long" aria-live="polite"></p>
        <div class="book-bar"></div>
      </section>`;
    ctx.screen.querySelector('.book-hit').addEventListener('click', advance);
  }

  function paint() {
    clearSalute();
    const frame = comic.frames[index];
    ctx.setSlide(index);
    const card = ASSETS_CONFIG.illustrations[frame.ill];
    const voiceUrl = frame.voiceFile ? ASSETS_CONFIG.voices[frame.voiceFile] : null;
    const buttonClass = frame.action || frame.replay || frame.menu ? 'book-rescue' : 'book-next';
    ensureBook();
    const book = ctx.screen.querySelector('.book');
    const art = book.querySelector('.book-art');
    let image = art.querySelector('.book-img');
    book.classList.toggle('is-night', Boolean(frame.black));
    if (card?.image) {
      if (!image) {
        image = document.createElement('img');
        image.className = 'book-img';
        art.prepend(image);
      }
      image.hidden = false;
      prepareImage(image, card.image, card.caption || '');
      replayBookImage(image);
    } else if (image) {
      image.hidden = true;
      image.removeAttribute('src');
    }
    const bubble = book.querySelector('.book-bubble');
    const text = frame.text || '';
    bubble.textContent = text;
    bubble.classList.remove('is-in');
    bubble.classList.toggle('is-empty', !text);
    void bubble.offsetWidth;
    if (text) bubble.classList.add('is-in');
    const bar = book.querySelector('.book-bar');
    bar.classList.toggle('is-menu', Boolean(frame.menu));
    if (frame.menu) {
      bar.innerHTML = `
        <button class="book-rescue" type="button">👑 Наши Герои 👑</button>
        <button class="book-rescue" type="button">🎬 Кино про Мехринур 🎬</button>
        <button class="book-rescue" type="button">❤️ Сыграть в сказку ещё раз ❤️</button>`;
    } else {
      bar.innerHTML = frame.action || frame.replay ? `<button class="${buttonClass}" type="button"></button>` : '';
    }
    const button = bar.querySelector('button');
    const spoken = frame.voice || text;
    if (spoken) ctx.say(spoken, voiceUrl || null);
    bindImageFallbacks(ctx.screen, card?.emoji || '✨');

    playFrameFx(frame);

    if (frame.action) {
      button.textContent = frame.action.label;
      button.addEventListener('click', () => runAction(frame));
      return;
    }
    if (frame.replay) {
      button.textContent = '❤️❤️ Конец! ❤️❤️';
      button.addEventListener('click', () => {
        ctx.play('magic');
        index += 1;
        paint();
      });
      return;
    }
    if (frame.menu) {
      const [first, second, restart] = bar.querySelectorAll('button');
      first.addEventListener('click', () => {
        openHeroesScroll({
          host: ctx.stage,
          playSfx: (name) => ctx.sfx(name),
        });
      });
      second.addEventListener('click', () => {
        ctx.openTrailer();
      });
      restart.addEventListener('click', () => {
        ctx.play('magic');
        ctx.goto('c1');
      });
    }
  }

  function runAction(frame) {
    const button = ctx.screen.querySelector('.book-bar button');
    if (button) button.disabled = true;
    ctx.play(frame.action.sound || 'magic');
    if (frame.action.effect === 'rubble') {
      ctx.shake();
      ctx.whiteFlash();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 28);
    } else if (frame.action.effect === 'kiss') {
      ctx.sfx('sfx_kiss');
      ctx.flash();
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.38, 22);
      ctx.floatText(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.34, '❤️');
    } else if (frame.action.effect === 'fly') {
      ctx.flash();
      ctx.sparkle(18);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.46, 20);
    } else {
      ctx.flash();
      ctx.sparkle(12);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 16);
    }
    const wait = frame.action.effect === 'rubble' || frame.action.effect === 'kiss' ? 900 : 460;
    later(() => {
      if (frame.action.then === 'frame') {
        index += 1;
        paint();
        return;
      }
      ctx.gotoNext();
    }, wait);
  }

  paint();

  return () => {
    timers.forEach((id) => window.clearTimeout(id));
    clearSalute();
    closeHeroesScroll();
    closeTrailer();
  };
}
