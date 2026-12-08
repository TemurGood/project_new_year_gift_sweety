import { ASSETS_CONFIG, getCharacter } from '../config/assets.js';
import { bindImageFallbacks, escapeHtml, medalMarkup } from '../ui.js';

const SPOTS = [
  { left: '2%', top: '2%' },
  { left: '50%', top: '6%' },
  { left: '4%', top: '46%' },
  { left: '48%', top: '48%' },
];

const BANDS = [
  ['#ff4d6d', '98%', '100%', '9px'],
  ['#ff9f1c', '86%', '86%', '9px'],
  ['#ffe66d', '74%', '72%', '9px'],
  ['#7ae582', '62%', '58%', '8px'],
  ['#4cc9f0', '50%', '44%', '8px'],
  ['#b388ff', '38%', '30%', '8px'],
];

function rainbowMarkup(grow) {
  const bands = BANDS.map(
    ([color, width, height, border]) =>
      `<span style="width:${width};height:${height};border-width:${border};border-color:${color}"></span>`,
  ).join('');
  return `<div class="rainbow" style="--grow:${grow}">${bands}</div>`;
}

function chasmMarkup(grow, brothers) {
  const line = brothers.map((person) => medalMarkup(person, { labels: false, tag: 'div' })).join('');
  return `<div class="chasm">
    <div class="ledge left"></div>
    <div class="ledge right"></div>
    ${rainbowMarkup(grow)}
    <div class="bridge-line">${line}</div>
  </div>`;
}

export function mountClouds(ctx, phaseStart) {
  const brothers = ASSETS_CONFIG.cast.brothers.map((id) => getCharacter(id));
  const tapsNeeded = ASSETS_CONFIG.settings.cloudTaps;
  let phase = phaseStart;
  let called = phase === 2 ? Math.max(0, Math.min(ctx.slide || 0, brothers.length)) : 0;
  const pops = tapsNeeded.map(() => 0);
  const revealed = brothers.map(() => phase === 2);
  let timer = 0;
  let growFrom = called / brothers.length;

  function renderPhase1() {
    const clouds = brothers
      .map((person, index) => {
        if (revealed[index]) {
          return `<div class="revealed" style="left:${SPOTS[index].left};top:${SPOTS[index].top}">${medalMarkup(person, { labels: true, tag: 'div' })}</div>`;
        }
        const dots = Array.from({ length: tapsNeeded[index] }, (_, dot) => `<i class="${dot < pops[index] ? 'on' : ''}"></i>`).join('');
        return `<button class="cloud" type="button" data-index="${index}" style="left:${SPOTS[index].left};top:${SPOTS[index].top}" aria-label="Снежная тучка">
          <span class="puff a"></span>
          <span class="puff b"></span>
          <span class="puff c"></span>
          <span class="cloud-face">☺</span>
          <span class="cloud-dots">${dots}</span>
        </button>`;
      })
      .join('');

    ctx.screen.innerHTML = `<section class="clouds-play screen-in">
      <div class="clouds-head">
        <span class="kicker">Глава 4 · Снежные тучи</span>
        <h2 class="prompt">Лопни все тучки!</h2>
        <p class="hint">Нажми на тучку несколько раз</p>
      </div>
      <div class="cloud-field">${clouds}</div>
      ${chasmMarkup(0, [])}
    </section>`;
    bindImageFallbacks(ctx.screen);
    ctx.screen.querySelectorAll('.cloud').forEach((cloud) => {
      cloud.onclick = () => popCloud(Number(cloud.dataset.index), cloud);
    });
  }

  function popCloud(index, cloud) {
    if (revealed[index]) return;
    pops[index] += 1;
    cloud.classList.remove('squish');
    void cloud.offsetWidth;
    cloud.classList.add('squish');
    cloud.querySelectorAll('.cloud-dots i').forEach((dot, dotIndex) => {
      dot.classList.toggle('on', dotIndex < pops[index]);
    });
    const point = ctx.point(cloud);
    ctx.burst(point.x, point.y - 10, 10);
    if (pops[index] < tapsNeeded[index]) {
      ctx.audio.play('click');
      ctx.haptic('light');
      return;
    }
    revealed[index] = true;
    ctx.audio.play('pop');
    ctx.haptic('success');
    if (revealed.every(Boolean)) {
      ctx.audio.play('fanfare');
      ctx.confetti();
      timer = window.setTimeout(() => {
        phase = 2;
        called = 0;
        growFrom = 0;
        renderPhase2();
      }, 700);
    }
    renderPhase1();
  }

  function renderPhase2() {
    ctx.setSlide(Math.min(called, brothers.length - 1));
    const done = called >= brothers.length;
    const target = done ? null : brothers[called];
    const waiting = brothers.slice(called);
    const lined = brothers.slice(0, called);
    const prompt = done ? 'Радужный мост готов!' : `Позови ${target.callAs}!`;
    const grid = waiting.map((person) => medalMarkup(person, { labels: true })).join('');
    ctx.screen.innerHTML = `<section class="clouds-play screen-in">
      <div class="clouds-head">
        <span class="kicker">Глава 4 · Братья-рыцари</span>
        <h2 class="prompt">${escapeHtml(prompt)}</h2>
        <p class="bubble"></p>
      </div>
      <div class="call-grid">${grid}</div>
      ${chasmMarkup(growFrom, lined)}
      <div class="actions">
        <button class="btn" type="button" data-action="next" ${done ? '' : 'hidden'}>🏰 К замку Дракона!</button>
      </div>
    </section>`;
    bindImageFallbacks(ctx.screen);
    const rainbow = ctx.screen.querySelector('.rainbow');
    requestAnimationFrame(() => {
      rainbow?.style.setProperty('--grow', String(called / brothers.length));
    });
    if (!done) ctx.speech.say(prompt, target.voice);
    else ctx.speech.say('Радужный мост готов!');

    ctx.screen.querySelectorAll('.call-grid .medal').forEach((medal) => {
      medal.onclick = () => callBrother(medal.dataset.id, medal);
    });
    const next = ctx.screen.querySelector('[data-action="next"]');
    if (next) {
      next.onclick = () => {
        ctx.audio.play('click');
        ctx.goto('ch5', 0);
      };
    }
  }

  function callBrother(id, medal) {
    if (called >= brothers.length) return;
    const target = brothers[called];
    if (id !== target.id) {
      const person = getCharacter(id);
      const line = `Это ${person.spoken}! А давай позовём ${target.callAs}!`;
      ctx.screen.querySelector('.bubble').textContent = line;
      ctx.audio.play('nudge');
      ctx.speech.say(line);
      medal.classList.remove('is-wobble');
      void medal.offsetWidth;
      medal.classList.add('is-wobble');
      const point = ctx.point(medal);
      ctx.floatText(point.x, point.y, '😊');
      return;
    }
    growFrom = called / brothers.length;
    called += 1;
    ctx.audio.play(called >= brothers.length ? 'fanfare' : 'bell');
    ctx.haptic('success');
    const point = ctx.point(medal);
    ctx.burst(point.x, point.y, 16);
    if (called >= brothers.length) ctx.fireworks();
    renderPhase2();
  }

  if (phase === 2) renderPhase2();
  else {
    ctx.speech.say('Лопни все тучки!');
    renderPhase1();
  }

  const offDev = ctx.onDevComplete(() => {
    window.clearTimeout(timer);
    if (phase === 1) {
      phase = 2;
      called = 0;
      growFrom = 0;
      ctx.audio.play('fanfare');
      renderPhase2();
      return;
    }
    if (called < brothers.length) {
      called = brothers.length;
      growFrom = 1;
      ctx.audio.play('fanfare');
      ctx.fireworks();
      renderPhase2();
      return;
    }
    ctx.goto('ch5', 0);
  });

  return () => {
    window.clearTimeout(timer);
    offDev();
  };
}
