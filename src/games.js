import { FOREST_ART, MINION_SPRITES } from './config/forest.js';
import { decorateImages, prepareImage } from './ui.js';

function rafLoop(step) {
  let frame = 0;
  let last = performance.now();
  let running = true;
  function tick(now) {
    if (!running) return;
    const dt = Math.min(0.034, (now - last) / 1000);
    last = now;
    step(dt);
    frame = requestAnimationFrame(tick);
  }
  frame = requestAnimationFrame(tick);
  return () => {
    running = false;
    cancelAnimationFrame(frame);
  };
}

function popAt(ctx, element, count = 18, glyph = '✨') {
  const box = element.getBoundingClientRect();
  const stage = ctx.stage.getBoundingClientRect();
  const x = box.left - stage.left + box.width / 2;
  const y = box.top - stage.top + box.height / 2;
  ctx.burst(x, y, count);
  if (glyph) ctx.floatText(x, y - 14, glyph);
  return { x, y };
}

function canvasPoint(ctx, canvas, x, y) {
  const box = canvas.getBoundingClientRect();
  const stage = ctx.stage.getBoundingClientRect();
  return {
    x: box.left - stage.left + x,
    y: box.top - stage.top + y,
  };
}

function session(ctx) {
  const stops = [];
  let done = false;
  const api = {
    add(fn) {
      stops.push(fn);
    },
    finish() {
      if (done || !ctx.alive()) return;
      done = true;
      ctx.sfx('sfx_win');
      ctx.play('fanfare');
      ctx.flash();
      ctx.sparkle(18);
      ctx.fireworks();
      const id = window.setTimeout(() => {
        if (ctx.alive()) ctx.gotoNext();
      }, 1100);
      stops.push(() => window.clearTimeout(id));
    },
    stop() {
      stops.forEach((fn) => fn());
    },
  };
  const onDev = () => api.finish();
  ctx.screen.addEventListener('dev-finish', onDev);
  stops.push(() => ctx.screen.removeEventListener('dev-finish', onDev));
  return api;
}

function mountPigs(ctx) {
  const play = session(ctx);
  const spots = [
    [14, 32], [82, 28], [10, 50], [86, 48],
    [16, 68], [78, 66], [34, 78],
  ];
  const deck = [...MINION_SPRITES].sort(() => Math.random() - 0.5);
  ctx.screen.innerHTML = `
    <section class="forest-game">
      <img class="forest-bg" src="${FOREST_ART.mini}" alt="Тётя Феруза в лесу ждёт помощи">
      <div class="forest-arena"></div>
      <p class="forest-hint is-top">Тапай по миньонам, чтобы победить!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  let left = spots.length;
  spots.forEach(([x, y], index) => {
    const minion = document.createElement('button');
    minion.type = 'button';
    minion.className = 'forest-minion';
    minion.style.left = `${x}%`;
    minion.style.top = `${y}%`;
    minion.style.animationDelay = `${index * 0.08}s`;
    minion.setAttribute('aria-label', 'Миньон');
    const sprite = document.createElement('img');
    sprite.src = deck[index % deck.length];
    sprite.alt = '';
    minion.append(sprite);
    minion.addEventListener('click', () => {
      if (minion.disabled) return;
      minion.disabled = true;
      minion.classList.add('gone');
      ctx.sfx('sfx_sword', { vary: true });
      ctx.play('pop');
      popAt(ctx, minion, 20);
      ctx.shake();
      left -= 1;
      if (!left) {
        ctx.play('magic');
        ctx.flash();
        play.finish();
      }
    });
    arena.append(minion);
  });
  return play.stop;
}

function loadArt(src) {
  const image = new Image();
  image.decoding = 'async';
  image.src = src;
  return image;
}

function artReady(image) {
  return image.complete && image.naturalWidth > 0;
}

function drawFlightMagic(context, cx, feet, radius, clock, phase) {
  const pulse = 1 + Math.sin(clock * 3.4 + phase) * 0.07;
  context.save();
  const glow = context.createRadialGradient(cx, feet, 2, cx, feet, radius * 1.35);
  glow.addColorStop(0, 'rgba(255, 236, 170, 0.55)');
  glow.addColorStop(0.55, 'rgba(255, 196, 80, 0.18)');
  glow.addColorStop(1, 'rgba(255, 196, 80, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.ellipse(cx, feet + 2, radius * 1.25 * pulse, radius * 0.42 * pulse, 0, 0, Math.PI * 2);
  context.fill();
  context.shadowColor = '#ffe7a0';
  context.shadowBlur = 14;
  for (let ring = 0; ring < 3; ring += 1) {
    const spin = clock * (ring % 2 === 0 ? 1.1 : -0.8) + phase;
    context.beginPath();
    context.ellipse(
      cx,
      feet + 3,
      radius * pulse * (1 - ring * 0.16),
      radius * 0.28 * pulse * (1 - ring * 0.12),
      0,
      spin,
      spin + Math.PI * 1.55,
    );
    context.strokeStyle = ring === 0 ? 'rgba(255, 244, 196, 0.95)' : 'rgba(255, 206, 92, 0.8)';
    context.lineWidth = ring === 0 ? 3.2 : 2;
    context.stroke();
  }
  context.restore();
}

function drawFlightSparks(context, cx, cy, spread, clock, phase) {
  context.save();
  for (let i = 0; i < 7; i += 1) {
    const t = clock * 1.6 + phase + i * 0.9;
    const x = cx + Math.cos(t) * spread * (0.45 + (i % 3) * 0.18);
    const y = cy + Math.sin(t * 1.3) * spread * 0.55 - ((clock * 18 + i * 11) % 28);
    const size = 1.4 + (i % 3);
    context.globalAlpha = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2));
    context.fillStyle = i % 2 === 0 ? '#fff6d2' : '#ffd978';
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function mountRunner(ctx) {
  const play = session(ctx);
  const pictures = {
    road: loadArt(FOREST_ART.flight),
    mehr: loadArt(FOREST_ART.knightRing),
    jedi: loadArt(FOREST_ART.jedi),
    log: loadArt(FOREST_ART.log),
    snow: loadArt(FOREST_ART.snowdrift),
  };
  ctx.screen.innerHTML = `
    <section class="forest-game flight-game">
      <canvas class="flight-world"></canvas>
      <div class="meter" aria-hidden="true"><i></i></div>
      <p class="forest-hint is-top">Нажми 👆, чтобы парить!</p>
    </section>`;
  const view = {
    root: ctx.screen.querySelector('.flight-game'),
    hint: ctx.screen.querySelector('.forest-hint'),
    meter: ctx.screen.querySelector('.meter i'),
  };
  const canvas = ctx.screen.querySelector('.flight-world');
  const context = canvas.getContext('2d');
  const state = {
    y: 0,
    vy: 0,
    ready: false,
    progress: 0,
    stalled: false,
    obstacles: [],
    spawn: 0.25,
    clock: 0,
    holding: false,
  };

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!state.ready && rect.height > 0) {
      state.y = rect.height * 0.86;
      state.ready = true;
    }
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  play.add(() => observer.disconnect());

  const press = () => {
    if (!state.ready || state.progress >= 1) return;
    if (state.stalled) {
      state.stalled = false;
      state.holding = true;
      state.vy = -640;
      ctx.sfx('sfx_fly', { vary: true });
      ctx.play('whoosh');
      const point = canvasPoint(ctx, canvas, canvas.clientWidth * 0.22, state.y);
      ctx.burst(point.x, point.y, 16);
      ctx.sparkle(10);
      return;
    }
    if (state.holding) return;
    state.holding = true;
    ctx.sfx('sfx_fly', { vary: true });
    ctx.play('whoosh');
  };
  const release = () => {
    state.holding = false;
  };
  view.root.addEventListener('pointerdown', press);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  play.add(() => {
    view.root.removeEventListener('pointerdown', press);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
  });

  function spriteBox(image, height) {
    const aspect = artReady(image) ? image.naturalWidth / image.naturalHeight : 1.6;
    return { w: height * aspect, h: height };
  }

  function drawSprite(image, x, feet, box) {
    if (!artReady(image)) return;
    context.drawImage(image, x, feet - box.h, box.w, box.h);
  }

  const stopRun = rafLoop((dt) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 2 || height < 2 || state.progress >= 1) return;
    const cruise = height * 0.86;
    const hover = cruise - height * 0.1;
    const ground = height * 0.92;
    if (!state.stalled) {
      state.clock += dt;
      state.progress = Math.min(1, state.progress + dt / 20);
      view.meter.style.width = `${state.progress * 100}%`;
      if (state.holding) {
        state.vy += (state.y > hover ? -720 : 180) * dt;
        state.vy *= 0.9;
      } else {
        state.vy += 1750 * dt;
      }
      state.y += state.vy * dt;
      if (state.holding && state.y < hover) {
        state.y += (hover - state.y) * Math.min(1, dt * 8);
        state.vy *= 0.5;
      }
      if (!state.holding && state.y > cruise) {
        state.y = cruise;
        state.vy = 0;
      }
    }
    const bob = state.stalled ? 0 : Math.sin(state.clock * 3.2) * 3;
    const feet = state.y + bob;
    const mehrH = height * 0.17;
    const jediH = mehrH * 1.44;
    const mehr = spriteBox(pictures.mehr, mehrH);
    const jedi = spriteBox(pictures.jedi, jediH);
    const pairX = width * 0.1;
    const jediX = pairX;
    const mehrX = pairX + jedi.w * 0.42;
    const pairLeft = jediX + jedi.w * 0.16;
    const pairRight = mehrX + mehr.w * 0.78;
    const pair = { x: pairLeft, w: pairRight - pairLeft };

    if (!state.stalled) {
      state.spawn -= dt;
      if (state.spawn <= 0) {
        const kind = state.obstacles.length % 2 === 0 ? 'log' : 'snow';
        const image = pictures[kind];
        const box = spriteBox(image, height * (kind === 'log' ? 0.09 : 0.1));
        box.w *= 0.62;
        state.obstacles.push({ kind, x: width + 24, w: box.w, h: box.h });
        state.spawn = 3.2 + Math.random() * 1.1;
      }
      state.obstacles.forEach((item) => {
        item.x -= 210 * dt;
        const top = ground - item.h;
        const overlapX = item.x < pair.x + pair.w && item.x + item.w > pair.x;
        const low = feet > top + item.h * 0.12;
        if (overlapX && low && !state.holding) {
          state.stalled = true;
          state.holding = false;
          ctx.play('nudge');
          ctx.shake();
          const hit = canvasPoint(ctx, canvas, pair.x + pair.w * 0.5, feet);
          ctx.burst(hit.x, hit.y, 18);
          ctx.floatText(hit.x, hit.y - 18, '💥');
        }
      });
      state.obstacles = state.obstacles.filter((item) => item.x + item.w > -20);
    }

    context.clearRect(0, 0, width, height);
    const road = pictures.road;
    if (artReady(road)) {
      const drawH = height;
      const drawW = drawH * (road.naturalWidth / road.naturalHeight);
      const maxScroll = Math.max(0, drawW - width);
      context.drawImage(road, -maxScroll * state.progress, 0, drawW, drawH);
    } else {
      context.fillStyle = '#d7e4f4';
      context.fillRect(0, 0, width, height);
    }
    state.obstacles.forEach((item) => {
      drawSprite(pictures[item.kind], item.x, ground, { w: item.w, h: item.h });
    });
    const jediCx = jediX + jedi.w * 0.58;
    const mehrCx = mehrX + mehr.w * 0.52;
    drawFlightMagic(context, jediCx, feet, jedi.w * 0.34, state.clock, 0);
    drawFlightMagic(context, mehrCx, feet, mehr.w * 0.4, state.clock, 1.4);
    drawSprite(pictures.jedi, jediX, feet, jedi);
    drawSprite(pictures.mehr, mehrX, feet, mehr);
    drawFlightSparks(context, jediCx, feet - jedi.h * 0.42, jedi.w * 0.42, state.clock, 0.4);
    drawFlightSparks(context, mehrCx, feet - mehr.h * 0.42, mehr.w * 0.46, state.clock, 2.1);
    if (state.progress >= 1) {
      view.hint.textContent = 'Богатейшее королевство!';
      play.finish();
      stopRun();
    }
  });
  play.add(stopRun);
  return play.stop;
}

function mountCrystals(ctx) {
  const play = session(ctx);
  const spots = [
    [16, 20], [50, 16], [82, 22],
    [12, 42], [86, 40],
    [18, 60], [80, 62],
    [30, 74], [68, 76],
  ];
  const deck = [...MINION_SPRITES, '/assets/sprites/enemy_archminion_kamikaze.png'].sort(() => Math.random() - 0.5);
  ctx.screen.innerHTML = `
    <section class="forest-game cave-game">
      <img class="forest-bg" src="/assets/illustrations/Cave_Game_Fight.jpg" alt="Бой с миньонами в ледяной пещере">
      <div class="forest-arena"></div>
      <p class="forest-hint is-top">Тапни по миньонам, чтобы победить!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  let left = spots.length;
  spots.forEach(([x, y], index) => {
    const minion = document.createElement('button');
    minion.type = 'button';
    minion.className = 'forest-minion';
    minion.style.left = `${x}%`;
    minion.style.top = `${y}%`;
    minion.style.animationDelay = `${index * 0.08}s`;
    minion.setAttribute('aria-label', 'Миньон');
    const sprite = document.createElement('img');
    sprite.src = deck[index % deck.length];
    sprite.alt = '';
    minion.append(sprite);
    minion.addEventListener('click', () => {
      if (minion.disabled) return;
      minion.disabled = true;
      minion.classList.add('gone');
      ctx.sfx('sfx_sword', { vary: true });
      ctx.play('pop');
      popAt(ctx, minion, 20, '💥');
      ctx.shake();
      left -= 1;
      if (!left) {
        ctx.flash();
        play.finish();
      }
    });
    arena.append(minion);
  });
  return play.stop;
}

function mountLocks(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game chain-game">
      <img class="forest-bg" src="/assets/illustrations/Cave_Game_Break_Chains.jpg" alt="Защитник в цепях">
      <div class="chain-board">
        <div class="lock-row"></div>
        <div class="key-row"></div>
      </div>
      <p class="forest-hint is-top">Разруби все цепи, подобрав пару по цвету!</p>
    </section>`;
  const colors = [
    { id: 'red', name: 'Красный', color: '#e23d4a' },
    { id: 'blue', name: 'Синий', color: '#3d7eff' },
    { id: 'gold', name: 'Золотой', color: '#f0c14a' },
  ];
  const locks = ctx.screen.querySelector('.lock-row');
  const keys = ctx.screen.querySelector('.key-row');
  const lockEls = {};
  const keyEls = {};
  colors.forEach((item) => {
    const lock = document.createElement('button');
    lock.type = 'button';
    lock.className = 'lock';
    lock.dataset.color = item.id;
    lock.style.setProperty('--c', item.color);
    lock.textContent = '🔗';
    lock.setAttribute('aria-label', `${item.name} цепь`);
    locks.append(lock);
    lockEls[item.id] = lock;
  });
  let open = 0;
  let picked = null;
  const shuffled = [...colors].sort(() => Math.random() - 0.5);
  shuffled.forEach((item) => {
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key';
    key.dataset.color = item.id;
    key.style.setProperty('--c', item.color);
    key.textContent = '⚔️';
    key.setAttribute('aria-label', `${item.name} меч`);
    keys.append(key);
    keyEls[item.id] = key;
  });

  function clearPick() {
    if (!picked) return;
    picked.classList.remove('is-picked');
    picked = null;
  }

  function nudge(node) {
    node.classList.remove('wobble');
    void node.offsetWidth;
    node.classList.add('wobble');
    ctx.play('nudge');
  }

  function unlock(id) {
    const lock = lockEls[id];
    const key = keyEls[id];
    if (!lock || lock.dataset.open === '1') return;
    lock.dataset.open = '1';
    lock.textContent = '✨';
    lock.classList.add('open');
    lock.disabled = true;
    key.disabled = true;
    key.classList.add('gone');
    ctx.sfx('sfx_chain', { vary: true });
    ctx.play('bell');
    popAt(ctx, lock, 18);
    ctx.flash();
    open += 1;
    if (open === 3) play.finish();
  }

  function choose(node) {
    if (node.disabled || node.dataset.open === '1') return;
    if (!picked) {
      picked = node;
      node.classList.add('is-picked');
      ctx.play('click');
      return;
    }
    if (picked === node) {
      clearPick();
      return;
    }
    const sameColor = picked.dataset.color === node.dataset.color;
    const pair = picked.classList.contains('lock') !== node.classList.contains('lock');
    if (sameColor && pair) {
      const id = node.dataset.color;
      clearPick();
      unlock(id);
      return;
    }
    nudge(node);
    clearPick();
  }

  [...Object.values(lockEls), ...Object.values(keyEls)].forEach((node) => {
    node.addEventListener('click', () => choose(node));
  });
  return play.stop;
}

function mountMage(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game mage-game">
      <img class="forest-bg" src="/assets/illustrations/Mage_game_fight.jpg" alt="Мехринур против Главного Мага">
      <div class="mage-board">
        <p class="star-count"></p>
        <div class="choice-row"></div>
      </div>
      <p class="forest-hint is-top">Маг использует все силы — его можно победить только знаниями…\nСколько звёзд показывает Маг?</p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const rounds = [3, 5, 2];
  let round = 0;
  const stars = ctx.screen.querySelector('.star-count');
  const row = ctx.screen.querySelector('.choice-row');
  let locked = false;

  function optionsFor(answer) {
    const bag = new Set([answer]);
    const pool = [1, 2, 3, 4, 5].filter((value) => value !== answer);
    while (bag.size < 3) bag.add(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return [...bag].sort(() => Math.random() - 0.5);
  }

  function ask() {
    const answer = rounds[round];
    stars.textContent = '⭐'.repeat(answer);
    row.replaceChildren();
    hint.textContent = 'Маг использует все силы — его можно победить только знаниями…\nСколько звёзд показывает Маг?';
    ctx.say(`Сколько звёзд?`);
    optionsFor(answer).forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.textContent = String(value);
      button.addEventListener('click', () => {
        if (locked) return;
        if (value !== answer) {
          ctx.play('funny');
          ctx.shake();
          return;
        }
        locked = true;
        row.querySelectorAll('button').forEach((choice) => {
          choice.disabled = true;
        });
        button.classList.add('hit');
        popAt(ctx, button, 22);
        ctx.flash();
        ctx.sparkle(10);
        ctx.play('magic');
        const wait = window.setTimeout(() => {
          if (!ctx.alive()) return;
          locked = false;
          round += 1;
          if (round >= rounds.length) {
            hint.hidden = true;
            hint.textContent = '';
            ctx.whiteFlash();
            play.finish();
            return;
          }
          ask();
        }, 560);
        play.add(() => window.clearTimeout(wait));
      });
      row.append(button);
    });
  }
  ask();
  return play.stop;
}

const MOON_TOYS = [
  '/assets/sprites/toys/toy_red_bauble.png',
  '/assets/sprites/toys/toy_gold_star_bauble.png',
  '/assets/sprites/toys/toy_blue_star_bauble.png',
  '/assets/sprites/toys/toy_icicle.png',
  '/assets/sprites/toys/toy_white_bauble.png',
  '/assets/sprites/toys/toy_gold_ornament.png',
  '/assets/sprites/toys/toy_moon.png',
  '/assets/sprites/toys/toy_pegasus.png',
  '/assets/sprites/toys/toy_sleigh.png',
  '/assets/sprites/toys/toy_lantern.png',
  '/assets/sprites/toys/toy_bell.png',
  '/assets/sprites/toys/toy_constellation.png',
  '/assets/sprites/toys/toy_pinecone.png',
];

function spriteSize(image, maxSize) {
  if (!artReady(image)) return { w: maxSize, h: maxSize };
  const scale = maxSize / Math.max(image.naturalWidth, image.naturalHeight);
  return { w: image.naturalWidth * scale, h: image.naturalHeight * scale };
}

function drawCenteredSprite(context, image, x, y, maxSize, angle = 0) {
  if (!artReady(image)) return spriteSize(image, maxSize);
  const box = spriteSize(image, maxSize);
  context.save();
  context.translate(x, y);
  context.rotate(angle);
  context.shadowColor = 'rgba(8, 10, 28, 0.45)';
  context.shadowBlur = 10;
  context.drawImage(image, -box.w / 2, -box.h / 2, box.w, box.h);
  context.restore();
  return box;
}

function drawMagicAura(context, x, y, radius, clock) {
  const pulse = 1 + Math.sin(clock * 4.4) * 0.08;
  const glowRadius = radius * pulse;
  context.save();
  const glow = context.createRadialGradient(x, y, glowRadius * 0.12, x, y, glowRadius);
  glow.addColorStop(0, 'rgba(255, 248, 214, 0.62)');
  glow.addColorStop(0.42, 'rgba(196, 148, 255, 0.34)');
  glow.addColorStop(0.74, 'rgba(126, 214, 255, 0.18)');
  glow.addColorStop(1, 'rgba(126, 214, 255, 0)');
  context.fillStyle = glow;
  context.beginPath();
  context.arc(x, y, glowRadius, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = `rgba(255, 236, 170, ${0.5 + Math.sin(clock * 5.2) * 0.18})`;
  context.lineWidth = 3.2;
  context.beginPath();
  context.ellipse(x, y, glowRadius * 0.7, glowRadius * 0.58, 0, 0, Math.PI * 2);
  context.stroke();
  for (let i = 0; i < 8; i += 1) {
    const angle = clock * 1.8 + (Math.PI * 2 * i) / 8;
    const sparkX = x + Math.cos(angle) * glowRadius * 0.74;
    const sparkY = y + Math.sin(angle) * glowRadius * 0.58;
    context.fillStyle = i % 2 ? '#fff6cf' : '#e4d4ff';
    context.beginPath();
    context.arc(sparkX, sparkY, 2.6, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
}

function mountMoon(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game flight-game">
      <img class="forest-bg" src="/assets/illustrations/Flight_game_moon.jpg" alt="Полёт на пегасах к Луне">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="arena"></div>
      <p class="forest-hint is-top">Собери все падающие игрушки!</p>
    </section>`;
  const view = {
    root: ctx.screen.querySelector('.flight-game'),
    arena: ctx.screen.querySelector('.arena'),
    meter: ctx.screen.querySelector('.meter i'),
  };
  const canvas = document.createElement('canvas');
  canvas.className = 'game-canvas';
  view.arena.append(canvas);
  const context = canvas.getContext('2d');
  const goal = 13;
  const state = { x: 0, y: 0, vx: 0, clock: 0, got: 0, items: [], spawn: 0.2, ready: false };
  const pegasus = loadArt('/assets/sprites/pegasus.png');
  const toys = MOON_TOYS.map((src) => loadArt(src));
  let steerDir = 0;
  let steering = false;

  function pinCarriage(width, height) {
    const riderSize = Math.min(width * 0.62, height * 0.32, 228);
    const rider = spriteSize(pegasus, riderSize);
    state.y = height - rider.h * 0.52 - 62;
    if (!state.ready && width > 0) {
      state.x = width * 0.5;
      state.ready = true;
    }
    return { riderSize, rider };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (rect.width > 0) pinCarriage(rect.width, rect.height);
  }
  resize();
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  play.add(() => observer.disconnect());

  const setSteer = (event) => {
    if (state.got >= goal) return;
    const rect = view.root.getBoundingClientRect();
    const next = event.clientX < rect.left + rect.width / 2 ? -1 : 1;
    if (steerDir !== next) ctx.play('whoosh');
    steerDir = next;
  };
  const startSteer = (event) => {
    steering = true;
    setSteer(event);
  };
  const moveSteer = (event) => {
    if (!steering) return;
    setSteer(event);
  };
  const clearSteer = () => {
    steering = false;
    steerDir = 0;
  };
  view.root.addEventListener('pointerdown', startSteer);
  view.root.addEventListener('pointermove', moveSteer);
  window.addEventListener('pointerup', clearSteer);
  window.addEventListener('pointercancel', clearSteer);
  play.add(() => {
    view.root.removeEventListener('pointerdown', startSteer);
    view.root.removeEventListener('pointermove', moveSteer);
    window.removeEventListener('pointerup', clearSteer);
    window.removeEventListener('pointercancel', clearSteer);
  });

  const stopMoon = rafLoop((dt) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 2 || state.got >= goal) return;
    const { riderSize, rider } = pinCarriage(width, height);
    const toySize = Math.min(width * 0.16, 64);
    const maxSpeed = Math.max(460, width * 1.55);
    state.clock += dt;
    if (steerDir) state.vx = steerDir * maxSpeed;
    else {
      state.vx *= 0.7;
      if (Math.abs(state.vx) < 10) state.vx = 0;
    }
    state.x = Math.max(rider.w * 0.42, Math.min(width - rider.w * 0.42, state.x + state.vx * dt));
    state.spawn -= dt;
    if (state.spawn <= 0 && state.items.length < 5) {
      state.items.push({
        x: 36 + Math.random() * (width - 72),
        y: -28,
        sprite: Math.floor(Math.random() * toys.length),
        angle: (Math.random() - 0.5) * 0.4,
        spin: (Math.random() - 0.5) * 1.4,
      });
      state.spawn = 1.05;
    }
    const kept = [];
    state.items.forEach((item) => {
      item.y += 168 * dt;
      item.x += Math.sin(item.y * 0.028 + item.sprite) * 22 * dt;
      item.angle += item.spin * dt;
      const toy = spriteSize(toys[item.sprite], toySize);
      const hit = Math.abs(item.x - state.x) < rider.w * 0.18 + toy.w * 0.24
        && Math.abs(item.y - (state.y + rider.h * 0.18)) < rider.h * 0.18 + toy.h * 0.26;
      if (hit) {
        state.got += 1;
        ctx.sfx('sfx_toy_catch', { vary: true, step: state.got - 1 });
        ctx.play('bell');
        const point = canvasPoint(ctx, canvas, item.x, item.y);
        ctx.burst(point.x, point.y, 16);
        ctx.floatText(point.x, point.y - 12, '⭐');
        if (state.got % 4 === 0) ctx.flash();
        return;
      }
      if (item.y < height + 40) kept.push(item);
    });
    state.items = kept;
    view.meter.style.width = `${(state.got / goal) * 100}%`;
    context.clearRect(0, 0, width, height);
    state.items.forEach((item) => {
      drawCenteredSprite(context, toys[item.sprite], item.x, item.y, toySize, item.angle);
    });
    drawMagicAura(context, state.x, state.y + rider.h * 0.08, rider.w * 0.58, state.clock);
    drawCenteredSprite(context, pegasus, state.x, state.y, riderSize);
    if (state.got >= goal) {
      play.finish();
      stopMoon();
    }
  });
  play.add(stopMoon);
  return play.stop;
}

function mountRabbit(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game rabbit-game">
      <img class="forest-bg" src="/assets/illustrations/Catch_game_rabbit.jpg" alt="Погоня за Генералом Зайцем">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="forest-arena"></div>
      <p class="forest-hint is-top">Поймай убегающего Зайца!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  const meter = ctx.screen.querySelector('.meter i');
  const rabbit = document.createElement('button');
  rabbit.type = 'button';
  rabbit.className = 'rabbit';
  rabbit.innerHTML = '<img src="/assets/sprites/enemy_general_rabbit.png" alt="">';
  rabbit.setAttribute('aria-label', 'Генерал Заяц');
  arena.append(rabbit);
  let hits = 0;
  const spots = [
    [18, 28], [62, 24], [14, 52], [66, 56], [40, 64], [54, 38], [28, 42],
  ];
  let spot = 0;
  const hop = () => {
    const [x, y] = spots[spot % spots.length];
    spot += 1;
    rabbit.style.left = `${x}%`;
    rabbit.style.top = `${y}%`;
    if (spot > 1) ctx.sfx('sfx_bunny_hop', { vary: true });
  };
  hop();
  const timer = window.setInterval(hop, 900);
  play.add(() => window.clearInterval(timer));
  rabbit.addEventListener('click', () => {
    hits += 1;
    ctx.play('pop');
    const box = rabbit.getBoundingClientRect();
    const stage = ctx.stage.getBoundingClientRect();
    const x = box.left - stage.left + box.width / 2;
    const y = box.top - stage.top + box.height / 2;
    ctx.burst(x, y, 22);
    ctx.floatText(x, y - 10, hits >= 5 ? '⭐' : '✨');
    ctx.flash();
    ctx.shake();
    ctx.sparkle(8);
    rabbit.classList.remove('is-hit');
    void rabbit.offsetWidth;
    rabbit.classList.add('is-hit');
    meter.style.width = `${(hits / 5) * 100}%`;
    hop();
    if (hits >= 5) {
      rabbit.classList.add('gone');
      const star = document.createElement('img');
      star.className = 'big-star';
      star.src = '/assets/sprites/toys/toy_gold_star.png';
      star.alt = 'Звезда';
      arena.append(star);
      play.finish();
    }
  });
  return play.stop;
}

const TREE_TOYS = [
  '/assets/sprites/toys/toy_red_bauble.png',
  '/assets/sprites/toys/toy_gold_star_bauble.png',
  '/assets/sprites/toys/toy_blue_star_bauble.png',
  '/assets/sprites/toys/toy_icicle.png',
  '/assets/sprites/toys/toy_moon.png',
  '/assets/sprites/toys/toy_bell.png',
  '/assets/sprites/toys/toy_pinecone.png',
];

function mountTree(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game tree-game">
      <img class="forest-bg" src="/assets/illustrations/Equip_game_tree.jpg" alt="Лунная ёлка ждёт игрушек">
      <div class="forest-arena tree-arena"></div>
      <p class="forest-hint">Наряди ёлку, используя украшения!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.tree-arena');
  const game = ctx.screen.querySelector('.tree-game');
  const tree = document.createElement('div');
  tree.className = 'fir';
  tree.innerHTML = '<div class="slots"></div><div class="lights"></div>';
  const tray = document.createElement('div');
  tray.className = 'tray';
  arena.append(tree, tray);
  const slotBox = tree.querySelector('.slots');
  const lights = tree.querySelector('.lights');
  for (let index = 0; index < 10; index += 1) {
    const bulb = document.createElement('i');
    bulb.style.left = `${34 + (index % 5) * 8}%`;
    bulb.style.top = `${22 + Math.floor(index / 5) * 18}%`;
    lights.append(bulb);
  }
  const layout = [
    { x: 50, y: 8.6, star: true },
    { x: 42, y: 20 },
    { x: 58, y: 22 },
    { x: 34, y: 34 },
    { x: 50, y: 36 },
    { x: 66, y: 35 },
    { x: 30, y: 50 },
    { x: 70, y: 51 },
  ];
  layout.forEach((spot) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'slot';
    slot.style.left = `${spot.x}%`;
    slot.style.top = `${spot.y}%`;
    if (spot.star) slot.dataset.star = '1';
    slot.setAttribute('aria-label', spot.star ? 'Макушка ёлки' : 'Место на ветке');
    slotBox.append(slot);
  });
  let hung = 0;
  let picked = null;

  function openSlots() {
    const starPicked = Boolean(picked?.star);
    [...slotBox.children].forEach((slot) => {
      const open = !slot.dataset.filled && (starPicked ? slot.dataset.star : !slot.dataset.star);
      slot.classList.toggle('is-open', Boolean(picked) && open);
    });
    game.classList.toggle('is-placing', Boolean(picked));
  }

  function clearPick() {
    if (picked) picked.button.classList.remove('is-picked');
    picked = null;
    openSlots();
  }

  function hang(slot) {
    if (!picked || slot.dataset.filled) return;
    const starSlot = Boolean(slot.dataset.star);
    if (picked.star !== starSlot) {
      ctx.play('nudge');
      return;
    }
    slot.dataset.filled = '1';
    const image = document.createElement('img');
    image.src = picked.src;
    image.alt = '';
    slot.replaceChildren(image);
    picked.button.remove();
    ctx.sfx('sfx_ornament', { vary: true });
    ctx.play('bell');
    popAt(ctx, slot, 14, starSlot ? '⭐' : '✨');
    hung += 1;
    clearPick();
    if (hung === 7) addStar();
    if (hung === 8) {
      tree.classList.add('lit');
      game.classList.add('lit');
      ctx.sfx('sfx_ornament', { finale: true });
      ctx.play('magic');
      ctx.flash();
      ctx.sparkle(20);
      play.finish();
    }
  }

  function addToy(src, star) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toy';
    button.innerHTML = `<img src="${src}" alt="">`;
    button.setAttribute('aria-label', star ? 'Звезда' : 'Игрушка');
    tray.append(button);
    button.addEventListener('click', () => {
      if (picked?.button === button) {
        clearPick();
        return;
      }
      if (picked) picked.button.classList.remove('is-picked');
      picked = { button, src, star };
      button.classList.add('is-picked');
      ctx.play('click');
      openSlots();
    });
  }

  slotBox.addEventListener('click', (event) => {
    const slot = event.target.closest('.slot');
    if (!slot) return;
    if (!picked) {
      ctx.play('nudge');
      return;
    }
    hang(slot);
  });

  TREE_TOYS.forEach((src) => addToy(src, false));
  function addStar() {
    addToy('/assets/sprites/toys/toy_star_topper.png', true);
  }
  return play.stop;
}

function angleDelta(a, b) {
  let delta = a - b;
  while (delta > Math.PI) delta -= Math.PI * 2;
  while (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

function mountLockpick(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game lockpick-game">
      <img class="forest-bg" src="/assets/illustrations/Key_game_cage_boy.jpg" alt="Замок клетки Человека-Паука">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="lockpick-board">
        <div class="lockpick-ring">
          <div class="lockpick-zone"></div>
          <div class="lockpick-pin"><img src="/assets/sprites/pin_key_game.png" alt=""></div>
        </div>
        <div class="lockpick-controls">
          <button class="lockpick-turn" type="button" data-dir="-1" aria-label="Повернуть против часовой">↺</button>
          <button class="lockpick-turn" type="button" data-dir="1" aria-label="Повернуть по часовой">↻</button>
        </div>
      </div>
      <p class="forest-hint is-top">Двигай отмычку, чтобы открыть замок!</p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
  const ring = ctx.screen.querySelector('.lockpick-ring');
  const zone = ctx.screen.querySelector('.lockpick-zone');
  const pin = ctx.screen.querySelector('.lockpick-pin');
  const buttons = [...ctx.screen.querySelectorAll('.lockpick-turn')];
  const step = 0.3;
  const zoneWidth = 2.08;
  let pinAngle = -Math.PI / 2;
  let zoneAngle = 0.55;
  let pins = 0;
  let locked = false;

  function paint() {
    pin.style.transform = `rotate(${pinAngle}rad)`;
    zone.style.transform = `rotate(${zoneAngle}rad)`;
    const aligned = Math.abs(angleDelta(pinAngle, zoneAngle)) < zoneWidth / 2;
    ring.classList.toggle('is-aligned', aligned);
    meter.style.width = `${(pins / 3) * 100}%`;
    return aligned;
  }

  function nextZone() {
    let next = Math.random() * Math.PI * 2;
    while (Math.abs(angleDelta(next, pinAngle)) < 1.4) next = Math.random() * Math.PI * 2;
    zoneAngle = next;
  }

  function succeed() {
    if (locked) return;
    locked = true;
    pins += 1;
    ctx.sfx('sfx_lock_open');
    ctx.play('bell');
    popAt(ctx, ring, 18, '🔓');
    ctx.flash();
    meter.style.width = `${(pins / 3) * 100}%`;
    if (pins >= 3) {
      hint.hidden = true;
      ctx.sparkle(16);
      play.finish();
      return;
    }
    const wait = window.setTimeout(() => {
      if (!ctx.alive()) return;
      nextZone();
      locked = false;
      paint();
    }, 420);
    play.add(() => window.clearTimeout(wait));
  }

  buttons.forEach((button) => {
    button.addEventListener('click', () => {
      if (locked || pins >= 3) return;
      pinAngle += Number(button.dataset.dir) * step;
      ctx.sfx('sfx_lock_tick', { vary: true });
      ctx.play('click');
      if (paint()) succeed();
    });
  });

  paint();
  return play.stop;
}

const ARTIFACT_PIECES = [0, 1, 2, 3].map((id) => ({
  id,
  src: `/assets/sprites/item_proton_artifact_${id}.png`,
}));

function mountProton(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game artifact-game">
      <img class="forest-bg" src="/assets/illustrations/Artifact_game.jpg" alt="Разбитый артефакт в башне архимага">
    </section>`;
  const game = ctx.screen.querySelector('.artifact-game');

  function startPuzzle() {
    if (!ctx.alive() || game.querySelector('.artifact-cover')) return;
    game.classList.add('is-puzzle');
    game.insertAdjacentHTML('beforeend', `
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="artifact-cover"></div>
      <div class="artifact-tray"></div>
      <p class="forest-hint is-top">Собери артефакт по силуэтам!</p>`);
    const hint = game.querySelector('.forest-hint');
    const meter = game.querySelector('.meter i');
    const cover = game.querySelector('.artifact-cover');
    const tray = game.querySelector('.artifact-tray');
    const pieces = ARTIFACT_PIECES;
    const slots = [];
    let placed = 0;
    let picked = null;
    let drag = null;

    pieces.forEach((piece) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'artifact-slot';
      slot.dataset.id = String(piece.id);
      slot.setAttribute('aria-label', 'Силуэт куска');
      slot.innerHTML = `<img src="${piece.src}" alt="">`;
      prepareImage(slot.querySelector('img'), piece.src, '');
      cover.append(slot);
      slots.push(slot);
    });

    function clearPick() {
      if (picked) picked.classList.remove('is-picked');
      picked = null;
    }

    function place(piece, slot) {
      if (!piece || !slot || slot.dataset.filled === '1') return false;
      if (piece.dataset.id !== slot.dataset.id) {
        ctx.play('nudge');
        slot.classList.remove('wobble');
        void slot.offsetWidth;
        slot.classList.add('wobble');
        return false;
      }
      slot.dataset.filled = '1';
      slot.classList.add('is-filled');
      slot.innerHTML = `<img src="${piece.dataset.src}" alt="">`;
      prepareImage(slot.querySelector('img'), piece.dataset.src, '');
      piece.classList.add('is-placed');
      piece.disabled = true;
      clearPick();
      placed += 1;
      meter.style.width = `${(placed / 4) * 100}%`;
      ctx.sfx('sfx_artifact', { vary: true, finale: placed === 4 });
      ctx.play('magic');
      popAt(ctx, slot, 16);
      ctx.flash();
      if (placed === 4) {
        cover.hidden = true;
        tray.hidden = true;
        hint.hidden = true;
        play.finish();
      }
      return true;
    }

    function slotAt(x, y) {
      return slots.find((slot) => {
        const box = slot.getBoundingClientRect();
        return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
      }) || null;
    }

    [...pieces].sort(() => Math.random() - 0.5).forEach((piece) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'artifact-piece';
      button.dataset.id = String(piece.id);
      button.dataset.src = piece.src;
      button.setAttribute('aria-label', 'Кусок артефакта');
      button.innerHTML = `<img src="${piece.src}" alt="">`;
      prepareImage(button.querySelector('img'), piece.src, '');
      const holder = document.createElement('div');
      holder.className = 'artifact-piece-slot';
      holder.append(button);
      tray.append(holder);

      const stopDrag = () => {
        if (!drag || drag.button !== button) return null;
        const current = drag;
        drag = null;
        button.classList.remove('is-dragging');
        button.style.left = '';
        button.style.top = '';
        button.style.width = '';
        button.style.height = '';
        holder.append(button);
        return current;
      };

      const onMove = (event) => {
        if (!drag || drag.button !== button || drag.pointerId !== event.pointerId) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) < 8) return;
        drag.moved = true;
        const stage = game.getBoundingClientRect();
        button.classList.add('is-dragging');
        button.style.left = `${event.clientX - stage.left - drag.offsetX}px`;
        button.style.top = `${event.clientY - stage.top - drag.offsetY}px`;
        button.style.width = `${drag.home.width}px`;
        button.style.height = `${drag.home.height}px`;
        game.append(button);
      };

      const onUp = (event) => {
        if (!drag || drag.button !== button || drag.pointerId !== event.pointerId) return;
        const current = stopDrag();
        if (!current) return;
        if (current.moved) {
          const slot = slotAt(event.clientX, event.clientY);
          if (slot) place(button, slot);
          return;
        }
        if (picked === button) {
          clearPick();
          return;
        }
        clearPick();
        picked = button;
        button.classList.add('is-picked');
        ctx.play('click');
      };

      button.addEventListener('pointerdown', (event) => {
        if (button.disabled || button.classList.contains('is-placed')) return;
        event.preventDefault();
        try {
          button.setPointerCapture(event.pointerId);
        } catch {
          /* Some environments cannot capture the pointer. */
        }
        const box = button.getBoundingClientRect();
        drag = {
          button,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          offsetX: event.clientX - box.left,
          offsetY: event.clientY - box.top,
          moved: false,
          home: box,
        };
      });
      button.addEventListener('pointermove', onMove);
      button.addEventListener('pointerup', onUp);
      button.addEventListener('pointercancel', () => {
        stopDrag();
      });
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
      play.add(() => {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
      });
    });

    cover.addEventListener('click', (event) => {
      const slot = event.target.closest('.artifact-slot');
      if (!slot || !picked) return;
      place(picked, slot);
    });
  }

  startPuzzle();
  return play.stop;
}

const BATTLE_TOOLS = [
  { id: 'ring', name: 'Кольцо Света', src: '/assets/sprites/item_ring_light.png' },
  { id: 'armor', name: 'Доспехи', src: '/assets/sprites/sprite_eldernArmor.png' },
  { id: 'crystals', name: 'Термезий и Тандырий', src: '/assets/sprites/item_crystals_termez_tandyr.png' },
];

function battleToolsMarkup() {
  return BATTLE_TOOLS.map((tool) => `
    <button class="battle-tool" type="button" data-id="${tool.id}" aria-label="${tool.name}">
      <img src="${tool.src}" alt="">
      <span class="charge" aria-hidden="true"><i></i></span>
    </button>`).join('');
}

function mountBattle(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game battle-game battle-charge">
      <img class="forest-bg" src="/assets/illustrations/Final_battle_game.jpg" alt="Мехринур заряжает артефакты">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="battle-field"></div>
      <div class="battle-tools">${battleToolsMarkup()}</div>
      <p class="forest-hint is-top">Заряди артефакты энергией!</p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
  const field = ctx.screen.querySelector('.battle-field');
  const tools = [...ctx.screen.querySelectorAll('.battle-tool')];
  const need = 4;
  const charge = { ring: 0, armor: 0, crystals: 0 };
  const foes = [];
  const deck = [...MINION_SPRITES];

  function totalCharge() {
    return charge.ring + charge.armor + charge.crystals;
  }

  function paint() {
    meter.style.width = `${(totalCharge() / (need * 3)) * 100}%`;
    tools.forEach((button) => {
      const value = charge[button.dataset.id];
      button.style.setProperty('--charge', `${(value / need) * 100}%`);
      button.classList.toggle('is-full', value >= need);
      button.querySelector('.charge i').style.width = `${(value / need) * 100}%`;
      const image = button.querySelector('img');
      image.style.filter = value >= need
        ? 'none'
        : `grayscale(${0.55 * (1 - value / need)}) brightness(${0.72 + 0.28 * (value / need)})`;
    });
  }

  function spawnFoes() {
    for (let index = 0; index < 5; index += 1) {
      const node = document.createElement('div');
      node.className = 'battle-foe is-shade';
      node.innerHTML = `<img src="${deck[index % deck.length]}" alt="">`;
      const foe = {
        node,
        x: 14 + index * 18,
        y: 16 + (index % 2) * 8,
        speed: 4.4 + index * 0.28,
      };
      node.style.left = `${foe.x}%`;
      node.style.top = `${foe.y}%`;
      field.append(node);
      foes.push(foe);
    }
  }

  tools.forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.id;
      if (charge[id] >= need) {
        ctx.play('nudge');
        return;
      }
      charge[id] += 1;
      ctx.play('magic');
      popAt(ctx, button, 14);
      if (charge[id] >= need) {
        ctx.flash();
        ctx.sparkle(10);
      }
      paint();
      if (totalCharge() >= need * 3) {
        hint.hidden = true;
        ctx.whiteFlash();
        play.finish();
        return;
      }
      hint.textContent = 'Заряжай остальные артефакты!';
    });
  });

  play.add(rafLoop((dt) => {
    foes.forEach((foe) => {
      foe.y += foe.speed * dt;
      if (foe.y >= 68) {
        foe.y = 18;
        ctx.shake();
      }
      foe.node.style.left = `${foe.x}%`;
      foe.node.style.top = `${foe.y}%`;
    });
  }));

  spawnFoes();
  paint();
  return play.stop;
}

function mountWords(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game words-game">
      <img class="forest-bg" src="/assets/illustrations/Angel_game.jpg" alt="Мехринур поднимает посох против Ледяного Дракона">
      <div class="words-board">
        <div class="choice-col"></div>
      </div>
      <p class="forest-hint is-top">Какие же слова всегда говорил Папа?!</p>
      <p class="book-bubble is-high is-empty" aria-live="polite"></p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const bubble = ctx.screen.querySelector('.book-bubble');
  const bg = ctx.screen.querySelector('.forest-bg');
  const row = ctx.screen.querySelector('.choice-col');
  const options = [
    { label: 'Абра-кадабра', sound: 'funny', line: 'Абра-кадабра! Пшик! Это не те слова! Попробуй ещё!' },
    { label: 'Чихус-максимус', sound: 'sneeze', line: 'Чихус-Максимус! Апчхи! Дракон смешно чихнул! Попробуй ещё раз!' },
    { label: '✨ Ангел во плоти ✨', win: true, line: 'Ангел во плоти!' },
  ];
  let locked = false;

  function showBubble(text) {
    hint.hidden = true;
    bubble.textContent = text;
    bubble.classList.remove('is-empty', 'is-in');
    void bubble.offsetWidth;
    bubble.classList.add('is-in');
    ctx.say(text);
  }

  options.sort(() => Math.random() - 0.5);
  options.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = option.win ? 'choice spell win-word' : 'choice spell';
    button.textContent = option.label;
    button.addEventListener('click', async () => {
      if (locked) return;
      showBubble(option.line);
      if (option.win) {
        locked = true;
        row.querySelectorAll('button').forEach((choice) => {
          choice.disabled = true;
        });
        ctx.sfx('sfx_magic_dress');
        ctx.play('magic');
        ctx.whiteFlash();
        ctx.sparkle(22);
        popAt(ctx, button, 24, '⭐');
        const voiceDone = ctx.playVoiceClip('117angel');
        if (!ctx.soundEnabled) {
          await new Promise((resolve) => window.setTimeout(resolve, 4000));
        } else {
          await Promise.race([
            voiceDone,
            new Promise((resolve) => window.setTimeout(resolve, 12000)),
          ]);
        }
        if (ctx.alive()) play.finish();
        return;
      }
      const clip = option.label.includes('Абра') ? '117abra' : '117chixus';
      ctx.playVoiceClip(clip);
      ctx.play(option.sound);
      ctx.shake();
      bg.classList.remove('wobble');
      void bg.offsetWidth;
      bg.classList.add('wobble');
    });
    row.append(button);
  });
  return play.stop;
}

const GAMES = {
  g1: mountPigs,
  g2: mountRunner,
  g3: mountCrystals,
  g4: mountLocks,
  g5: mountMage,
  g6: mountMoon,
  g7: mountRabbit,
  g8: mountTree,
  g9b: mountLockpick,
  g10: mountProton,
  g11: mountBattle,
  g12: mountWords,
};

export function mountGame(ctx, id) {
  ctx.setSlide(0);
  const stop = GAMES[id](ctx);
  decorateImages(ctx.screen);
  return stop;
}
