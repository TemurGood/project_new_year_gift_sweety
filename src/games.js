import { FOREST_ART, MINION_SPRITES } from './config/forest.js';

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
      ctx.play('fanfare');
      ctx.confetti();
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

function shell(ctx, title, hint) {
  ctx.screen.innerHTML = `
    <section class="play game-screen">
      <p class="kicker game-title">${title}</p>
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="arena"></div>
      <p class="hint">${hint}</p>
    </section>`;
  return {
    root: ctx.screen.querySelector('.game-screen'),
    arena: ctx.screen.querySelector('.arena'),
    hint: ctx.screen.querySelector('.hint'),
    meter: ctx.screen.querySelector('.meter i'),
  };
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
      <p class="forest-hint">Тапни по миньонам!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  const hint = ctx.screen.querySelector('.forest-hint');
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
      ctx.play('pop');
      const box = minion.getBoundingClientRect();
      const stage = ctx.stage.getBoundingClientRect();
      ctx.burst(box.left - stage.left + box.width / 2, box.top - stage.top + box.height / 2, 14);
      left -= 1;
      hint.textContent = left ? `Ещё ${left}!` : 'Феруза свободна!';
      if (!left) {
        ctx.play('magic');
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
      <p class="forest-hint">Нажми 👆 — чтобы лететь</p>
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
    speed: 1,
    slow: 0,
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
    if (!state.ready || state.progress >= 1 || state.holding) return;
    state.holding = true;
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

  play.add(rafLoop((dt) => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 2 || height < 2 || state.progress >= 1) return;
    state.clock += dt;
    const cruise = height * 0.86;
    const hover = cruise - height * 0.1;
    const ground = height * 0.92;
    state.slow = Math.max(0, state.slow - dt);
    state.speed = state.slow > 0 ? 0.34 : 1;
    state.progress = Math.min(1, state.progress + (dt / 20) * (0.7 + 0.3 * state.speed));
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
    const bob = Math.sin(state.clock * 3.2) * 3;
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

    state.spawn -= dt * state.speed;
    if (state.spawn <= 0) {
      const kind = state.obstacles.length % 2 === 0 ? 'log' : 'snow';
      const image = pictures[kind];
      const box = spriteBox(image, height * (kind === 'log' ? 0.09 : 0.1));
      box.w *= 0.62;
      state.obstacles.push({ kind, x: width + 24, w: box.w, h: box.h, hit: false });
      state.spawn = 3.2 + Math.random() * 1.1;
    }
    state.obstacles.forEach((item) => {
      item.x -= 210 * state.speed * dt;
      const top = ground - item.h;
      const overlapX = item.x < pair.x + pair.w && item.x + item.w > pair.x;
      const low = feet > top + item.h * 0.12;
      if (overlapX && low && !item.hit) {
        item.hit = true;
        state.slow = 1.25;
        ctx.play('nudge');
        ctx.floatText(item.x + item.w * 0.5, top, '✨');
      }
    });
    state.obstacles = state.obstacles.filter((item) => item.x + item.w > -20);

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
    }
  }));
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
      <p class="forest-hint">Победи миньонов!</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  const hint = ctx.screen.querySelector('.forest-hint');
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
      ctx.play('pop');
      const box = minion.getBoundingClientRect();
      const stage = ctx.stage.getBoundingClientRect();
      ctx.burst(box.left - stage.left + box.width / 2, box.top - stage.top + box.height / 2, 14);
      left -= 1;
      hint.textContent = left ? `Ещё ${left}!` : 'Путь открыт!';
      if (!left) play.finish();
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
      <p class="forest-hint">Сломай мечом цепи</p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const colors = [
    { id: 'red', name: 'Красный', color: '#e23d4a' },
    { id: 'blue', name: 'Синий', color: '#3d7eff' },
    { id: 'gold', name: 'Золотой', color: '#f0c14a' },
  ];
  const locks = ctx.screen.querySelector('.lock-row');
  const keys = ctx.screen.querySelector('.key-row');
  const lockEls = {};
  colors.forEach((item) => {
    const lock = document.createElement('div');
    lock.className = 'lock';
    lock.dataset.color = item.id;
    lock.style.setProperty('--c', item.color);
    lock.textContent = '🔗';
    lock.setAttribute('aria-label', `${item.name} цепь`);
    locks.append(lock);
    lockEls[item.id] = lock;
  });
  let open = 0;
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
    let startX = 0;
    let startY = 0;
    let dragged = false;
    const move = (event) => {
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.hypot(dx, dy) > 8) dragged = true;
      key.style.position = 'fixed';
      key.style.left = `${event.clientX - 32}px`;
      key.style.top = `${event.clientY - 32}px`;
      key.style.zIndex = '30';
    };
    const up = (event) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      key.style.pointerEvents = 'none';
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      key.style.pointerEvents = '';
      key.style.position = '';
      key.style.left = '';
      key.style.top = '';
      const lock = hit?.closest?.('.lock');
      if (!dragged || lock?.dataset.color === item.id) {
        unlock(item.id, key);
        return;
      }
      key.classList.remove('wobble');
      void key.offsetWidth;
      key.classList.add('wobble');
      ctx.play('nudge');
    };
    key.addEventListener('pointerdown', (event) => {
      if (key.disabled) return;
      dragged = false;
      startX = event.clientX;
      startY = event.clientY;
      try { key.setPointerCapture(event.pointerId); } catch { /* synthetic */ }
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
    play.add(() => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    });
  });

  function unlock(id, key) {
    const lock = lockEls[id];
    if (!lock || lock.dataset.open === '1') return;
    lock.dataset.open = '1';
    lock.textContent = '✨';
    lock.classList.add('open');
    key.disabled = true;
    key.classList.add('gone');
    ctx.play('bell');
    open += 1;
    hint.textContent = open === 3 ? 'Защитник свободен!' : 'Ещё цепь!';
    if (open === 3) play.finish();
  }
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
      <p class="forest-hint">Сколько звёзд?</p>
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
    hint.textContent = `Раунд ${round + 1} из 3. Сколько звёзд?`;
    ctx.say(`Сколько звёзд?`);
    optionsFor(answer).forEach((value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'choice';
      button.textContent = String(value);
      if (value === answer) button.dataset.right = '1';
      button.addEventListener('click', () => {
        if (locked) return;
        if (value !== answer) {
          ctx.play('funny');
          const right = row.querySelector('[data-right="1"]');
          right.classList.remove('need');
          void right.offsetWidth;
          right.classList.add('need');
          hint.textContent = `Их ${answer}! Нажми ${answer}.`;
          ctx.say(`Их ${answer}! Нажми ${answer}.`);
          return;
        }
        locked = true;
        row.querySelectorAll('button').forEach((choice) => {
          choice.disabled = true;
        });
        button.classList.add('hit');
        const box = button.getBoundingClientRect();
        const stage = ctx.stage.getBoundingClientRect();
        ctx.burst(box.left - stage.left + box.width / 2, box.top - stage.top + box.height / 2, 18);
        ctx.flash();
        ctx.floatText(box.left - stage.left + box.width / 2, box.top - stage.top, '✨');
        ctx.play('magic');
        const wait = window.setTimeout(() => {
          if (!ctx.alive()) return;
          locked = false;
          round += 1;
          if (round >= rounds.length) {
            hint.textContent = 'Маг побеждён смекалкой!';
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
      <p class="forest-hint">Нажми слева или справа</p>
    </section>`;
  const view = {
    root: ctx.screen.querySelector('.flight-game'),
    arena: ctx.screen.querySelector('.arena'),
    hint: ctx.screen.querySelector('.forest-hint'),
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

  play.add(rafLoop((dt) => {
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
        ctx.play('bell');
        ctx.burst(
          canvas.getBoundingClientRect().left - ctx.stage.getBoundingClientRect().left + item.x,
          canvas.getBoundingClientRect().top - ctx.stage.getBoundingClientRect().top + item.y,
          10,
        );
        return;
      }
      if (item.y < height + 40) kept.push(item);
    });
    state.items = kept;
    view.meter.style.width = `${(state.got / goal) * 100}%`;
    view.hint.textContent = `Игрушки ${state.got} / ${goal}`;
    context.clearRect(0, 0, width, height);
    state.items.forEach((item) => {
      drawCenteredSprite(context, toys[item.sprite], item.x, item.y, toySize, item.angle);
    });
    drawMagicAura(context, state.x, state.y + rider.h * 0.08, rider.w * 0.58, state.clock);
    drawCenteredSprite(context, pegasus, state.x, state.y, riderSize);
    if (state.got >= goal) {
      view.hint.textContent = 'Луна всё ближе!';
      play.finish();
    }
  }));
  return play.stop;
}

function mountRabbit(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game rabbit-game">
      <img class="forest-bg" src="/assets/illustrations/Catch_game_rabbit.jpg" alt="Погоня за Генералом Зайцем">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="forest-arena"></div>
      <p class="forest-hint">Нажми на зайца 5 раз</p>
    </section>`;
  const arena = ctx.screen.querySelector('.forest-arena');
  const hint = ctx.screen.querySelector('.forest-hint');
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
  };
  hop();
  const timer = window.setInterval(hop, 900);
  play.add(() => window.clearInterval(timer));
  rabbit.addEventListener('click', () => {
    hits += 1;
    ctx.play('pop');
    meter.style.width = `${(hits / 5) * 100}%`;
    hint.textContent = hits < 5 ? `Ещё ${5 - hits}!` : 'Звезда наша!';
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
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="forest-arena tree-arena"></div>
      <p class="forest-hint">Нажми игрушку — она повиснет на ветке</p>
    </section>`;
  const arena = ctx.screen.querySelector('.tree-arena');
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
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
    bulb.style.left = `${28 + (index % 5) * 11}%`;
    bulb.style.top = `${24 + Math.floor(index / 5) * 22}%`;
    lights.append(bulb);
  }
  const layout = [
    { x: 50, y: 28, star: true },
    { x: 38, y: 32 },
    { x: 62, y: 34 },
    { x: 32, y: 48 },
    { x: 50, y: 46 },
    { x: 68, y: 50 },
    { x: 36, y: 64 },
    { x: 64, y: 64 },
  ];
  layout.forEach((spot) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.style.left = `${spot.x}%`;
    slot.style.top = `${spot.y}%`;
    if (spot.star) slot.dataset.star = '1';
    slotBox.append(slot);
  });
  let hung = 0;

  function firstBranch() {
    return [...slotBox.children].find((slot) => !slot.dataset.star && !slot.dataset.filled);
  }
  function starSlot() {
    return slotBox.querySelector('[data-star="1"]');
  }
  function hang(slot, src) {
    slot.dataset.filled = '1';
    const image = document.createElement('img');
    image.src = src;
    image.alt = '';
    slot.replaceChildren(image);
    ctx.play('bell');
    hung += 1;
    meter.style.width = `${(hung / 8) * 100}%`;
    hint.textContent = hung < 7 ? `Игрушек на ёлке: ${hung}` : 'Теперь звезда на макушку!';
    if (hung === 7) addStar();
    if (hung === 8) {
      tree.classList.add('lit');
      ctx.screen.querySelector('.tree-game').classList.add('lit');
      hint.textContent = 'Ёлка зажглась!';
      ctx.play('magic');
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
    let startX = 0;
    let startY = 0;
    let moved = false;
    const move = (event) => {
      if (Math.hypot(event.clientX - startX, event.clientY - startY) > 8) moved = true;
      button.style.position = 'fixed';
      button.style.left = `${event.clientX - 28}px`;
      button.style.top = `${event.clientY - 28}px`;
      button.style.zIndex = '30';
    };
    const up = (event) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      button.style.pointerEvents = 'none';
      const hit = document.elementFromPoint(event.clientX, event.clientY);
      button.style.pointerEvents = '';
      button.style.position = '';
      button.style.left = '';
      button.style.top = '';
      let slot = null;
      if (moved) {
        const target = hit?.closest?.('.slot');
        const ok = target && !target.dataset.filled && (star ? target.dataset.star : !target.dataset.star);
        slot = ok ? target : null;
        if (!slot) {
          button.classList.remove('wobble');
          void button.offsetWidth;
          button.classList.add('wobble');
          ctx.play('nudge');
          return;
        }
      } else {
        slot = star ? starSlot() : firstBranch();
      }
      if (!slot || slot.dataset.filled) return;
      button.remove();
      hang(slot, src);
    };
    button.addEventListener('pointerdown', (event) => {
      moved = false;
      startX = event.clientX;
      startY = event.clientY;
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    });
    play.add(() => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    });
  }
  TREE_TOYS.forEach((src) => addToy(src, false));
  function addStar() {
    addToy('/assets/sprites/toys/toy_star_topper.png', true);
  }
  return play.stop;
}

function mountRope(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game balance-game">
      <img class="forest-bg" src="/assets/illustrations/Balance_game.jpg" alt="Мехринур идёт по верёвке к замку">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="balance-needle" aria-hidden="true"><i></i></div>
      <img class="balance-hero" src="/assets/sprites/sprite_balance_game.png" alt="Мехринур и Зубаир на верёвке">
      <p class="forest-hint">Нажимай, чтобы держать равновесие</p>
    </section>`;
  const root = ctx.screen.querySelector('.balance-game');
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
  const needle = ctx.screen.querySelector('.balance-needle i');
  const hero = ctx.screen.querySelector('.balance-hero');
  let tilt = 0;
  let time = 0;
  let progress = 0;
  let grabCool = 0;
  const tap = () => {
    tilt *= 0.35;
    ctx.play('whoosh');
  };
  root.addEventListener('pointerdown', tap);
  play.add(() => root.removeEventListener('pointerdown', tap));
  play.add(rafLoop((dt) => {
    if (progress >= 1) return;
    time += dt;
    grabCool = Math.max(0, grabCool - dt);
    const wind = Math.sin(time * 1.4) * 22 + Math.sin(time * 0.6) * 10;
    tilt += (wind - tilt) * Math.min(1, dt * 1.4);
    if (Math.abs(tilt) > 26 && grabCool <= 0) {
      tilt *= 0.25;
      grabCool = 0.85;
      ctx.play('pop');
    }
    progress = Math.min(1, progress + dt / 18);
    needle.style.transform = `rotate(${tilt.toFixed(2)}deg)`;
    hero.style.left = `${56 + progress * 16}%`;
    hero.style.top = `${63 - progress * 4}%`;
    hero.style.transform = `translate(-50%, -64%) rotate(${tilt.toFixed(2)}deg)`;
    meter.style.width = `${progress * 100}%`;
    if (progress >= 1) {
      hint.textContent = 'Замок совсем рядом!';
      play.finish();
    }
  }));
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
      </div>
      <p class="forest-hint">Держи отмычку в светящейся зоне</p>
    </section>`;
  const root = ctx.screen.querySelector('.lockpick-game');
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
  const ring = ctx.screen.querySelector('.lockpick-ring');
  const zone = ctx.screen.querySelector('.lockpick-zone');
  const pin = ctx.screen.querySelector('.lockpick-pin');
  let pinAngle = -Math.PI / 2;
  let zoneAngle = 0.4;
  let hold = 0;
  let pins = 0;
  let dragging = false;
  const need = 2.2;
  const zoneWidth = 0.72;

  const setPinFromEvent = (event) => {
    const box = ring.getBoundingClientRect();
    pinAngle = Math.atan2(event.clientY - (box.top + box.height / 2), event.clientX - (box.left + box.width / 2));
  };
  const down = (event) => {
    dragging = true;
    setPinFromEvent(event);
  };
  const move = (event) => {
    if (!dragging) return;
    setPinFromEvent(event);
  };
  const up = () => {
    dragging = false;
  };
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  play.add(() => {
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
  });

  play.add(rafLoop((dt) => {
    if (pins >= 3) return;
    zoneAngle += dt * (0.85 + pins * 0.18);
    const aligned = Math.abs(angleDelta(pinAngle, zoneAngle)) < zoneWidth / 2;
    hold = aligned ? Math.min(need, hold + dt) : Math.max(0, hold - dt * 0.7);
    pin.style.transform = `rotate(${pinAngle}rad)`;
    zone.style.transform = `rotate(${zoneAngle}rad)`;
    ring.classList.toggle('is-aligned', aligned);
    meter.style.width = `${((pins + hold / need) / 3) * 100}%`;
    if (hold >= need) {
      pins += 1;
      hold = 0;
      ctx.play('bell');
      hint.textContent = pins < 3 ? `Замок поддаётся: ${pins} из 3` : 'Клетка открыта!';
      if (pins >= 3) play.finish();
    }
  }));
  return play.stop;
}

function mountProton(ctx) {
  const play = session(ctx);
  ctx.screen.innerHTML = `
    <section class="forest-game artifact-game">
      <img class="forest-bg" src="/assets/illustrations/Artifact_game.jpg" alt="Разбитый артефакт в башне архимага">
      <div class="meter" aria-hidden="true"><i></i></div>
      <div class="artifact-arena"></div>
      <p class="forest-hint">Нажимай на светящиеся частицы</p>
    </section>`;
  const hint = ctx.screen.querySelector('.forest-hint');
  const meter = ctx.screen.querySelector('.meter i');
  const arena = ctx.screen.querySelector('.artifact-arena');
  const spots = [
    [18, 28], [74, 24], [12, 48], [82, 46],
    [22, 66], [70, 64], [46, 18], [48, 72],
  ];
  let left = spots.length;
  spots.forEach(([x, y], index) => {
    const bit = document.createElement('button');
    bit.type = 'button';
    bit.className = 'particle';
    bit.style.left = `${x}%`;
    bit.style.top = `${y}%`;
    bit.style.animationDelay = `${index * 0.15}s`;
    bit.textContent = '✨';
    bit.setAttribute('aria-label', 'Частица');
    bit.addEventListener('click', () => {
      if (bit.disabled) return;
      bit.disabled = true;
      bit.classList.add('sucked');
      ctx.play('magic');
      left -= 1;
      meter.style.width = `${((spots.length - left) / spots.length) * 100}%`;
      hint.textContent = left ? `Ещё ${left}` : 'Артефакт снова цел!';
      if (!left) {
        const ringA = document.createElement('i');
        const ringB = document.createElement('i');
        ringA.className = 'orbit a';
        ringB.className = 'orbit b';
        arena.append(ringA, ringB);
        play.finish();
      }
    });
    arena.append(bit);
  });
  return play.stop;
}

function mountBattle(ctx) {
  const play = session(ctx);
  const view = shell(ctx, 'Сила артефактов', 'Нажми на подсвеченный артефакт');
  view.meter.parentElement.hidden = true;
  const tools = [
    { id: 'ring', emoji: '💍', name: 'Кольцо Света' },
    { id: 'armor', emoji: '🛡️', name: 'Доспехи АвусиниВлачьКизи' },
    { id: 'crystals', emoji: '💎', name: 'Термезий и Тандырий' },
  ];
  const steps = ['ring', 'armor', 'crystals', 'ring'];
  let step = 0;
  const row = document.createElement('div');
  row.className = 'choice-row arts';
  view.arena.append(row);
  const buttons = {};
  tools.forEach((tool) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice art';
    button.innerHTML = `<span class="art-emoji">${tool.emoji}</span><span>${tool.name}</span>`;
    button.addEventListener('click', () => choose(tool.id));
    row.append(button);
    buttons[tool.id] = button;
  });
  function mark() {
    Object.entries(buttons).forEach(([id, button]) => {
      button.classList.toggle('need', id === steps[step]);
    });
    view.hint.textContent = `Волна ${step + 1} из ${steps.length}`;
  }
  function choose(id) {
    if (step >= steps.length) return;
    if (id !== steps[step]) {
      ctx.play('funny');
      buttons[steps[step]].classList.remove('need');
      void buttons[steps[step]].offsetWidth;
      buttons[steps[step]].classList.add('need');
      view.hint.textContent = 'Нажми на подсвеченный артефакт!';
      ctx.say('Нажми на подсвеченный артефакт!');
      return;
    }
    ctx.play('magic');
    ctx.burst(ctx.stage.clientWidth / 2, ctx.stage.clientHeight * 0.4, 16);
    step += 1;
    view.meter.parentElement.hidden = false;
    view.meter.style.width = `${(step / steps.length) * 100}%`;
    if (step >= steps.length) {
      view.hint.textContent = 'Атака отражена!';
      Object.values(buttons).forEach((button) => button.classList.remove('need'));
      play.finish();
      return;
    }
    mark();
  }
  mark();
  return play.stop;
}

function mountWords(ctx) {
  const play = session(ctx);
  const view = shell(ctx, 'Заветные слова Папы', 'Какие слова разбудят Посох?');
  view.meter.parentElement.hidden = true;
  const dragon = document.createElement('div');
  dragon.className = 'dragon-face';
  dragon.textContent = '🐲';
  const row = document.createElement('div');
  row.className = 'choice-col';
  view.arena.append(dragon, row);
  const options = [
    { label: 'Абра-кадабра', sound: 'funny', line: 'Пшик! Это не те слова. Попробуй ещё!' },
    { label: 'Чихус-максимус', sound: 'sneeze', line: 'Дракон смешно чихнул! Попробуй ещё!' },
    { label: '✨ Ангел во плоти ✨', win: true },
  ];
  options.forEach((option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = option.win ? 'choice spell win-word' : 'choice spell';
    button.textContent = option.label;
    button.addEventListener('click', () => {
      if (option.win) {
        ctx.play('magic');
        ctx.whiteFlash();
        view.hint.textContent = 'Посох проснулся!';
        play.finish();
        return;
      }
      ctx.play(option.sound);
      view.hint.textContent = option.line;
      ctx.say(option.line);
      dragon.classList.remove('wobble');
      void dragon.offsetWidth;
      dragon.classList.add('wobble');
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
  g9: mountRope,
  g9b: mountLockpick,
  g10: mountProton,
  g11: mountBattle,
  g12: mountWords,
};

export function mountGame(ctx, id) {
  ctx.setSlide(0);
  return GAMES[id](ctx);
}
