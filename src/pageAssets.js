import { ASSETS_CONFIG, COMICS } from './config/assets.js';
import { FOREST_ART, FOREST_SCENES, MINION_SPRITES } from './config/forest.js';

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
