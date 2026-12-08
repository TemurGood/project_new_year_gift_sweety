import { ASSETS_CONFIG, getCharacter } from '../config/assets.js';
import { bindImageFallbacks, escapeHtml, medalMarkup, pipsMarkup } from '../ui.js';

function shuffle(list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

export function mountMirror(ctx) {
  const people = ASSETS_CONFIG.cast.elders.map((id) => getCharacter(id));
  const showLabels = ASSETS_CONFIG.settings.showLabels;
  let cursor = Math.max(0, Math.min(ctx.slide || 0, people.length));
  const found = new Set(people.slice(0, cursor).map((person) => person.id));
  const order = shuffle(people);
  let locked = false;
  let timer = 0;

  function questionFor(person) {
    return `Где ${person.spoken}?`;
  }

  function paint() {
    const done = cursor >= people.length;
    const target = done ? null : people[cursor];
    ctx.setSlide(Math.min(cursor, people.length - 1));
    const prompt = done ? 'Все нашлись!' : questionFor(target);
    const medals = order
      .map((person) => {
        const html = medalMarkup(person, { labels: showLabels });
        return found.has(person.id) ? html.replace('class="medal"', 'class="medal is-found"') : html;
      })
      .join('');
    const actions = done
      ? `<button class="btn" type="button" data-action="next">☁️ К снежным тучам!</button>`
      : `<button class="btn btn-ghost" type="button" data-action="listen">🔊 Послушать</button>`;

    ctx.screen.innerHTML = `<section class="mirror-play screen-in">
      <div class="mirror-head">
        <span class="kicker">Глава 3 · Лунное Зеркало</span>
        <h2 class="prompt">${escapeHtml(prompt)}</h2>
        ${pipsMarkup(people.length, found.size)}
        <p class="bubble"></p>
      </div>
      <div class="medal-grid">${medals}</div>
      <div class="actions">${actions}</div>
    </section>`;
    bindImageFallbacks(ctx.screen);
    locked = false;

    if (done) {
      ctx.speech.say('Все нашлись! Бабушки, дедушка и тёти снова с тобой!');
      ctx.screen.querySelector('[data-action="next"]').onclick = () => {
        ctx.audio.play('click');
        ctx.goto('ch4-intro');
      };
      return;
    }

    ctx.speech.say(prompt, target.voice);
    ctx.screen.querySelector('[data-action="listen"]').onclick = () => {
      ctx.audio.play('click');
      ctx.speech.say(prompt, target.voice);
    };
    ctx.screen.querySelectorAll('.medal').forEach((medal) => {
      medal.onclick = () => choose(medal.dataset.id, medal);
    });
  }

  function choose(id, medal) {
    if (locked || cursor >= people.length) return;
    const target = people[cursor];
    const bubble = ctx.screen.querySelector('.bubble');
    if (found.has(id)) {
      const person = getCharacter(id);
      const line = `${person.spoken} уже с тобой!`;
      bubble.textContent = line;
      ctx.audio.play('nudge');
      ctx.speech.say(line);
      medal.classList.remove('is-wobble');
      void medal.offsetWidth;
      medal.classList.add('is-wobble');
      return;
    }
    if (id !== target.id) {
      const person = getCharacter(id);
      const line = `Это ${person.spoken}! А давай найдём ${target.callAs}!`;
      bubble.textContent = line;
      ctx.audio.play('nudge');
      ctx.haptic('light');
      ctx.speech.say(line);
      const point = ctx.point(medal);
      ctx.floatText(point.x, point.y, '😊');
      medal.classList.remove('is-wobble');
      void medal.offsetWidth;
      medal.classList.add('is-wobble');
      return;
    }

    locked = true;
    found.add(id);
    medal.classList.add('is-found');
    ctx.audio.play('fanfare');
    ctx.haptic('success');
    const point = ctx.point(medal);
    ctx.burst(point.x, point.y, 18);
    ctx.confetti();
    cursor += 1;
    timer = window.setTimeout(paint, 850);
  }

  paint();
  const offDev = ctx.onDevComplete(() => {
    if (cursor >= people.length) {
      ctx.goto('ch4-intro');
      return;
    }
    people.forEach((person) => found.add(person.id));
    cursor = people.length;
    ctx.audio.play('fanfare');
    ctx.confetti();
    paint();
  });

  return () => {
    window.clearTimeout(timer);
    offDev();
  };
}
