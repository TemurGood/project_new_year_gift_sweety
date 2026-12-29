import { COMICS, ASSETS_CONFIG } from './config/assets.js';
import { bindImageFallbacks, escapeHtml } from './ui.js';
import { mountPrologue } from './prologue.js';
import { mountForestStory } from './storybook.js';

export function mountComic(ctx, comicId) {
  if (comicId === 'c1') return mountPrologue(ctx);
  if (comicId === 'f1' || comicId === 'c2') return mountForestStory(ctx, comicId);
  const comic = COMICS[comicId];
  let index = Math.min(Math.max(ctx.startFrame || 0, 0), comic.frames.length - 1);
  const timers = [];
  let stopSalute = () => {};
  let stopSmoke = () => {};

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

  function clearSmoke() {
    stopSmoke();
    stopSmoke = () => {};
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
    if (frame.fx === 'smoke') {
      const art = ctx.screen.querySelector('.book-art');
      const veil = document.createElement('div');
      veil.className = 'smoke-veil';
      art?.appendChild(veil);
      stopSmoke = () => veil.remove();
      ctx.play('whoosh');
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

  function paint() {
    clearSalute();
    clearSmoke();
    const frame = comic.frames[index];
    ctx.setSlide(index);
    const card = ASSETS_CONFIG.illustrations[frame.ill];
    const voiceUrl = frame.voiceFile ? ASSETS_CONFIG.voices[frame.voiceFile] : null;
    const picture = card?.image
      ? `<img class="book-img" src="${escapeHtml(card.image)}" alt="${escapeHtml(card.caption || '')}">`
      : '';
    const buttonClass = frame.action || frame.replay ? 'book-rescue' : 'book-next';
    ctx.screen.innerHTML = `
      <section class="book${frame.black ? ' is-night' : ''}">
        <div class="book-art">${picture}</div>
        <button class="book-hit" type="button" tabindex="-1" aria-hidden="true"></button>
        <p class="book-bubble is-high is-long" aria-live="polite"></p>
        <div class="book-bar">${frame.action || frame.replay ? `<button class="${buttonClass}" type="button"></button>` : ''}</div>
      </section>`;
    const bubble = ctx.screen.querySelector('.book-bubble');
    const text = frame.text || '';
    bubble.textContent = text;
    bubble.classList.toggle('is-empty', !text);
    if (text) bubble.classList.add('is-in');
    const button = ctx.screen.querySelector('.book-bar button');
    const spoken = frame.voice || text;
    if (spoken) ctx.say(spoken, voiceUrl || null);
    bindImageFallbacks(ctx.screen, card?.emoji || '✨');

    playFrameFx(frame);

    const advance = () => {
      if (frame.action || frame.replay) return;
      ctx.play('click');
      if (index >= comic.frames.length - 1) ctx.gotoNext();
      else {
        index += 1;
        paint();
      }
    };
    ctx.screen.querySelector('.book-hit').addEventListener('click', advance);

    if (frame.action) {
      button.textContent = frame.action.label;
      button.addEventListener('click', () => runAction(frame));
      return;
    }
    if (frame.replay) {
      button.textContent = '🔄 Сыграть сказку ещё раз';
      button.addEventListener('click', () => {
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
      ctx.flash();
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.38, 22);
      ctx.floatText(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.34, '💋');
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
    clearSmoke();
  };
}
