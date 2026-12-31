const BASE_VOLUME = 0.14;
const DUCK_VOLUME = 0.055;
const FADE_MS = 1200;
const DUCK_MS = 280;

const TRACKS = ['bgm_ball', 'bgm_mystery', 'bgm_adventure', 'bgm_battle', 'bgm_finale'];

const PAGE_TRACKS = [
  { track: 'bgm_ball', ranges: [[0, 2], [50, 52], [65, 72]] },
  { track: 'bgm_mystery', ranges: [[3, 13], [38, 39], [73, 83], [87, 91], [98, 103]] },
  { track: 'bgm_adventure', ranges: [[16, 31], [40, 43], [53, 57], [85, 86], [93, 97]] },
  { track: 'bgm_battle', ranges: [[14, 15], [32, 37], [44, 49], [58, 64], [104, 118]] },
  { track: 'bgm_finale', ranges: [[119, 143]] },
];

function inRanges(page, ranges) {
  return ranges.some(([from, to]) => page >= from && page <= to);
}

function preferredTrack(page) {
  const hit = PAGE_TRACKS.find((item) => inRanges(page, item.ranges));
  if (hit) return hit.track;
  for (let cursor = page - 1; cursor >= 1; cursor -= 1) {
    const previous = PAGE_TRACKS.find((item) => inRanges(cursor, item.ranges));
    if (previous) return previous.track;
  }
  return 'bgm_adventure';
}

function looksLikeAudio(type, bytes) {
  const mime = String(type || '').toLowerCase();
  if (mime.includes('text/html') || mime.includes('application/json')) return false;
  if (mime.includes('audio') || mime.includes('mpeg') || mime.includes('ogg') || mime.includes('octet-stream')) {
    return true;
  }
  if (!bytes?.length) return false;
  const id3 = bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33;
  const frame = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0;
  return id3 || frame;
}

async function fileExists(url) {
  try {
    const probe = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-15' }, cache: 'no-store' });
    if (!probe.ok && probe.status !== 206) return false;
    const bytes = new Uint8Array(await probe.arrayBuffer());
    return looksLikeAudio(probe.headers.get('content-type'), bytes);
  } catch {
    return false;
  }
}

async function resolveTrackUrl(name) {
  const candidates = [`/assets/audio/bgm/${name}.mp3`, `/assets/audio/${name}.mp3`];
  for (const url of candidates) {
    if (await fileExists(url)) return url;
  }
  return null;
}

function makePlayer(url) {
  const audio = new Audio(url);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;
  audio.setAttribute('playsinline', 'true');
  return audio;
}

export function createBgmManager() {
  const urls = {};
  const players = {};
  const gains = {};
  const levels = {};
  let bgmCtx = null;
  let iosPrimed = false;
  let ready = false;
  let unlocked = false;
  let soundOn = true;
  let suspended = false;
  let ducked = false;
  let currentTrack = null;
  let currentPage = 1;
  let fadeToken = 0;
  let volumeToken = 0;

  function canRun() {
    return ready && unlocked && !suspended;
  }

  function canPlay() {
    return canRun() && soundOn;
  }

  function targetVolume() {
    if (!canPlay()) return 0;
    return ducked ? DUCK_VOLUME : BASE_VOLUME;
  }

  function ensureAudioContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!bgmCtx) bgmCtx = new AudioCtx();
    if (bgmCtx.state === 'suspended') bgmCtx.resume().catch(() => {});
    if (!iosPrimed) {
      iosPrimed = true;
      try {
        const silent = bgmCtx.createBuffer(1, 1, 22050);
        const src = bgmCtx.createBufferSource();
        src.buffer = silent;
        src.connect(bgmCtx.destination);
        src.start(0);
      } catch {
        // Ignore before user gesture settles.
      }
    }
    return bgmCtx;
  }

  function attachGain(track, audio) {
    if (!audio || gains[track]) return gains[track] || null;
    const ctx = ensureAudioContext();
    if (!ctx) return null;
    try {
      const source = ctx.createMediaElementSource(audio);
      const gain = ctx.createGain();
      const initial = levels[track] ?? 0;
      gain.gain.value = initial;
      source.connect(gain);
      gain.connect(ctx.destination);
      audio.volume = 1;
      gains[track] = gain;
      return gain;
    } catch {
      return null;
    }
  }

  function setTrackLevel(track, value) {
    const clamped = Math.max(0, Math.min(1, value));
    levels[track] = clamped;
    const gain = gains[track];
    if (gain && bgmCtx) {
      const now = bgmCtx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(clamped, now);
      return;
    }
    const audio = players[track];
    if (audio) audio.volume = clamped;
  }

  function haltAllPlayers() {
    Object.entries(players).forEach(([track, audio]) => {
      audio.pause();
      audio.muted = true;
      setTrackLevel(track, 0);
    });
  }

  function fadeVolume(track, to, ms, isActive) {
    return new Promise((resolve) => {
      const audio = players[track];
      if (!audio) {
        resolve();
        return;
      }
      const from = levels[track] ?? (gains[track] ? gains[track].gain.value : audio.volume);
      const started = performance.now();
      const step = (now) => {
        if (!isActive()) {
          resolve();
          return;
        }
        const t = Math.min(1, (now - started) / Math.max(1, ms));
        setTrackLevel(track, from + (to - from) * t);
        if (t < 1) requestAnimationFrame(step);
        else resolve();
      };
      requestAnimationFrame(step);
    });
  }

  function resolvePlayable(track) {
    if (urls[track]) return track;
    if (track === 'bgm_battle' && urls.bgm_adventure) return 'bgm_adventure';
    if (track === 'bgm_finale' && urls.bgm_ball) return 'bgm_ball';
    if (urls.bgm_adventure) return 'bgm_adventure';
    if (urls.bgm_ball) return 'bgm_ball';
    if (urls.bgm_mystery) return 'bgm_mystery';
    return TRACKS.find((name) => urls[name]) || null;
  }

  async function ensurePlayer(track) {
    if (!track || !urls[track]) return null;
    if (!players[track]) {
      players[track] = makePlayer(urls[track]);
      levels[track] = 0;
    }
    attachGain(track, players[track]);
    return players[track];
  }

  async function stopPlayback() {
    const token = ++fadeToken;
    volumeToken += 1;
    const outgoingName = currentTrack;
    const outgoing = outgoingName ? players[outgoingName] : null;
    currentTrack = null;
    if (!outgoing) return;
    await fadeVolume(outgoingName, 0, FADE_MS, () => token === fadeToken);
    if (token !== fadeToken) return;
    outgoing.pause();
    outgoing.currentTime = 0;
    outgoing.muted = true;
  }

  async function playTrack(track) {
    if (!track) {
      await stopPlayback();
      return;
    }
    if (!canPlay()) {
      fadeToken += 1;
      volumeToken += 1;
      haltAllPlayers();
      return;
    }
    const next = resolvePlayable(track);
    if (!next) return;
    ensureAudioContext();
    if (currentTrack === next && players[next] && !players[next].paused) {
      fadeToken += 1;
      const token = ++volumeToken;
      attachGain(next, players[next]);
      players[next].muted = !canPlay();
      await fadeVolume(next, targetVolume(), DUCK_MS, () => token === volumeToken);
      if (token === volumeToken) players[next].muted = !canPlay();
      return;
    }
    const token = ++fadeToken;
    volumeToken += 1;
    const incoming = await ensurePlayer(next);
    if (!incoming || token !== fadeToken) return;
    const outgoingName = currentTrack;
    const outgoing = outgoingName ? players[outgoingName] : null;
    currentTrack = next;
    if (!canPlay()) {
      incoming.pause();
      setTrackLevel(next, 0);
      incoming.muted = true;
      if (outgoing && outgoingName) {
        outgoing.pause();
        outgoing.muted = true;
        setTrackLevel(outgoingName, 0);
      }
      return;
    }
    incoming.muted = false;
    try {
      await incoming.play();
    } catch {
      return;
    }
    if (token !== fadeToken || !canPlay()) {
      incoming.pause();
      setTrackLevel(next, 0);
      incoming.muted = true;
      return;
    }
    incoming.muted = false;
    const fades = [fadeVolume(next, targetVolume(), FADE_MS, () => token === fadeToken)];
    if (outgoing && outgoing !== incoming && outgoingName) {
      fades.push(fadeVolume(outgoingName, 0, FADE_MS, () => token === fadeToken));
    }
    await Promise.all(fades);
    if (token !== fadeToken) return;
    if (outgoing && outgoing !== incoming && outgoingName) {
      outgoing.pause();
      outgoing.currentTime = 0;
      outgoing.muted = true;
      setTrackLevel(outgoingName, 0);
    }
  }

  async function boot() {
    await Promise.all(TRACKS.map(async (name) => {
      urls[name] = await resolveTrackUrl(name);
    }));
    ready = true;
    if (canPlay()) await playTrack(preferredTrack(currentPage));
  }

  async function syncPlayback() {
    if (!ready) return;
    if (!canPlay()) {
      fadeToken += 1;
      volumeToken += 1;
      haltAllPlayers();
      return;
    }
    await playTrack(preferredTrack(currentPage));
  }

  const api = {
    boot,
    unlock() {
      unlocked = true;
      ensureAudioContext();
      Object.entries(players).forEach(([track, audio]) => {
        attachGain(track, audio);
      });
      syncPlayback();
    },
    setPage(page) {
      currentPage = Math.max(0, Number(page) || 0);
      if (canPlay()) playTrack(preferredTrack(currentPage));
    },
    setSoundEnabled(enabled) {
      soundOn = Boolean(enabled);
      syncPlayback();
    },
    setSuspended(active) {
      const next = Boolean(active);
      if (suspended === next) return;
      suspended = next;
      if (suspended) {
        fadeToken += 1;
        volumeToken += 1;
        haltAllPlayers();
        return;
      }
      syncPlayback();
    },
    duck(active) {
      ducked = Boolean(active);
      if (!currentTrack || !players[currentTrack] || !canPlay()) return;
      const token = ++volumeToken;
      fadeVolume(currentTrack, targetVolume(), DUCK_MS, () => token === volumeToken);
    },
    setDucking(active) {
      api.duck(active);
    },
    get currentTrack() {
      return currentTrack;
    },
    get volume() {
      if (!currentTrack) return 0;
      return levels[currentTrack] ?? 0;
    },
    get paused() {
      const audio = currentTrack ? players[currentTrack] : null;
      return !audio || audio.paused;
    },
    get currentTime() {
      const audio = currentTrack ? players[currentTrack] : null;
      return audio ? audio.currentTime : 0;
    },
    availableTracks() {
      return TRACKS.filter((name) => Boolean(urls[name]));
    },
  };

  boot();
  return api;
}
