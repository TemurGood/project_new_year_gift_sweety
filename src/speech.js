let token = 0;
let clip = null;
let keepAlive = 0;

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices?.() || [];
  return (
    voices.find((item) => /^ru([-_]|$)/i.test(item.lang) && /female|жен|irina|milena|katya/i.test(item.name)) ||
    voices.find((item) => /^ru([-_]|$)/i.test(item.lang)) ||
    null
  );
}

function makeUtterance(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'ru-RU';
  utterance.rate = 0.9;
  utterance.pitch = 1.08;
  const voice = pickVoice();
  if (voice) utterance.voice = voice;
  return utterance;
}

function pumpSpeech() {
  window.clearInterval(keepAlive);
  keepAlive = window.setInterval(() => {
    if (!window.speechSynthesis?.speaking) {
      window.clearInterval(keepAlive);
      return;
    }
    window.speechSynthesis.pause();
    window.speechSynthesis.resume();
  }, 8000);
}

if (window.speechSynthesis) {
  window.speechSynthesis.addEventListener('voiceschanged', () => {});
}

export const NARRATION_ENABLED = false;

export function createSpeech(hooks = {}) {
  const api = {
    enabled: NARRATION_ENABLED,
    cancel() {
      token += 1;
      window.clearInterval(keepAlive);
      if (clip) {
        clip.pause();
        clip = null;
      }
      window.speechSynthesis?.cancel();
      hooks.onVoiceEnd?.();
    },
    say(text, url, force = false) {
      if (!NARRATION_ENABLED) return;
      if (!api.enabled && !force) return;
      this.cancel();
      const mine = token;
      if (url) {
        clip = new Audio(url);
        clip.addEventListener('ended', () => {
          if (mine !== token) return;
          clip = null;
          hooks.onVoiceEnd?.();
        });
        clip.play().then(() => {
          if (mine === token) hooks.onVoiceStart?.();
        }).catch(() => {
          if (mine !== token || !text) {
            hooks.onVoiceEnd?.();
            return;
          }
          clip = null;
          const utterance = makeUtterance(text);
          utterance.onstart = () => {
            if (mine === token) hooks.onVoiceStart?.();
          };
          utterance.onend = () => {
            if (mine === token) hooks.onVoiceEnd?.();
          };
          window.speechSynthesis?.speak(utterance);
          pumpSpeech();
        });
        return;
      }
      if (!text || !window.speechSynthesis) return;
      const speakNow = () => {
        if (mine !== token) return;
        const utterance = makeUtterance(text);
        utterance.onstart = () => {
          if (mine === token) hooks.onVoiceStart?.();
        };
        utterance.onend = () => {
          if (mine === token) hooks.onVoiceEnd?.();
        };
        window.speechSynthesis.speak(utterance);
        pumpSpeech();
      };
      speakNow();
      window.requestAnimationFrame(() => {
        if (mine !== token) return;
        if (!window.speechSynthesis.speaking && !window.speechSynthesis.pending) speakNow();
      });
    },
  };
  return api;
}
