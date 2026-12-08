import './style.css';
import { ASSETS_CONFIG, getCharacter } from './config/assets.js';
import { createAudio } from './audio.js';
import { createSpeech } from './speech.js';
import { burst, clearFxTimers, confetti, fireworks, flash, floatText, stagePoint, startSky } from './fx.js';
import { mountChapterIntro, mountPrologue, mountTitle } from './chapters/story.js';
import { mountFlight } from './chapters/flight.js';
import { mountTree } from './chapters/tree.js';
import { mountMirror } from './chapters/mirror.js';
import { mountClouds } from './chapters/clouds.js';
import { mountFinale } from './chapters/finale.js';

const stage = document.querySelector('#stage');
const screen = document.querySelector('#screen');
const fx = document.querySelector('#fx');
const devToggle = document.querySelector('#dev-toggle');
const devPanel = document.querySelector('#dev-panel');

const audio = createAudio();
const speech = createSpeech();
const game = { scene: 'title', slide: 0 };
let stop = () => {};
let devOpen = false;

const mounts = {
  title: mountTitle,
  prologue: mountPrologue,
  'ch1-intro': (ctx) => mountChapterIntro(ctx, 'ch1', 'ch1'),
  ch1: mountFlight,
  'ch2-intro': (ctx) => mountChapterIntro(ctx, 'ch2', 'ch2'),
  ch2: mountTree,
  'ch3-intro': (ctx) => mountChapterIntro(ctx, 'ch3', 'ch3'),
  ch3: mountMirror,
  'ch4-intro': (ctx) => mountChapterIntro(ctx, 'ch4', 'ch4'),
  ch4: (ctx) => mountClouds(ctx, 1),
  'ch4-call': (ctx) => mountClouds(ctx, 2),
  ch5: mountFinale,
};

function devRoutes() {
  const routes = [
    { label: 'Титул', scene: 'title', slide: 0 },
    ...ASSETS_CONFIG.story.prologue.map((_, index) => ({
      label: `Пролог ${index + 1}`,
      scene: 'prologue',
      slide: index,
    })),
    { label: 'Гл.1 вступление', scene: 'ch1-intro', slide: 0 },
    { label: 'Гл.1 полёт', scene: 'ch1', slide: 0 },
    { label: 'Гл.2 вступление', scene: 'ch2-intro', slide: 0 },
    { label: 'Гл.2 ёлка', scene: 'ch2', slide: 0 },
    { label: 'Гл.3 вступление', scene: 'ch3-intro', slide: 0 },
    ...ASSETS_CONFIG.cast.elders.map((id, index) => ({
      label: `Зеркало ${index + 1}`,
      scene: 'ch3',
      slide: index,
    })),
    { label: 'Гл.4 вступление', scene: 'ch4-intro', slide: 0 },
    { label: 'Гл.4 тучи', scene: 'ch4', slide: 0 },
    ...ASSETS_CONFIG.cast.brothers.map((id, index) => ({
      label: getCharacter(id).displayName,
      scene: 'ch4-call',
      slide: index,
    })),
    ...ASSETS_CONFIG.story.finale.map((_, index) => ({
      label: `Финал ${index + 1}`,
      scene: 'ch5',
      slide: index,
    })),
  ];
  return routes;
}

function routeMatches(route) {
  if (game.scene !== route.scene) return false;
  if (['title', 'ch1', 'ch1-intro', 'ch2', 'ch2-intro', 'ch3-intro', 'ch4', 'ch4-intro'].includes(route.scene)) {
    return true;
  }
  return game.slide === route.slide;
}

function refreshDev() {
  const buttons = devRoutes()
    .map(
      (route) =>
        `<button type="button" class="${routeMatches(route) ? 'is-current' : ''}" data-scene="${route.scene}" data-slide="${route.slide}">${route.label}</button>`,
    )
    .join('');
  devPanel.innerHTML = `<p>Переход по главам</p>${buttons}<button type="button" class="dev-finish" data-action="finish">✨ Завершить экран</button>`;
  devPanel.hidden = !devOpen;
  devToggle.setAttribute('aria-expanded', String(devOpen));
  devPanel.querySelectorAll('button[data-scene]').forEach((button) => {
    button.onclick = () => {
      devOpen = false;
      audio.unlock();
      goto(button.dataset.scene, Number(button.dataset.slide));
    };
  });
  devPanel.querySelector('[data-action="finish"]').onclick = () => {
    devOpen = false;
    refreshDev();
    audio.unlock();
    stage.dispatchEvent(new Event('dev-complete'));
  };
}

function goto(scene, slide = 0) {
  devOpen = false;
  game.scene = scene;
  game.slide = slide;
  render();
}

function render() {
  stop();
  stop = () => {};
  clearFxTimers();
  fx.replaceChildren();
  speech.cancel();
  stage.dataset.scene = game.scene;
  const mount = mounts[game.scene] || mountTitle;
  const cleanup = mount(ctx);
  stop = typeof cleanup === 'function' ? cleanup : () => {};
  refreshDev();
}

function onDevComplete(handler) {
  const listener = () => handler();
  stage.addEventListener('dev-complete', listener);
  return () => stage.removeEventListener('dev-complete', listener);
}

const ctx = {
  stage,
  screen,
  audio,
  speech,
  assets: ASSETS_CONFIG,
  get slide() {
    return game.slide;
  },
  get scene() {
    return game.scene;
  },
  goto,
  setSlide(slide) {
    game.slide = slide;
    refreshDev();
  },
  onDevComplete,
  burst: (x, y, count) => burst(stage, x, y, count),
  confetti: () => confetti(stage),
  fireworks: () => fireworks(stage),
  flash: () => flash(stage),
  floatText: (x, y, text) => floatText(stage, x, y, text),
  point: (element) => stagePoint(stage, element),
  haptic(kind) {
    const feedback = window.Telegram?.WebApp?.HapticFeedback;
    if (!feedback) return;
    if (kind === 'success') feedback.notificationOccurred?.('success');
    else feedback.impactOccurred?.('light');
  },
};

function initTelegram() {
  const telegram = window.Telegram?.WebApp;
  if (!telegram) return;
  telegram.ready();
  telegram.expand();
  telegram.disableVerticalSwipes?.();
  telegram.setHeaderColor?.('#070b1e');
  telegram.setBackgroundColor?.('#070b1e');
  const applyViewport = () => {
    if (telegram.viewportStableHeight) {
      document.documentElement.style.setProperty('--tg-vh', `${telegram.viewportStableHeight}px`);
    }
  };
  telegram.onEvent?.('viewportChanged', applyViewport);
  applyViewport();
}

devToggle.addEventListener('click', (event) => {
  event.stopPropagation();
  devOpen = !devOpen;
  refreshDev();
});

document.addEventListener('pointerdown', (event) => {
  audio.unlock();
  if (!devOpen) return;
  if (event.target instanceof Element && event.target.closest('#dev-panel, #dev-toggle')) return;
  devOpen = false;
  refreshDev();
});

initTelegram();
startSky(document.querySelector('#sky'));
goto('title', 0);

if (import.meta.env.DEV) {
  window.__M = { goto, audio, speech, game };
}
