const COLORS = ['#ffe08a', '#ff7eb6', '#9fd6ff', '#ffffff', '#b388ff', '#ff5d73', '#7dffa6'];
let timers = [];

function later(fn, ms) {
  const id = setTimeout(fn, ms);
  timers.push(id);
  return id;
}

export function clearFxTimers() {
  timers.forEach((id) => clearTimeout(id));
  timers = [];
}

function layerOf(stage) {
  return stage.querySelector('#fx');
}

export function stagePoint(stage, element) {
  const stageBox = stage.getBoundingClientRect();
  const box = element.getBoundingClientRect();
  return {
    x: box.left - stageBox.left + box.width / 2,
    y: box.top - stageBox.top + box.height / 2,
  };
}

export function burst(stage, x, y, count = 16) {
  const layer = layerOf(stage);
  for (let index = 0; index < count; index += 1) {
    const bit = document.createElement('i');
    const angle = (Math.PI * 2 * index) / count + Math.random() * 0.4;
    const distance = 36 + Math.random() * 70;
    bit.className = 'bit';
    bit.style.setProperty('--x', `${x}px`);
    bit.style.setProperty('--y', `${y}px`);
    bit.style.setProperty('--dx', `${Math.cos(angle) * distance}px`);
    bit.style.setProperty('--dy', `${Math.sin(angle) * distance}px`);
    bit.style.setProperty('--rot', `${Math.random() * 180}deg`);
    bit.style.setProperty('--s', `${4 + Math.random() * 6}px`);
    bit.style.setProperty('--c', COLORS[index % COLORS.length]);
    bit.addEventListener('animationend', () => bit.remove());
    layer.appendChild(bit);
  }
}

export function confetti(stage, count = 56) {
  const layer = layerOf(stage);
  const width = stage.clientWidth;
  for (let index = 0; index < count; index += 1) {
    const bit = document.createElement('i');
    bit.className = 'confetti-bit';
    bit.style.setProperty('--x', `${Math.random() * width}px`);
    bit.style.setProperty('--c', COLORS[index % COLORS.length]);
    bit.style.setProperty('--rot', `${Math.random() * 360}deg`);
    bit.style.setProperty('--dur', `${1100 + Math.random() * 900}ms`);
    bit.addEventListener('animationend', () => bit.remove());
    layer.appendChild(bit);
  }
}

export function fireworks(stage) {
  [0.22, 0.5, 0.78].forEach((origin, index) => {
    later(() => {
      burst(stage, stage.clientWidth * origin, stage.clientHeight * (0.28 + index * 0.06), 22);
    }, index * 180);
  });
  confetti(stage, 40);
}

export function flash(stage) {
  const node = document.createElement('div');
  node.className = 'gold-flash';
  layerOf(stage).appendChild(node);
  node.addEventListener('animationend', () => node.remove());
}

export function whiteFlash(stage) {
  const node = document.createElement('div');
  node.className = 'white-flash';
  layerOf(stage).appendChild(node);
  node.addEventListener('animationend', () => node.remove());
}

export function beastFlash(stage) {
  const node = document.createElement('div');
  node.className = 'beast-flash';
  layerOf(stage).appendChild(node);
  node.addEventListener('animationend', () => node.remove());
}

export function iceFlash(stage) {
  const node = document.createElement('div');
  node.className = 'ice-flash';
  layerOf(stage).appendChild(node);
  node.addEventListener('animationend', () => node.remove());
}

export function sparkle(stage, count = 16) {
  const layer = layerOf(stage);
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  for (let index = 0; index < count; index += 1) {
    const bit = document.createElement('i');
    bit.className = 'sparkle-bit';
    bit.style.setProperty('--x', `${width * (0.12 + Math.random() * 0.76)}px`);
    bit.style.setProperty('--y', `${height * (0.18 + Math.random() * 0.52)}px`);
    bit.style.setProperty('--dx', `${(Math.random() - 0.5) * 70}px`);
    bit.style.setProperty('--dy', `${-28 - Math.random() * 70}px`);
    bit.style.setProperty('--s', `${5 + Math.random() * 8}px`);
    bit.style.setProperty('--delay', `${Math.random() * 180}ms`);
    bit.style.setProperty('--c', index % 2 ? '#fff6cf' : '#ffe08a');
    bit.addEventListener('animationend', () => bit.remove());
    layer.appendChild(bit);
  }
}

export function mountSalute(host) {
  const canvas = document.createElement('canvas');
  canvas.className = 'salute';
  host.appendChild(canvas);
  const context = canvas.getContext('2d');
  const sparks = [];
  let running = true;
  let frame = 0;
  let cool = 0;

  function resize() {
    const rect = host.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function boom(x, y, color) {
    for (let index = 0; index < 26; index += 1) {
      const angle = (Math.PI * 2 * index) / 26 + Math.random() * 0.2;
      const speed = 1.1 + Math.random() * 2.5;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        color,
      });
    }
  }

  function draw() {
    if (!running) return;
    const width = canvas.clientWidth || host.clientWidth;
    const height = canvas.clientHeight || host.clientHeight;
    context.clearRect(0, 0, width, height);
    cool -= 1;
    if (cool <= 0) {
      boom(
        width * (0.18 + Math.random() * 0.64),
        height * (0.12 + Math.random() * 0.22),
        COLORS[Math.floor(Math.random() * COLORS.length)],
      );
      cool = 22;
    }
    for (let index = sparks.length - 1; index >= 0; index -= 1) {
      const spark = sparks[index];
      spark.x += spark.vx;
      spark.y += spark.vy;
      spark.vy += 0.025;
      spark.life -= 0.014;
      if (spark.life <= 0) {
        sparks.splice(index, 1);
        continue;
      }
      context.globalAlpha = Math.max(0, spark.life);
      context.fillStyle = spark.color;
      context.beginPath();
      context.arc(spark.x, spark.y, 2.6, 0, Math.PI * 2);
      context.fill();
    }
    context.globalAlpha = 1;
    frame = requestAnimationFrame(draw);
  }

  resize();
  frame = requestAnimationFrame(draw);
  return () => {
    running = false;
    cancelAnimationFrame(frame);
    canvas.remove();
  };
}

export function hearts(stage, count = 10) {
  const layer = layerOf(stage);
  const width = stage.clientWidth;
  const height = stage.clientHeight;
  const glyphs = ['💛', '💗', '✨', '🤍'];
  for (let index = 0; index < count; index += 1) {
    const bit = document.createElement('i');
    bit.className = 'heart-bit';
    bit.textContent = glyphs[index % glyphs.length];
    bit.style.setProperty('--x', `${width * (0.18 + Math.random() * 0.64)}px`);
    bit.style.setProperty('--y', `${height * (0.28 + Math.random() * 0.36)}px`);
    bit.style.setProperty('--dx', `${(Math.random() - 0.5) * 80}px`);
    bit.style.setProperty('--dy', `${-40 - Math.random() * 90}px`);
    bit.style.setProperty('--delay', `${Math.random() * 220}ms`);
    bit.style.setProperty('--s', `${16 + Math.random() * 12}px`);
    bit.addEventListener('animationend', () => bit.remove());
    layer.appendChild(bit);
  }
}

export function floatText(stage, x, y, text) {
  const node = document.createElement('span');
  node.className = 'float-text';
  node.textContent = text;
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  node.addEventListener('animationend', () => node.remove());
  layerOf(stage).appendChild(node);
}

function addFallingBits(layer, count, gold) {
  for (let index = 0; index < count; index += 1) {
    const bit = document.createElement('i');
    const glyph = !gold && Math.random() > 0.7;
    bit.className = gold ? 'book-flake is-gold' : 'book-flake';
    if (glyph) bit.textContent = '❄';
    bit.style.left = `${Math.random() * 100}%`;
    bit.style.animationDuration = `${5.2 + Math.random() * 5.4}s`;
    bit.style.animationDelay = `${-Math.random() * 7}s`;
    bit.style.setProperty('--size', glyph ? `${11 + Math.random() * 8}px` : `${4 + Math.random() * (gold ? 4 : 5)}px`);
    bit.style.opacity = String(gold ? 0.55 + Math.random() * 0.3 : 0.4 + Math.random() * 0.4);
    layer.appendChild(bit);
  }
}

export function startAmbient(host) {
  const layer = document.createElement('div');
  layer.id = 'ambient';
  layer.setAttribute('aria-hidden', 'true');
  host.appendChild(layer);

  const snow = document.createElement('div');
  snow.className = 'ambient-snow';
  addFallingBits(snow, 12, false);
  addFallingBits(snow, 7, true);

  const rays = document.createElement('div');
  rays.className = 'ambient-rays';
  addFallingBits(rays, 9, true);

  const mist = document.createElement('div');
  mist.className = 'ambient-mist';
  const puffs = Array.from({ length: 6 }, () => {
    const puff = document.createElement('i');
    mist.appendChild(puff);
    return puff;
  });
  const mistTimers = [];
  let mistRunning = false;

  function laterMist(fn, ms) {
    const id = window.setTimeout(() => {
      const index = mistTimers.indexOf(id);
      if (index >= 0) mistTimers.splice(index, 1);
      fn();
    }, ms);
    mistTimers.push(id);
  }

  function placePuff(puff) {
    puff.style.left = `${2 + Math.random() * 68}%`;
    puff.style.top = `${4 + Math.random() * 66}%`;
    puff.style.width = `${28 + Math.random() * 8}%`;
    puff.style.height = `${20 + Math.random() * 6}%`;
  }

  function cyclePuff(puff) {
    if (!mistRunning) return;
    placePuff(puff);
    puff.classList.remove('is-on');
    void puff.offsetWidth;
    window.requestAnimationFrame(() => {
      if (mistRunning) puff.classList.add('is-on');
    });
    laterMist(() => {
      if (!mistRunning) return;
      puff.classList.remove('is-on');
      laterMist(() => {
        if (!mistRunning) return;
        laterMist(() => cyclePuff(puff), 1000);
      }, 5000);
    }, 5000);
  }

  function stopMist() {
    mistRunning = false;
    mistTimers.forEach((id) => window.clearTimeout(id));
    mistTimers.length = 0;
    puffs.forEach((puff) => puff.classList.remove('is-on'));
  }

  function startMist() {
    if (mistRunning) return;
    mistRunning = true;
    puffs.forEach((puff, index) => {
      laterMist(() => cyclePuff(puff), index * 900);
    });
  }

  layer.append(snow, rays, mist);

  return {
    setMode(mode) {
      layer.hidden = !mode;
      layer.dataset.mode = mode || '';
      if (mode === 'mist') {
        startMist();
        return;
      }
      stopMist();
    },
  };
}

export function startSky(canvas) {
  const context = canvas.getContext('2d');
  const stars = Array.from({ length: 70 }, () => ({
    rx: Math.random(),
    ry: Math.random(),
    r: Math.random() < 0.12 ? 1.8 : 0.6 + Math.random() * 1.1,
    phase: Math.random() * Math.PI * 2,
    speed: 0.6 + Math.random() * 1.4,
    color: ['#fff', '#ffe7a8', '#c7e4ff', '#ffd0ea'][Math.floor(Math.random() * 4)],
    bright: Math.random() < 0.14,
  }));
  const snow = Array.from({ length: 36 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 1 + Math.random() * 2.4,
    vy: 0.15 + Math.random() * 0.45,
    phase: Math.random() * Math.PI * 2,
    a: 0.35 + Math.random() * 0.6,
  }));

  let frame = 0;
  let running = true;
  let paused = false;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, rect.width * dpr);
    canvas.height = Math.max(1, rect.height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function draw(time) {
    if (!running || paused) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#07091a');
    sky.addColorStop(0.5, '#171348');
    sky.addColorStop(1, '#2a1746');
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    const nebula = context.createRadialGradient(width * 0.2, height * 0.12, 10, width * 0.2, height * 0.12, width * 0.75);
    nebula.addColorStop(0, 'rgba(120, 80, 210, 0.32)');
    nebula.addColorStop(1, 'rgba(120, 80, 210, 0)');
    context.fillStyle = nebula;
    context.fillRect(0, 0, width, height);

    const glow = context.createRadialGradient(width * 0.8, height * 0.82, 10, width * 0.8, height * 0.82, width * 0.5);
    glow.addColorStop(0, 'rgba(255, 140, 180, 0.16)');
    glow.addColorStop(1, 'rgba(255, 140, 180, 0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    stars.forEach((star) => {
      const alpha = 0.35 + (Math.sin(time * 0.002 * star.speed + star.phase) * 0.5 + 0.5) * 0.65;
      const x = star.rx * width;
      const y = star.ry * height;
      context.globalAlpha = alpha;
      context.fillStyle = star.color;
      context.beginPath();
      context.arc(x, y, star.r, 0, Math.PI * 2);
      context.fill();
      if (star.bright) {
        context.strokeStyle = 'rgba(255,255,255,0.75)';
        context.lineWidth = 1;
        context.beginPath();
        context.moveTo(x - 6, y);
        context.lineTo(x + 6, y);
        context.moveTo(x, y - 6);
        context.lineTo(x, y + 6);
        context.stroke();
      }
    });
    context.globalAlpha = 1;

    snow.forEach((flake) => {
      flake.y += flake.vy;
      flake.x += Math.sin(time * 0.001 + flake.phase) * 0.0012;
      if (flake.y > 1.05) {
        flake.y = -0.02;
        flake.x = Math.random();
      }
      context.globalAlpha = flake.a;
      context.fillStyle = '#ffffff';
      context.beginPath();
      context.arc(flake.x * width, flake.y * height, flake.r, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;

    const vignette = context.createRadialGradient(width / 2, height / 2, width * 0.3, width / 2, height / 2, width * 0.85);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.28)');
    context.fillStyle = vignette;
    context.fillRect(0, 0, width, height);

    frame = requestAnimationFrame(draw);
  }

  resize();
  const observer = new ResizeObserver(() => resize());
  observer.observe(canvas);
  frame = requestAnimationFrame(draw);

  return {
    stop() {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
    },
    setCovered(covered) {
      if (paused === covered) return;
      paused = covered;
      canvas.classList.toggle('is-paused', covered);
      if (covered) {
        cancelAnimationFrame(frame);
        frame = 0;
        context.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
        return;
      }
      if (running) frame = requestAnimationFrame(draw);
    },
  };
}
