type DuckableBgm = {
  duck?: (active: boolean) => void;
  setDucking?: (active: boolean) => void;
};

type VoiceHooks = {
  bgm: DuckableBgm;
  onSpeakingChange?: (speaking: boolean) => void;
};

const PAGE_117_CLIPS = new Set(['117', '117angel', '117chixus', '117abra']);
const PAGE_INTRO_SFX: Record<number, string> = {
  9: '/assets/audio/sfx/sfx_roar.mp3?v=20261230',
  112: '/assets/audio/sfx/sfx_roar.mp3?v=20261230',
  118: '/assets/audio/sfx/sfx_staff.mp3?v=20261230',
};
const PAGE_VOICE_OVERRIDE: Record<number, string[]> = {
  135: ['/assets/audio/sfx/sfx_kiss.mp3'],
};
const URL_GAIN_BOOST: Record<string, number> = {
  '/assets/audio/sfx/sfx_kiss.mp3': 1.2,
};
const VOICE_CACHE: Record<string, string> = {
  '012': '20261230',
  '020': '20261230',
};
const INTRO_GAP_MS = 180;

function pageKey(page: number) {
  return String(Math.max(1, Number(page) || 1)).padStart(3, '0');
}

function clipUrl(name: string) {
  const rev = VOICE_CACHE[name];
  return rev ? `/assets/audio/voice/${name}.mp3?v=${rev}` : `/assets/audio/voice/${name}.mp3`;
}

function pageUrls(page: number) {
  if (PAGE_VOICE_OVERRIDE[page]) return PAGE_VOICE_OVERRIDE[page];
  const key = pageKey(page);
  const intro = PAGE_INTRO_SFX[page];
  return intro ? [intro, clipUrl(key)] : [clipUrl(key)];
}

export function createVoiceManager({ bgm, onSpeakingChange }: VoiceHooks) {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.setAttribute('playsinline', 'true');

  let unlocked = false;
  let soundOn = true;
  let speaking = false;
  let token = 0;
  let currentPage = 1;
  let currentKey = '';
  let pendingKey = '';
  let pendingUrls: string[] | null = null;
  let queue: string[] = [];
  let queueIndex = 0;
  let gapTimer = 0;
  let finishPlay: (() => void) | null = null;
  let onEnded: (() => void) | null = null;
  let onError: (() => void) | null = null;
  let boostCtx: AudioContext | null = null;
  let boostSource: AudioBufferSourceNode | null = null;
  let boostPrimed = false;
  const boostBuffers = new Map<string, AudioBuffer>();

  function ensureBoostContext() {
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!boostCtx) boostCtx = new AudioCtx();
    if (boostCtx.state === 'suspended') boostCtx.resume().catch(() => {});
    if (!boostPrimed) {
      boostPrimed = true;
      try {
        const silent = boostCtx.createBuffer(1, 1, 22050);
        const src = boostCtx.createBufferSource();
        src.buffer = silent;
        src.connect(boostCtx.destination);
        src.start(0);
      } catch {
        // Ignore before user gesture settles.
      }
    }
    return boostCtx;
  }

  function stopBoostSource() {
    if (!boostSource) return;
    const active = boostSource;
    boostSource = null;
    try {
      active.stop();
    } catch {
      // Already stopped.
    }
    try {
      active.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
  }

  async function playBoostedUrl(url: string, gainValue: number, mine: number, advance: (failed: boolean) => void) {
    const ctx = ensureBoostContext();
    if (!ctx) return false;
    try {
      let buffer = boostBuffers.get(url);
      if (!buffer) {
        const response = await fetch(url, { cache: 'force-cache' });
        if (!response.ok) return false;
        const raw = await response.arrayBuffer();
        buffer = await ctx.decodeAudioData(raw.slice(0));
        boostBuffers.set(url, buffer);
      }
      if (mine !== token || !soundOn) return true;
      stopBoostSource();
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.value = gainValue;
      source.connect(gain);
      gain.connect(ctx.destination);
      boostSource = source;
      setDucking(true);
      setSpeaking(true);
      source.addEventListener('ended', () => {
        if (boostSource === source) boostSource = null;
        try {
          gain.disconnect();
        } catch {
          // Ignore disconnect errors.
        }
        advance(false);
      }, { once: true });
      source.start(0);
      return true;
    } catch {
      return false;
    }
  }

  function setDucking(active: boolean) {
    if (typeof bgm.setDucking === 'function') bgm.setDucking(active);
    else bgm.duck?.(active);
  }

  function setSpeaking(next: boolean) {
    if (speaking === next) return;
    speaking = next;
    onSpeakingChange?.(speaking);
  }

  function resolvePlay() {
    const done = finishPlay;
    finishPlay = null;
    done?.();
  }

  function clearGap() {
    if (!gapTimer) return;
    window.clearTimeout(gapTimer);
    gapTimer = 0;
  }

  function detach() {
    if (onEnded) audio.removeEventListener('ended', onEnded);
    if (onError) audio.removeEventListener('error', onError);
    onEnded = null;
    onError = null;
  }

  function haltElement() {
    stopBoostSource();
    audio.pause();
    audio.muted = true;
    try {
      audio.currentTime = 0;
    } catch {
      // Some browsers throw if the element has no source yet.
    }
  }

  function stop() {
    token += 1;
    pendingKey = '';
    pendingUrls = null;
    queue = [];
    queueIndex = 0;
    clearGap();
    detach();
    haltElement();
    setSpeaking(false);
    setDucking(false);
    resolvePlay();
  }

  function finishSequence(mine: number) {
    if (mine !== token) return;
    detach();
    queue = [];
    queueIndex = 0;
    setSpeaking(false);
    setDucking(false);
    resolvePlay();
  }

  function playCurrent(mine: number) {
    if (mine !== token) return;
    const url = queue[queueIndex];
    if (!url) {
      finishSequence(mine);
      return;
    }

    detach();
    audio.src = url;

    const advance = (failed: boolean) => {
      if (mine !== token) return;
      detach();
      const last = queueIndex >= queue.length - 1;
      if (last) {
        finishSequence(mine);
        return;
      }
      const delay = failed ? 0 : INTRO_GAP_MS;
      gapTimer = window.setTimeout(() => {
        gapTimer = 0;
        if (mine !== token) return;
        queueIndex += 1;
        playCurrent(mine);
      }, delay);
    };

    onEnded = () => advance(false);
    onError = () => advance(true);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    if (!soundOn) {
      finishSequence(mine);
      return;
    }

    if (!unlocked) {
      pendingKey = currentKey;
      pendingUrls = queue.slice();
      return;
    }

    const boostGain = URL_GAIN_BOOST[url];
    if (boostGain && boostGain !== 1) {
      setDucking(true);
      setSpeaking(true);
      playBoostedUrl(url, boostGain, mine, advance).then((played) => {
        if (played || mine !== token) return;
        audio.muted = false;
        audio.play().catch(() => {
          if (mine !== token) return;
          pendingKey = currentKey;
          pendingUrls = queue.slice();
          setSpeaking(false);
          setDucking(false);
        });
      });
      return;
    }

    audio.muted = false;
    setDucking(true);
    setSpeaking(true);
    audio.play().catch(() => {
      if (mine !== token) return;
      pendingKey = currentKey;
      pendingUrls = queue.slice();
      setSpeaking(false);
      setDucking(false);
    });
  }

  function playUrls(key: string, urls: string[]) {
    stop();
    const mine = token;
    currentKey = key;
    queue = urls.slice();
    queueIndex = 0;

    return new Promise<void>((resolve) => {
      finishPlay = resolve;
      playCurrent(mine);
    });
  }

  function playKey(key: string) {
    return playUrls(key, [clipUrl(key)]);
  }

  return {
    unlock() {
      unlocked = true;
      ensureBoostContext();
      if (!pendingUrls || !soundOn) return;
      const urls = pendingUrls;
      const key = pendingKey || currentKey;
      pendingUrls = null;
      pendingKey = '';
      currentKey = key;
      queue = urls;
      if (queueIndex >= queue.length) queueIndex = 0;
      audio.muted = false;
      setDucking(true);
      setSpeaking(true);
      audio.play().catch(() => {
        pendingKey = key;
        pendingUrls = urls;
        setSpeaking(false);
        setDucking(false);
      });
    },
    setSoundEnabled(enabled: boolean) {
      soundOn = Boolean(enabled);
      if (!soundOn) stop();
    },
    setPage(page: number) {
      currentPage = Math.max(0, Number(page) || 0);
    },
    playPage(page = currentPage) {
      currentPage = Math.max(0, Number(page) || 0);
      if (currentPage < 1) {
        stop();
        return Promise.resolve();
      }
      const key = pageKey(currentPage);
      if ((speaking || pendingKey === key) && currentKey === key) return Promise.resolve();
      return playUrls(key, pageUrls(currentPage));
    },
    replay() {
      if (currentPage < 1) return Promise.resolve();
      return playUrls(pageKey(currentPage), pageUrls(currentPage));
    },
    playClip(name: string) {
      const key = String(name || '').replace(/\.mp3$/i, '');
      if (!PAGE_117_CLIPS.has(key) && !/^\d{3}$/.test(key)) return Promise.resolve();
      return playKey(key);
    },
    stop,
    get speaking() {
      return speaking;
    },
    get currentPage() {
      return currentPage;
    },
  };
}
