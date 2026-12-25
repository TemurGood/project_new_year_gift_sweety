import { COMICS } from './config/assets.js';

const SNOW = {
  storm: 22,
  warm: 0,
  frost: 28,
  ice: 26,
  alone: 16,
  window: 14,
  chest: 10,
  ready: 12,
};

const MOTES = {
  warm: 14,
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
  }

  function syncBar() {
    const bar = ctx.screen.querySelector('.book-bar');
    const lastLine = line >= frames[index].lines.length - 1;
    const lastPage = index === frames.length - 1 && lastLine;
    bar.innerHTML = lastPage
      ? '<button class="book-rescue" type="button">⚔️ Спасти Тётю Ферузу!</button>'
      : '<button class="book-next" type="button">Дальше</button>';
    const next = bar.querySelector('.book-next');
    if (next) next.addEventListener('click', advance);
    const rescueButton = bar.querySelector('.book-rescue');
    if (rescueButton) rescueButton.addEventListener('click', rescue);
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
    }
  }

  function advance() {
    if (!arm()) return;
    const frame = frames[index];
    if (frame.mood === 'storm') stormHit();
    if (line < frame.lines.length - 1) {
      line += 1;
      showBubble();
      if (frame.mood === 'frost') frostBurst(20);
      return;
    }
    if (index >= frames.length - 1) return;
    locked = true;
    if (frame.mood !== 'storm') ctx.play('click');
    const wait = frame.mood === 'storm' ? 480 : 0;
    later(() => {
      index += 1;
      paint();
    }, wait);
  }

  function rescue() {
    if (!arm()) return;
    locked = true;
    ctx.play('magic');
    ctx.whiteFlash();
    later(() => ctx.gotoNext(), 520);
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
    const dots = frames.map((_, dot) => `<i class="${dot === index ? 'on' : ''}"></i>`).join('');
    ctx.screen.innerHTML = `
      <section class="book" data-mood="${frame.mood}">
        <div class="book-art">
          <img class="book-img" alt="">
          <div class="book-atmo" aria-hidden="true"></div>
          <div class="book-flicker" aria-hidden="true"></div>
          <div class="book-window" aria-hidden="true"></div>
          <div class="book-sparks" aria-hidden="true"></div>
        </div>
        <button class="book-hit" type="button" tabindex="-1" aria-hidden="true"></button>
        <p class="book-bubble is-${frame.slot}" aria-live="polite"></p>
        <div class="book-dots" aria-hidden="true">${dots}</div>
        <div class="book-bar"></div>
      </section>`;
    const image = ctx.screen.querySelector('.book-img');
    image.src = frame.image;
    image.alt = frame.alt;
    spawnWeather(frame);
    showBubble();
    enterFx(frame);
    ctx.screen.querySelector('.book-hit').addEventListener('click', advance);
  }

  paint();

  return () => {
    clearTimers();
  };
}
