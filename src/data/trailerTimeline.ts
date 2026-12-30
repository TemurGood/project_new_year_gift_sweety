export type TrailerKenBurns = 'in' | 'out' | 'left' | 'right' | 'up' | 'down';
export type TrailerFlash = 'none' | 'white' | 'gold' | 'dark' | 'cut';
export type TrailerBgm = 'bgm_ball' | 'bgm_mystery' | 'bgm_adventure' | 'bgm_battle' | 'bgm_finale' | 'pause' | 'keep';

export type TrailerCue = {
  at: number;
  sfx?: string;
  clip?: string;
  vary?: boolean;
  step?: number;
  finale?: boolean;
  duck?: boolean;
  birds?: boolean;
};

export type TrailerScene = {
  id: string;
  act: 1 | 2 | 3 | 4 | 'gag';
  page: string;
  image: string;
  duration: number;
  kenBurns: TrailerKenBurns;
  flash?: TrailerFlash;
  title?: string;
  bgm?: TrailerBgm;
  bgmDuck?: boolean;
  cues?: TrailerCue[];
  poster?: boolean;
  hold?: boolean;
};

export const TRAILER_SNEEZE_CLIP = '/assets/audio/sfx/sfx_trailer_sneeze.mp3';
export const TRAILER_ANGEL_CLIP = '/assets/audio/voice/117angel.mp3';

export const TRAILER_TIMELINE: TrailerScene[] = [
  {
    id: 'kingdom',
    act: 1,
    page: 'стр. 1 · светлое царство',
    image: '/assets/illustrations/Prologue0.jpg',
    duration: 2200,
    kenBurns: 'out',
    flash: 'cut',
    title: 'Когда тьма накрыла королевство…',
    bgm: 'bgm_mystery',
    cues: [{ at: 80, sfx: 'sfx_page' }],
  },
  {
    id: 'storm',
    act: 1,
    page: 'стр. 3 · буря над замком',
    image: '/assets/illustrations/Prologue2.jpg',
    duration: 1800,
    kenBurns: 'up',
    flash: 'dark',
    bgm: 'keep',
    cues: [{ at: 120, sfx: 'sfx_rumble' }],
  },
  {
    id: 'dragon-window',
    act: 1,
    page: 'стр. 9 · Дракон у окна',
    image: '/assets/illustrations/Prologue9.jpg',
    duration: 3200,
    kenBurns: 'in',
    flash: 'dark',
    bgm: 'keep',
    bgmDuck: true,
    cues: [
      { at: 100, sfx: 'sfx_roar' },
      { at: 260, sfx: 'sfx_rumble' },
    ],
  },
  {
    id: 'knight',
    act: 2,
    page: 'стр. 13 · доспехи и «Бетастик»',
    image: '/assets/illustrations/Prologue12.jpg',
    duration: 1000,
    kenBurns: 'in',
    flash: 'cut',
    bgm: 'bgm_adventure',
    cues: [{ at: 70, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'ring',
    act: 2,
    page: 'стр. 20 · кольцо «Сямпукунь»',
    image: '/assets/illustrations/Oracle_saved2.jpg',
    duration: 1000,
    kenBurns: 'right',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 60, sfx: 'sfx_magic_dress' }],
  },
  {
    id: 'flight',
    act: 2,
    page: 'стр. 24 · полёт героев',
    image: '/assets/illustrations/Cave_collapse_0.jpg',
    duration: 1000,
    kenBurns: 'left',
    flash: 'cut',
    bgm: 'keep',
    cues: [{ at: 50, sfx: 'sfx_fly' }],
  },
  {
    id: 'collapse',
    act: 2,
    page: 'стр. 36 · обвал',
    image: '/assets/illustrations/Shield_saves.jpg',
    duration: 1000,
    kenBurns: 'down',
    flash: 'white',
    bgm: 'keep',
    cues: [{ at: 40, sfx: 'sfx_rumble' }],
  },
  {
    id: 'kong',
    act: 2,
    page: 'стр. 40 · Оборотень-Защитник',
    image: '/assets/illustrations/Granny_gifts_elder_armor.jpg',
    duration: 1000,
    kenBurns: 'up',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 60, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'toys',
    act: 2,
    page: 'стр. 55 · игрушки',
    image: '/assets/illustrations/Flight_game_moon.jpg',
    duration: 1000,
    kenBurns: 'down',
    flash: 'cut',
    bgm: 'keep',
    cues: [
      { at: 60, sfx: 'sfx_toy_catch', step: 1 },
      { at: 380, sfx: 'sfx_toy_catch', step: 3 },
    ],
  },
  {
    id: 'bunny',
    act: 2,
    page: 'стр. 63 · погоня за Зайцем',
    image: '/assets/illustrations/Saving_moon_kingdom7.jpg',
    duration: 1000,
    kenBurns: 'right',
    flash: 'cut',
    bgm: 'keep',
    cues: [{ at: 70, sfx: 'sfx_bunny_hop' }],
  },
  {
    id: 'crystals',
    act: 2,
    page: 'стр. 72 · кристаллы силы',
    image: '/assets/illustrations/Moon_saved4.jpg',
    duration: 1000,
    kenBurns: 'up',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 80, sfx: 'sfx_ornament', finale: true }],
  },
  {
    id: 'artifact',
    act: 2,
    page: 'стр. 92 · артефакт',
    image: '/assets/illustrations/Balance_game.jpg',
    duration: 1000,
    kenBurns: 'in',
    flash: 'gold',
    bgm: 'keep',
    cues: [
      { at: 50, sfx: 'sfx_lock_open' },
      { at: 380, sfx: 'sfx_artifact', finale: true },
    ],
  },
  {
    id: 'staff-gift',
    act: 2,
    page: 'стр. 95 · посох «Яхши»',
    image: '/assets/illustrations/Mage_saved2.jpg',
    duration: 1000,
    kenBurns: 'out',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 70, sfx: 'sfx_magic_dress' }],
  },
  {
    id: 'sneeze-gag',
    act: 'gag',
    page: 'стр. 117 · Чихус-Максимус',
    image: '/assets/illustrations/Prologue6.jpg',
    duration: 3000,
    kenBurns: 'in',
    flash: 'dark',
    bgm: 'pause',
    cues: [{ at: 180, clip: TRAILER_SNEEZE_CLIP, duck: true }],
  },
  {
    id: 'army',
    act: 3,
    page: 'стр. 99 · армия Тьмы',
    image: '/assets/illustrations/Saving_rich_kingdom3.jpg',
    duration: 620,
    kenBurns: 'left',
    flash: 'white',
    bgm: 'bgm_battle',
    cues: [{ at: 30, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'godzilla',
    act: 3,
    page: 'стр. 46 · Годзилла',
    image: '/assets/illustrations/Saving_moon_kingdom4.jpg',
    duration: 640,
    kenBurns: 'up',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 30, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'family-army',
    act: 3,
    page: 'стр. 110 · армии семьи',
    image: '/assets/illustrations/Final_battle10.jpg',
    duration: 620,
    kenBurns: 'in',
    flash: 'white',
    bgm: 'keep',
    cues: [{ at: 30, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'ice-breath',
    act: 3,
    page: 'стр. 113 · ледяное дыхание',
    image: '/assets/illustrations/Final_battle13.jpg',
    duration: 680,
    kenBurns: 'right',
    flash: 'gold',
    bgm: 'keep',
    cues: [
      { at: 20, sfx: 'sfx_roar' },
      { at: 160, sfx: 'sfx_sword', vary: true },
    ],
  },
  {
    id: 'dragon-fight',
    act: 3,
    page: 'стр. 114 · схватка с Драконом',
    image: '/assets/illustrations/Final_battle14.jpg',
    duration: 620,
    kenBurns: 'in',
    flash: 'white',
    bgm: 'keep',
    cues: [{ at: 30, sfx: 'sfx_sword', vary: true }],
  },
  {
    id: 'cheer',
    act: 3,
    page: 'стр. 116 · семья болеет',
    image: '/assets/illustrations/Final_battle16.jpg',
    duration: 700,
    kenBurns: 'out',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 40, sfx: 'sfx_magic_dress' }],
  },
  {
    id: 'climax-angel',
    act: 3,
    page: 'стр. 117 · заветные слова',
    image: '/assets/illustrations/Angel_game.jpg',
    duration: 2800,
    kenBurns: 'in',
    flash: 'gold',
    bgm: 'keep',
    bgmDuck: true,
    cues: [{ at: 80, clip: TRAILER_ANGEL_CLIP, duck: true }],
  },
  {
    id: 'staff-shot',
    act: 3,
    page: 'стр. 118 · выстрел посоха',
    image: '/assets/illustrations/Final_battle17.jpg',
    duration: 1100,
    kenBurns: 'in',
    flash: 'white',
    bgm: 'keep',
    bgmDuck: true,
    cues: [{ at: 50, sfx: 'sfx_staff' }],
  },
  {
    id: 'curse-lift',
    act: 3,
    page: 'стр. 119 · проклятие спадает',
    image: '/assets/illustrations/Final_battle18.jpg',
    duration: 1400,
    kenBurns: 'out',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 80, sfx: 'sfx_magic_dress' }],
  },
  {
    id: 'mama',
    act: 4,
    page: 'стр. 123 · Мама',
    image: '/assets/illustrations/Final_battle21.jpg',
    duration: 1800,
    kenBurns: 'out',
    flash: 'gold',
    bgm: 'bgm_finale',
    cues: [{ at: 40, birds: true }],
  },
  {
    id: 'kiss',
    act: 4,
    page: 'стр. 137 · поцелуй Папы',
    image: '/assets/illustrations/Saving_papa13.jpg',
    duration: 2100,
    kenBurns: 'in',
    flash: 'cut',
    bgm: 'keep',
    cues: [{ at: 220, sfx: 'sfx_kiss' }],
  },
  {
    id: 'balcony',
    act: 4,
    page: 'стр. 141 · рассветный балкон',
    image: '/assets/illustrations/Saving_papa19.jpg',
    duration: 2100,
    kenBurns: 'up',
    flash: 'gold',
    bgm: 'keep',
    cues: [{ at: 160, sfx: 'sfx_win' }],
  },
  {
    id: 'poster',
    act: 4,
    page: 'афиша',
    image: '/assets/illustrations/Prologue0.jpg',
    duration: 2800,
    kenBurns: 'out',
    flash: 'gold',
    bgm: 'keep',
    poster: true,
  },
];

export function trailerDurationMs(scenes = TRAILER_TIMELINE) {
  return scenes.reduce((sum, scene) => sum + scene.duration, 0);
}

export function trailerImageUrls(scenes = TRAILER_TIMELINE) {
  return [...new Set(scenes.map((scene) => scene.image))];
}
