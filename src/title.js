import { COMICS } from './config/assets.js';
import { prepareImage, replayBookImage } from './ui.js';

export function mountTitle(ctx) {
  const frame = COMICS.c0.frames[0];
  ctx.setSlide(0);
  ctx.screen.innerHTML = `
    <section class="book title-book">
      <div class="book-art">
        <img class="book-img" alt="">
      </div>
      <div class="book-bar">
        <button class="book-rescue" type="button">Начать сказку</button>
      </div>
    </section>`;
  const image = ctx.screen.querySelector('.book-img');
  prepareImage(image, frame.image, frame.alt);
  replayBookImage(image);
  ctx.screen.querySelector('.book-rescue').addEventListener('click', () => {
    ctx.play('magic');
    ctx.goto('c1');
  });
  return () => {};
}
