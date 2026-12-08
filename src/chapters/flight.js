import { ASSETS_CONFIG, getCharacter } from '../config/assets.js';

export function mountFlight(ctx) {
  const goal = ASSETS_CONFIG.settings.collectGoal;
  const catalog = ASSETS_CONFIG.flightItems;
  const heroine = getCharacter('mehrinur');
  const photo = new Image();
  if (heroine.photo) photo.src = heroine.photo;

  ctx.screen.innerHTML = `<section class="flight-root screen-in">
    <canvas class="game-canvas" aria-label="Полёт к Луне"></canvas>
    <div class="hud">
      <div class="flight-hint">Нажимай на экран</div>
      <div class="collect-pill">✨ 0 / ${goal}</div>
      <aside class="moon-meter" aria-label="Путь до Луны">
        <div class="moon-meter-title">Путь<br>до Луны</div>
        <div class="moon-meter-moon">🌙</div>
        <div class="moon-meter-track"><div class="moon-meter-fill"></div></div>
        <div class="moon-meter-pct">0%</div>
      </aside>
    </div>
  </section>`;

  const root = ctx.screen.querySelector('.flight-root');
  const canvas = root.querySelector('canvas');
  const hint = root.querySelector('.flight-hint');
  const pill = root.querySelector('.collect-pill');
  const fill = root.querySelector('.moon-meter-fill');
  const pct = root.querySelector('.moon-meter-pct');
  const context = canvas.getContext('2d');

  const state = {
    playerX: 0,
    targetX: 0,
    hop: 0,
    collected: 0,
    items: [],
    trail: [],
    landing: false,
    left: false,
    spawnIn: 400,
    lastWhoosh: 0,
    landStart: 0,
    ready: false,
  };
  let width = 1;
  let height = 1;
  let raf = 0;
  let landTimer = 0;
  let last = performance.now();
  const clouds = [];

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const nextWidth = Math.max(1, rect.width);
    const nextHeight = Math.max(1, rect.height);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, nextWidth * dpr);
    canvas.height = Math.max(1, nextHeight * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!state.ready || width < 20) {
      state.playerX = nextWidth * 0.5;
      state.targetX = nextWidth * 0.5;
      state.ready = true;
    }
    width = nextWidth;
    height = nextHeight;
    state.targetX = Math.max(46, Math.min(width - 78, state.targetX));
    state.playerX = Math.max(46, Math.min(width - 78, state.playerX));
  }

  function spawn(nearPlayer) {
    const type = catalog[Math.floor(Math.random() * catalog.length)];
    const near = nearPlayer || Math.random() < 0.4;
    const raw = near ? state.playerX + (Math.random() * 150 - 75) : 40 + Math.random() * Math.max(40, width - 80);
    state.items.push({
      type,
      x: Math.max(36, Math.min(width - 36, raw)),
      y: -30 - Math.random() * 90,
      phase: Math.random() * Math.PI * 2,
      speed: 58 + Math.random() * 36,
    });
  }

  function boost(x) {
    if (state.landing) return;
    state.targetX = Math.max(46, Math.min(width - 78, x));
    state.hop = 46;
    const now = performance.now();
    if (now - state.lastWhoosh > 160) {
      state.lastWhoosh = now;
      ctx.audio.play('whoosh');
    }
  }

  function onPointer(event) {
    const rect = canvas.getBoundingClientRect();
    boost(event.clientX - rect.left);
  }

  function onKey(event) {
    if (event.code !== 'Space' && event.code !== 'ArrowLeft' && event.code !== 'ArrowRight') return;
    if (event.code === 'Space') {
      event.preventDefault();
      boost(width / 2);
    }
    if (event.code === 'ArrowLeft') boost(state.playerX - 70);
    if (event.code === 'ArrowRight') boost(state.playerX + 70);
  }

  function updateHud() {
    const progress = Math.min(100, Math.round((state.collected / goal) * 100));
    fill.style.height = `${progress}%`;
    pct.textContent = `${progress}%`;
    pill.textContent = `✨ ${state.collected} / ${goal}`;
  }

  function exit() {
    if (state.left) return;
    state.left = true;
    ctx.goto('ch2-intro');
  }

  function startLanding() {
    if (state.landing) return;
    state.landing = true;
    state.items = [];
    state.landStart = performance.now();
    updateHud();
    hint.textContent = 'Луна!';
    ctx.audio.play('fanfare');
    ctx.confetti();
    ctx.haptic('success');
    landTimer = window.setTimeout(exit, 2400);
  }

  function collect(item) {
    if (state.landing || state.collected >= goal) return;
    state.collected += 1;
    ctx.audio.play('bell');
    ctx.haptic('light');
    ctx.burst(item.x, item.y, 14);
    ctx.floatText(item.x, item.y, '+✨');
    updateHud();
    hint.textContent = state.collected >= goal ? 'Луна близко!' : 'Лови огоньки и подарки!';
    if (state.collected >= goal) startLanding();
  }

  function drawMoon(x, y, radius) {
    const gradient = context.createRadialGradient(x - radius * 0.3, y - radius * 0.35, radius * 0.1, x, y, radius);
    gradient.addColorStop(0, '#fff8dc');
    gradient.addColorStop(1, '#f0c24a');
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = 'rgba(196, 140, 50, 0.35)';
    [
      [-0.22, -0.05, 0.16],
      [0.28, 0.16, 0.1],
      [0.02, 0.32, 0.09],
    ].forEach(([dx, dy, scale]) => {
      context.beginPath();
      context.arc(x + dx * radius, y + dy * radius, scale * radius, 0, Math.PI * 2);
      context.fill();
    });
    context.fillStyle = '#6b4a16';
    context.beginPath();
    context.arc(x - radius * 0.2, y - radius * 0.08, radius * 0.05, 0, Math.PI * 2);
    context.arc(x + radius * 0.2, y - radius * 0.08, radius * 0.05, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#c4842a';
    context.lineWidth = 3;
    context.beginPath();
    context.arc(x, y + radius * 0.08, radius * 0.28, 0.2, Math.PI - 0.2);
    context.stroke();
  }

  function drawPlayer(x, y, time) {
    const flap = Math.sin(time * 0.012) * 6;
    context.save();
    context.translate(x, y);
    context.fillStyle = 'rgba(255, 236, 186, 0.95)';
    context.beginPath();
    context.ellipse(-34, 6, 26, 11 + flap * 0.2, -0.5, 0, Math.PI * 2);
    context.ellipse(34, 6, 26, 11 - flap * 0.15, 0.5, 0, Math.PI * 2);
    context.fill();
    if (state.hop > 8) {
      const flame = context.createLinearGradient(0, 28, 0, 52);
      flame.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
      flame.addColorStop(1, 'rgba(255, 120, 40, 0)');
      context.fillStyle = flame;
      context.beginPath();
      context.ellipse(0, 40, 8, 14, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.beginPath();
    context.arc(0, 0, 30, 0, Math.PI * 2);
    const face = context.createLinearGradient(-20, -20, 20, 24);
    face.addColorStop(0, heroine.colors[0]);
    face.addColorStop(1, heroine.colors[1]);
    context.fillStyle = face;
    context.fill();
    context.lineWidth = 4;
    context.strokeStyle = '#f6d48a';
    context.stroke();
    if (heroine.photo && photo.complete && photo.naturalWidth) {
      context.save();
      context.beginPath();
      context.arc(0, 0, 26, 0, Math.PI * 2);
      context.clip();
      context.drawImage(photo, -26, -26, 52, 52);
      context.restore();
    } else {
      context.font = '32px serif';
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(heroine.emoji, 0, 2);
    }
    context.restore();
  }

  function drawItem(item, time) {
    context.save();
    context.translate(item.x, item.y);
    context.rotate(Math.sin(time * 0.003 + item.phase) * 0.2);
    context.font = '42px serif';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.shadowColor = '#ffe08a';
    context.shadowBlur = 18;
    context.fillText(item.type.emoji, 0, 0);
    context.restore();
  }

  function ensureClouds() {
    if (clouds.length || width < 10) return;
    clouds.push(
      { x: width * 0.22, y: height * 0.2, scale: 1, speed: 12 },
      { x: width * 0.7, y: height * 0.38, scale: 1.2, speed: 16 },
      { x: width * 0.4, y: height * 0.55, scale: 0.85, speed: 10 },
    );
  }

  function frame(now) {
    const dt = Math.min(34, now - last);
    last = now;
    state.playerX += (state.targetX - state.playerX) * Math.min(1, dt * 0.01);
    state.hop += (0 - state.hop) * Math.min(1, dt * 0.005);
    const baseY = height * 0.72;
    let drawY = baseY - state.hop + Math.sin(now * 0.003) * 8;

    ensureClouds();
    clouds.forEach((cloud) => {
      cloud.y += cloud.speed * (dt / 1000) * (state.hop > 10 ? 1.6 : 0.45);
      if (cloud.y > height + 40) {
        cloud.y = -40;
        cloud.x = 30 + Math.random() * Math.max(20, width - 60);
      }
    });

    if (!state.landing) {
      state.spawnIn -= dt;
      if (state.items.length < 3 && state.spawnIn <= 0) {
        spawn(false);
        state.spawnIn = 1050;
      }
      const kept = [];
      state.items.forEach((item) => {
        item.y += item.speed * (dt / 1000);
        item.x += Math.sin(now * 0.0015 + item.phase) * 0.35;
        const dx = state.playerX - item.x;
        const dy = drawY - item.y;
        if (Math.abs(dx) < 78 && dy > 0 && dy < 130) {
          item.x += dx * Math.min(0.05, dt * 0.001);
        }
        const hit = Math.hypot(item.x - state.playerX, item.y - drawY) < 56;
        if (hit) {
          collect(item);
          return;
        }
        if (state.landing) return;
        if (item.y > height + 50) {
          item.y = -36;
          const raw = Math.random() < 0.4
            ? state.playerX + (Math.random() * 120 - 60)
            : 40 + Math.random() * Math.max(40, width - 80);
          item.x = Math.max(36, Math.min(width - 36, raw));
        }
        kept.push(item);
      });
      if (!state.landing) state.items = kept;
    }

    let moonY = -180;
    const moonR = 82;
    if (state.landing) {
      const progress = Math.min(1, (now - state.landStart) / 1500);
      const ease = 1 - (1 - progress) ** 3;
      moonY = -100 + ease * (height * 0.18 + 100);
      drawY = baseY + (moonY + moonR * 0.78 - baseY) * ease;
      state.targetX = width * 0.5;
    }

    state.trail.push({ x: state.playerX, y: drawY });
    if (state.trail.length > 14) state.trail.shift();

    context.clearRect(0, 0, width, height);
    clouds.forEach((cloud) => {
      context.fillStyle = 'rgba(255,255,255,0.16)';
      context.beginPath();
      context.ellipse(cloud.x, cloud.y, 50 * cloud.scale, 18 * cloud.scale, 0, 0, Math.PI * 2);
      context.ellipse(cloud.x - 28 * cloud.scale, cloud.y + 6, 30 * cloud.scale, 14 * cloud.scale, 0, 0, Math.PI * 2);
      context.ellipse(cloud.x + 30 * cloud.scale, cloud.y + 4, 28 * cloud.scale, 14 * cloud.scale, 0, 0, Math.PI * 2);
      context.fill();
    });
    if (state.landing) drawMoon(width / 2, moonY, moonR);

    state.trail.forEach((point, index) => {
      context.globalAlpha = (index / state.trail.length) * 0.45;
      context.fillStyle = '#ffe7a8';
      context.beginPath();
      context.arc(point.x, point.y + 24, 3.5, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;
    state.items.forEach((item) => drawItem(item, now));
    drawPlayer(state.playerX, drawY, now);
    raf = requestAnimationFrame(frame);
  }

  resize();
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);
  canvas.addEventListener('pointerdown', onPointer);
  window.addEventListener('keydown', onKey);
  raf = requestAnimationFrame(frame);

  const offDev = ctx.onDevComplete(() => {
    if (!state.landing) startLanding();
  });

  return () => {
    cancelAnimationFrame(raf);
    window.clearTimeout(landTimer);
    observer.disconnect();
    canvas.removeEventListener('pointerdown', onPointer);
    window.removeEventListener('keydown', onKey);
    offDev();
  };
}
