/** Картинки этого участка лежат в public/ и открываются как /assets/... */

export const FOREST_ART = {
  tied: '/assets/illustrations/bg_forest_1.jpg',
  mini: '/assets/illustrations/bg_forest_mini.jpg',
  free: '/assets/illustrations/bg_forest_2.jpg',
  saved2: '/assets/illustrations/Oracle_saved2.jpg',
  saved3: '/assets/illustrations/Oracle_saved3.jpg',
  path: '/assets/illustrations/bg_forest_3.jpg',
  prophecy1: '/assets/illustrations/Bg_oracle_prophecy1.jpg',
  prophecy2: '/assets/illustrations/Bg_oracle_prophecy2.jpg',
  spell: '/assets/illustrations/bg_forest_4.jpg',
  low: '/assets/illustrations/bg_forest_5.jpg',
  road: '/assets/illustrations/bg_road.jpg',
  flight: '/assets/illustrations/bg_road_flight.jpg',
  log: '/assets/sprites/obs_log.png',
  snowdrift: '/assets/sprites/obs_snowdrift.png',
  knightRing: '/assets/sprites/char_mehrinur_knight_with_ring.png',
  jedi: '/assets/sprites/char_boriyxoja_jedi.png',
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
      fx: 'hit',
      lines: [
        'Мехринур догнала миньонов в лесу, но без боя они не отпустят Оракула.',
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
      fx: 'sparkle',
      lines: [
        'Ура, Оракул свободна! Она поблагодарила Мехринур за своё спасение и начала произносить пророчество!',
      ],
    },
    {
      image: FOREST_ART.path,
      alt: 'Оракул говорит о долгом пути',
      slot: 'high',
      snow: 12,
      fx: 'ice',
      lines: [
        'Предстоит долгий путь: древнее проклятие раскидало всех твоих родных по разным местам и погрузило всё королевство во тьму!',
      ],
    },
    {
      image: FOREST_ART.prophecy1,
      alt: 'Карта пророчества: доспехи, кристаллы и посох',
      slot: 'high',
      motes: 12,
      fx: 'magic',
      lines: [
        'Тебе надо собрать древние доспехи, кристаллы силы и посох могущества…',
      ],
    },
    {
      image: FOREST_ART.prophecy2,
      alt: 'Карта пророчества: три королевства',
      slot: 'high',
      motes: 12,
      fx: 'sparkle',
      lines: [
        'Нужно будет посетить Богатое Королевство, Лунный Город и Страну Магии.',
      ],
    },
    {
      image: FOREST_ART.saved2,
      alt: 'Оракул дарит Кольцо Света Мехринур',
      slot: 'high',
      motes: 10,
      fx: 'sparkle',
      lines: [
        'Дарую тебе кольцо света "Сямпукунь". Когда придёт время, оно поможет тебе в трудную минуту.',
      ],
    },
    {
      image: FOREST_ART.saved3,
      alt: 'Оракул знакомит Мехринур с Джедаем Борийходжой',
      slot: 'high',
      motes: 10,
      fx: 'sparkle',
      lines: [
        'Также тебе в соратники я дам своего лучшего ученика — Джедая-Борийходжу. А сама я приду к тебе на помощь в своё время!',
      ],
    },
    {
      image: FOREST_ART.spell,
      alt: 'Оракул произносит заклинание полёта',
      slot: 'high',
      motes: 14,
      lines: [
        '«А сейчас позволь помочь немного». Оракул начала произносить древнее заклинание: «Гузалим — Аммасини — Гузали!»',
      ],
      spellLine: 0,
    },
    {
      image: FOREST_ART.low,
      alt: 'Магия поднимает Мехринур и Борийходжу над снегом',
      slot: 'high',
      motes: 12,
      fx: 'magic',
      lines: [
        'Теперь вы сможете парить над дорогой — это поможет вам добраться до Богатого Королевства в кратчайшие сроки.',
      ],
    },
    {
      image: FOREST_ART.road,
      alt: 'Снежная дорога к Богатейшему Королевству',
      slot: 'high',
      snow: 10,
      lines: [
        'Впереди Богатое Королевство!',
      ],
      action: '🗺️ Отправиться в путь! ✨',
    },
  ],
};
