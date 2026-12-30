import { COMICS } from './config/assets.js';
import { prepareImage, replayBookImage } from './ui.js';

const SNOW = {
  storm: 22,
  warm: 0,
  frost: 0,
  ice: 0,
  alone: 0,
  window: 0,
  chest: 0,
  ready: 0,
};

const MOTES = {
  warm: 14,
  frost: 10,
  ice: 10,
  alone: 9,
  window: 9,
  chest: 12,
  ready: 8,
};

export function mountPrologue(ctx) {
  const frames = COMICS.c1.frames;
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

  function artNode() {
    return ctx.screen.querySelector('.book-art');
  }

  function spawnWeather(frame) {
    const layer = ctx.screen.querySelector('.book-atmo');
    const snow = SNOW[frame.mood] || 0;
    const motes = MOTES[frame.mood] || 0;
    for (let i = 0; i < snow; i += 1) {
      const flake = document.createElement('i');
      const glyph = Math.random() > 0.62;
      flake.className = 'book-flake';
      if (glyph) flake.textContent = '❄';
      flake.style.left = `${Math.random() * 100}%`;
      flake.style.animationDuration = `${4.2 + Math.random() * 5.5}s`;
      flake.style.animationDelay = `${-Math.random() * 7}s`;
      flake.style.setProperty('--size', glyph ? `${12 + Math.random() * 10}px` : `${4 + Math.random() * 4}px`);
      flake.style.opacity = String(0.45 + Math.random() * 0.5);
      layer.appendChild(flake);
    }
    for (let i = 0; i < motes; i += 1) {
      const mote = document.createElement('i');
      mote.className = 'book-flake is-gold';
      mote.style.left = `${Math.random() * 100}%`;
      mote.style.animationDuration = `${5 + Math.random() * 6}s`;
      mote.style.animationDelay = `${-Math.random() * 7}s`;
      mote.style.setProperty('--size', `${4 + Math.random() * 5}px`);
      layer.appendChild(mote);
    }
  }

  function burstSparks(colors, count, top = 8, spread = 42) {
    const layer = ctx.screen.querySelector('.book-sparks');
    if (!layer) return;
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement('i');
      bit.className = 'book-spark';
      bit.style.left = `${18 + Math.random() * 64}%`;
      bit.style.top = `${top + Math.random() * spread}%`;
      bit.style.background = colors[i % colors.length];
      bit.style.setProperty('--dx', `${(Math.random() - 0.5) * 90}px`);
      bit.style.setProperty('--dy', `${16 + Math.random() * 80}px`);
      bit.addEventListener('animationend', () => bit.remove());
      layer.appendChild(bit);
    }
  }

  function stormHit() {
    const art = artNode();
    if (!art) return;
    art.classList.remove('is-rumble');
    void art.offsetWidth;
    art.classList.add('is-rumble');
    burstSparks(['#ffe08a', '#ffffff', '#d7c4ff', '#9fd6ff'], 16, 4, 36);
    ctx.play('whoosh');
  }

  function frostBurst(count = 18) {
    burstSparks(['#f4fbff', '#ffffff', '#b9ecff', '#d7e6ff'], count, 18, 48);
  }

  function bloom(className) {
    const art = artNode();
    if (!art) return;
    const flash = document.createElement('div');
    flash.className = className;
    art.appendChild(flash);
    flash.addEventListener('animationend', () => flash.remove());
  }

  function frameLines(frame) {
    return frame.lines?.length ? frame.lines : [''];
  }

  function showBubble() {
    const frame = frames[index];
    const lines = frameLines(frame);
    const text = lines[line] || '';
    const bubble = ctx.screen.querySelector('.book-bubble');
    bubble.textContent = text;
    bubble.classList.toggle('is-empty', !text);
    bubble.classList.remove('is-in');
    void bubble.offsetWidth;
    if (text) bubble.classList.add('is-in');
    if (text) ctx.say(text);
    ctx.setSlide(index, line);
    syncBar();
  }

  function syncBar() {
    const bar = ctx.screen.querySelector('.book-bar');
    const frame = frames[index];
    const lines = frameLines(frame);
    const lastLine = line >= lines.length - 1;
    if (frame.action && lastLine) {
      bar.innerHTML = '<button class="book-rescue" type="button"></button>';
      const rescue = bar.querySelector('.book-rescue');
      rescue.textContent = frame.action;
      rescue.addEventListener('click', goOn);
      return;
    }
    bar.innerHTML = '';
  }

  function enterFx(frame) {
    if (frame.mood === 'frost') frostBurst(16);
    if (frame.mood === 'ice') {
      bloom('book-iceflash');
      ctx.shake();
      ctx.play('whoosh');
    }
    if (frame.mood === 'chest' || frame.mood === 'ready') {
      bloom('book-readyflash');
      ctx.play('magic');
      ctx.sparkle(14);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.42, 16);
    }
    if (frame.mood === 'warm' && index === 0) {
      ctx.sparkle(12);
    }
    if (frame.mood === 'warm' && index === 1) {
      ctx.play('bell');
      ctx.sparkle(16);
      ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 16);
    }
    if (frame.mood === 'alone') {
      ctx.play('roar');
      ctx.shake();
      ctx.beastFlash();
    }
    if (frame.mood === 'window') {
      ctx.play('whoosh');
    }
  }

  function advance() {
    if (!arm()) return;
    const frame = frames[index];
    const lines = frameLines(frame);
    if (frame.mood === 'storm') stormHit();
    if (line < lines.length - 1) {
      line += 1;
      showBubble();
      if (frame.mood === 'frost') frostBurst(20);
      return;
    }
    if (frame.action) return;
    locked = true;
    if (frame.mood !== 'storm') ctx.play('click');
    const wait = frame.mood === 'storm' ? 480 : 0;
    later(() => {
      if (index >= frames.length - 1) ctx.gotoNext();
      else {
        index += 1;
        paint();
      }
    }, wait);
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
      <section class="book">
        <div class="book-art">
          <img class="book-img" alt="">
          <div class="book-atmo" aria-hidden="true"></div>
          <div class="book-flicker" aria-hidden="true"></div>
          <div class="book-window" aria-hidden="true"></div>
          <div class="book-sparks" aria-hidden="true"></div>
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
      line = Math.min(Math.max(ctx.startLine || 0, 0), frameLines(frame).length - 1);
      started = true;
    }
    locked = false;
    ctx.setSlide(index, line);
    ensureBook();
    const book = ctx.screen.querySelector('.book');
    const art = book.querySelector('.book-art');
    const image = book.querySelector('.book-img');
    book.dataset.mood = frame.mood;
    art.classList.remove('is-rumble');
    book.querySelector('.book-atmo').replaceChildren();
    book.querySelector('.book-sparks').replaceChildren();
    art.querySelectorAll('.book-iceflash, .book-readyflash').forEach((node) => node.remove());
    prepareImage(image, frame.image, frame.alt);
    replayBookImage(image);
    book.querySelector('.book-bubble').className = `book-bubble is-${frame.slot}`;
    spawnWeather(frame);
    showBubble();
    enterFx(frame);
  }

  paint();

  return () => {
    clearTimers();
  };
}
