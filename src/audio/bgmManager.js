const BASE_VOLUME = 0.28;
const DUCK_VOLUME = 0.11;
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

  function fadeVolume(audio, to, ms, isActive) {
    return new Promise((resolve) => {
      if (!audio) {
        resolve();
        return;
      }
      const from = audio.volume;
      const started = performance.now();
      const step = (now) => {
        if (!isActive()) {
          resolve();
          return;
        }
        const t = Math.min(1, (now - started) / Math.max(1, ms));
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * t));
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
    if (!players[track]) players[track] = makePlayer(urls[track]);
    return players[track];
  }

  async function stopPlayback() {
    const token = ++fadeToken;
    volumeToken += 1;
    const outgoing = currentTrack ? players[currentTrack] : null;
    currentTrack = null;
    if (!outgoing) return;
    await fadeVolume(outgoing, 0, FADE_MS, () => token === fadeToken);
    if (token !== fadeToken) return;
    outgoing.pause();
    outgoing.currentTime = 0;
  }

  async function playTrack(track) {
    if (!track) {
      await stopPlayback();
      return;
    }
    const next = resolvePlayable(track);
    if (!next) return;
    if (currentTrack === next && players[next] && !players[next].paused) {
      fadeToken += 1;
      const token = ++volumeToken;
      players[next].muted = !canPlay();
      await fadeVolume(players[next], targetVolume(), DUCK_MS, () => token === volumeToken);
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
    if (!canRun()) {
      incoming.pause();
      incoming.volume = 0;
      incoming.muted = true;
      outgoing?.pause();
      if (outgoing) outgoing.muted = true;
      return;
    }
    incoming.muted = !canPlay();
    try {
      await incoming.play();
    } catch {
      return;
    }
    if (token !== fadeToken || !canRun()) {
      incoming.pause();
      incoming.volume = 0;
      incoming.muted = true;
      return;
    }
    incoming.muted = !canPlay();
    const fades = [fadeVolume(incoming, targetVolume(), FADE_MS, () => token === fadeToken)];
    if (outgoing && outgoing !== incoming) {
      fades.push(fadeVolume(outgoing, 0, FADE_MS, () => token === fadeToken));
    }
    await Promise.all(fades);
    if (token !== fadeToken) return;
    if (outgoing && outgoing !== incoming) {
      outgoing.pause();
      outgoing.currentTime = 0;
      outgoing.muted = true;
    }
  }

  async function boot() {
    await Promise.all(TRACKS.map(async (name) => {
      urls[name] = await resolveTrackUrl(name);
    }));
    ready = true;
    if (canRun()) await playTrack(preferredTrack(currentPage));
  }

  async function syncPlayback() {
    if (!ready) return;
    if (!canRun()) {
      fadeToken += 1;
      volumeToken += 1;
      Object.values(players).forEach((audio) => {
        audio.pause();
        audio.volume = 0;
        audio.muted = true;
      });
      return;
    }
    if (!soundOn) {
      fadeToken += 1;
      volumeToken += 1;
      Object.values(players).forEach((audio) => {
        audio.volume = 0;
        audio.muted = true;
      });
      return;
    }
    await playTrack(preferredTrack(currentPage));
  }

  const api = {
    boot,
    unlock() {
      unlocked = true;
      syncPlayback();
    },
    setPage(page) {
      currentPage = Math.max(0, Number(page) || 0);
      if (canRun()) playTrack(preferredTrack(currentPage));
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
        Object.values(players).forEach((audio) => {
          audio.pause();
          audio.volume = 0;
          audio.muted = true;
        });
        return;
      }
      syncPlayback();
    },
    duck(active) {
      ducked = Boolean(active);
      const audio = currentTrack ? players[currentTrack] : null;
      if (!audio || !canPlay()) return;
      const token = ++volumeToken;
      fadeVolume(audio, targetVolume(), DUCK_MS, () => token === volumeToken);
    },
    setDucking(active) {
      api.duck(active);
    },
    get currentTrack() {
      return currentTrack;
    },
    get volume() {
      const audio = currentTrack ? players[currentTrack] : null;
      return audio ? audio.volume : 0;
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
