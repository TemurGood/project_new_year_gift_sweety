import { ASSETS_CONFIG } from '../config/assets.js';
import { ornamentMarkup, pipsMarkup } from '../ui.js';

const SLOT_DEFS = [
  { id: 'top', x: 50, y: 15, star: true },
  { id: 'a', x: 42, y: 33 },
  { id: 'b', x: 58, y: 33 },
  { id: 'c', x: 34, y: 49 },
  { id: 'd', x: 50, y: 47 },
  { id: 'e', x: 66, y: 49 },
  { id: 'f', x: 38, y: 66 },
  { id: 'g', x: 62, y: 66 },
];

function treeSvg() {
  return `<svg class="tree-svg" viewBox="0 0 100 100" aria-hidden="true">
    <ellipse cx="50" cy="93" rx="34" ry="5.2" fill="#e7f3ff"/>
    <rect x="45" y="74" width="10" height="16" rx="2" fill="#8a5a32"/>
    <polygon points="50,42 90,76 10,76" fill="#0d7a45"/>
    <polygon points="50,28 80,56 20,56" fill="#149454"/>
    <polygon points="50,14 68,36 32,36" fill="#2fbe6a"/>
    <ellipse cx="50" cy="35.2" rx="11" ry="1.5" fill="rgba(255,255,255,.9)"/>
    <ellipse cx="50" cy="55" rx="18" ry="1.6" fill="rgba(255,255,255,.85)"/>
    <ellipse cx="50" cy="74.6" rx="26" ry="1.7" fill="rgba(255,255,255,.8)"/>
    <g class="bulbs">
      <circle cx="40" cy="34" r="1.5" fill="#ff5d73"/>
      <circle cx="58" cy="33" r="1.5" fill="#ffd76a"/>
      <circle cx="32" cy="50" r="1.6" fill="#7dffa6"/>
      <circle cx="50" cy="52" r="1.6" fill="#7ec8ff"/>
      <circle cx="68" cy="50" r="1.6" fill="#ff7ab8"/>
      <circle cx="38" cy="68" r="1.7" fill="#ffe08a"/>
      <circle cx="62" cy="69" r="1.7" fill="#ff5d73"/>
      <circle cx="50" cy="18" r="1.8" fill="#fff4c2"/>
    </g>
  </svg>`;
}

export function mountTree(ctx) {
  const ornaments = ASSETS_CONFIG.ornaments.map((item) => ({ ...item, placed: false, slotId: null }));
  const slots = SLOT_DEFS.map((slot) => ({ ...slot, filled: false, el: null, cx: 0, cy: 0 }));

  ctx.screen.innerHTML = `<section class="tree-play screen-in">
    <div class="tree-top">
      <p class="hint">Нажми на игрушку — она сама улетит на ёлку</p>
      <div class="pip-row">${pipsMarkup(ornaments.length, 0)}</div>
    </div>
    <div class="tree-area">
      <div class="tree-frame">
        ${treeSvg()}
        <div class="tree-slots">
          ${slots
            .map(
              (slot) =>
                `<div class="slot" data-slot="${slot.id}" style="left:${slot.x}%;top:${slot.y}%"></div>`,
            )
            .join('')}
        </div>
      </div>
    </div>
    <div class="tray">
      ${ornaments.map((item) => `<i class="tray-cell" data-home="${item.id}"></i>`).join('')}
    </div>
    <div class="ornament-layer">
      ${ornaments
        .map(
          (item) =>
            `<button class="ornament" type="button" data-id="${item.id}" aria-label="${item.name}">${ornamentMarkup(item)}</button>`,
        )
        .join('')}
    </div>
    <div class="actions">
      <button class="btn" type="button" data-action="next" hidden>✨ Посмотреть в Лунное Зеркало ➔</button>
    </div>
  </section>`;

  const root = ctx.screen.querySelector('.tree-play');
  const hint = root.querySelector('.hint');
  const pipRow = root.querySelector('.pip-row');
  const next = root.querySelector('[data-action="next"]');
  let drag = null;
  let done = false;

  ornaments.forEach((item) => {
    item.el = root.querySelector(`.ornament[data-id="${item.id}"]`);
  });
  slots.forEach((slot) => {
    slot.el = root.querySelector(`.slot[data-slot="${slot.id}"]`);
  });

  function apply(item) {
    item.el.style.left = `${item.x}px`;
    item.el.style.top = `${item.y}px`;
  }

  function measure() {
    const box = root.getBoundingClientRect();
    slots.forEach((slot) => {
      const slotBox = slot.el.getBoundingClientRect();
      slot.cx = slotBox.left - box.left + slotBox.width / 2;
      slot.cy = slotBox.top - box.top + slotBox.height / 2;
    });
    ornaments.forEach((item) => {
      if (item.placed) {
        const slot = slots.find((entry) => entry.id === item.slotId);
        item.x = slot.cx;
        item.y = slot.cy;
        apply(item);
        return;
      }
      if (item.dragging) return;
      const home = root.querySelector(`[data-home="${item.id}"]`);
      const homeBox = home.getBoundingClientRect();
      item.homeX = homeBox.left - box.left + homeBox.width / 2;
      item.homeY = homeBox.top - box.top + homeBox.height / 2;
      item.x = item.homeX;
      item.y = item.homeY;
      apply(item);
    });
  }

  function nextSlot(kind) {
    if (kind === 'star') return slots.find((slot) => slot.star && !slot.filled);
    return slots.find((slot) => !slot.star && !slot.filled);
  }

  function nearest(item) {
    const candidates = slots.filter((slot) => !slot.filled && (item.kind === 'star' ? slot.star : !slot.star));
    let best = null;
    let distance = Infinity;
    candidates.forEach((slot) => {
      const gap = Math.hypot(slot.cx - item.x, slot.cy - item.y);
      if (gap < distance) {
        distance = gap;
        best = slot;
      }
    });
    return { best, distance };
  }

  function refreshPips() {
    const placed = ornaments.filter((item) => item.placed).length;
    pipRow.innerHTML = pipsMarkup(ornaments.length, placed);
  }

  function finish() {
    if (done) return;
    done = true;
    root.classList.add('is-lit', 'is-done');
    hint.textContent = 'Ёлочка засияла!';
    next.hidden = false;
    ctx.audio.play('fanfare');
    ctx.confetti();
    ctx.haptic('success');
    ctx.speech.say('Какая красивая ёлка!');
  }

  function place(item, slot) {
    if (!item || !slot || item.placed || done) return;
    item.placed = true;
    item.slotId = slot.id;
    slot.filled = true;
    slot.el.classList.add('is-filled');
    item.x = slot.cx;
    item.y = slot.cy;
    apply(item);
    ctx.audio.play('bell');
    ctx.burst(slot.cx, slot.cy, 12);
    refreshPips();
    if (ornaments.every((entry) => entry.placed)) finish();
  }

  function pointerDown(event) {
    const item = ornaments.find((entry) => entry.el === event.currentTarget);
    if (!item || item.placed || done) return;
    event.preventDefault();
    item.el.setPointerCapture(event.pointerId);
    item.dragging = true;
    item.el.classList.add('is-dragging');
    drag = {
      item,
      pointerId: event.pointerId,
      moved: false,
      x: event.clientX,
      y: event.clientY,
    };
  }

  function pointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 8) drag.moved = true;
    const box = root.getBoundingClientRect();
    drag.item.x = event.clientX - box.left;
    drag.item.y = event.clientY - box.top;
    apply(drag.item);
  }

  function pointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const { item, moved } = drag;
    const boxNow = root.getBoundingClientRect();
    item.x = event.clientX - boxNow.left;
    item.y = event.clientY - boxNow.top;
    const dropX = item.x;
    const dropY = item.y;
    drag = null;
    item.dragging = false;
    item.el.classList.remove('is-dragging');
    measure();
    if (!moved) {
      place(item, nextSlot(item.kind));
      return;
    }
    item.x = dropX;
    item.y = dropY;
    const { best, distance } = nearest(item);
    const frame = root.querySelector('.tree-frame').getBoundingClientRect();
    const box = root.getBoundingClientRect();
    const overTree = dropY < frame.bottom - box.top + 24;
    if (best && (distance < 110 || overTree)) place(item, best);
    else {
      item.x = item.homeX;
      item.y = item.homeY;
      apply(item);
    }
  }

  ornaments.forEach((item) => {
    item.el.addEventListener('pointerdown', pointerDown);
    item.el.addEventListener('pointermove', pointerMove);
    item.el.addEventListener('pointerup', pointerUp);
    item.el.addEventListener('pointercancel', pointerUp);
  });

  next.onclick = () => {
    ctx.audio.play('click');
    ctx.goto('ch3-intro');
  };

  const observer = new ResizeObserver(() => measure());
  observer.observe(root);
  measure();
  requestAnimationFrame(measure);

  const offDev = ctx.onDevComplete(() => {
    if (done) {
      ctx.goto('ch3-intro');
      return;
    }
    measure();
    ornaments.forEach((item) => {
      if (!item.placed) place(item, nextSlot(item.kind));
    });
  });

  return () => {
    observer.disconnect();
    offDev();
  };
}
