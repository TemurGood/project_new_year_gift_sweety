/** Картинки этого участка лежат в public/ и открываются как /assets/... */

export const FOREST_ART = {
  tied: '/assets/illustrations/bg_forest_1.jpg',
  mini: '/assets/illustrations/bg_forest_mini.jpg',
  free: '/assets/illustrations/bg_forest_2.jpg',
  path: '/assets/illustrations/bg_forest_3.jpg',
  map: '/assets/illustrations/bg_oracle_prophecy.jpg',
  spell: '/assets/illustrations/bg_forest_4.jpg',
  low: '/assets/illustrations/bg_forest_5.jpg',
  road: '/assets/illustrations/bg_road.jpg',
  flight: '/assets/illustrations/bg_road_flight.jpg',
  log: '/assets/sprites/obs_log.png',
  snowdrift: '/assets/sprites/obs_snowdrift.png',
  ring: '/assets/sprites/item_ring_light.png',
  knight: '/assets/sprites/char_mehrinur_knight_without_ring.png',
  knightRing: '/assets/sprites/char_mehrinur_knight_with_ring.png',
  jedi: '/assets/sprites/char_boriykhoja_jedi.png',
};

export const MINION_SPRITES = [
  '/assets/sprites/enemy_bear_minion.png',
  '/assets/sprites/enemy_crow_minion.png',
  '/assets/sprites/enemy_penguin_minion.png',
  '/assets/sprites/enemy_pig_minion.png',
  '/assets/sprites/enemy_rabbit_minion.png',
];

export const FOREST_SCENES = {
  f1: [
    {
      image: FOREST_ART.tied,
      alt: 'Тётя Феруза связана среди миньонов в лесу',
      slot: 'high',
      snow: 16,
      lines: [
        'Смотри! Оракула держат в плену миньоны.',
        'Мехринур в доспехах. Время её спасти!',
      ],
      action: '⚔️ В бой! Спасти Тётю Ферузу!',
    },
  ],
  c2: [
    {
      image: FOREST_ART.free,
      alt: 'Тётя Феруза свободна и говорит пророчество',
      slot: 'high',
      snow: 12,
      lines: [
        'Ура Оракул свободна! Она благодарит за свое спасение и произносит пророчество!',
      ],
    },
    {
      image: FOREST_ART.path,
      alt: 'Оракул говорит о долгом пути',
      slot: 'high',
      snow: 12,
      lines: [
        'Предстоит долгий путь, твоего Папу похитил Ляденой Дракон, но чтобы спасти его и королевство надо собрать 3 артефакта!',
      ],
    },
    {
      image: FOREST_ART.map,
      alt: 'Карта пророчества',
      slot: 'high',
      motes: 12,
      lines: [
        'Надо собрать древние доспехи, кристаллы силы и посох могущества...',
        'Богатейшее Королевство, Лунный Город, Страна Магии.',
      ],
    },
    {
      image: FOREST_ART.free,
      alt: 'Оракул дарит Кольцо Света на дороге к королевству',
      slot: 'high',
      motes: 10,
      lines: [
        'Дарую тебе Кольцо Света. Оно поможет тебе в трудный момент.',
      ],
      ringGift: true,
    },
    {
      image: FOREST_ART.free,
      alt: 'Джедай Борийходжа приходит на ту же дорогу',
      slot: 'high',
      motes: 10,
      lines: [
        'Также тебе в саратники я дам своего лучшего ученика Джедай-Борийходжа',
      ],
      sprite: { src: FOREST_ART.jedi, alt: 'Джедай Борийходжа', place: 'jedi', at: 0 },
      keepKnight: true,
      join: ['boriykhoja'],
    },
    {
      image: FOREST_ART.spell,
      alt: 'Оракул произносит заклинание полёта',
      slot: 'high',
      motes: 14,
      lines: [
        'Оракул произносит заклинание "Гузалим-Аммасини-Гузали!"',
      ],
      spellLine: 0,
    },
    {
      image: FOREST_ART.low,
      alt: 'Магия поднимает Мехринур и Борийходжу над снегом',
      slot: 'high',
      motes: 12,
      lines: [
        'Теперь можно лететь низко над дорогой!',
      ],
    },
    {
      image: FOREST_ART.road,
      alt: 'Снежная дорога к Богатейшему Королевству',
      slot: 'high',
      snow: 10,
      lines: [
        'Впереди Богатейшее Королевство.',
      ],
      action: 'Отправиться в путь',
    },
  ],
};
