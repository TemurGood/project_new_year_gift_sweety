import { FOREST_ART, FOREST_SCENES } from './config/forest.js';
import { prepareImage, replayBookImage } from './ui.js';

export function mountForestStory(ctx, sceneId) {
  const frames = FOREST_SCENES[sceneId];
  let index = Math.min(Math.max(ctx.startFrame || 0, 0), frames.length - 1);
  let line = 0;
  let started = false;
  let locked = false;
  let gate = false;
  let shellReady = false;
  const timers = [];

  function arm() {
    if (locked || gate || !ctx.alive()) return false;
    gate = true;
    window.queueMicrotask(() => {
      gate = false;
    });
    return true;
  }

  function later(fn, ms) {
    const id = window.setTimeout(() => {
      if (ctx.alive()) fn();
    }, ms);
    timers.push(id);
  }

  function clearTimers() {
    timers.forEach((id) => window.clearTimeout(id));
    timers.length = 0;
  }

  function weather(frame) {
    const layer = ctx.screen.querySelector('.book-atmo');
    const snow = frame.snow || 0;
    const motes = frame.motes || 0;
    for (let i = 0; i < snow + motes; i += 1) {
      const flake = document.createElement('i');
      const gold = i >= snow;
      flake.className = gold ? 'book-flake is-gold' : 'book-flake';
      if (!gold && Math.random() > 0.65) flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDuration = `${4.5 + Math.random() * 5}s`;
      flake.style.animationDelay = `${-Math.random() * 6}s`;
      flake.style.setProperty('--size', gold ? `${4 + Math.random() * 4}px` : `${5 + Math.random() * 8}px`);
      layer.appendChild(flake);
    }
  }

  function makeCast(className, src, alt) {
    const image = document.createElement('img');
    image.className = className;
    prepareImage(image, src, alt);
    return image;
  }

  function showSprite(frame) {
    const spec = frame.sprite;
    if (!spec || line < spec.at || ctx.screen.querySelector('.book-cast')) return;
    const image = document.createElement('img');
    image.className = `book-cast book-cast-${spec.place}`;
    prepareImage(image, spec.src, spec.alt);
    ctx.screen.querySelector('.book').appendChild(image);
  }

  function showBubble() {
    const frame = frames[index];
    const bubble = ctx.screen.querySelector('.book-bubble');
    bubble.textContent = frame.lines[line];
    bubble.classList.remove('is-in');
    void bubble.offsetWidth;
    bubble.classList.add('is-in');
    ctx.say(frame.lines[line]);
    ctx.setSlide(index, line);
    syncBar();
    showSprite(frame);
    if (frame.spellLine === line) {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(18);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 20);
    }
    if (frame.fx === 'sparkle' && line === 0) {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 18);
    }
    if (frame.fx === 'magic' && line === 0) {
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(18);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.38, 22);
    }
    if (frame.fx === 'ice' && line === 0) {
      ctx.play('whoosh');
      ctx.iceFlash();
      ctx.sparkle(12);
    }
    if (frame.fx === 'hit' && line === 0) {
      ctx.play('whoosh');
      ctx.shake();
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.46, 16);
    }
  }

  function syncBar() {
    const bar = ctx.screen.querySelector('.book-bar');
    const frame = frames[index];
    const lastLine = line >= frame.lines.length - 1;
    if (frame.action && lastLine) {
      bar.innerHTML = '<button class="book-rescue" type="button"></button>';
      const rescue = bar.querySelector('.book-rescue');
      rescue.textContent = frame.action;
      rescue.addEventListener('click', goOn);
      return;
    }
    bar.innerHTML = '';
  }

  function advance() {
    if (!arm()) return;
    const frame = frames[index];
    if (line < frame.lines.length - 1) {
      line += 1;
      showBubble();
      return;
    }
    if (frame.action || index >= frames.length - 1) return;
    locked = true;
    ctx.play('click');
    later(() => {
      index += 1;
      paint();
    }, 0);
  }

  function goOn() {
    if (!arm()) return;
    locked = true;
    ctx.play('magic');
    ctx.flash();
    ctx.sparkle(14);
    ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 16);
    later(() => {
      if (index >= frames.length - 1) ctx.gotoNext();
      else {
        locked = false;
        index += 1;
        paint();
      }
    }, 420);
  }

  function ensureBook() {
    if (shellReady) return;
    shellReady = true;
    ctx.screen.innerHTML = `
      <section class="book" data-mood="warm">
        <div class="book-art">
          <img class="book-img" alt="">
          <div class="book-atmo" aria-hidden="true"></div>
        </div>
        <button class="book-hit" type="button" tabindex="-1" aria-hidden="true"></button>
        <p class="book-bubble" aria-live="polite"></p>
        <div class="book-bar"></div>
      </section>`;
    ctx.screen.querySelector('.book-hit').addEventListener('click', advance);
  }

  function paint() {
    clearTimers();
    const frame = frames[index];
    if (started) line = 0;
    else {
      line = Math.min(Math.max(ctx.startLine || 0, 0), frame.lines.length - 1);
      started = true;
    }
    locked = false;
    ctx.setSlide(index, line);
    ensureBook();
    const book = ctx.screen.querySelector('.book');
    const image = book.querySelector('.book-img');
    book.querySelectorAll('.book-cast').forEach((node) => node.remove());
    book.querySelector('.book-atmo').replaceChildren();
    prepareImage(image, frame.image, frame.alt);
    replayBookImage(image);
    book.querySelector('.book-bubble').className = `book-bubble is-${frame.slot}`;
    weather(frame);
    showBubble();
    if (frame.keepKnight) {
      book.append(
        makeCast('book-cast book-cast-knight', FOREST_ART.knightRing, 'Мехринур с Кольцом Света'),
      );
    }
  }

  paint();

  return () => {
    clearTimers();
  };
}
