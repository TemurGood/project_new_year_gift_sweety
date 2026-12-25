import { ASSETS_CONFIG } from './config/assets.js';

function envGain(ctx, master, start, peak, attack, release, when) {
  const gain = ctx.createGain();
  gain.connect(master);
  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), when + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + attack + release);
  const stopAt = when + attack + release + 0.02;
  return { gain, stopAt };
}

export function createAudio() {
  let ctx = null;
  let master = null;

  function unlock() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!ctx) {
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.22;
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }

  function tone(freq, when, dur, type, peak) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const { gain, stopAt } = envGain(ctx, master, when, peak, 0.02, dur, when);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, when);
    osc.connect(gain);
    osc.start(when);
    osc.stop(stopAt);
  }

  function slide(from, to, when, dur, type, peak) {
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const { gain, stopAt } = envGain(ctx, master, when, peak, 0.01, dur, when);
    osc.type = type;
    osc.frequency.setValueAtTime(from, when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, to), when + dur);
    osc.connect(gain);
    osc.start(when);
    osc.stop(stopAt);
  }

  const synth = {
    click() {
      const now = ctx.currentTime;
      tone(620, now, 0.07, 'sine', 0.2);
    },
    whoosh() {
      const now = ctx.currentTime;
      slide(420, 760, now, 0.12, 'sine', 0.08);
    },
    bell() {
      const now = ctx.currentTime;
      [880, 1320, 1760].forEach((freq, index) => {
        tone(freq, now, 0.7, 'sine', 0.16 / (index + 1));
      });
    },
    fanfare() {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, index) => {
        tone(freq, now + index * 0.12, 0.28, 'triangle', 0.18);
      });
    },
    harp() {
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, index) => {
        tone(freq, now + index * 0.09, 0.55, 'sine', 0.12);
      });
    },
    pop() {
      const now = ctx.currentTime;
      slide(480, 140, now, 0.18, 'triangle', 0.2);
    },
    nudge() {
      const now = ctx.currentTime;
      tone(440, now, 0.12, 'sine', 0.1);
      tone(554, now + 0.1, 0.16, 'sine', 0.1);
    },
    magic() {
      const now = ctx.currentTime;
      [698, 880, 1174, 1568].forEach((freq, index) => {
        tone(freq, now + index * 0.07, 0.4, 'sine', 0.12);
      });
    },
    funny() {
      const now = ctx.currentTime;
      slide(640, 180, now, 0.22, 'triangle', 0.12);
      tone(320, now + 0.18, 0.14, 'sine', 0.08);
    },
    sneeze() {
      const now = ctx.currentTime;
      slide(880, 220, now, 0.09, 'triangle', 0.1);
      tone(540, now + 0.1, 0.16, 'sine', 0.1);
    },
    roar() {
      const now = ctx.currentTime;
      slide(90, 48, now, 0.55, 'sawtooth', 0.16);
      slide(140, 62, now + 0.08, 0.42, 'triangle', 0.1);
      tone(70, now + 0.18, 0.28, 'square', 0.06);
    },
  };

  function play(name) {
    unlock();
    const src = ASSETS_CONFIG.sfx[name];
    if (src) {
      const audio = new Audio(src);
      audio.volume = 0.8;
      audio.play().catch(() => synth[name]?.());
      return;
    }
    try {
      synth[name]?.();
    } catch {
      /* звук не должен останавливать игру */
    }
  }

  return { unlock, play };
}
