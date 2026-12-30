import {
  TRAILER_TIMELINE,
  trailerDurationMs,
  trailerImageUrls,
  type TrailerBgm,
  type TrailerCue,
  type TrailerScene,
} from '../data/trailerTimeline.ts';
import { createSfxManager } from '../audio/sfxManager.ts';

type TrailerOptions = {
  host: HTMLElement;
  startNow?: boolean;
  pauseGameAudio?: () => void;
  resumeGameAudio?: () => void;
};

const BGM_SRC: Record<string, string> = {
  bgm_ball: '/assets/audio/bgm/bgm_ball.mp3',
  bgm_mystery: '/assets/audio/bgm/bgm_mystery.mp3',
  bgm_adventure: '/assets/audio/bgm/bgm_adventure.mp3',
  bgm_battle: '/assets/audio/bgm/bgm_battle.mp3',
  bgm_finale: '/assets/audio/bgm/bgm_finale.mp3',
};

const LIVE_SFX = new Set(['sfx_roar', 'sfx_staff', 'sfx_kiss', 'sfx_sword', 'sfx_chain']);
const BGM_VOLUME = 0.34;
const BGM_DUCK = 0.12;
const CLIP_VOLUME = 0.92;
const PRELOAD_MIN_MS = 700;

let root: HTMLElement | null = null;
let hostEl: HTMLElement | null = null;
let optionsRef: TrailerOptions | null = null;
let timers: number[] = [];
let rafId = 0;
let playToken = 0;
let startedAt = 0;
let playing = false;
let currentBgm: string | null = null;
let ducked = false;
let activeScenes: TrailerScene[] = TRAILER_TIMELINE;
const bgmPlayers = new Map<string, HTMLAudioElement>();
const livePlayers: HTMLAudioElement[] = [];
let clipPlayer: HTMLAudioElement | null = null;
let birdsPlayer: HTMLAudioElement | null = null;
let trailerSfx: ReturnType<typeof createSfxManager> | null = null;

function later(fn: () => void, ms: number) {
  const id = window.setTimeout(fn, ms);
  timers.push(id);
  return id;
}

function clearTimers() {
  timers.forEach((id) => window.clearTimeout(id));
  timers = [];
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

function resetHostScroll() {
  if (!hostEl) return;
  hostEl.scrollTop = 0;
  hostEl.scrollLeft = 0;
}

function lockHostScroll() {
  resetHostScroll();
}

function makeAudio(src: string, loop = false) {
  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.loop = loop;
  audio.setAttribute('playsinline', 'true');
  return audio;
}

function stopAudio(audio: HTMLAudioElement | null) {
  if (!audio) return;
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    // Some browsers throw before metadata is ready.
  }
}

function stopLivePlayers() {
  livePlayers.splice(0).forEach((audio) => stopAudio(audio));
  stopAudio(clipPlayer);
  stopAudio(birdsPlayer);
  if (birdsPlayer) birdsPlayer.loop = false;
}

function stopBgm() {
  bgmPlayers.forEach((audio) => {
    stopAudio(audio);
    audio.volume = 0;
  });
  currentBgm = null;
}

function stopTrailerAudio() {
  stopLivePlayers();
  stopBgm();
  trailerSfx?.setSoundEnabled(false);
}

function firstBgmName() {
  const first = activeScenes.find((scene) => scene.bgm && scene.bgm !== 'keep' && scene.bgm !== 'pause');
  return first?.bgm && first.bgm !== 'keep' && first.bgm !== 'pause' ? first.bgm : 'bgm_mystery';
}

function unlockTrailerAudio() {
  if (!trailerSfx) trailerSfx = createSfxManager();
  trailerSfx.setSoundEnabled(true);
  trailerSfx.unlock();
  Object.keys(BGM_SRC).forEach((name) => {
    if (!bgmPlayers.has(name)) bgmPlayers.set(name, makeAudio(BGM_SRC[name], true));
  });
  if (!clipPlayer) {
    clipPlayer = makeAudio('', false);
    clipPlayer.volume = CLIP_VOLUME;
  }
  if (!birdsPlayer) {
    birdsPlayer = makeAudio('/assets/audio/sfx/sfx_birds.mp3', true);
    birdsPlayer.volume = 0.22;
  }
}

function startOpeningBgm(token: number) {
  const name = firstBgmName();
  bgmPlayers.forEach((audio, key) => {
    if (key === name) return;
    stopAudio(audio);
    audio.volume = 0;
  });
  const audio = bgmPlayers.get(name) || makeAudio(BGM_SRC[name], true);
  bgmPlayers.set(name, audio);
  stopAudio(audio);
  currentBgm = name;
  ducked = false;
  audio.volume = BGM_VOLUME;
  audio.play()
    .then(() => {
      if (token !== playToken || !root || currentBgm !== name) {
        stopAudio(audio);
        audio.volume = 0;
      }
    })
    .catch(() => {});
}

function setBgmVolume() {
  if (!currentBgm) return;
  const audio = bgmPlayers.get(currentBgm);
  if (!audio) return;
  audio.volume = ducked ? BGM_DUCK : BGM_VOLUME;
}

async function playBgm(name: TrailerBgm | undefined, token: number) {
  if (token !== playToken || !root) return;
  if (!name || name === 'keep') {
    setBgmVolume();
    return;
  }
  if (name === 'pause') {
    stopBgm();
    return;
  }
  bgmPlayers.forEach((audio, key) => {
    if (key === name) return;
    stopAudio(audio);
    audio.volume = 0;
  });
  if (currentBgm === name) {
    setBgmVolume();
    const audio = bgmPlayers.get(name);
    if (audio?.paused) {
      try {
        await audio.play();
      } catch {
        return;
      }
      if (token !== playToken || !root || currentBgm !== name) {
        stopAudio(audio);
        audio.volume = 0;
        return;
      }
      setBgmVolume();
    }
    return;
  }
  const next = bgmPlayers.get(name) || makeAudio(BGM_SRC[name], true);
  bgmPlayers.set(name, next);
  currentBgm = name;
  stopAudio(next);
  next.volume = ducked ? BGM_DUCK : BGM_VOLUME;
  try {
    await next.play();
  } catch {
    return;
  }
  if (token !== playToken || !root || currentBgm !== name) {
    stopAudio(next);
    next.volume = 0;
    return;
  }
  setBgmVolume();
}

function playLiveSfx(name: string, vary = false, token: number) {
  if (token !== playToken || !root) return;
  const audio = makeAudio(`/assets/audio/sfx/${name}.mp3`);
  audio.volume = 0.78;
  if (vary) audio.playbackRate = 0.92 + Math.random() * 0.16;
  livePlayers.push(audio);
  const cleanup = () => {
    const index = livePlayers.indexOf(audio);
    if (index >= 0) livePlayers.splice(index, 1);
  };
  audio.addEventListener('ended', cleanup, { once: true });
  audio.play()
    .then(() => {
      if (token !== playToken || !root) {
        stopAudio(audio);
        cleanup();
      }
    })
    .catch(() => {
      cleanup();
    });
}

function playClip(src: string, token: number) {
  if (token !== playToken || !root || !clipPlayer) return;
  const player = clipPlayer;
  stopAudio(player);
  player.src = src;
  player.volume = CLIP_VOLUME;
  player.play()
    .then(() => {
      if (token !== playToken || !root) stopAudio(player);
    })
    .catch(() => {});
}

function playBirds(token: number) {
  if (token !== playToken || !root || !birdsPlayer) return;
  const player = birdsPlayer;
  stopAudio(player);
  player.loop = true;
  player.volume = 0.22;
  player.play()
    .then(() => {
      if (token !== playToken || !root) {
        stopAudio(player);
        player.loop = false;
      }
    })
    .catch(() => {});
}

function fireCue(cue: TrailerCue, token: number) {
  if (token !== playToken || !root) return;
  if (cue.duck) {
    ducked = true;
    setBgmVolume();
  }
  if (cue.birds) playBirds(token);
  if (cue.clip) playClip(cue.clip, token);
  if (!cue.sfx) return;
  if (LIVE_SFX.has(cue.sfx)) {
    playLiveSfx(cue.sfx, Boolean(cue.vary), token);
    return;
  }
  trailerSfx?.play(cue.sfx, { vary: cue.vary, step: cue.step, finale: cue.finale });
}

function sceneMarkup(scene: TrailerScene) {
  const title = scene.title ? `<p class="trailer-title">${scene.title}</p>` : '';
  const poster = scene.poster
    ? `<div class="trailer-poster">
        <div class="trailer-stars" aria-hidden="true"></div>
        <h2>Принцесса-Рыцарь Мехринур</h2>
        <p>Волшебная сказка</p>
      </div>`
    : '';
  return `
    <div class="trailer-shot is-${scene.kenBurns}" style="--dur:${scene.duration}ms">
      <img src="${scene.image}" alt="" draggable="false">
      ${title}
      ${poster}
    </div>`;
}

function paintFlash(kind: TrailerScene['flash']) {
  const flash = root?.querySelector('.trailer-flash');
  if (!flash) return;
  flash.className = 'trailer-flash';
  if (!kind || kind === 'none') return;
  void (flash as HTMLElement).offsetWidth;
  flash.classList.add(`is-${kind}`);
}

function setProgress(ratio: number) {
  const bar = root?.querySelector('.trailer-progress span') as HTMLElement | null;
  if (bar) bar.style.width = `${Math.max(0, Math.min(1, ratio)) * 100}%`;
}

function tickProgress(token: number) {
  if (token !== playToken || !playing) return;
  const total = trailerDurationMs(activeScenes);
  setProgress((performance.now() - startedAt) / total);
  rafId = window.requestAnimationFrame(() => tickProgress(token));
}

function showPosterControls(show: boolean) {
  root?.classList.toggle('is-poster', show);
}

async function playScene(index: number, token: number) {
  if (token !== playToken || !root) return;
  const scene = activeScenes[index];
  if (!scene) {
    closeTrailer();
    return;
  }

  ducked = Boolean(scene.bgmDuck);
  await playBgm(scene.bgm, token);
  if (token !== playToken || !root) return;

  const stage = root.querySelector('.trailer-stage');
  if (stage) stage.innerHTML = sceneMarkup(scene);
  paintFlash(scene.flash);
  showPosterControls(Boolean(scene.poster));

  scene.cues?.forEach((cue) => {
    later(() => {
      if (token !== playToken) return;
      fireCue(cue, token);
    }, cue.at);
  });

  if (scene.hold) {
    later(() => {
      if (token !== playToken) return;
      closeTrailer();
    }, scene.duration);
    return;
  }

  later(() => {
    if (token !== playToken) return;
    playScene(index + 1, token);
  }, scene.duration);
}

function preloadImages(urls: string[]) {
  return Promise.all(urls.map((src) => new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => resolve();
    image.onerror = () => resolve();
    image.src = src;
  })));
}

async function startPlayback(existingToken?: number) {
  if (!root) return;
  const token = existingToken ?? ++playToken;
  if (token !== playToken) return;
  playing = true;
  ducked = false;
  stopLivePlayers();
  clearTimers();
  showPosterControls(false);
  root.classList.add('is-playing');
  root.classList.remove('is-gate', 'is-loading');
  const loader = root.querySelector('.trailer-loader') as HTMLElement | null;
  if (loader) loader.hidden = true;
  startedAt = performance.now();
  setProgress(0);
  tickProgress(token);
  await playScene(0, token);
}

async function beginFromGesture() {
  if (!root) return;
  const token = ++playToken;
  clearTimers();
  stopLivePlayers();
  stopBgm();
  optionsRef?.pauseGameAudio?.();
  unlockTrailerAudio();
  startOpeningBgm(token);
  root.classList.remove('is-gate');
  root.classList.add('is-loading');
  const gate = root.querySelector('.trailer-gate') as HTMLElement | null;
  const loader = root.querySelector('.trailer-loader') as HTMLElement | null;
  if (gate) gate.hidden = true;
  if (loader) loader.hidden = false;
  const started = performance.now();
  await preloadImages(trailerImageUrls(activeScenes));
  if (token !== playToken || !root) return;
  const wait = Math.max(0, PRELOAD_MIN_MS - (performance.now() - started));
  later(() => {
    if (token !== playToken || !root) return;
    startPlayback(token);
  }, wait);
}

function replayFromGesture() {
  if (!root) return;
  const token = ++playToken;
  clearTimers();
  stopLivePlayers();
  stopBgm();
  unlockTrailerAudio();
  startOpeningBgm(token);
  startPlayback(token);
}

export function closeTrailer(resumeGame = true) {
  playToken += 1;
  playing = false;
  clearTimers();
  stopTrailerAudio();
  hostEl?.removeEventListener('scroll', lockHostScroll);
  hostEl?.classList.remove('is-trailer-open');
  root?.remove();
  root = null;
  resetHostScroll();
  const resume = resumeGame ? optionsRef?.resumeGameAudio : undefined;
  optionsRef = null;
  hostEl = null;
  resume?.();
}

export function openTrailerPreview(options: TrailerOptions) {
  closeTrailer(false);
  optionsRef = options;
  hostEl = options.host;
  options.pauseGameAudio?.();
  hostEl.classList.add('is-trailer-open');
  resetHostScroll();
  hostEl.addEventListener('scroll', lockHostScroll, { passive: true });
  activeScenes = TRAILER_TIMELINE;

  root = document.createElement('div');
  root.className = 'trailer-modal is-gate';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-modal', 'true');
  root.setAttribute('aria-label', 'Трейлер');
  root.innerHTML = `
    <div class="trailer-letterbox is-top" aria-hidden="true"></div>
    <div class="trailer-letterbox is-bottom" aria-hidden="true"></div>
    <button class="trailer-close" type="button" aria-label="Закрыть трейлер">✕</button>
    <div class="trailer-stage"></div>
    <div class="trailer-flash" aria-hidden="true"></div>
    <div class="trailer-progress" aria-hidden="true"><span></span></div>
    <div class="trailer-gate">
      <p>Трейлер</p>
      <h2>Принцесса-Рыцарь Мехринур</h2>
      <button class="trailer-start" type="button">▶ Смотреть трейлер</button>
    </div>
    <div class="trailer-loader" hidden>
      <p>🎬 Готовим трейлер…</p>
    </div>`;

  root.querySelector('.trailer-close')?.addEventListener('click', () => closeTrailer());
  root.querySelector('.trailer-start')?.addEventListener('click', () => {
    beginFromGesture();
  });
  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.trailer-replay')) replayFromGesture();
    if (target?.closest('.trailer-dismiss')) closeTrailer();
    resetHostScroll();
  });

  options.host.append(root);
  resetHostScroll();
  if (options.startNow) beginFromGesture();
}

export function isTrailerOpen() {
  return Boolean(root);
}
