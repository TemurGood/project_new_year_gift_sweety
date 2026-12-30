import { ASSETS_CONFIG, COMICS } from './config/assets.js';
import { FOREST_ART, FOREST_SCENES, MINION_SPRITES } from './config/forest.js';
import { HEROES_GALLERY } from './data/heroesGallery.ts';
import { TRAILER_ANGEL_CLIP, TRAILER_SNEEZE_CLIP, trailerImageUrls } from './data/trailerTimeline.ts';

const NO_VOICE_PAGES = new Set([135, 143]);
const VOICE_REV = {
  '012': '20261230',
  '020': '20261230',
};
const PAGE_INTRO_SFX = {
  9: '/assets/audio/sfx/sfx_roar.mp3?v=20261230',
  112: '/assets/audio/sfx/sfx_roar.mp3?v=20261230',
  118: '/assets/audio/sfx/sfx_staff.mp3?v=20261230',
};
const PAGE_BGM_RANGES = [
  { url: '/assets/audio/bgm/bgm_ball.mp3', ranges: [[0, 2], [50, 52], [65, 72]] },
  { url: '/assets/audio/bgm/bgm_mystery.mp3', ranges: [[3, 13], [38, 39], [73, 83], [87, 91], [98, 103]] },
  { url: '/assets/audio/bgm/bgm_adventure.mp3', ranges: [[16, 31], [40, 43], [53, 57], [85, 86], [93, 97]] },
  { url: '/assets/audio/bgm/bgm_battle.mp3', ranges: [[14, 15], [32, 37], [44, 49], [58, 64], [104, 118]] },
  { url: '/assets/audio/bgm/bgm_finale.mp3', ranges: [[119, 143]] },
];
const ALL_LIVE_SFX = [
  '/assets/audio/sfx/sfx_birds.mp3',
  '/assets/audio/sfx/sfx_chain.mp3',
  '/assets/audio/sfx/sfx_kiss.mp3',
  '/assets/audio/sfx/sfx_roar.mp3',
  '/assets/audio/sfx/sfx_staff.mp3',
  '/assets/audio/sfx/sfx_sword.mp3',
  TRAILER_SNEEZE_CLIP,
];

const TREE_TOYS = [
  '/assets/sprites/toys/toy_red_bauble.png',
  '/assets/sprites/toys/toy_gold_star_bauble.png',
  '/assets/sprites/toys/toy_blue_star_bauble.png',
  '/assets/sprites/toys/toy_icicle.png',
  '/assets/sprites/toys/toy_moon.png',
  '/assets/sprites/toys/toy_bell.png',
  '/assets/sprites/toys/toy_pinecone.png',
  '/assets/sprites/toys/toy_star_topper.png',
];

const MOON_TOYS = [
  '/assets/sprites/toys/toy_red_bauble.png',
  '/assets/sprites/toys/toy_gold_star_bauble.png',
  '/assets/sprites/toys/toy_blue_star_bauble.png',
  '/assets/sprites/toys/toy_icicle.png',
  '/assets/sprites/toys/toy_white_bauble.png',
  '/assets/sprites/toys/toy_gold_ornament.png',
  '/assets/sprites/toys/toy_moon.png',
  '/assets/sprites/toys/toy_pegasus.png',
  '/assets/sprites/toys/toy_sleigh.png',
  '/assets/sprites/toys/toy_lantern.png',
  '/assets/sprites/toys/toy_bell.png',
  '/assets/sprites/toys/toy_constellation.png',
  '/assets/sprites/toys/toy_pinecone.png',
];

const GAME_IMAGES = {
  g1: [FOREST_ART.mini, ...MINION_SPRITES],
  g2: [FOREST_ART.flight, FOREST_ART.knightRing, FOREST_ART.jedi, FOREST_ART.log, FOREST_ART.snowdrift],
  g3: ['/assets/illustrations/Cave_Game_Fight.jpg', ...MINION_SPRITES, '/assets/sprites/enemy_archminion_kamikaze.png'],
  g4: ['/assets/illustrations/Cave_Game_Break_Chains.jpg'],
  g5: ['/assets/illustrations/Mage_game_fight.jpg'],
  g6: ['/assets/illustrations/Flight_game_moon.jpg', '/assets/sprites/pegasus.png', ...MOON_TOYS],
  g7: ['/assets/illustrations/Catch_game_rabbit.jpg', '/assets/sprites/enemy_general_rabbit.png', '/assets/sprites/toys/toy_gold_star.png'],
  g8: ['/assets/illustrations/Equip_game_tree.jpg', ...TREE_TOYS],
  g9b: ['/assets/illustrations/Key_game_cage_boy.jpg', '/assets/sprites/pin_key_game.png'],
  g10: [
    '/assets/illustrations/Artifact_game.jpg',
    '/assets/sprites/item_proton_artifact_0.png',
    '/assets/sprites/item_proton_artifact_1.png',
    '/assets/sprites/item_proton_artifact_2.png',
    '/assets/sprites/item_proton_artifact_3.png',
  ],
  g11: [
    '/assets/illustrations/Final_battle_game.jpg',
    '/assets/sprites/item_ring_light.png',
    '/assets/sprites/sprite_eldernArmor.png',
    '/assets/sprites/item_crystals_termez_tandyr.png',
    ...MINION_SPRITES,
  ],
  g12: ['/assets/illustrations/Angel_game.jpg'],
};

function framesOf(id) {
  if (id === 'f1' || id === 'c2') return FOREST_SCENES[id];
  return COMICS[id]?.frames || null;
}

function unique(urls) {
  return [...new Set(urls.filter(Boolean))];
}

export function imagesForPlace(id, frameIndex = 0) {
  if (GAME_IMAGES[id]) return unique(GAME_IMAGES[id]);
  const frames = framesOf(id);
  const frame = frames?.[frameIndex];
  if (!frame) return [];
  const urls = [];
  if (frame.image) urls.push(frame.image);
  if (frame.ill) urls.push(ASSETS_CONFIG.illustrations[frame.ill]?.image);
  if (frame.sprite?.src) urls.push(frame.sprite.src);
  return unique(urls);
}

function voiceUrlForPage(page) {
  if (page < 1 || NO_VOICE_PAGES.has(page)) return null;
  const key = String(page).padStart(3, '0');
  const rev = VOICE_REV[key];
  return rev ? `/assets/audio/voice/${key}.mp3?v=${rev}` : `/assets/audio/voice/${key}.mp3`;
}

function bgmUrlForPage(page) {
  const hit = PAGE_BGM_RANGES.find((item) => item.ranges.some(([from, to]) => page >= from && page <= to));
  return hit ? hit.url : null;
}

export function audioUrlsForPage(page) {
  const urls = [];
  if (PAGE_INTRO_SFX[page]) urls.push(PAGE_INTRO_SFX[page]);
  if (page === 135) urls.push('/assets/audio/sfx/sfx_kiss.mp3');
  const voice = voiceUrlForPage(page);
  if (voice) urls.push(voice);
  if (page === 117) {
    urls.push(
      '/assets/audio/voice/117angel.mp3',
      '/assets/audio/voice/117chixus.mp3',
      '/assets/audio/voice/117abra.mp3',
    );
  }
  const bgm = bgmUrlForPage(page);
  if (bgm) urls.push(bgm);
  return unique(urls);
}

export function extraPreloadUrls() {
  return unique([
    ...HEROES_GALLERY.map((hero) => hero.src),
    ...trailerImageUrls(),
    TRAILER_ANGEL_CLIP,
    ...ALL_LIVE_SFX,
    ...PAGE_BGM_RANGES.map((item) => item.url),
  ]);
}
