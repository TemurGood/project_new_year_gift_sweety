import './style.css';
import { CHAPTERS, COMICS, FLOW, nextId, seenBefore } from './config/assets.js';
import { FOREST_SCENES } from './config/forest.js';
import { createAudio } from './audio.js';
import { createBgmManager } from './audio/bgmManager.js';
import { createSpeech, NARRATION_ENABLED } from './speech.js';
import {
  burst,
  clearFxTimers,
  confetti,
  fireworks,
  flash,
  floatText,
  hearts,
  iceFlash,
  mountSalute,
  sparkle,
  startSky,
  whiteFlash,
  beastFlash,
} from './fx.js';
import { escapeHtml } from './ui.js';
import { mountComic } from './comic.js';
import { mountGame } from './games.js';

const stage = document.querySelector('#stage');
const screen = document.querySelector('#screen');
const devToggle = document.querySelector('#dev-toggle');
const devPanel = document.querySelector('#dev-panel');
const voiceToggle = document.querySelector('#voice-toggle');
const uiToggle = document.querySelector('#ui-toggle');
const pageNum = document.querySelector('#page-num');
const pageJump = document.querySelector('#page-jump');
const pageJumpGrid = document.querySelector('#page-jump-grid');
const pageJumpClose = document.querySelector('#page-jump-close');

const audio = createAudio();
const bgm = createBgmManager();
const speech = createSpeech({
  onVoiceStart() {
    bgm.duck(true);
  },
  onVoiceEnd() {
    bgm.duck(false);
  },
});
const game = { scene: 'c1', seen: new Set(), startFrame: 0, startLine: 0 };

let stop = () => {};
let generation = 0;
let devOpen = false;
let pageJumpOpen = false;
let soundOn = true;
let uiHidden = false;
let restoreUiClick = false;

const ctx = {
  stage,
  screen,
  get scene() {
    return game.scene;
  },
  get seen() {
    return game.seen;
  },
  get startFrame() {
    return game.startFrame;
  },
  get startLine() {
    return game.startLine;
  },
  alive: () => false,
  play(name) {
    if (!soundOn) return;
    audio.play(name);
  },
  say(text, url, force = false) {
    if (!NARRATION_ENABLED) return;
    if (!soundOn && !force) return;
    speech.say(text, url || null, Boolean(force));
  },
  sayForce(text, url) {
    if (!NARRATION_ENABLED) return;
    speech.say(text, url || null, true);
  },
  burst(x, y, count) {
    burst(stage, x, y, count);
  },
  confetti() {
    confetti(stage);
  },
  fireworks() {
    fireworks(stage);
  },
  flash() {
    flash(stage);
  },
  whiteFlash() {
    whiteFlash(stage);
  },
  beastFlash() {
    beastFlash(stage);
  },
  iceFlash() {
    iceFlash(stage);
  },
  sparkle(count) {
    sparkle(stage, count);
  },
  hearts(count) {
    hearts(stage, count);
  },
  floatText(x, y, text) {
    floatText(stage, x, y, text);
  },
  salute() {
    return mountSalute(stage);
  },
  shake() {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
  },
  goto(id) {
    goto(id);
  },
  gotoNext() {
    goto(nextId(game.scene));
  },
  setSlide(index, line = 0) {
    const page = pageOf(game.scene, index, line);
    pageNum.textContent = String(page);
    pageNum.setAttribute('aria-label', `Страница ${page}`);
    bgm.setPage(page);
  },
};

function framesOf(id) {
  if (id === 'f1' || id === 'c2') return FOREST_SCENES[id];
  return COMICS[id]?.frames || null;
}

function beatsIn(frame) {
  if (!frame.lines) return 1;
  return Math.max(frame.lines.length, 1);
}

function slidesIn(id) {
  const frames = framesOf(id);
  if (!frames) return 1;
  return frames.reduce((sum, frame) => sum + beatsIn(frame), 0);
}

function pageOf(sceneId, frameIndex, lineIndex = 0) {
  let page = 1;
  for (const item of FLOW) {
    if (item.id === sceneId) {
      const frames = framesOf(sceneId);
      if (!frames) return page;
      for (let i = 0; i < frameIndex; i += 1) page += beatsIn(frames[i]);
      return page + lineIndex;
    }
    page += slidesIn(item.id);
  }
  return 1;
}

function totalPages() {
  return FLOW.reduce((sum, item) => sum + slidesIn(item.id), 0);
}

function locatePage(page) {
  let cursor = 1;
  for (const item of FLOW) {
    const frames = framesOf(item.id);
    if (!frames) {
      if (cursor === page) return { id: item.id, frame: 0, line: 0 };
      cursor += 1;
      continue;
    }
    for (let frame = 0; frame < frames.length; frame += 1) {
      const beats = beatsIn(frames[frame]);
      if (page < cursor + beats) return { id: item.id, frame, line: page - cursor };
      cursor += beats;
    }
  }
  return null;
}

function currentPage() {
  return Number(pageNum.textContent) || 1;
}

function pageLabel(from, to) {
  return from === to ? String(from) : `${from}–${to}`;
}

function chapterContains(item, page) {
  return page >= item.from && page <= item.to;
}

function currentActIndex(page = currentPage()) {
  return CHAPTERS.findIndex((act) => act.items.some((item) => chapterContains(item, page)));
}

function scrollToCurrentChapter() {
  const list = devPanel.querySelector('.scroll-list');
  const current = devPanel.querySelector('.scroll-chapter.is-current');
  if (!list || !current) return;
  const listBox = list.getBoundingClientRect();
  const itemBox = current.getBoundingClientRect();
  const top = itemBox.top - listBox.top + list.scrollTop;
  const target = top - (list.clientHeight - current.offsetHeight) / 2;
  const maxScroll = Math.max(0, list.scrollHeight - list.clientHeight);
  list.scrollTop = Math.min(maxScroll, Math.max(0, target));
}

function renderDev() {
  const page = currentPage();
  const activeAct = currentActIndex(page);
  const acts = CHAPTERS.map((act, actIndex) => {
    const currentAct = actIndex === activeAct ? ' is-current' : '';
    const chapters = act.items.map((item) => {
      const current = chapterContains(item, page) ? ' is-current' : '';
      const trial = item.trial ? ' is-trial' : '';
      const num = item.trial ? '' : `<span class="scroll-num">${item.num}</span>`;
      const tag = item.trial ? '<span class="scroll-tag">Испытание</span>' : '';
      return `<button type="button" class="scroll-chapter${trial}${current}" data-page="${item.from}">
        ${num}
        <span class="scroll-title">${tag}${escapeHtml(item.title)}</span>
        <span class="scroll-pages">${pageLabel(item.from, item.to)}</span>
      </button>`;
    }).join('');
    return `<section class="scroll-act${currentAct}">
      <p>${escapeHtml(act.act)}</p>
      <div class="scroll-chapters">${chapters}</div>
    </section>`;
  }).join('');
  devPanel.innerHTML = `
    <div class="scroll-head">Свиток пути</div>
    <div class="scroll-list">${acts}</div>
  `;
}

function closeDev() {
  devOpen = false;
  devPanel.hidden = true;
  devToggle.setAttribute('aria-expanded', 'false');
}

function closePageJump() {
  pageJumpOpen = false;
  pageJump.hidden = true;
}

function setUiHidden(hidden) {
  uiHidden = hidden;
  stage.classList.toggle('is-ui-hidden', hidden);
  uiToggle.setAttribute('aria-pressed', String(hidden));
  uiToggle.setAttribute('aria-label', hidden ? 'Показать интерфейс' : 'Скрыть интерфейс');
  if (hidden) {
    closeDev();
    closePageJump();
  }
}

function gamePageSet() {
  const pages = new Set();
  let page = 1;
  for (const item of FLOW) {
    if (item.kind === 'game') pages.add(page);
    page += slidesIn(item.id);
  }
  return pages;
}

function actionPageSet() {
  const pages = new Set();
  let page = 1;
  for (const item of FLOW) {
    const frames = framesOf(item.id);
    if (!frames) {
      page += slidesIn(item.id);
      continue;
    }
    frames.forEach((frame, frameIndex) => {
      const beats = beatsIn(frame);
      const lastBeatPage = page + beats - 1;
      if (frame.action || frame.replay) pages.add(lastBeatPage);
      page += beats;
    });
  }
  return pages;
}

function renderPageJump() {
  const current = Number(pageNum.textContent) || 1;
  const last = totalPages();
  const games = gamePageSet();
  const actions = actionPageSet();
  pageJumpGrid.innerHTML = Array.from({ length: last }, (_, index) => {
    const page = index + 1;
    const classes = [];
    if (page === current) classes.push('is-current');
    if (games.has(page)) classes.push('is-game');
    if (actions.has(page)) classes.push('is-action');
    const classAttr = classes.length ? ` class="${classes.join(' ')}"` : '';
    return `<button type="button" data-page="${page}"${classAttr}>${page}</button>`;
  }).join('');
}

function centerCurrentPageJump() {
  const current = pageJumpGrid.querySelector('.is-current');
  if (!current) {
    pageJumpGrid.scrollTop = 0;
    return;
  }
  const gridBox = pageJumpGrid.getBoundingClientRect();
  const buttonBox = current.getBoundingClientRect();
  const buttonTop = buttonBox.top - gridBox.top + pageJumpGrid.scrollTop;
  const target = buttonTop - (pageJumpGrid.clientHeight - current.offsetHeight) / 2;
  const maxScroll = Math.max(0, pageJumpGrid.scrollHeight - pageJumpGrid.clientHeight);
  pageJumpGrid.scrollTop = Math.min(maxScroll, Math.max(0, target));
}

function openPageJump() {
  closeDev();
  pageJumpOpen = true;
  pageJump.hidden = false;
  renderPageJump();
  requestAnimationFrame(() => centerCurrentPageJump());
}

function gotoPage(page) {
  const last = totalPages();
  const next = Math.min(last, Math.max(1, Number(page) || 1));
  const place = locatePage(next);
  if (!place) return;
  goto(place.id, place.frame, place.line);
}

function goto(id, frame = 0, line = 0) {
  generation += 1;
  const gen = generation;
  ctx.alive = () => gen === generation;
  stop();
  stop = () => {};
  clearFxTimers();
  document.querySelector('#fx').replaceChildren();
  speech.cancel();
  bgm.duck(false);
  stage.classList.remove('shake');
  game.scene = id;
  game.seen = new Set(seenBefore(id));
  game.startFrame = frame;
  game.startLine = line;
  ctx.setSlide(frame, line);
  closeDev();
  closePageJump();
  const scene = FLOW.find((item) => item.id === id);
  if (!scene) return;
  if (scene.kind === 'comic') stop = mountComic(ctx, id);
  else stop = mountGame(ctx, id);
  renderDev();
}

function bootTelegram() {
  const telegram = window.Telegram?.WebApp;
  if (!telegram) return;
  telegram.ready?.();
  telegram.expand?.();
  telegram.disableVerticalSwipes?.();
  telegram.setHeaderColor?.('#070b1e');
  const apply = () => {
    if (telegram.viewportStableHeight) {
      document.documentElement.style.setProperty('--tg-vh', `${telegram.viewportStableHeight}px`);
    }
  };
  apply();
  telegram.onEvent?.('viewportChanged', apply);
}

voiceToggle.addEventListener('click', () => {
  soundOn = !soundOn;
  speech.enabled = NARRATION_ENABLED && soundOn;
  voiceToggle.textContent = soundOn ? '🔊' : '🔇';
  voiceToggle.setAttribute('aria-pressed', String(soundOn));
  voiceToggle.setAttribute('aria-label', soundOn ? 'Звук сказки включён' : 'Звук сказки выключен');
  bgm.setSoundEnabled(soundOn);
  if (!soundOn) {
    speech.cancel();
    bgm.duck(false);
  } else {
    audio.unlock();
    bgm.unlock();
    audio.play('click');
  }
});

uiToggle.addEventListener('click', () => {
  setUiHidden(true);
});

devToggle.addEventListener('click', () => {
  closePageJump();
  devOpen = !devOpen;
  devPanel.hidden = !devOpen;
  devToggle.setAttribute('aria-expanded', String(devOpen));
  if (devOpen) {
    renderDev();
    requestAnimationFrame(() => scrollToCurrentChapter());
  }
});

devPanel.addEventListener('click', (event) => {
  const chapterButton = event.target.closest('button[data-page]');
  const page = chapterButton?.dataset.page;
  if (!page) return;
  audio.unlock();
  bgm.unlock();
  gotoPage(page);
});

pageNum.addEventListener('click', () => {
  audio.unlock();
  bgm.unlock();
  if (pageJumpOpen) closePageJump();
  else openPageJump();
});

pageJump.addEventListener('click', (event) => {
  if (event.target === pageJump) closePageJump();
});

pageJumpClose.addEventListener('click', () => closePageJump());

pageJumpGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-page]');
  if (!button) return;
  audio.unlock();
  bgm.unlock();
  gotoPage(button.dataset.page);
});

stage.addEventListener('pointerdown', (event) => {
  if (uiHidden) {
    restoreUiClick = true;
    event.stopPropagation();
    return;
  }
  audio.unlock();
  bgm.unlock();
}, { capture: true });

stage.addEventListener('click', (event) => {
  if (!restoreUiClick) return;
  restoreUiClick = false;
  event.stopPropagation();
  setUiHidden(false);
}, { capture: true });

window.addEventListener('keydown', (event) => {
  if (event.key === 'F9') screen.dispatchEvent(new Event('dev-finish'));
  if (event.key === 'Escape' && uiHidden) setUiHidden(false);
  if (event.key === 'Escape' && pageJumpOpen) closePageJump();
  if (event.key === 'Escape' && devOpen) closeDev();
});

startSky(document.querySelector('#sky'));
bootTelegram();
renderDev();
speech.cancel();
goto('c1');

if (import.meta.env.DEV) {
  window.__M = { goto, gotoPage, audio, speech, game, bgm };
}
