const CACHE_NAME = 'mehrinur-static-v1';
const MAX_CONCURRENCY = 3;
const NEAR_AHEAD = 6;

const held = new Map();
const cachedUrls = new Set();
const inFlightUrls = new Set();
let queue = [];
let activeWorkers = 0;
let cacheHandlePromise = null;
let visibilityBound = false;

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

export function preloadAround(page, last, urlsForPage, ahead = 4, behind = 2) {
  const keep = new Set();
  const pages = [page];
  for (let d = 1; d <= Math.max(ahead, behind); d += 1) {
    if (d <= ahead) pages.push(page + d);
    if (d <= behind) pages.push(page - d);
  }
  pages.forEach((next) => {
    if (next < 0 || next > last) return;
    urlsForPage(next).forEach((url) => {
      keep.add(url);
      warm(url);
    });
  });
  [...held.keys()].forEach((url) => {
    if (!keep.has(url)) held.delete(url);
  });
}

function getCacheHandle() {
  if (typeof window === 'undefined' || !('caches' in window)) return Promise.resolve(null);
  if (!cacheHandlePromise) {
    cacheHandlePromise = window.caches.open(CACHE_NAME).catch(() => null);
  }
  return cacheHandlePromise;
}

function waitForIdle() {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(() => resolve(), { timeout: 120 });
      return;
    }
    window.setTimeout(resolve, 35);
  });
}

async function cacheOneUrl(url) {
  try {
    const cache = await getCacheHandle();
    if (cache) {
      const existing = await cache.match(url);
      if (existing) {
        cachedUrls.add(url);
        return;
      }
      const response = await fetch(url, { credentials: 'same-origin' });
      if (response && response.status === 200) {
        await cache.put(url, response);
        cachedUrls.add(url);
      }
      return;
    }

    const response = await fetch(url, { cache: 'force-cache', credentials: 'same-origin' });
    if (response && response.ok) {
      await response.arrayBuffer();
      cachedUrls.add(url);
    }
  } catch {
    // Network/storage errors should never interrupt gameplay.
  }
}

function pumpQueue() {
  if (typeof document !== 'undefined' && document.hidden) return;
  while (activeWorkers < MAX_CONCURRENCY && queue.length > 0) {
    const nextUrl = queue.shift();
    if (!nextUrl || cachedUrls.has(nextUrl) || inFlightUrls.has(nextUrl)) continue;
    inFlightUrls.add(nextUrl);
    activeWorkers += 1;
    (async () => {
      try {
        await cacheOneUrl(nextUrl);
      } finally {
        inFlightUrls.delete(nextUrl);
        activeWorkers -= 1;
        if (queue.length > 0 && !(typeof document !== 'undefined' && document.hidden)) {
          await waitForIdle();
          pumpQueue();
        }
      }
    })();
  }
}

function bindVisibility() {
  if (visibilityBound || typeof document === 'undefined') return;
  visibilityBound = true;
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) pumpQueue();
  });
}

export function syncBackgroundCache(page, last, providers) {
  bindVisibility();
  const { imageUrlsForPage, audioUrlsForPage, extraUrls } = providers;
  const seen = new Set();
  const ordered = [];

  const enqueue = (urls) => {
    if (!urls) return;
    for (const url of urls) {
      if (!url || seen.has(url) || cachedUrls.has(url) || inFlightUrls.has(url)) continue;
      seen.add(url);
      ordered.push(url);
    }
  };

  // 1. Immediate next pages: images + voice + BGM first for instant page turns.
  const nearEnd = Math.min(last, page + NEAR_AHEAD);
  for (let p = Math.max(0, page); p <= nearEnd; p += 1) {
    enqueue(imageUrlsForPage(p));
    enqueue(audioUrlsForPage(p));
  }

  // 2. Remaining pages forward in story order.
  for (let p = nearEnd + 1; p <= last; p += 1) {
    enqueue(imageUrlsForPage(p));
    enqueue(audioUrlsForPage(p));
  }

  // 3. Heroes gallery, trailer clips/images, and remaining SFX/BGM.
  if (typeof extraUrls === 'function') enqueue(extraUrls());

  // 4. Earlier pages (if user jumped ahead and later navigates back or replays).
  for (let p = page - 1; p >= 0; p -= 1) {
    enqueue(imageUrlsForPage(p));
    enqueue(audioUrlsForPage(p));
  }

  queue = ordered;
  pumpQueue();
}

export function getCacheProgress() {
  return {
    cached: cachedUrls.size,
    pending: queue.length,
    inFlight: inFlightUrls.size,
  };
}
