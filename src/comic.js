import { COMICS, ASSETS_CONFIG } from './config/assets.js';
import { bindImageFallbacks, escapeHtml, faceMarkup } from './ui.js';
import { mountPrologue } from './prologue.js';
import { mountForestStory } from './storybook.js';

export function mountComic(ctx, comicId) {
  if (comicId === 'c1') return mountPrologue(ctx);
  if (comicId === 'f1' || comicId === 'c2') return mountForestStory(ctx, comicId);
  const comic = COMICS[comicId];
  let index = 0;
  const timers = [];
  let stopSalute = () => {};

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

  function showIntros(ids, done) {
    if (!ids.length) {
      done();
      return;
    }
    const person = ASSETS_CONFIG.characters[ids[0]];
    const titleLine = person.title !== person.name
      ? `<p class="kicker">${escapeHtml(person.title)}</p>`
      : '';
    ctx.screen.innerHTML = `
      <section class="story">
        <div class="panel intro-panel">
          <p class="kicker">Новый герой</p>
          <div class="hero-medal" style="background:linear-gradient(160deg, ${person.colors[0]}, ${person.colors[1]})">${faceMarkup(person)}</div>
          ${titleLine}
          <h2>${escapeHtml(person.name)}</h2>
          <div class="actions">
            <button class="btn" type="button">Здравствуй!</button>
          </div>
        </div>
      </section>`;
    bindImageFallbacks(ctx.screen, person.emoji);
    ctx.say(`${person.title}. ${person.name}`);
    ctx.screen.querySelector('button').addEventListener('click', () => {
      ctx.play('bell');
      ctx.seen.add(ids[0]);
      showIntros(ids.slice(1), done);
    });
  }

  function paint() {
    clearSalute();
    const frame = comic.frames[index];
    const pending = (frame.introduce || []).filter((id) => !ctx.seen.has(id));
    if (pending.length) {
      showIntros(pending, paint);
      return;
    }
    (frame.join || []).forEach((id) => ctx.addCompanion(id));
    const card = ASSETS_CONFIG.illustrations[frame.ill];
    const voiceUrl = frame.voiceFile ? ASSETS_CONFIG.voices[frame.voiceFile] : null;
    const dots = comic.frames.map((_, dot) => `<i class="${dot === index ? 'on' : ''}"></i>`).join('');
    const picture = card?.image
      ? `<img class="book-img" src="${escapeHtml(card.image)}" alt="${escapeHtml(card.caption || '')}">`
      : '';
    const buttonClass = frame.action || frame.replay ? 'book-rescue' : 'book-next';
    ctx.screen.innerHTML = `
      <section class="book${frame.black ? ' is-night' : ''}">
        <div class="book-art">${picture}</div>
        <button class="book-hit" type="button" tabindex="-1" aria-hidden="true"></button>
        <p class="book-bubble is-high is-long" aria-live="polite"></p>
        <div class="book-dots" aria-hidden="true">${dots}</div>
        <div class="book-bar"><button class="${buttonClass}" type="button"></button></div>
      </section>`;
    const bubble = ctx.screen.querySelector('.book-bubble');
    bubble.textContent = frame.text;
    bubble.classList.add('is-in');
    const button = ctx.screen.querySelector('.book-bar button');
    const spoken = frame.voice || frame.text;
    ctx.say(spoken, voiceUrl || null);
    bindImageFallbacks(ctx.screen, card?.emoji || '✨');

    if (frame.fx === 'flash') ctx.whiteFlash();
    if (frame.fx === 'fireworks') {
      stopSalute = ctx.salute();
      ctx.fireworks();
    }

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
      return;
    }
    button.textContent = 'Дальше';
    button.addEventListener('click', advance);
  }

  function runAction(frame) {
    const button = ctx.screen.querySelector('.book-bar button');
    if (button) button.disabled = true;
    ctx.play(frame.action.sound || 'magic');
    if (frame.action.effect === 'rubble') {
      ctx.shake();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 22);
    } else if (frame.action.effect === 'kiss') {
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.38, 18);
      ctx.floatText(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.34, '💋');
    } else {
      ctx.flash();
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
  };
}
