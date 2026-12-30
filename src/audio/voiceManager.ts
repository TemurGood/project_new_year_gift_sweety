type DuckableBgm = {
  duck?: (active: boolean) => void;
  setDucking?: (active: boolean) => void;
};

type VoiceHooks = {
  bgm: DuckableBgm;
  onSpeakingChange?: (speaking: boolean) => void;
};

const PAGE_117_CLIPS = new Set(['117', '117angel', '117chixus', '117abra']);

function pageKey(page: number) {
  return String(Math.max(1, Number(page) || 1)).padStart(3, '0');
}

function clipUrl(name: string) {
  return `/assets/audio/voice/${name}.mp3`;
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
  let finishPlay: (() => void) | null = null;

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

  function haltElement() {
    audio.pause();
    try {
      audio.currentTime = 0;
    } catch {
      // Some browsers throw if the element has no source yet.
    }
  }

  function stop() {
    token += 1;
    pendingKey = '';
    haltElement();
    setSpeaking(false);
    setDucking(false);
    resolvePlay();
  }

  function playKey(key: string) {
    stop();
    const mine = token;
    currentKey = key;
    audio.src = clipUrl(key);

    return new Promise<void>((resolve) => {
      finishPlay = resolve;

      const done = () => {
        if (mine !== token) return;
        audio.removeEventListener('ended', done);
        audio.removeEventListener('error', done);
        setSpeaking(false);
        setDucking(false);
        resolvePlay();
      };

      audio.addEventListener('ended', done);
      audio.addEventListener('error', done);

      if (!soundOn) {
        done();
        return;
      }

      if (!unlocked) {
        pendingKey = key;
        return;
      }

      setDucking(true);
      setSpeaking(true);
      audio.play().catch(() => {
        if (mine !== token) return;
        pendingKey = key;
        setSpeaking(false);
        setDucking(false);
      });
    });
  }

  return {
    unlock() {
      unlocked = true;
      if (!pendingKey || !soundOn) return;
      const key = pendingKey;
      pendingKey = '';
      currentKey = key;
      setDucking(true);
      setSpeaking(true);
      audio.play().catch(() => {
        pendingKey = key;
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
      return playKey(key);
    },
    replay() {
      if (currentPage < 1) return Promise.resolve();
      return playKey(pageKey(currentPage));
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
