import './style.css';
import { CHAPTERS, COMICS, FLOW, nextId, seenBefore } from './config/assets.js';
import { FOREST_SCENES } from './config/forest.js';
import { createAudio } from './audio.js';
import { createBgmManager } from './audio/bgmManager.js';
import { createVoiceManager } from './audio/voiceManager.ts';
import { createSfxManager } from './audio/sfxManager.ts';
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
  startAmbient,
  startSky,
  whiteFlash,
  beastFlash,
} from './fx.js';
import { escapeHtml } from './ui.js';
import { mountComic } from './comic.js';
import { closeTrailer, isTrailerOpen, openTrailerPreview } from './components/TrailerModal.tsx';
import { mountGame } from './games.js';
import { audioUrlsForPage, extraPreloadUrls, imagesForPlace } from './pageAssets.js';
import { getCacheProgress, preloadAround, preloadUrls, syncBackgroundCache } from './preload.js';

const stage = document.querySelector('#stage');
const screen = document.querySelector('#screen');
const devToggle = document.querySelector('#dev-toggle');
const devPanel = document.querySelector('#dev-panel');
const voiceToggle = document.querySelector('#voice-toggle');
const papaToggle = document.querySelector('#papa-toggle');
const voiceReplay = document.querySelector('#voice-replay');
const uiToggle = document.querySelector('#ui-toggle');
const pageNum = document.querySelector('#page-num');
const pageJump = document.querySelector('#page-jump');
const pageJumpGrid = document.querySelector('#page-jump-grid');
const pickerBackdrop = document.querySelector('#picker-backdrop');

const audio = createAudio();
const bgm = createBgmManager();
let sfx = null;
const voice = createVoiceManager({
  bgm,
  onSpeakingChange(speaking) {
    voiceReplay.classList.toggle('is-speaking', speaking);
    voiceReplay.setAttribute('aria-pressed', String(speaking));
    sfx?.setVoiceActive(speaking);
  },
});
sfx = createSfxManager(voice);
const speech = createSpeech({
  onVoiceStart() {
    bgm.setDucking(true);
  },
  onVoiceEnd() {
    bgm.setDucking(false);
  },
});
const game = { scene: 'c1', seen: new Set(), startFrame: 0, startLine: 0 };

let stop = () => {};
let generation = 0;
let jumpToken = 0;
let devOpen = false;
let pageJumpOpen = false;
const AUDIO_MODES = ['all', 'no_bgm', 'no_voice'];
let soundOn = true;
let audioMode = 'all';
let audioToastTimer = 0;
let uiHidden = false;
let restoreUiClick = false;
let pageJumpReady = false;
let devReady = false;
const sky = startSky(document.querySelector('#sky'));
const ambient = startAmbient(stage);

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
  get soundEnabled() {
    return soundOn;
  },
  get voiceEnabled() {
    return soundOn && audioMode !== 'no_voice';
  },
  play(name) {
    if (!soundOn) return;
    audio.play(name);
  },
  playVoiceClip(name) {
    return voice.playClip(name);
  },
  sfx(name, options) {
    if (!soundOn) return;
    sfx.play(name, options);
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
  openTrailer() {
    launchTrailer(true);
  },
  gotoNext() {
    goto(nextId(game.scene));
  },
  setSlide(index, line = 0) {
    const page = pageOf(game.scene, index, line);
    pageNum.textContent = String(page);
    pageNum.setAttribute('aria-label', `Страница ${page}`);
    stage.classList.toggle('is-title', page === 0);
    if (page === 0) {
      closeDev();
      closePageJump();
    }
    bgm.setPage(page);
    voice.setPage(page);
    if (page >= 1) voice.playPage(page);
    else voice.stop();
    syncSfx(page);
    const last = totalPages();
    preloadAround(page, last, urlsForPage);
    syncBackgroundCache(page, last, {
      imageUrlsForPage: urlsForPage,
      audioUrlsForPage,
      extraUrls: extraPreloadUrls,
    });
    queueMicrotask(() => syncAmbient());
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
  let page = 0;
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
  return FLOW.reduce((sum, item) => sum + slidesIn(item.id), 0) - 1;
}

function locatePage(page) {
  let cursor = 0;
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
  const page = Number(pageNum.textContent);
  return Number.isFinite(page) ? page : 0;
}

let lastSfxPage = 0;
const RUMBLE_PAGES = new Set([33, 34, 36, 37, 38]);
const BATTLE_PAGES = new Set([
  44, 45, 46, 47, 49,
  59, 60, 61, 62, 63,
  104, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116,
]);

function syncSfx(page) {
  const changed = lastSfxPage !== page;
  if (lastSfxPage && changed) sfx.play('sfx_page');
  lastSfxPage = page;
  if (page >= 135 && page <= 143) sfx.startBirds();
  else sfx.stopBirds();
  if (!changed) return;
  if (RUMBLE_PAGES.has(page)) sfx.play('sfx_rumble');
  if (page === 13 || page === 122) sfx.play('sfx_magic_dress');
  if (BATTLE_PAGES.has(page)) sfx.play('sfx_sword', { vary: true });
}

function urlsForPage(page) {
  const place = locatePage(page);
  return place ? imagesForPlace(place.id, place.frame) : [];
}

function syncSky() {
  const stageFillsViewport =
    stage.clientWidth >= window.innerWidth - 2 &&
    stage.clientHeight >= window.innerHeight - 2;
  const covered = stageFillsViewport && Boolean(screen.querySelector('.book, .forest-game'));
  sky.setCovered(covered);
}

const INDOOR_PAGES = new Set([
  2, 5, 6, 7, 8, 9, 10, 11, 12, 13,
  31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  47, 48, 49, 50, 51, 52,
  127, 128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140,
]);

function ambientMode(page) {
  if (page >= 73 && page <= 95) return 'mist';
  if (page === 96 || page === 97) return 'rays';
  if (INDOOR_PAGES.has(page)) return 'rays';
  return 'snow';
}

function syncAmbient() {
  const page = currentPage();
  const mode = ambientMode(page);
  if (screen.querySelector('.book-flake') && mode === 'snow') {
    ambient.setMode('');
    return;
  }
  if (screen.querySelector('.book-atmo .book-flake.is-gold') && mode === 'rays') {
    ambient.setMode('');
    return;
  }
  ambient.setMode(mode);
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

function ensureDev() {
  if (devReady) return;
  const acts = CHAPTERS.map((act, actIndex) => {
    const chapters = act.items.map((item) => {
      const trial = item.trial ? ' is-trial' : '';
      const num = item.trial ? '' : `<span class="scroll-num">${item.num}</span>`;
      const tag = item.trial ? '<span class="scroll-tag">Испытание</span>' : '';
      return `<button type="button" class="scroll-chapter${trial}" data-page="${item.from}" data-from="${item.from}" data-to="${item.to}">
        ${num}
        <span class="scroll-title">${tag}${escapeHtml(item.title)}</span>
        <span class="scroll-pages">${pageLabel(item.from, item.to)}</span>
      </button>`;
    }).join('');
    return `<section class="scroll-act" data-act="${actIndex}">
      <p>${escapeHtml(act.act)}</p>
      <div class="scroll-chapters">${chapters}</div>
    </section>`;
  }).join('');
  devPanel.innerHTML = `
    <div class="scroll-head">Свиток пути</div>
    <div class="scroll-list">${acts}</div>
  `;
  devReady = true;
}

function renderDev() {
  ensureDev();
  const page = currentPage();
  const activeAct = currentActIndex(page);
  devPanel.querySelectorAll('.scroll-act').forEach((act) => {
    act.classList.toggle('is-current', Number(act.dataset.act) === activeAct);
  });
  devPanel.querySelectorAll('.scroll-chapter').forEach((button) => {
    const from = Number(button.dataset.from);
    const to = Number(button.dataset.to);
    button.classList.toggle('is-current', page >= from && page <= to);
  });
}

function syncPicker() {
  const open = pageJumpOpen || devOpen;
  stage.classList.toggle('is-picker-open', open);
  pickerBackdrop.hidden = !open;
}

function closeDev() {
  devOpen = false;
  devPanel.hidden = true;
  devToggle.setAttribute('aria-expanded', 'false');
  syncPicker();
}

function pauseGameAudioForTrailer() {
  speech.cancel();
  voice.stop();
  sfx.setSoundEnabled(false);
  bgm.setSuspended(true);
}

function resumeGameAudioAfterTrailer() {
  bgm.setSuspended(false);
  syncAudioState();
}

function launchTrailer(startNow = false) {
  closeDev();
  closePageJump();
  openTrailerPreview({
    host: stage,
    startNow,
    bgmEnabled: () => soundOn && audioMode !== 'no_bgm',
    pauseGameAudio: pauseGameAudioForTrailer,
    resumeGameAudio: resumeGameAudioAfterTrailer,
  });
}

function closePageJump() {
  pageJumpOpen = false;
  pageJump.hidden = true;
  pageNum.setAttribute('aria-expanded', 'false');
  syncPicker();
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
  let page = 0;
  for (const item of FLOW) {
    if (item.kind === 'game') pages.add(page);
    page += slidesIn(item.id);
  }
  return pages;
}

function ensurePageJump() {
  if (pageJumpReady) return;
  const last = totalPages();
  const games = gamePageSet();
  const fragment = document.createDocumentFragment();
  for (let page = 1; page <= last; page += 1) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.page = String(page);
    button.textContent = String(page);
    if (games.has(page)) button.classList.add('is-game');
    fragment.append(button);
  }
  pageJumpGrid.append(fragment);
  pageJumpReady = true;
}

function renderPageJump() {
  ensurePageJump();
  const current = Number(pageNum.textContent) || 1;
  pageJumpGrid.querySelectorAll('button').forEach((button) => {
    button.classList.toggle('is-current', Number(button.dataset.page) === current);
  });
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
  pageNum.setAttribute('aria-expanded', 'true');
  renderPageJump();
  syncPicker();
  requestAnimationFrame(() => centerCurrentPageJump());
}

async function gotoPage(page) {
  const last = totalPages();
  const raw = Number(page);
  const next = Math.min(last, Math.max(0, Number.isFinite(raw) ? raw : 0));
  const place = locatePage(next);
  if (!place) return;
  const token = ++jumpToken;
  await preloadUrls(urlsForPage(next));
  if (token !== jumpToken) return;
  goto(place.id, place.frame, place.line);
}

function goto(id, frame = 0, line = 0) {
  generation += 1;
  const gen = generation;
  ctx.alive = () => gen === generation;
  stop();
  stop = () => {};
  closeTrailer();
  clearFxTimers();
  document.querySelector('#fx').replaceChildren();
  speech.cancel();
  voice.stop();
  sfx.stopBirds();
  bgm.setDucking(false);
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
  syncSky();
  syncAmbient();
  renderDev();
}

function syncViewportHeight() {
  const telegram = window.Telegram?.WebApp;
  const tgHeight = Number(telegram?.viewportStableHeight || telegram?.viewportHeight || 0);
  const vvHeight = window.visualViewport?.height || 0;
  const height = tgHeight > 0 ? tgHeight : Math.round(vvHeight || window.innerHeight);
  if (height > 0) {
    document.documentElement.style.setProperty('--tg-vh', `${height}px`);
  }
  syncSky();
}

function bootTelegram() {
  syncViewportHeight();
  window.addEventListener('resize', syncViewportHeight, { passive: true });
  window.addEventListener('orientationchange', () => {
    syncViewportHeight();
    window.setTimeout(syncViewportHeight, 250);
  }, { passive: true });
  window.visualViewport?.addEventListener('resize', syncViewportHeight, { passive: true });

  const start = () => {
    const telegram = window.Telegram?.WebApp;
    if (!telegram) return;
    telegram.ready?.();
    telegram.expand?.();
    telegram.disableVerticalSwipes?.();
    telegram.setHeaderColor?.('#070b1e');
    syncViewportHeight();
    telegram.onEvent?.('viewportChanged', syncViewportHeight);
  };
  if (window.Telegram?.WebApp) {
    start();
    return;
  }
  document.querySelector('script[src*="telegram-web-app"]')?.addEventListener('load', start, { once: true });
}

const AUDIO_MODE_META = {
  all: {
    icon: '🎙️',
    slashed: false,
    pressed: true,
    label: 'Звук: музыка и озвучка Папы включены',
    toast: 'Музыка и голос включены',
  },
  no_bgm: {
    icon: '🎵',
    slashed: true,
    pressed: false,
    label: 'Музыка выключена (озвучка и эффекты работают)',
    toast: 'Только без музыки',
  },
  no_voice: {
    icon: '🤫',
    slashed: false,
    pressed: false,
    label: 'Озвучка Папы выключена (музыка и эффекты работают)',
    toast: 'Без озвучки Папы',
  },
};

const audioModeToast = document.createElement('div');
audioModeToast.className = 'audio-mode-toast';
audioModeToast.setAttribute('role', 'status');
audioModeToast.setAttribute('aria-live', 'polite');
stage.append(audioModeToast);

function showAudioModeToast(mode = audioMode) {
  const meta = AUDIO_MODE_META[mode] || AUDIO_MODE_META.all;
  audioModeToast.textContent = meta.toast;
  audioModeToast.classList.add('is-visible');
  if (audioToastTimer) window.clearTimeout(audioToastTimer);
  audioToastTimer = window.setTimeout(() => {
    audioModeToast.classList.remove('is-visible');
    audioToastTimer = 0;
  }, 1200);
}

function paintPapaToggle() {
  const meta = AUDIO_MODE_META[audioMode] || AUDIO_MODE_META.all;
  papaToggle.textContent = meta.icon;
  papaToggle.dataset.mode = audioMode;
  papaToggle.classList.toggle('is-slashed', meta.slashed);
  papaToggle.setAttribute('aria-pressed', String(meta.pressed));
  papaToggle.setAttribute('aria-label', meta.label);
}

function syncAudioState() {
  const effectiveBgmOn = soundOn && audioMode !== 'no_bgm';
  const effectiveVoiceOn = soundOn && audioMode !== 'no_voice';
  const effectiveSfxOn = soundOn;

  speech.enabled = NARRATION_ENABLED && effectiveVoiceOn;
  bgm.setSoundEnabled(effectiveBgmOn);
  sfx.setSoundEnabled(effectiveSfxOn);
  voice.setSoundEnabled(effectiveVoiceOn);

  if (!effectiveVoiceOn) {
    speech.cancel();
    voice.stop();
    bgm.setDucking(false);
  }
  if (!effectiveSfxOn) {
    sfx.stopBirds();
  } else if (!isTrailerOpen() && currentPage() >= 135 && currentPage() <= 143) {
    sfx.startBirds();
  }
}

voiceReplay.addEventListener('click', () => {
  if (!soundOn) return;
  if (audioMode === 'no_voice') {
    audioMode = 'all';
    paintPapaToggle();
    showAudioModeToast();
    syncAudioState();
  }
  audio.unlock();
  bgm.unlock();
  voice.unlock();
  sfx.unlock();
  voice.replay();
});

papaToggle.addEventListener('click', () => {
  const nextIndex = (AUDIO_MODES.indexOf(audioMode) + 1) % AUDIO_MODES.length;
  audioMode = AUDIO_MODES[nextIndex];
  paintPapaToggle();
  showAudioModeToast();
  syncAudioState();
  audio.unlock();
  bgm.unlock();
  voice.unlock();
  sfx.unlock();
});

voiceToggle.addEventListener('click', () => {
  soundOn = !soundOn;
  voiceToggle.textContent = soundOn ? '🔊' : '🔇';
  voiceToggle.setAttribute('aria-pressed', String(soundOn));
  voiceToggle.setAttribute('aria-label', soundOn ? 'Звук сказки включён' : 'Звук сказки выключен');
  syncAudioState();
  if (soundOn) {
    audio.unlock();
    bgm.unlock();
    voice.unlock();
    sfx.unlock();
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
  syncPicker();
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
  voice.unlock();
  sfx.unlock();
  gotoPage(page);
});

pageNum.addEventListener('click', () => {
  audio.unlock();
  bgm.unlock();
  voice.unlock();
  sfx.unlock();
  if (pageJumpOpen) closePageJump();
  else openPageJump();
});

pickerBackdrop.addEventListener('click', () => {
  closePageJump();
  closeDev();
});

pageJumpGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-page]');
  if (!button) return;
  audio.unlock();
  bgm.unlock();
  voice.unlock();
  sfx.unlock();
  gotoPage(button.dataset.page);
});

stage.addEventListener('pointerdown', (event) => {
  if (isTrailerOpen()) return;
  if (uiHidden) {
    restoreUiClick = true;
    event.stopPropagation();
    return;
  }
  audio.unlock();
  bgm.unlock();
  voice.unlock();
  sfx.unlock();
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
  if (event.key === 'Escape' && isTrailerOpen()) closeTrailer();
});

document.addEventListener('contextmenu', (event) => {
  if (event.target instanceof HTMLElement && event.target.closest('#stage')) {
    event.preventDefault();
  }
});

document.addEventListener('gesturestart', (event) => {
  event.preventDefault();
}, { passive: false });

bootTelegram();
paintPapaToggle();
syncAudioState();
renderDev();
speech.cancel();
goto('c0');

if (new URLSearchParams(window.location.search).get('trailerPreview') === '1') {
  launchTrailer(false);
}

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

if (import.meta.env.DEV) {
  window.__M = { goto, gotoPage, audio, speech, game, bgm, voice, sfx, getCacheProgress, openTrailer: () => launchTrailer(true), closeTrailer };
}
