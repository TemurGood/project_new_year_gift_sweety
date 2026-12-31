import {
  TRAILER_ANGEL_CLIP,
  TRAILER_SNEEZE_CLIP,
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
  soundEnabled?: () => boolean;
  bgmEnabled?: () => boolean;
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

const BIRDS_SRC = '/assets/audio/sfx/sfx_birds.mp3';
const LIVE_SFX = new Set(['sfx_roar', 'sfx_staff', 'sfx_kiss', 'sfx_sword', 'sfx_chain']);
const BGM_VOLUME = 0.17;
const BGM_DUCK = 0.06;
const LIVE_SFX_VOLUME = 0.78;
const CLIP_VOLUME = 0.92;
const BIRDS_VOLUME = 0.22;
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

// Unified Web Audio API graph for iOS-safe playback, volume control & ducking.
let trailerCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let bgmGain: GainNode | null = null;
let bgmAudio: HTMLAudioElement | null = null;
let bgmMediaSource: MediaElementAudioSourceNode | null = null;
let bgmUsingGain = false;
let bgmCurrentSrc = '';
let trailerSfx: ReturnType<typeof createSfxManager> | null = null;
let iosSilentPrimed = false;

const decodedBuffers = new Map<string, AudioBuffer>();
const decodingBuffers = new Map<string, Promise<AudioBuffer | null>>();
const activeSources = new Set<AudioBufferSourceNode>();
let clipSource: AudioBufferSourceNode | null = null;
let birdsSource: AudioBufferSourceNode | null = null;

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

function soundOn() {
  return optionsRef?.soundEnabled ? optionsRef.soundEnabled() : true;
}

function bgmOn() {
  if (!soundOn()) return false;
  return optionsRef?.bgmEnabled ? optionsRef.bgmEnabled() : true;
}

function resetHostScroll() {
  if (!hostEl) return;
  hostEl.scrollTop = 0;
  hostEl.scrollLeft = 0;
}

function lockHostScroll() {
  resetHostScroll();
}

function ensureAudioContext() {
  const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!trailerCtx) {
    trailerCtx = new AudioCtx();
    masterGain = trailerCtx.createGain();
    masterGain.gain.value = soundOn() ? 1 : 0;
    masterGain.connect(trailerCtx.destination);
    bgmGain = trailerCtx.createGain();
    bgmGain.gain.value = 0;
    bgmGain.connect(masterGain);
  }
  if (trailerCtx.state === 'suspended') {
    trailerCtx.resume().catch(() => {});
  }
  return trailerCtx;
}

function primeIosAudioContext(ctx: AudioContext) {
  if (iosSilentPrimed) return;
  iosSilentPrimed = true;
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore if browser rejects before gesture settles.
  }
}

function makeAudio(src: string, loop = false) {
  const audio = new Audio(src);
  audio.preload = 'auto';
  audio.loop = loop;
  audio.setAttribute('playsinline', 'true');
  return audio;
}

function ensureBgmAudio(initialSrc: string) {
  if (!bgmAudio) {
    bgmAudio = makeAudio(initialSrc, true);
    bgmCurrentSrc = initialSrc;
    const ctx = ensureAudioContext();
    if (ctx && bgmGain && !bgmMediaSource) {
      try {
        bgmMediaSource = ctx.createMediaElementSource(bgmAudio);
        bgmMediaSource.connect(bgmGain);
        bgmAudio.volume = 1;
        bgmUsingGain = true;
      } catch {
        bgmUsingGain = false;
      }
    }
  }
  return bgmAudio;
}

function stopSource(source: AudioBufferSourceNode | null) {
  if (!source) return;
  activeSources.delete(source);
  try {
    source.stop();
  } catch {
    // Already stopped.
  }
  try {
    source.disconnect();
  } catch {
    // Ignore disconnect errors.
  }
}

function stopLivePlayers() {
  [...activeSources].forEach((source) => stopSource(source));
  clipSource = null;
  birdsSource = null;
}

function stopBgm() {
  if (bgmAudio) {
    bgmAudio.pause();
    bgmAudio.muted = true;
    try {
      bgmAudio.currentTime = 0;
    } catch {
      // Ignore before metadata is ready.
    }
    if (!bgmUsingGain) bgmAudio.volume = 0;
  }
  if (bgmGain && trailerCtx) {
    const now = trailerCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(0, now);
  }
  currentBgm = null;
}

function stopTrailerAudio() {
  stopLivePlayers();
  stopBgm();
  trailerSfx?.stopAll();
  trailerSfx?.setSoundEnabled(false);
  if (masterGain && trailerCtx) {
    const now = trailerCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0, now);
  }
}

function firstBgmName() {
  const first = activeScenes.find((scene) => scene.bgm && scene.bgm !== 'keep' && scene.bgm !== 'pause');
  return first?.bgm && first.bgm !== 'keep' && first.bgm !== 'pause' ? first.bgm : 'bgm_mystery';
}

function preloadAudioUrls() {
  const urls = new Set<string>([TRAILER_SNEEZE_CLIP, TRAILER_ANGEL_CLIP, BIRDS_SRC]);
  LIVE_SFX.forEach((name) => urls.add(`/assets/audio/sfx/${name}.mp3`));
  activeScenes.forEach((scene) => {
    scene.cues?.forEach((cue) => {
      if (cue.clip) urls.add(cue.clip);
      if (cue.sfx && LIVE_SFX.has(cue.sfx)) urls.add(`/assets/audio/sfx/${cue.sfx}.mp3`);
      if (cue.birds) urls.add(BIRDS_SRC);
    });
  });
  return [...urls];
}

function loadDecodedBuffer(url: string): Promise<AudioBuffer | null> {
  if (decodedBuffers.has(url)) return Promise.resolve(decodedBuffers.get(url) || null);
  if (decodingBuffers.has(url)) return decodingBuffers.get(url) || Promise.resolve(null);
  const ctx = ensureAudioContext();
  if (!ctx) return Promise.resolve(null);

  const task = (async () => {
    try {
      const response = await fetch(url, { cache: 'force-cache' });
      if (!response.ok) return null;
      const raw = await response.arrayBuffer();
      const buffer = await ctx.decodeAudioData(raw.slice(0));
      decodedBuffers.set(url, buffer);
      return buffer;
    } catch {
      return null;
    } finally {
      decodingBuffers.delete(url);
    }
  })();
  decodingBuffers.set(url, task);
  return task;
}

function warmBgmCache() {
  const names = new Set<string>();
  activeScenes.forEach((scene) => {
    if (scene.bgm && scene.bgm !== 'keep' && scene.bgm !== 'pause') names.add(scene.bgm);
  });
  names.forEach((name) => {
    const src = BGM_SRC[name];
    if (src) fetch(src, { cache: 'force-cache' }).catch(() => {});
  });
}

function unlockTrailerAudio() {
  const ctx = ensureAudioContext();
  if (ctx) {
    primeIosAudioContext(ctx);
    if (masterGain) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(soundOn() ? 1 : 0, now);
    }
  }
  if (!trailerSfx) {
    trailerSfx = createSfxManager(undefined, { context: ctx || undefined, preload: true });
  }
  trailerSfx.setSoundEnabled(soundOn());
  trailerSfx.unlock();
  ensureBgmAudio(BGM_SRC[firstBgmName()]);
}

function setBgmVolume() {
  const enabled = bgmOn();
  const target = !enabled ? 0 : ducked ? BGM_DUCK : BGM_VOLUME;
  if (bgmAudio) {
    bgmAudio.muted = !enabled;
    if (!bgmUsingGain) bgmAudio.volume = target;
  }
  if (bgmGain && trailerCtx && bgmUsingGain) {
    const now = trailerCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setTargetAtTime(currentBgm ? target : 0, now, 0.05);
  }
}

function startOpeningBgm(token: number) {
  const name = firstBgmName();
  const src = BGM_SRC[name];
  const audio = ensureBgmAudio(src);
  audio.pause();
  if (bgmCurrentSrc !== src) {
    audio.src = src;
    bgmCurrentSrc = src;
  }
  try {
    audio.currentTime = 0;
  } catch {
    // Ignore before metadata loads.
  }
  currentBgm = name;
  ducked = false;
  const enabled = bgmOn();
  audio.muted = !enabled;
  if (!bgmUsingGain) audio.volume = enabled ? BGM_VOLUME : 0;
  if (bgmGain && trailerCtx && bgmUsingGain) {
    const now = trailerCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(enabled ? BGM_VOLUME : 0, now);
  }
  // Always call play() inside user gesture to unlock the reusable BGM element on iOS,
  // even when muted (audio.muted = true + gain 0 guarantees silence on iOS).
  audio.play()
    .then(() => {
      if (token !== playToken || !root || currentBgm !== name) {
        stopBgm();
        return;
      }
      if (!bgmOn()) {
        audio.muted = true;
        audio.pause();
      }
    })
    .catch(() => {});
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
  const src = BGM_SRC[name];
  if (!src) return;
  const audio = ensureBgmAudio(src);
  const enabled = bgmOn();

  if (currentBgm === name && bgmCurrentSrc === src) {
    setBgmVolume();
    if (audio.paused && enabled) {
      try {
        await audio.play();
      } catch {
        return;
      }
      if (token !== playToken || !root || currentBgm !== name) {
        stopBgm();
        return;
      }
      setBgmVolume();
    }
    return;
  }

  audio.pause();
  if (bgmCurrentSrc !== src) {
    audio.src = src;
    bgmCurrentSrc = src;
  }
  try {
    audio.currentTime = 0;
  } catch {
    // Ignore before metadata loads.
  }
  currentBgm = name;
  audio.muted = !enabled;
  const target = !enabled ? 0 : ducked ? BGM_DUCK : BGM_VOLUME;
  if (!bgmUsingGain) audio.volume = target;
  if (bgmGain && trailerCtx && bgmUsingGain) {
    const now = trailerCtx.currentTime;
    bgmGain.gain.cancelScheduledValues(now);
    bgmGain.gain.setValueAtTime(target, now);
  }
  if (!enabled) return;

  try {
    await audio.play();
  } catch {
    return;
  }
  if (token !== playToken || !root || currentBgm !== name) {
    stopBgm();
    return;
  }
  setBgmVolume();
}

async function playWebAudioBuffer(
  url: string,
  options: { volume: number; vary?: boolean; loop?: boolean; slot?: 'clip' | 'birds' },
  token: number,
) {
  if (token !== playToken || !root || !soundOn()) return;
  const ctx = ensureAudioContext();
  if (!ctx || !masterGain) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  const buffer = await loadDecodedBuffer(url);
  if (!buffer || token !== playToken || !root || !soundOn()) return;

  if (options.slot === 'clip' && clipSource) {
    stopSource(clipSource);
    clipSource = null;
  }
  if (options.slot === 'birds' && birdsSource) {
    stopSource(birdsSource);
    birdsSource = null;
  }

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = buffer;
  source.loop = Boolean(options.loop);
  if (options.vary) {
    source.playbackRate.value = 0.92 + Math.random() * 0.16;
  }
  gain.gain.value = options.volume;
  source.connect(gain);
  gain.connect(masterGain);

  activeSources.add(source);
  if (options.slot === 'clip') clipSource = source;
  if (options.slot === 'birds') birdsSource = source;

  source.addEventListener('ended', () => {
    activeSources.delete(source);
    if (clipSource === source) clipSource = null;
    if (birdsSource === source) birdsSource = null;
    try {
      gain.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
  }, { once: true });

  try {
    source.start(0);
  } catch {
    activeSources.delete(source);
  }
}

function playLiveSfx(name: string, vary = false, token: number) {
  const volume = name === 'sfx_kiss' ? LIVE_SFX_VOLUME * 1.2 : LIVE_SFX_VOLUME;
  playWebAudioBuffer(`/assets/audio/sfx/${name}.mp3`, { volume, vary }, token);
}

function playClip(src: string, token: number) {
  playWebAudioBuffer(src, { volume: CLIP_VOLUME, slot: 'clip' }, token);
}

function playBirds(token: number) {
  playWebAudioBuffer(BIRDS_SRC, { volume: BIRDS_VOLUME, loop: true, slot: 'birds' }, token);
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
  if (!soundOn()) return;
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

function preloadAudioBuffers() {
  return Promise.all(preloadAudioUrls().map((url) => loadDecodedBuffer(url)));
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
  warmBgmCache();
  root.classList.remove('is-gate');
  root.classList.add('is-loading');
  const gate = root.querySelector('.trailer-gate') as HTMLElement | null;
  const loader = root.querySelector('.trailer-loader') as HTMLElement | null;
  if (gate) gate.hidden = true;
  if (loader) loader.hidden = false;
  const started = performance.now();
  await Promise.all([
    preloadImages(trailerImageUrls(activeScenes)),
    preloadAudioBuffers(),
  ]);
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
