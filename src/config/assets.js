/**
 * ЕДИНЫЙ КОНФИГ АССЕТОВ И ТЕКСТОВ.
 *
 * Как подставить реальные файлы (папка public/assets, пути от корня сайта):
 *   1. Фото семьи        → public/assets/photos/        и поле photo
 *   2. Иллюстрации сцен  → public/assets/illustrations/ и поле image
 *   3. Озвучка           → public/assets/audio/         и поле voice
 *   4. Свои звуки        → public/assets/audio/         и поля sfx.*
 *
 * Пока значение null, игра рисует стильную заглушку или говорит через speechSynthesis.
 * Пример:
 *   photo: '/assets/photos/dedushka.jpg'   // TODO: Заменить на реальное фото
 *   image: '/assets/illustrations/prologue-1.png' // TODO: Заменить на реальную иллюстрацию
 *   voice: '/assets/audio/dedushka.mp3'    // TODO: Заменить на реальную озвучку
 *
 * displayName — короткое имя на карточке (потом впишите настоящее).
 * spoken — как имя звучит в фразе «Это …».
 * callAs — винительный падеж для «Позови …».
 * subtitle — вторая строка на медальоне. Очистите, когда появится уникальное имя.
 */

export const ASSETS_CONFIG = {
  settings: {
    heroineName: 'Мехринур',
    /** Подписи под портретами в главе «Лунное Зеркало». С живыми фото можно поставить false. */
    showLabels: true,
    collectGoal: 15,
    /** Сколько нажатий нужно каждой тучке (2–3). */
    cloudTaps: [2, 3, 2, 3],
  },

  cast: {
    elders: ['dedushka', 'babushka_papa', 'babushka_mama', 'tetya_papa', 'tetya_mama'],
    brothers: ['brat_1', 'brat_2', 'brat_3', 'brat_4'],
    familyCollage: [
      'papa',
      'mama',
      'dedushka',
      'babushka_papa',
      'babushka_mama',
      'tetya_papa',
      'tetya_mama',
      'brat_1',
      'brat_2',
      'brat_3',
      'brat_4',
      'mehrinur',
    ],
  },

  characters: {
    mehrinur: {
      id: 'mehrinur',
      displayName: 'Мехринур',
      spoken: 'Мехринур',
      subtitle: 'принцесса-рыцарь',
      emoji: '👸',
      colors: ['#ffd78a', '#ff7eb6'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    dedushka: {
      id: 'dedushka',
      displayName: 'Дедушка',
      spoken: 'Дедушка',
      callAs: 'Дедушку',
      subtitle: 'папина сторона',
      emoji: '👴',
      colors: ['#c5d7ff', '#3d5f99'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3 («Где Дедушка?»)
    },
    babushka_papa: {
      id: 'babushka_papa',
      displayName: 'Бабушка',
      spoken: 'Бабушка с папиной стороны',
      callAs: 'Бабушку с папиной стороны',
      subtitle: 'папина сторона',
      emoji: '👵',
      colors: ['#d7ecff', '#4d78c8'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    babushka_mama: {
      id: 'babushka_mama',
      displayName: 'Бабушка',
      spoken: 'Бабушка с маминой стороны',
      callAs: 'Бабушку с маминой стороны',
      subtitle: 'мамина сторона',
      emoji: '👩‍🦳',
      colors: ['#ffd0e6', '#c44b86'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    tetya_papa: {
      id: 'tetya_papa',
      displayName: 'Тётя',
      spoken: 'Тётя с папиной стороны',
      callAs: 'Тётю с папиной стороны',
      subtitle: 'папина сторона',
      emoji: '👩',
      colors: ['#c8f0ff', '#2f8fbf'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    tetya_mama: {
      id: 'tetya_mama',
      displayName: 'Тётя',
      spoken: 'Тётя с маминой стороны',
      callAs: 'Тётю с маминой стороны',
      subtitle: 'мамина сторона',
      emoji: '🧕',
      colors: ['#ffe0c2', '#e07a3d'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    brat_1: {
      id: 'brat_1',
      displayName: 'Брат 1',
      spoken: 'Брат 1',
      callAs: 'Брата 1',
      subtitle: 'старший · папина сторона',
      emoji: '👦',
      colors: ['#bfe0ff', '#2f6fbe'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    brat_2: {
      id: 'brat_2',
      displayName: 'Брат 2',
      spoken: 'Брат 2',
      callAs: 'Брата 2',
      subtitle: 'старший · папина сторона',
      emoji: '🧒',
      colors: ['#d5f5e3', '#1f8a5b'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    brat_3: {
      id: 'brat_3',
      displayName: 'Брат 3',
      spoken: 'Брат 3',
      callAs: 'Брата 3',
      subtitle: 'старший · мамина сторона',
      emoji: '🧑',
      colors: ['#ffe8a3', '#e0a020'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    brat_4: {
      id: 'brat_4',
      displayName: 'Брат 4',
      spoken: 'Брат 4',
      callAs: 'Брата 4',
      subtitle: 'младший · мамина сторона',
      emoji: '👶',
      colors: ['#ffd6ef', '#d4549a'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    mama: {
      id: 'mama',
      displayName: 'Мама',
      spoken: 'Мама',
      subtitle: 'снова с нами',
      emoji: '👩',
      colors: ['#ffc2dd', '#e23d78'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
    papa: {
      id: 'papa',
      displayName: 'Папа',
      spoken: 'Папа',
      subtitle: 'в башне замка',
      emoji: '👨',
      colors: ['#c9dcff', '#315ea8'],
      photo: null, // TODO: Заменить на реальное фото
      voice: null, // TODO: Заменить на реальную озвучку mp3
    },
  },

  /**
   * Финальная семейная карточка.
   * image: null → коллаж из портретов. Когда будет общее фото, укажите путь.
   */
  familyFinal: {
    caption: 'С Новым Годом, Мехринур!',
    emoji: '👨‍👩‍👧‍👦',
    colors: ['#2a1860', '#f0c14a'],
    image: null, // TODO: Заменить на реальную иллюстрацию / семейное фото
  },

  illustrations: {
    prologue_ball: {
      caption: 'Новогодний бал в замке с семьёй',
      emoji: '🏰',
      colors: ['#4a1d6e', '#e07a9a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    prologue_vortex: {
      caption: 'Ледяной вихрь уносит семью на Луну',
      emoji: '🌪️',
      colors: ['#0c3a66', '#d5f2ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    prologue_armor: {
      caption: 'Принцесса надевает рыцарские доспехи',
      emoji: '🛡️',
      colors: ['#5a3414', '#f0c14a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    prologue_moon: {
      caption: 'Рыцарь Мехринур смотрит на Луну',
      emoji: '🌙',
      colors: ['#0c1233', '#7eb6ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    flight_intro: {
      caption: 'Звёздный полёт к Луне',
      emoji: '🚀',
      colors: ['#1a1460', '#f2b84a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    tree_intro: {
      caption: 'Большая пушистая лунная ёлка',
      emoji: '🎄',
      colors: ['#0e3a28', '#3dce7a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    mirror_intro: {
      caption: 'Ледяное Лунное Зеркало',
      emoji: '🪞',
      colors: ['#243256', '#e7f3ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    clouds_intro: {
      caption: 'Снежные тучи над пропастью',
      emoji: '☁️',
      colors: ['#1d3557', '#e8f4ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_castle: {
      caption: 'Мехринур у замка, Папа в высокой башне',
      emoji: '🏰',
      colors: ['#1b2048', '#9eb6ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_dragon: {
      caption: 'Ледяной Дракон выбивает меч',
      emoji: '🐉',
      colors: ['#14324a', '#b7e6ff'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_help: {
      caption: 'Семья дарит Волшебную Палочку',
      emoji: '🪄',
      colors: ['#4a1844', '#ffd0ea'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_wand: {
      caption: 'Мехринур с палочкой перед Драконом',
      emoji: '✨',
      colors: ['#2a1760', '#f6d48a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_hug: {
      caption: 'Мама и Папа обнимают Мехринур',
      emoji: '🤗',
      colors: ['#5a2048', '#ffc0dd'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
    finale_sky: {
      caption: 'Праздничный салют и звёздная дорога',
      emoji: '🎆',
      colors: ['#140a2e', '#f0c14a'],
      image: null, // TODO: Заменить на реальную иллюстрацию
    },
  },

  /** Подарки, которые «прилетели» с главы 1 и вешаются на ёлку. */
  ornaments: [
    { id: 'ball_red', name: 'Красный шар', kind: 'ball', color: '#e23d4a', accent: '#ffd0d4', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'ball_gold', name: 'Золотой шар', kind: 'ball', color: '#f0c14a', accent: '#fff4c8', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'ball_blue', name: 'Синий шар', kind: 'ball', color: '#3d7eff', accent: '#d6e4ff', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'ball_pink', name: 'Розовый шар', kind: 'ball', color: '#ff7ab8', accent: '#ffe0f0', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'gift_mint', name: 'Подарок', kind: 'gift', color: '#2fbf8a', accent: '#f4fff8', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'gift_wine', name: 'Подарок', kind: 'gift', color: '#c43b5a', accent: '#fff6f8', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'garland', name: 'Гирлянда', kind: 'garland', color: '#7d5cff', accent: '#ffe08a', image: null }, // TODO: Заменить на реальную иллюстрацию
    { id: 'star', name: 'Звезда', kind: 'star', color: '#ffd76a', accent: '#fff8dc', image: null }, // TODO: Заменить на реальную иллюстрацию
  ],

  flightItems: [
    { id: 'tree', emoji: '🎄', label: 'Ёлочка' },
    { id: 'garland', emoji: '🏮', label: 'Гирлянда' },
    { id: 'gift', emoji: '🎁', label: 'Подарок' },
    { id: 'star', emoji: '⭐', label: 'Звезда' },
  ],

  /**
   * Если позже появятся свои mp3, синтезатор уступит им место.
   * Ключи: click, whoosh, bell, fanfare, harp, pop, nudge, magic
   */
  sfx: {
    click: null, // TODO: Заменить на реальный mp3
    whoosh: null, // TODO: Заменить на реальный mp3
    bell: null, // TODO: Заменить на реальный mp3
    fanfare: null, // TODO: Заменить на реальный mp3
    harp: null, // TODO: Заменить на реальный mp3
    pop: null, // TODO: Заменить на реальный mp3
    nudge: null, // TODO: Заменить на реальный mp3
    magic: null, // TODO: Заменить на реальный mp3
  },

  story: {
    prologue: [
      {
        ill: 'prologue_ball',
        text: 'В одном далёком сказочном королевстве жила добрая Принцесса Мехринур. Больше всего на свете она любила свою большую семью и праздник Новый Год!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'prologue_vortex',
        text: 'Но прямо перед праздником налетел коварный Ледяной Вихрь! Он погасил все звёзды, унёс Бабушек, Дедушку, Тёть и Братьев на Луну, а Маму и Папу укрыл за ледяными горами!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'prologue_armor',
        text: 'Принцесса Мехринур не испугалась! Она сняла бальное платье, надела сверкающие доспехи и стала отважным Рыцарем!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'prologue_moon',
        text: '«Я обязательно найду вас и верну Новый Год!» — сказала Рыцарь Мехринур и взлетела к звёздам!',
        button: '✨ Взлететь к Луне! ✨',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
    ],
    chapters: {
      ch1: {
        kicker: 'Глава 1',
        ill: 'flight_intro',
        text: 'Помоги Рыцарю Мехринур долететь до Луны и собрать погасшие новогодние огни и подарки!',
        button: '🚀 Полетели!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      ch2: {
        kicker: 'Глава 2',
        ill: 'tree_intro',
        text: 'Ура! Мехринур на Луне! Здесь стоит большая пушистая ёлка, но она без украшений. Наряди её игрушками, которые ты собрала в полёте!',
        button: '🎄 Нарядить ёлку!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      ch3: {
        kicker: 'Глава 3',
        ill: 'mirror_intro',
        text: 'Ёлка засияла так ярко, что растопила ледяное Лунное Зеркало! В нём появились портреты твоей семьи, но ветер перепутал имена. Послушай подсказку и найди каждого!',
        button: '🔍 Найти семью!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      ch4: {
        kicker: 'Глава 4',
        ill: 'clouds_intro',
        text: 'Бабушки, Дедушка и Тёти освобождены! Они подсказали, что Папу унёс Ледяной Дракон в свой замок. Чтобы построить радужный мост через пропасть, нужно разогнать 4 волшебные снежные тучи!',
        button: '☁️ Разогнать тучи!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
    },
    finale: [
      {
        ill: 'finale_castle',
        text: 'Отважный рыцарь Мехринур прошла по радужному мосту прямо к воротам замка, где в высокой башне ждал Папа!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'finale_dragon',
        text: 'Навстречу вышел огромный Ледяной Дракон! Он взмахнул крыльями, и меч Мехринур отлетел в сугроб!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'finale_help',
        text: 'Но на помощь прилетели друзья, которых Мехринур спасла — Бабушки, Дедушка, Тёти и все 4 Брата! Они подарили ей сияющую Волшебную Палочку!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'finale_wand',
        kind: 'wand',
        text: 'Мехринур подняла Волшебную Палочку. Чары ждут одного взмаха!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'finale_hug',
        text: 'Ура! Чары разрушены! Оказалось, что древнее проклятие ударило по королевству и превратило Маму в Дракона! Теперь Мама свободна, она открыла башню и выпустила Папу. Вся семья снова вместе!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
      {
        ill: 'finale_sky',
        kind: 'finale',
        text: 'Жители королевства и вся семья поблагодарили лучшего рыцаря — прекрасную Мехринур! А наша героиня улыбнулась и отправилась дальше в путешествие в неизведанные края! С Новым Годом, Мехринур!',
        voice: null, // TODO: Заменить на реальную озвучку mp3
      },
    ],
  },
};

export function getCharacter(id) {
  return ASSETS_CONFIG.characters[id];
}
