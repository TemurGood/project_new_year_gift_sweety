import { COMICS } from './config/assets.js';
import { prepareImage, replayBookImage } from './ui.js';

export function mountTitle(ctx) {
  const frame = COMICS.c0.frames[0];
  let turned = false;
  ctx.setSlide(0);
  ctx.screen.innerHTML = `
    <section class="book title-book">
      <div class="book-art">
        <img class="book-img" alt="">
      </div>
      <button class="book-hit" type="button" tabindex="-1" aria-label="Перелистнуть страницу"></button>
    </section>`;
  const image = ctx.screen.querySelector('.book-img');
  prepareImage(image, frame.image, frame.alt);
  replayBookImage(image);
  ctx.screen.querySelector('.book-hit').addEventListener('click', () => {
    if (turned) return;
    turned = true;
    ctx.play('click');
    ctx.goto('c1');
  });
  return () => {};
}
