import './style.css';
import { ASSETS_CONFIG, FLOW, nextId, partyAt, seenBefore } from './config/assets.js';
import { createAudio } from './audio.js';
import { createSpeech } from './speech.js';
import {
  burst,
  clearFxTimers,
  confetti,
  fireworks,
  flash,
  floatText,
  mountSalute,
  startSky,
  whiteFlash,
} from './fx.js';
import { bindImageFallbacks, escapeHtml, faceMarkup } from './ui.js';
import { mountComic } from './comic.js';
import { mountGame } from './games.js';

const stage = document.querySelector('#stage');
const screen = document.querySelector('#screen');
const devToggle = document.querySelector('#dev-toggle');
const devPanel = document.querySelector('#dev-panel');
const partyBar = document.querySelector('#party');
const voiceToggle = document.querySelector('#voice-toggle');

const audio = createAudio();
const speech = createSpeech();
const game = { scene: 'c1', party: [], seen: new Set() };

let stop = () => {};
let generation = 0;
let devOpen = false;
let soundOn = true;

const ctx = {
  stage,
  screen,
  get scene() {
    return game.scene;
  },
  get seen() {
    return game.seen;
  },
  alive: () => false,
  play(name) {
    if (!soundOn) return;
    audio.play(name);
  },
  say(text, url, force = false) {
    if (!soundOn && !force) return;
    speech.say(text, url || null, Boolean(force));
  },
  sayForce(text, url) {
    speech.say(text, url || null, true);
  },
  burst(x, y, count) {
    burst(stage, x, y, count);
  },
  confetti() {
    confetti(stage);
  },
  fireworks() {
    fireworks(stage);
  },
  flash() {
    flash(stage);
  },
  whiteFlash() {
    whiteFlash(stage);
  },
  floatText(x, y, text) {
    floatText(stage, x, y, text);
  },
  salute() {
    return mountSalute(stage);
  },
  shake() {
    stage.classList.remove('shake');
    void stage.offsetWidth;
    stage.classList.add('shake');
  },
  addCompanion(id) {
    if (game.party.includes(id)) return;
    game.party.push(id);
    renderParty(id);
  },
  goto(id) {
    goto(id);
  },
  gotoNext() {
    goto(nextId(game.scene));
  },
};

function renderParty(freshId) {
  if (!game.party.length) {
    partyBar.hidden = true;
    partyBar.innerHTML = '';
    stage.classList.remove('has-party');
    return;
  }
  partyBar.hidden = false;
  stage.classList.add('has-party');
  partyBar.innerHTML = game.party.map((id) => {
    const person = ASSETS_CONFIG.characters[id];
    const fresh = id === freshId ? ' pop' : '';
    return `<span class="party-medal${fresh}" title="${escapeHtml(`${person.title} ${person.name}`)}" style="background:linear-gradient(160deg, ${person.colors[0]}, ${person.colors[1]})">${faceMarkup(person)}</span>`;
  }).join('');
  bindImageFallbacks(partyBar, '✨');
}

function renderDev() {
  let act = '';
  devPanel.innerHTML = FLOW.map((item) => {
    const head = item.act !== act ? `<p>${escapeHtml(item.act)}</p>` : '';
    act = item.act;
    const current = item.id === game.scene ? ' is-current' : '';
    return `${head}<button type="button" class="${item.kind}${current}" data-id="${item.id}">${escapeHtml(item.title)}</button>`;
  }).join('');
}

function closeDev() {
  devOpen = false;
  devPanel.hidden = true;
  devToggle.setAttribute('aria-expanded', 'false');
}

function goto(id) {
  generation += 1;
  const gen = generation;
  ctx.alive = () => gen === generation;
  stop();
  stop = () => {};
  clearFxTimers();
  document.querySelector('#fx').replaceChildren();
  speech.cancel();
  stage.classList.remove('shake');
  game.scene = id;
  game.party = partyAt(id);
  game.seen = new Set(seenBefore(id));
  renderParty();
  closeDev();
  const scene = FLOW.find((item) => item.id === id);
  if (!scene) return;
  if (scene.kind === 'comic') stop = mountComic(ctx, id);
  else stop = mountGame(ctx, id);
  renderDev();
}

function bootTelegram() {
  const telegram = window.Telegram?.WebApp;
  if (!telegram) return;
  telegram.ready?.();
  telegram.expand?.();
  telegram.disableVerticalSwipes?.();
  telegram.setHeaderColor?.('#070b1e');
  const apply = () => {
    if (telegram.viewportStableHeight) {
      document.documentElement.style.setProperty('--tg-vh', `${telegram.viewportStableHeight}px`);
    }
  };
  apply();
  telegram.onEvent?.('viewportChanged', apply);
}

voiceToggle.addEventListener('click', () => {
  soundOn = !soundOn;
  speech.enabled = soundOn;
  voiceToggle.textContent = soundOn ? '🔊' : '🔇';
  voiceToggle.setAttribute('aria-pressed', String(soundOn));
  voiceToggle.setAttribute('aria-label', soundOn ? 'Звук сказки включён' : 'Звук сказки выключен');
  if (!soundOn) speech.cancel();
  else audio.play('click');
});

devToggle.addEventListener('click', () => {
  devOpen = !devOpen;
  devPanel.hidden = !devOpen;
  devToggle.setAttribute('aria-expanded', String(devOpen));
  if (devOpen) renderDev();
});

devPanel.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (!button) return;
  audio.unlock();
  goto(button.dataset.id);
});

stage.addEventListener('pointerdown', () => audio.unlock(), { capture: true });

window.addEventListener('keydown', (event) => {
  if (event.key === 'F9') screen.dispatchEvent(new Event('dev-finish'));
});

startSky(document.querySelector('#sky'));
bootTelegram();
renderDev();
goto('c1');

if (import.meta.env.DEV) {
  window.__M = { goto, audio, speech, game };
}
