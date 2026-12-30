type VoiceLike = {
  speaking?: boolean;
};

type PlayOptions = {
  vary?: boolean;
  step?: number;
  finale?: boolean;
};

const BASE_GAIN = 0.45;
const DUCK_GAIN = 0.22;
const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

const SYNTH_NAMES = new Set([
  'sfx_beam',
  'sfx_rumble',
  'sfx_fly',
  'sfx_toy_catch',
  'sfx_bunny_hop',
  'sfx_ornament',
  'sfx_lock_tick',
  'sfx_lock_open',
  'sfx_artifact',
  'sfx_magic_dress',
  'sfx_page',
  'sfx_win',
  'sfx_sword',
  'sfx_chain',
]);

const LIVE_ONLY = new Set(['sfx_kiss', 'sfx_birds']);

function sfxUrl(name: string) {
  return `/assets/audio/sfx/${name}.mp3`;
}

function varyRate() {
  return 1 + (Math.random() * 0.16 - 0.08);
}

type SfxManagerOptions = {
  context?: AudioContext;
  preload?: boolean;
};

export function createSfxManager(voice?: VoiceLike, options?: SfxManagerOptions) {
  let ctx: AudioContext | null = options?.context || null;
  let master: GainNode | null = null;
  let soundOn = true;
  let voiceActive = false;
  let unlockedSilent = false;
  const buffers = new Map<string, AudioBuffer>();
  const missing = new Set<string>();
  const loading = new Map<string, Promise<AudioBuffer | null>>();
  const activeNodes = new Set<AudioScheduledSourceNode>();
  let birdsSource: AudioBufferSourceNode | null = null;
  let birdsGain: GainNode | null = null;
  let birdsWanted = false;

  function trackNode(node: AudioScheduledSourceNode) {
    activeNodes.add(node);
    node.addEventListener('ended', () => {
      activeNodes.delete(node);
    }, { once: true });
  }

  function stopActiveNodes() {
    activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Node may already have stopped.
      }
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    });
    activeNodes.clear();
  }

  function ensure() {
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (!master) {
      master = ctx.createGain();
      master.gain.value = currentGain();
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function primeIosContext(audio: AudioContext) {
    if (unlockedSilent) return;
    unlockedSilent = true;
    try {
      const silent = audio.createBuffer(1, 1, 22050);
      const source = audio.createBufferSource();
      source.buffer = silent;
      source.connect(audio.destination);
      source.start(0);
    } catch {
      // Ignore if AudioContext is not ready yet.
    }
  }

  function currentGain() {
    if (!soundOn) return 0;
    const speaking = voiceActive || Boolean(voice?.speaking);
    return speaking ? DUCK_GAIN : BASE_GAIN;
  }

  function applyGain() {
    if (!master || !ctx) return;
    const target = currentGain();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(target, ctx.currentTime, soundOn ? 0.04 : 0.015);
    if (birdsGain) {
      birdsGain.gain.cancelScheduledValues(ctx.currentTime);
      birdsGain.gain.setTargetAtTime(soundOn ? target * 0.55 : 0, ctx.currentTime, 0.05);
    }
  }

  function env(audio: AudioContext, dest: AudioNode, when: number, peak: number, attack: number, release: number) {
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + release);
    gain.connect(dest);
    return { gain, stopAt: when + attack + release + 0.03 };
  }

  function tone(
    audio: AudioContext,
    dest: AudioNode,
    freq: number,
    when: number,
    dur: number,
    type: OscillatorType,
    peak: number,
    detune = 0,
  ) {
    const osc = audio.createOscillator();
    const { gain, stopAt } = env(audio, dest, when, peak, 0.015, dur);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    osc.detune.setValueAtTime(detune, when);
    osc.connect(gain);
    trackNode(osc);
    osc.start(when);
    osc.stop(stopAt);
  }

  function noise(audio: AudioContext, seconds: number) {
    const length = Math.max(1, Math.floor(audio.sampleRate * seconds));
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    trackNode(source);
    return source;
  }

  function softFilter(audio: AudioContext, type: BiquadFilterType, freq: number, q = 0.8) {
    const filter = audio.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;
    filter.Q.value = q;
    return filter;
  }

  function playBuffer(audio: AudioContext, buffer: AudioBuffer, vary: boolean) {
    if (!master) return;
    const source = audio.createBufferSource();
    source.buffer = buffer;
    if (vary) source.playbackRate.value = varyRate();
    source.connect(master);
    trackNode(source);
    source.start();
  }

  function synth(name: string, options: PlayOptions) {
    const audio = ensure();
    if (!audio || !master) return;
    const now = audio.currentTime;
    const detune = options.vary ? (Math.random() * 160 - 80) : 0;

    if (name === 'sfx_beam') {
      const source = noise(audio, 0.9);
      const filter = softFilter(audio, 'bandpass', 420, 0.7);
      const gain = audio.createGain();
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.55);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.22, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
      source.stop(now + 0.92);
      [1318, 1568, 2093, 2637].forEach((freq, index) => {
        tone(audio, master!, freq, now + 0.22 + index * 0.08, 0.45, 'sine', 0.08);
      });
      return;
    }

    if (name === 'sfx_rumble') {
      const source = noise(audio, 1.15);
      const filter = softFilter(audio, 'lowpass', 180, 0.6);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.28, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
      source.stop(now + 1.18);
      tone(audio, master, 62, now, 0.7, 'sine', 0.12);
      return;
    }

    if (name === 'sfx_fly') {
      const source = noise(audio, 0.22);
      const filter = softFilter(audio, 'highpass', 700, 0.5);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
      source.stop(now + 0.24);
      tone(audio, master, 740, now, 0.12, 'sine', 0.05, detune);
      return;
    }

    if (name === 'sfx_toy_catch') {
      const note = PENTA[(options.step || 0) % PENTA.length];
      tone(audio, master, note, now, 0.28, 'sine', 0.16, detune);
      tone(audio, master, note * 2, now + 0.02, 0.18, 'triangle', 0.05, detune);
      return;
    }

    if (name === 'sfx_bunny_hop') {
      const osc = audio.createOscillator();
      const { gain, stopAt } = env(audio, master, now, 0.16, 0.01, 0.2);
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(620, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.2);
      osc.detune.setValueAtTime(detune, now);
      osc.connect(gain);
      osc.start(now);
      osc.stop(stopAt);
      return;
    }

    if (name === 'sfx_ornament') {
      tone(audio, master, 1568, now, 0.35, 'sine', 0.12, detune);
      tone(audio, master, 2349, now + 0.03, 0.28, 'sine', 0.06, detune);
      if (options.finale) {
        [784, 988, 1175, 1568].forEach((freq, index) => {
          tone(audio, master!, freq, now + 0.12 + index * 0.09, 0.4, 'sine', 0.08);
        });
      }
      return;
    }

    if (name === 'sfx_lock_tick') {
      tone(audio, master, 1480, now, 0.05, 'triangle', 0.08, detune);
      tone(audio, master, 920, now + 0.02, 0.04, 'sine', 0.04, detune);
      return;
    }

    if (name === 'sfx_lock_open') {
      tone(audio, master, 420, now, 0.08, 'triangle', 0.12);
      tone(audio, master, 880, now + 0.05, 0.16, 'sine', 0.1);
      tone(audio, master, 1320, now + 0.1, 0.22, 'sine', 0.07);
      return;
    }

    if (name === 'sfx_artifact') {
      tone(audio, master, 310, now, 0.08, 'triangle', 0.1, detune);
      tone(audio, master, 620, now + 0.03, 0.12, 'sine', 0.07, detune);
      if (options.finale) {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
          tone(audio, master!, freq, now + 0.08 + index * 0.07, 0.55, 'sine', 0.09);
        });
      }
      return;
    }

    if (name === 'sfx_magic_dress') {
      [659.25, 783.99, 987.77, 1318.5, 1568].forEach((freq, index) => {
        tone(audio, master!, freq, now + index * 0.06, 0.38, 'sine', 0.09);
      });
      return;
    }

    if (name === 'sfx_page') {
      const source = noise(audio, 0.12);
      const filter = softFilter(audio, 'bandpass', 1400, 0.5);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
      source.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      source.start(now);
      source.stop(now + 0.13);
      return;
    }

    if (name === 'sfx_win') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, index) => {
        tone(audio, master!, freq, now + index * 0.1, 0.42, 'sine', 0.1);
      });
      return;
    }

    if (name === 'sfx_sword') {
      tone(audio, master, 1860, now, 0.09, 'triangle', 0.1, detune);
      tone(audio, master, 2480, now + 0.015, 0.12, 'sine', 0.06, detune);
      return;
    }

    if (name === 'sfx_chain') {
      tone(audio, master, 540, now, 0.08, 'triangle', 0.1, detune);
      tone(audio, master, 760, now + 0.04, 0.1, 'sine', 0.07, detune);
      tone(audio, master, 320, now + 0.08, 0.14, 'triangle', 0.06);
    }
  }

  async function loadBuffer(name: string) {
    if (buffers.has(name)) return buffers.get(name) || null;
    if (missing.has(name)) return null;
    if (loading.has(name)) return loading.get(name) || null;
    const task = (async () => {
      try {
        const response = await fetch(sfxUrl(name), { cache: 'force-cache' });
        const type = String(response.headers.get('content-type') || '').toLowerCase();
        if (!response.ok || type.includes('text/html') || type.includes('application/json')) {
          missing.add(name);
          return null;
        }
        const audio = ensure();
        if (!audio) return null;
        const data = await response.arrayBuffer();
        const buffer = await audio.decodeAudioData(data.slice(0));
        buffers.set(name, buffer);
        return buffer;
      } catch {
        missing.add(name);
        return null;
      } finally {
        loading.delete(name);
      }
    })();
    loading.set(name, task);
    return task;
  }

  function stopBirds(immediate = false) {
    birdsWanted = false;
    if (!ctx || !birdsGain || !birdsSource) {
      birdsSource = null;
      birdsGain = null;
      return;
    }
    const now = ctx.currentTime;
    const source = birdsSource;
    const gain = birdsGain;
    birdsSource = null;
    birdsGain = null;
    gain.gain.cancelScheduledValues(now);
    if (immediate) {
      gain.gain.setValueAtTime(0, now);
      try {
        source.stop();
      } catch {
        // The birds loop may already have stopped.
      }
      return;
    }
    gain.gain.setTargetAtTime(0.0001, now, 0.25);
    window.setTimeout(() => {
      try {
        source.stop();
      } catch {
        // The birds loop may already have stopped.
      }
    }, 900);
  }

  async function startBirds() {
    birdsWanted = true;
    if (!soundOn) return;
    const audio = ensure();
    if (!audio || !master) return;
    const buffer = await loadBuffer('sfx_birds');
    if (!birdsWanted || !soundOn || !buffer || birdsSource) return;
    const source = audio.createBufferSource();
    const gain = audio.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0.0001, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, currentGain() * 0.55), audio.currentTime + 1.2);
    source.connect(gain);
    gain.connect(audio.destination);
    source.start();
    birdsSource = source;
    birdsGain = gain;
  }

  async function play(name: string, options: PlayOptions = {}) {
    if (!soundOn) return;
    const audio = ensure();
    if (!audio) return;
    applyGain();
    const buffer = await loadBuffer(name);
    if (!soundOn) return;
    if (buffer) {
      playBuffer(audio, buffer, Boolean(options.vary));
      return;
    }
    if (LIVE_ONLY.has(name)) return;
    if (SYNTH_NAMES.has(name)) synth(name, options);
  }

  if (options?.preload !== false) {
    [
      'sfx_beam',
      'sfx_rumble',
      'sfx_fly',
      'sfx_toy_catch',
      'sfx_bunny_hop',
      'sfx_ornament',
      'sfx_lock_tick',
      'sfx_lock_open',
      'sfx_artifact',
      'sfx_magic_dress',
      'sfx_page',
      'sfx_win',
      'sfx_sword',
      'sfx_chain',
      'sfx_kiss',
      'sfx_birds',
    ].forEach((name) => {
      loadBuffer(name);
    });
  }

  return {
    unlock() {
      const audio = ensure();
      if (audio) primeIosContext(audio);
    },
    play,
    startBirds,
    stopBirds,
    stopAll() {
      stopActiveNodes();
      stopBirds(true);
    },
    setSoundEnabled(enabled: boolean) {
      soundOn = Boolean(enabled);
      if (!soundOn) {
        stopActiveNodes();
        stopBirds(true);
      } else if (birdsWanted) {
        startBirds();
      }
      applyGain();
    },
    setVoiceActive(active: boolean) {
      voiceActive = Boolean(active);
      applyGain();
    },
  };
}
