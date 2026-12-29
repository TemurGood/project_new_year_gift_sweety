const held = new Map();

function warm(url) {
  if (!url) return Promise.resolve();
  const existing = held.get(url);
  if (existing) return existing.task;
  const image = new Image();
  image.decoding = 'async';
  const task = new Promise((resolve) => {
    const done = () => {
      if (image.decode) image.decode().then(resolve, resolve);
      else resolve();
    };
    if (image.complete && image.naturalWidth) {
      done();
      return;
    }
    image.addEventListener('load', done, { once: true });
    image.addEventListener('error', resolve, { once: true });
  });
  image.src = url;
  held.set(url, { image, task });
  return task;
}

export function preloadUrls(urls) {
  return Promise.all((urls || []).map((url) => warm(url)));
}

export function preloadAround(page, last, urlsForPage, radius = 3) {
  const keep = new Set();
  const pages = [page];
  for (let distance = 1; distance <= radius; distance += 1) {
    pages.push(page + distance, page - distance);
  }
  pages.forEach((next) => {
    if (next < 1 || next > last) return;
    urlsForPage(next).forEach((url) => {
      keep.add(url);
      warm(url);
    });
  });
  [...held.keys()].forEach((url) => {
    if (!keep.has(url)) held.delete(url);
  });
}
