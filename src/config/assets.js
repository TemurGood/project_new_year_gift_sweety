/**
 * Все фото, картинки и звуки сказки живут здесь.
 * Пока поле равно null, игра рисует красивую заглушку.
 *
 * Пролог: public/assets/illustrations/Prologue0.jpg … Prologue12.jpg
 * На сайте это /assets/illustrations/Prologue0.jpg … /assets/illustrations/Prologue12.jpg
 *
 * TODO: Заменить на реальное фото / иллюстрацию / mp3
 * Файлы положи в public/assets/photos, public/assets/illustrations или public/assets/audio.
 * В конфиге путь от корня сайта: '/assets/photos/mehrinur.jpg'
 */

function person(name, title, emoji, from, to, role) {
  return {
    name,
    title,
    displayName: name,
    role,
    emoji,
    colors: [from, to],
    // TODO: Заменить на реальное фото / иллюстрацию / mp3
    photo: null,
    voice: null,
  };
}

function art(emoji, from, to, caption, image = null) {
  return {
    emoji,
    colors: [from, to],
    caption,
    image,
  };
}

function frame(ill, text, extra = {}) {
  return { ill, text, ...extra };
}

export const ASSETS_CONFIG = {
  characters: {
    mehrinur: person('Мехринур', 'Принцесса-Рыцарь', '👸', '#ffd78a', '#ff7eb6', 'Главная героиня'),
    mama: person('Мама', 'Мама', '👩', '#ffd0ea', '#f2a1c4', 'Заколдованный Ледяной Дракон'),
    papa: person('Папа', 'Папа', '👨', '#c7e4ff', '#6aa6e8', 'Пленник в высокой башне'),
    feruza: person('Феруза', 'Тётя-Оракул', '🔮', '#d7c4ff', '#6d4ad4', 'Папина сторона'),
    marhabo: person('Мархабо', 'Бабушка-Императрица', '👑', '#ffe08a', '#e0a84b', 'Папина сторона'),
    ulugbek: person('Улугбек', 'Дедушка-Архимаг', '🧙', '#b7f5ff', '#3d7eff', 'Физик, видел ещё динозавров'),
    munira: person('Мунира', 'Тётя-Архивариус', '📚', '#ffd0ea', '#c46bd4', 'Мамина сторона'),
    zulfiya: person('Зульфия', 'Бабушка-Архивариус', '📜', '#ffe7c2', '#d48a4a', 'Мамина сторона'),
    azizkhoja: person('Азизходжа', 'Защитник', '🦍', '#c8f7c5', '#3e8f4a', 'Самый старший брат. Оборотень: Кинг-Конг / Годзилла'),
    boriykhoja: person('Борийходжа', 'Джедай', '🌌', '#d7c4ff', '#3d3a8a', 'Средний старший брат'),
    mustafo: person('Мустафо', 'Человек-Паук', '🕷️', '#ff8a8a', '#b42334', 'Младший старший брат'),
    zubair: person('Зубаир', 'Разбойник', '🗡️', '#ffe08a', '#c47b2b', 'Младший брат'),
  },

  illustrations: {
    kingdom: art('🏰', '#7aa2ff', '#1d2d6b', 'Далёкое доброе царство'),
    ball: art('🎉', '#ffb3d9', '#6d2f86', 'Новогодний бал'),
    dragon: art('🐉', '#b9ecff', '#24506e', 'Ледяной Дракон'),
    pigs: art('🐷', '#ffd0ea', '#8a4a6a', 'Миньоны уводят Ферузу'),
    oracle: art('🔮', '#d7c4ff', '#3a2a78', 'Тётя-Оракул Феруза'),
    relics: art('💍', '#ffe7a8', '#8a5a12', 'Три артефакта'),
    flightGift: art('✨', '#fff1c2', '#6d4ad4', 'Кольцо Света и полёт'),
    wrath0: art('🏰', '#ffe08a', '#6a4a16', 'Ворота Богатого королевства', '/assets/illustrations/Rich_kingdom_wrath_0.jpg'),
    wrath1: art('👸', '#ffe08a', '#6a4a16', 'Герои у ворот', '/assets/illustrations/Rich_kingdom_wrath_1.jpg'),
    wrath2: art('⚔️', '#ffe08a', '#6a4a16', 'Герои готовы', '/assets/illustrations/Rich_kingdom_wrath_2.jpg'),
    siege: art('🧌', '#c8f7c5', '#245c32', 'Осада замка', '/assets/illustrations/Rich_kingdom_disaster.jpg'),
    cave: art('🕳️', '#9fd6ff', '#1c3348', 'Пещера Защитника', '/assets/illustrations/Coming_close_to_cave_0.jpg'),
    caveApproach: art('🕳️', '#9fd6ff', '#1c3348', 'Путь к пещере', '/assets/illustrations/Coming_close_to_cave_0.jpg'),
    caveInside: art('🛡️', '#9fd6ff', '#1c3348', 'Защитник в цепях', '/assets/illustrations/Coming_close_to_cave_1.jpg'),
    collapse0: art('💥', '#ffb089', '#6a341c', 'Обвал в пещере', '/assets/illustrations/Cave_collapse_0.jpg'),
    collapse1: art('🌌', '#d7c4ff', '#241848', 'Борийходжа держит свод', '/assets/illustrations/Cave_collapse_1.jpg'),
    collapse2: art('🛡️', '#9fd6ff', '#1c3348', 'Защитник свободен', '/assets/illustrations/Cave_collapse_2.jpg'),
    collapse3: art('🛡️', '#9fd6ff', '#1c3348', 'Щит Защитника', '/assets/illustrations/Cave_collapse_3.jpg'),
    collapse4: art('💥', '#ffb089', '#6a341c', 'Пещера обрушилась', '/assets/illustrations/Cave_collapse_4.jpg'),
    dark: art('🌑', '#1a1c2e', '#05060e', 'Темнота'),
    kong: art('🦍', '#d7f5c8', '#2f6a38', 'Кинг-Конг Азизходжа', '/assets/illustrations/Shield_saves.jpg'),
    defenderThanksKong: art('🦍', '#d7f5c8', '#2f6a38', 'Кинг-Конг благодарит героев', '/assets/illustrations/Defender_thanks_heroes0.jpg'),
    richGeneral1: art('🛡️', '#d7f5c8', '#2f6a38', 'Генерал подходит к героям', '/assets/illustrations/Rich_general1.jpg'),
    richGeneral2: art('🛡️', '#d7f5c8', '#2f6a38', 'Генерал отправляет героев спасать Императрицу', '/assets/illustrations/Rich_general2.jpg'),
    castleStand: art('🧌', '#9dffa8', '#1d4d28', 'Защитник у замка перед Троллем', '/assets/illustrations/Saving_rich_kingdom1.jpg'),
    godzillaRise: art('🦎', '#9dffa8', '#1d4d28', 'Азизходжа становится Годзиллой', '/assets/illustrations/Saving_rich_kingdom2.jpg'),
    godzilla: art('🦎', '#9dffa8', '#1d4d28', 'Годзилла против Тролля', '/assets/illustrations/Saving_rich_kingdom3.jpg'),
    mageFight: art('🧙', '#d7c4ff', '#3a2a78', 'Маг держит Императрицу в плену', '/assets/illustrations/Mage_fight.jpg'),
    mage: art('🪙', '#ffe08a', '#8a5a12', 'Маг повержен', '/assets/illustrations/Mage_fallen.jpg'),
    grannyThanks: art('👑', '#fff1c2', '#c47b2b', 'Императрица благодарит героев', '/assets/illustrations/Granny_thanks.jpg'),
    grannyPegasus: art('🪽', '#fff1c2', '#c47b2b', 'Императрица дарит Пегасов', '/assets/illustrations/Granny_gifts_pegasus.jpg'),
    empress: art('👑', '#fff1c2', '#c47b2b', 'Дар Императрицы', '/assets/illustrations/Granny_gifts_elder_armor.jpg'),
    moonFlight: art('🌙', '#d7c4ff', '#1a2458', 'Полёт к Луне', '/assets/illustrations/Pegasus_flight.jpg'),
    moonCollect: art('🧸', '#d7c4ff', '#1a2458', 'Полёт на пегасах к Луне', '/assets/illustrations/Flight_game_moon.jpg'),
    moonArrive: art('🌙', '#b9ecff', '#1c3d58', 'Прибытие на Луну', '/assets/illustrations/Saving_moon_kingdom0.jpg'),
    moonCaptives: art('🎄', '#b9ecff', '#1c3d58', 'Пленники у ёлки', '/assets/illustrations/Saving_moon_kingdom1.jpg'),
    moonStand: art('⚔️', '#b9ecff', '#1c3d58', 'Герои у ёлки', '/assets/illustrations/Saving_moon_kingdom2.jpg'),
    moonKong: art('🦍', '#d7f5c8', '#2f6a38', 'Азизходжа становится гориллой', '/assets/illustrations/Saving_moon_kingdom3.jpg'),
    moonBattle: art('💥', '#b9ecff', '#1c3d58', 'Бой у лунной ёлки', '/assets/illustrations/Saving_moon_kingdom4.jpg'),
    moonWin: art('⭐', '#b9ecff', '#1c3d58', 'Заяц убегает со звездой', '/assets/illustrations/Saving_moon_kingdom5.jpg'),
    moonStar: art('⭐', '#ffe08a', '#6a4a16', 'Заяц со звездой', '/assets/illustrations/Saving_moon_kingdom6.jpg'),
    moonChase: art('👸', '#ffd0ea', '#6d2f86', 'Погоня за зайцем', '/assets/illustrations/Saving_moon_kingdom7.jpg'),
    starSaved1: art('⭐', '#ffe08a', '#6a4a16', 'Звезда спасена', '/assets/illustrations/Star_saved1.jpg'),
    starSaved2: art('🗡️', '#ffe08a', '#6a4a16', 'Зубаир объясняет тайну ёлки', '/assets/illustrations/Star_saved2.jpg'),
    moonSaved0: art('⭐', '#ffe08a', '#6a4a16', 'Ёлка зажглась', '/assets/illustrations/Moon_saved0.jpg'),
    moonSaved1: art('✨', '#ffe08a', '#6a4a16', 'Звезда будит ёлку', '/assets/illustrations/Moon_saved1.jpg'),
    moonSaved2: art('🌱', '#c8f7c5', '#2f6a38', 'Лёд начинает таять', '/assets/illustrations/Moon_saved2.jpg'),
    moonSaved3: art('📚', '#ffd0ea', '#4a2a68', 'Архивариусы благодарят', '/assets/illustrations/Moon_saved3.jpg'),
    moonSaved4: art('💎', '#b7f5ff', '#3d7eff', 'Кристаллы силы', '/assets/illustrations/Moon_saved4.jpg'),
    rabbit: art('🐰', '#ffe7c2', '#c46b4a', 'Генерал Заяц', '/assets/illustrations/Catch_game_rabbit.jpg'),
    zubairFree: art('🗡️', '#ffe08a', '#6a4a16', 'Зубаир свободен', '/assets/illustrations/Star_saved2.jpg'),
    toys: art('🎀', '#ffb3d9', '#6d2f86', 'Игрушки из космоса', '/assets/illustrations/Equip_game_tree.jpg'),
    archivists: art('📚', '#ffd0ea', '#4a2a68', 'Лёд тает', '/assets/illustrations/Moon_saved3.jpg'),
    magicCity0: art('🪽', '#d5d8ea', '#3a4158', 'Полёт к городу магии', '/assets/illustrations/Magic_city0.jpg'),
    magicCity1: art('🌫️', '#d5d8ea', '#3a4158', 'Пегасы теряют силу', '/assets/illustrations/Magic_city1.jpg'),
    magicCity2: art('⬇️', '#d5d8ea', '#3a4158', 'Пегасы падают в город', '/assets/illustrations/Magic_city2.jpg'),
    magicCity3: art('🏰', '#d5d8ea', '#3a4158', 'Герои в туманном городе', '/assets/illustrations/Magic_city3.jpg'),
    magicCity4: art('🧙', '#d7c4ff', '#3a2a78', 'Девочка-маг встречает героев', '/assets/illustrations/Magic_city4.jpg'),
    magicCity5: art('🗼', '#d5d8ea', '#3a4158', 'Башня в тумане', '/assets/illustrations/Magic_city5.jpg'),
    magicCity6: art('🪢', '#ffe7c2', '#5a4630', 'Верёвка к замку Паука', '/assets/illustrations/Magic_city6.jpg'),
    balanceWalk: art('🪢', '#ffe7c2', '#5a4630', 'Мехринур идёт по тросу', '/assets/illustrations/Balance_game.jpg'),
    cageBoy0: art('🕷️', '#ffb0b0', '#4a2030', 'Паук в клетке', '/assets/illustrations/Cage_boy0.jpg'),
    cageBoy1: art('⚔️', '#ffb0b0', '#4a2030', 'Меч не открывает клетку', '/assets/illustrations/Cage_boy1.jpg'),
    cageBoy2: art('🗝️', '#ffe08a', '#6a4a16', 'Зубаир советует отмычки', '/assets/illustrations/Cage_boy2.jpg'),
    cageFree0: art('🕷️', '#ffb0b0', '#4a2030', 'Мустафо свободен', '/assets/illustrations/Cage_free0.jpg'),
    cageFree1: art('🕸️', '#e8eeff', '#2a3358', 'Паутина через обрыв', '/assets/illustrations/Cage_free1.jpg'),
    cageFree2: art('🗼', '#d5d8ea', '#3a4158', 'Герои у башни мага', '/assets/illustrations/Cage_free2.jpg'),
    cageFree3: art('🧗', '#d5d8ea', '#3a4158', 'Подъём к башне', '/assets/illustrations/Cage_free3.jpg'),
    mageTower0: art('🧙', '#b7f5ff', '#243058', 'В башне архимага', '/assets/illustrations/Mage_tower0.jpg'),
    mageTower1: art('🧙', '#b7f5ff', '#243058', 'Улугбек ничего не помнит', '/assets/illustrations/Mage_tower1.jpg'),
    mageTower2: art('💍', '#ffe7a8', '#4a3a86', 'Кольцо указывает на артефакт', '/assets/illustrations/Mage_tower2.jpg'),
    mageSaved0: art('⚛️', '#fff6cf', '#3d7eff', 'Артефакт починен', '/assets/illustrations/Mage_saved0.jpg'),
    mageSaved1: art('💫', '#ffe7a8', '#4a3a86', 'Память вернулась', '/assets/illustrations/Mage_saved1.jpg'),
    mageSaved2: art('🪄', '#fff1c2', '#c47b2b', 'Посох «Яхши»', '/assets/illustrations/Mage_saved2.jpg'),
    mageSaved3: art('✨', '#fff1c2', '#c47b2b', 'Магия возвращается', '/assets/illustrations/Mage_saved3.jpg'),
    mageSaved4: art('🏰', '#d5d8ea', '#3a4158', 'Город знаний спасён', '/assets/illustrations/Mage_saved4.jpg'),
    fog: art('🌫️', '#d5d8ea', '#3a4158', 'Туман страны знаний', '/assets/illustrations/Magic_city3.jpg'),
    rope: art('🪢', '#ffe7c2', '#5a4630', 'Тонкая верёвка', '/assets/illustrations/Magic_city6.jpg'),
    dungeon: art('🕷️', '#ffb0b0', '#4a2030', 'Темница', '/assets/illustrations/Cage_boy0.jpg'),
    web: art('🕸️', '#e8eeff', '#2a3358', 'Паутина через обрыв', '/assets/illustrations/Cage_free1.jpg'),
    sleepMage: art('🧙', '#b7f5ff', '#243058', 'В башне архимага', '/assets/illustrations/Mage_tower0.jpg'),
    proton: art('⚛️', '#fff6cf', '#3d7eff', 'Чинитель логики', '/assets/illustrations/Mage_saved0.jpg'),
    memory: art('💫', '#ffe7a8', '#4a3a86', 'Память вернулась', '/assets/illustrations/Mage_saved1.jpg'),
    staff: art('🪄', '#fff1c2', '#c47b2b', 'Посох «Яхши»', '/assets/illustrations/Mage_saved2.jpg'),
    finalBattle0: art('⚡', '#c9b6ff', '#2a1848', 'Армия миньонов идёт к замку Тьмы', '/assets/illustrations/Final_battle0.jpg'),
    finalBattle1: art('🏰', '#c9b6ff', '#2a1848', 'Дорога к Королевству Тьмы', '/assets/illustrations/Final_battle1.jpg'),
    finalBattleRide: art('🪽', '#c9b6ff', '#2a1848', 'Герои летят к Королевству Тьмы', '/assets/illustrations/Final_battle1.5.jpg'),
    finalBattle2: art('🏰', '#c9b6ff', '#2a1848', 'Королевство Тьмы', '/assets/illustrations/Final_battle2.jpg'),
    finalBattle3: art('⚔️', '#c9b6ff', '#2a1848', 'Герои у замка', '/assets/illustrations/Final_battle3.jpg'),
    finalBattle4: art('🦖', '#9fe8c8', '#1c3348', 'Азизходжа встаёт на защиту', '/assets/illustrations/Final_battle4.jpg'),
    finalBattle5: art('🛡️', '#ffe08a', '#8a3030', 'Битва начинается', '/assets/illustrations/Final_battle5.jpg'),
    finalBattle6: art('⚔️', '#ffe08a', '#8a3030', 'Герои против миньонов', '/assets/illustrations/Final_battle6.jpg'),
    finalBattle7: art('⚔️', '#ffe08a', '#8a3030', 'Герои окружены миньонами', '/assets/illustrations/Final_battle7.jpg'),
    finalBattle8: art('👑', '#ffe7a8', '#6d4ad4', 'Семья на холме', '/assets/illustrations/Final_battle8.jpg'),
    finalBattle9: art('🎺', '#ffd78a', '#6d2f86', 'Семья спешит на помощь', '/assets/illustrations/Final_battle9.jpg'),
    finalBattle10: art('🛡️', '#ffe08a', '#6d2f86', 'Армии семьи вступают в бой', '/assets/illustrations/Final_battle10.jpg'),
    finalBattle11: art('💛', '#fff1c2', '#e07aa8', 'Миньоны разбиты', '/assets/illustrations/Final_battle11.jpg'),
    finalBattle12: art('🐲', '#c9ecff', '#1c3348', 'Ледяной Дракон', '/assets/illustrations/Final_battle12.jpg'),
    finalBattle13: art('❄️', '#c9ecff', '#1c3348', 'Ледяное дыхание Дракона', '/assets/illustrations/Final_battle13.jpg'),
    finalBattle14: art('⚔️', '#fff1c2', '#c47b2b', 'Мехринур идёт к Дракону', '/assets/illustrations/Final_battle14.jpg'),
    finalBattle15: art('🪄', '#fff1c2', '#c47b2b', 'Мехринур против Дракона', '/assets/illustrations/Final_battle15.jpg'),
    finalBattle16: art('📣', '#ffe7a8', '#4a3a86', 'Герои болеют за Мехринур', '/assets/illustrations/Final_battle16.jpg'),
    finalBattle17: art('✨', '#fff1c2', '#c47b2b', 'Посох бьёт в Дракона', '/assets/illustrations/Final_battle17.jpg'),
    finalBattle18: art('💫', '#ffe7a8', '#4a3a86', 'Проклятие спадает', '/assets/illustrations/Final_battle18.jpg'),
    finalBattle19: art('🏰', '#ffd78a', '#6d2f86', 'Путь к замку', '/assets/illustrations/Final_battle19.jpg'),
    finalBattle20: art('👩', '#fff6e8', '#f2a1c4', 'Мама у ворот замка', '/assets/illustrations/Final_battle20.jpg'),
    finalBattle21: art('👩', '#fff6e8', '#f2a1c4', 'Мама снова с нами', '/assets/illustrations/Final_battle21.jpg'),
    savingPapa1: art('👩', '#fff6e8', '#f2a1c4', 'Мама встречает Мехринур', '/assets/illustrations/Saving_papa1.jpg'),
    savingPapa2: art('🤍', '#fff6e8', '#f2a1c4', 'Мама тянется к дочке', '/assets/illustrations/Saving_papa2.jpg'),
    savingPapa3: art('👩', '#fff6e8', '#f2a1c4', 'Мама говорит с Мехринур', '/assets/illustrations/Saving_papa3.jpg'),
    savingPapa4: art('🚪', '#fff6e8', '#c7e4ff', 'Мама указывает на замок', '/assets/illustrations/Saving_papa4.jpg'),
    savingPapa5: art('🏰', '#c7e4ff', '#243058', 'Мехринур бежит по залу замка', '/assets/illustrations/Saving_papa5.jpg'),
    savingPapa6: art('🗼', '#c7e4ff', '#243058', 'Лестница в башню', '/assets/illustrations/Saving_papa6.jpg'),
    savingPapa7: art('🚪', '#c7e4ff', '#243058', 'Дверь в покои Папы', '/assets/illustrations/Saving_papa7.jpg'),
    savingPapa8: art('🛏️', '#c7e4ff', '#243058', 'Папа спит в башне', '/assets/illustrations/Saving_papa8.jpg'),
    savingPapa9: art('🗼', '#c7e4ff', '#243058', 'Мехринур у постели Папы', '/assets/illustrations/Saving_papa9.jpg'),
    savingPapa10: art('⚔️', '#c7e4ff', '#243058', 'Мехринур снимает оружие', '/assets/illustrations/Saving_papa10.jpg'),
    savingPapa11: art('😢', '#c7e4ff', '#243058', 'Папа не просыпается', '/assets/illustrations/Saving_papa11.jpg'),
    savingPapa12: art('💛', '#ffd0ea', '#8a3060', 'Мехринур вспоминает сказку', '/assets/illustrations/Saving_papa12.jpg'),
    savingPapa13: art('💋', '#ffd0ea', '#8a3060', 'Поцелуй истинной любви', '/assets/illustrations/Saving_papa13.jpg'),
    savingPapa14: art('👸', '#ffd0ea', '#8a3060', 'Мехринур ждёт', '/assets/illustrations/Saving_papa14.jpg'),
    savingPapa15: art('🤍', '#ffd0ea', '#8a3060', 'Мехринур обнимает Папу', '/assets/illustrations/Saving_papa15.jpg'),
    savingPapa16: art('😊', '#ffe7a8', '#c47b2b', 'Папа просыпается', '/assets/illustrations/Saving_papa16.jpg'),
    savingPapa17: art('👑', '#ffe7a8', '#c47b2b', 'Папа поднимает Мехринур', '/assets/illustrations/Saving_papa17.jpg'),
    savingPapa18: art('🎉', '#ffe7a8', '#c47b2b', 'Папа кружит дочку', '/assets/illustrations/Saving_papa18.jpg'),
    savingPapa19: art('🌅', '#ffd78a', '#243058', 'Папа и Мехринур на балконе', '/assets/illustrations/Saving_papa19.jpg'),
    savingPapa20: art('🎆', '#ffd78a', '#243058', 'Рассвет над королевством', '/assets/illustrations/Saving_papa20.jpg'),
  },

  voices: {
    // TODO: Заменить на реальное фото / иллюстрацию / mp3
    papa_final_voice: null,
  },

  sfx: {
    // TODO: Заменить на реальное фото / иллюстрацию / mp3
    click: null,
    whoosh: null,
    bell: null,
    fanfare: null,
    harp: null,
    pop: null,
    nudge: null,
    magic: null,
    funny: null,
    sneeze: null,
    roar: null,
  },
};

const PAPA_LINE = 'Спасибо, дочка, что спасла меня... Ты самая лучшая Принцесса-Рыцарь королевства, я тебя очень люблю, ты мой настоящий Ангел во плоти и хранитель!';

export const COMICS = {
  c0: {
    kicker: 'Старт',
    frames: [
      {
        image: '/assets/illustrations/Prologue0.jpg',
        alt: 'Светлое царство в солнечный зимний день',
      },
    ],
  },
  c1: {
    kicker: 'Пролог',
    living: true,
    frames: [
      {
        image: '/assets/illustrations/Prologue0.jpg',
        alt: 'Светлое царство в солнечный зимний день',
        mood: 'warm',
        slot: 'high',
        lines: ['Давным-давно, в далёком светлом царстве…'],
      },
      {
        image: '/assets/illustrations/Prologue1.jpg',
        alt: 'Новогодний бал, вся семья вместе',
        mood: 'warm',
        slot: 'high',
        lines: ['На новогоднем балу Принцесса Мехринур и вся её семья танцуют и веселятся!'],
      },
      {
        image: '/assets/illustrations/Prologue2.jpg',
        alt: 'Замок, над которым сгущается буря',
        mood: 'storm',
        slot: 'low',
        lines: ['Как вдруг над королевством начали сгущаться тучи!'],
      },
      {
        image: '/assets/illustrations/Prologue3.jpg',
        alt: 'Молния бьёт в башню замка',
        mood: 'storm',
        slot: 'low',
        lines: ['Погода всё ухудшалась, и молния ударила по замку.'],
      },
      {
        image: '/assets/illustrations/Prologue4.jpg',
        alt: 'Семья смотрит на луч света в зале',
        mood: 'frost',
        slot: 'high',
        lines: ['В тот же самый момент появилось странное сияние.'],
      },
      {
        image: '/assets/illustrations/Prologue5.jpg',
        alt: 'Мама исчезает в морозном свете',
        mood: 'frost',
        slot: 'high',
        lines: ['Через миг сияние охватило Маму, а вихрь выбил окна и покрыл всё инеем и льдом.'],
      },
      {
        image: '/assets/illustrations/Prologue6.jpg',
        alt: 'Ледяной Дракон в зале',
        mood: 'ice',
        slot: 'mid',
        lines: ['«Но что это?!» — воскликнули герои, ведь над ними появился Ледяной Дракон.'],
      },
      {
        image: '/assets/illustrations/Prologue7.jpg',
        alt: 'Мехринур одна в зале, вокруг кружит ледяной вихрь',
        mood: 'ice',
        slot: 'high',
        lines: ['Все исчезли…'],
      },
      {
        image: '/assets/illustrations/Prologue8.jpg',
        alt: 'Мехринур одна в зале',
        mood: 'alone',
        slot: 'high',
        lines: ['Ужасный рёв пронзил замок…'],
      },
      {
        image: '/assets/illustrations/Prologue9.jpg',
        alt: 'Ледяной Дракон смотрит в окно замка',
        mood: 'window',
        slot: 'high',
        lines: ['Возле окна был огромный Дракон, который тут же взмыл в воздух.'],
      },
      {
        image: '/assets/illustrations/Prologue10.jpg',
        alt: 'В окне миньоны уводят Оракула',
        mood: 'window',
        slot: 'high',
        lines: ['После этого удивлённая Мехринур увидела, что миньоны уводят Тётю-Оракула Ферузу!'],
      },
      {
        image: '/assets/illustrations/Prologue11.jpg',
        alt: 'Мехринур у семейного сундука со снаряжением',
        mood: 'chest',
        slot: 'high',
        lines: ['Смелая Мехринур побежала к своему сундуку за снаряжением рыцаря и великим мечом "Бетастик", который Папа когда-то ей подарил.'],
        action: '🛡️ Использовать снаряжение! ⚔️',
      },
      {
        image: '/assets/illustrations/Prologue12.jpg',
        alt: 'Мехринур в доспехах с мечом',
        mood: 'ready',
        slot: 'high',
        lines: ['Она быстро переоделась, чтобы спасти свою Тётю.'],
      },
    ],
  },
  c2: {
    kicker: 'Пророчество',
    frames: [
      frame('oracle', 'Тётя-Оракул Феруза свободна! Она благодарит Мехринур и говорит: Папа в плену в Злом Королевстве.'),
      frame('relics', 'Чтобы снять проклятие и победить Дракона, нужны соратники и три артефакта. Древние доспехи — у Бабушки-Императрицы Мархабо. Кристаллы силы — у Архивариусов, в стране на Луне. Посох — у Дедушки-Архимага Улугбека.'),
      frame('flightGift', 'Феруза дарит Кольцо Света и зовёт ученика — Джедая Борийходжу. Она произносит: «Гузалим — Аммасини — Гузали!» — и дарит Мехринур силу летать невысоко над землёй.', {
        action: { label: '✨ Взлететь на магии Оракула!', sound: 'magic', effect: 'fly', then: 'scene' },
      }),
    ],
  },
  c3: {
    kicker: 'Богатое королевство',
    frames: [
      frame('wrath0', 'Похоже, Богатое Королевство в беде. Армия миньонов с троллями атакует его, и у золотых ворот плачет маленький житель.', { fx: 'boom' }),
      frame('wrath1', 'Герои подошли к воротам, и малыш начал рассказывать, что случилось.'),
      frame('wrath2', 'Не так давно Дракон напал на нас: он пленил Защитника Королевства, Великого Оборотня, в пещере.', { fx: 'ice' }),
      frame('siege', 'Мальчик привёл героев к той самой пещере и сказал: «Защитник Азизходжа внутри пещеры, пожалуйста, спасите его!»'),
      frame('caveApproach', 'Стоя у входа, в самой глубине пещеры они видят цепи и пленённого Защитника в окружении миньонов.'),
      frame('caveInside', 'Они подходят не спеша, чтобы в нужный момент напасть внезапно.', {
        action: { label: '⚔️ В бой! 🗡️', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c4: {
    kicker: 'Обвал',
    frames: [
      frame('collapse0', 'Но в момент, когда герои почти победили, миньоны взрывают бомбы.', {
        fx: 'boom',
      }),
      frame('collapse1', 'Пещера рушится, но Джедай-Борийходжа удерживает свод Силой и кричит: «Спасай Защитника!»', {
        fx: 'ice',
      }),
    ],
  },
  c5: {
    kicker: 'Пробуждение Оборотня',
    frames: [
      frame('collapse2', 'Азизходжа свободен! Но один из взрывов оглушил бравого Борийходжу, а свод всё ещё рушится.', {
        fx: 'sparkle',
      }),
      frame('collapse3', 'Героиня и Защитник бросаются в сторону Джедая, пытаясь спасти его. Но камни накрывают их всех…', { fx: 'boom' }),
      frame('collapse4', 'Пещера обрушилась. Под грудой камней тишина, и героев не видно.'),
      frame('collapse4', 'Неужели путешествие окончено?..', {
        action: { label: '🦍 Разбросать камни!', sound: 'magic', effect: 'rubble', then: 'frame' },
      }),
      frame('kong', 'Из-под камней встаёт огромный Кинг-Конг и держит на руках Мехринур и Борийходжу. Похоже, это Оборотень — Защитник Азизходжа!', {
        fx: 'beast',
      }),
      frame('defenderThanksKong', 'Кинг-Конг выносит героев к выходу и превращается обратно в человека.', { fx: 'human' }),
      frame('richGeneral1', 'Защитник Азизходжа благодарит героев за своё спасение, как к ним подходит Генерал Бахтиёр.', { fx: 'sparkle' }),
      frame('richGeneral2', 'Генерал восхитился силой наших героев и рассказал план действий: наша троица пойдёт в королевский дворец спасать Императрицу от ужасного Мага, а в это время он с войсками будет освобождать остальной город.'),
      frame('castleStand', 'Героев у замка встретили отряд миньонов, огромный Тролль и ужасный Тёмный Маг.', { fx: 'roar' }),
      frame('godzillaRise', 'Героиня сразу бросилась на Мага, Джедай взял на себя всех миньонов, а Защитник, превратившись в Годзиллу, сразился с Троллем.', {
        fx: 'beast',
      }),
      frame('godzilla', 'Началась ожесточённая битва!\nМаг, не справляясь, убегает в замок, а Мехринур бросается за ним в погоню.', { fx: 'boom' }),
      frame('mageFight', 'В тронном зале героиня Мехринур видит, как Тёмный Маг колдует и держит Императрицу в плену!\nСможет ли она справиться и победить?', { fx: 'magic' }),
    ],
  },
  c6: {
    kicker: 'Дар Императрицы',
    frames: [
      frame('mage', 'Похоже, всё!\nМаг повержен смекалкой, Императрица и королевство спасены, а соратники вбегают в тронный зал.', {
        fx: 'sparkle',
      }),
      frame('grannyThanks', 'Бабушка-Императрица Мархабо благодарит за все геройства нашу храбрую Мехринур.', {
        fx: 'sparkle',
      }),
      frame('grannyPegasus', 'Она дарует ей великих Пегасов — Кобальта и Юаня!', {
        fx: 'magic',
      }),
      frame('empress', 'Но это не всё! В дар ей преподносят великие доспехи «АвусиниВлачКизи». А ещё она обещает прийти в нужный час с огромным войском.', {
        fx: 'sparkle',
        action: { label: '🗺️ Отправиться в путь! ✨', sound: 'magic', effect: 'fly', then: 'frame' },
      }),
      frame('moonFlight', 'Пегасы Кобальт и Юань несут героев ввысь к Луне. Впереди Лунный Город Архивариусов!', { fx: 'fly' }),
      frame('moonCollect', 'Во время полёта с неба начали падать игрушки, и умная Мехринур говорит: «Кто бы ни выбросил игрушки, они могут ещё понадобиться».', {
        fx: 'sparkle',
        action: { label: '🧸 Собрать игрушки! ⭐', sound: 'magic', effect: 'fly', then: 'scene' },
      }),
    ],
  },
  c7: {
    kicker: 'Ледяная Луна',
    frames: [
      frame('moonArrive', 'Герои прилетают на Луну. Но всё, что они видят, — это замёрзший Лунный Город и Древняя Ёлка, вокруг которой миньоны жгут костёр.', { fx: 'ice' }),
      frame('moonCaptives', 'У Древней Ёлки сидят связанные Архивариусы. Огр сторожит пленников, а Генерал Заяц держит необычную звезду.', { fx: 'ice' }),
      frame('moonStand', 'Герои подходят ближе, пленники кричат: «Дракон напал на нас, выбросил игрушки с ёлки и убрал звезду. Без них Лунный Город навсегда заледенеет — пожалуйста, спасите!»', { fx: 'ice' }),
      frame('moonKong', 'Вражеские миньоны и наши герои достают оружие, а Защитник превратился в Кинг-Конга!\nПора спасать Лунный Город.', {
        fx: 'beast',
      }),
      frame('moonBattle', 'Героиня скрещивает мечи с Генералом Зайцем, Кинг-Конг берёт на себя Огра, а Джедай сражается с отрядом миньонов.', { fx: 'boom' }),
      frame('moonWin', 'Исход боя решился очень быстро: злодеи повержены, и Генерал Заяц сдаётся!', {
        fx: 'sparkle',
      }),
      frame('moonStar', 'Но подождите — похоже, это была хитрость! Генерал Заяц показывает звезду и дразнит героев. Пленники кричат: «Спасите звезду, без неё Лунный Город не растопить!»', {
        fx: 'magic',
      }),
      frame('moonChase', 'Мехринур бросается в погоню. Заяц уносит Звезду всё дальше!', {
        fx: 'fly',
        action: { label: '🐰 Поймать Генерала Зайца!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c8: {
    kicker: 'Тайна Ёлки',
    frames: [
      frame('starSaved1', 'Мехринур спасла звезду!\nНо Архивариусы говорят, что одной звезды мало и без игрушек её силу не активировать, чтобы растопить Лунный Город.', {
        fx: 'sparkle',
      }),
      frame('starSaved2', 'Как же хорошо, что наша героиня предусмотрительно собрала все выброшенные игрушки.', {
        fx: 'sparkle',
        action: { label: '🎄 Нарядить Ёлку!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c9: {
    kicker: 'Архивариусы',
    frames: [
      frame('moonSaved0', 'Ёлка наряжена! Игрушки работают как передатчики, а звезда начинает впитывать энергию Ёлки и Солнца.', { fx: 'flash' }),
      frame('moonSaved1', 'Она вспыхивает и излучает всю энергию в сторону города.', {
        fx: 'magic',
      }),
      frame('moonSaved2', 'Тепла всё больше — Лунный Город согрелся, снег и лёд полностью растаяли, и все спасены!', {
        fx: 'sparkle',
      }),
      frame('moonSaved3', 'Архивариусы Бабушка Зульфия и Тётя Мунира благодарят Мехринур за спасение Лунного Города и просят взять с собой их юного помощника Зубаира — он хоть и мал, но смышлёный.', {
        fx: 'sparkle',
      }),
      frame('moonSaved4', 'Также они дарят кристаллы силы — «Термезий» и «Тандырий». Они говорят, что придут к ней на помощь в нужный час!', {
        fx: 'magic',
        action: { label: '🗺️ Отправиться в путь! ✨', sound: 'magic', effect: 'fly', then: 'scene' },
      }),
    ],
  },
  c9b: {
    kicker: 'Королевство знаний',
    frames: [
      frame('magicCity0', 'Пегасы несут героев в Страну Магии, но впереди виднеется город, укутанный странным туманом: чем ближе, тем он гуще.\nКак вдруг…'),
      frame('magicCity1', 'Пегасы резко теряют силы и начинают снижаться!', { fx: 'hit' }),
      frame('magicCity2', 'Скорость всё выше — они уже совсем без сил. Герои едва держатся в повозке.', { fx: 'hit' }),
      frame('magicCity3', 'Удар был серьёзным. Наши герои не пострадали, в отличие от Пегасов. Что же это такое?..', { fx: 'boom' }),
      frame('magicCity4', 'Навстречу выходит девочка-маг. Она объясняет, что ужасный Дракон прилетал не так давно и после появился туман, который подавляет любую магию.'),
      frame('magicCity5', 'Вдали виднеется башня магов, но Верховный Маг не отвечает. Без магии вход в башню не появится, а силы братьев молчат…'),
      frame('magicCity6', 'Девочка-маг говорит: за обрывом в замке томится Человек-Паук — возможно, он может им помочь. Но к нему ведёт тонкая верёвка, и пройти может только ловкая Мехринур.'),
    ],
  },
  c9c: {
    kicker: 'Трос',
    frames: [
      frame('balanceWalk', 'Зубаир вызывается помочь: он хватается за спину нашей героини, и вместе они проходят обрыв.'),
    ],
  },
  c10: {
    kicker: 'Человек-Паук',
    frames: [
      frame('cageBoy0', 'Внутри герои находят пленённого Человека-Паука, который представляется как Мустафо.\nОн рад видеть героев, ибо сидит в клетке с тех пор, как Дракон прилетел и миньоны пленили его.'),
      frame('cageBoy1', 'Мехринур бьёт мечом по клетке, но она не поддаётся!', { fx: 'hit' }),
      frame('cageBoy2', 'Зубаир смекает: клетку не сломать силой. Мехринур может открыть замок отмычками.', {
        action: { label: '🗝️ Открыть замок отмычками!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c10b: {
    kicker: 'Человек-Паук',
    frames: [
      frame('cageFree0', 'Клетка открыта! Мустафо благодарит Мехринур и обещает помочь ей в её странствиях.', {
        fx: 'sparkle',
      }),
      frame('cageFree1', 'Поскольку Человек-Паук скорее мутант, чем маг, он без проблем использует паутину и создаёт мост на другую сторону.', {
        fx: 'magic',
      }),
      frame('cageFree2', 'Герои подходят к башне магов. Как и говорила девочка, двери нет и не будет, ведь магия исчезла.'),
      frame('cageFree3', 'Единственный путь — через балкон на самом верху.', { fx: 'fly' }),
    ],
  },
  c10c: {
    kicker: 'Башня архимага',
    frames: [
      frame('mageTower0', 'Герои входят в башню и видят растерянного Верховного Мага — Дедушку Улугбека.'),
      frame('mageTower1', 'Мехринур расспрашивает Дедушку о случившемся, но тщетно. У него амнезия — он ничего не помнит, а герои без понятия, что же делать.\nКак вдруг…'),
      frame('mageTower2', 'Кольцо Света вспыхивает и указывает на разбитый артефакт.', {
        fx: 'flash',
        action: { label: '⚛️ Починить артефакт!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c11: {
    kicker: 'Посох «Яхши»',
    frames: [
      frame('mageSaved0', 'Артефакт снова цел! Кольца закружились, и свет вернулся. Вихрь энергии наполнил комнату.', { fx: 'flash' }),
      frame('mageSaved1', 'Похоже, память вернулась к Дедушке Улугбеку! Дракон заставил его наслать туман и стёр ему память. Этот артефакт - "КимиКизиси" - вернул всё на свои места.', {
        fx: 'sparkle',
      }),
      frame('mageSaved2', 'Дедушка благодарит Мехринур и дарит древний Посох «Яхши» — Посох Добра и Могущества:\n«Твой Папа был одним из тех, кто создал его. Он поможет тебе в самый трудный час — ты сможешь пробудить его силу словами, которые Папа всегда тебе говорил».', {
        fx: 'magic',
      }),
      frame('mageSaved3', '«А теперь пора всё исправить!» — Верховный Маг поднимает свой посох и произносит заклинание: «ДедасиниКизиси — ДедасиниКизиси!» Магия возвращается!', {
        fx: 'magic',
      }),
      frame('mageSaved4', 'Туман, окутывавший Страну Магии, развеялся. А вместе с ним энергия невиданной мощи вернула всем магию и вылечила Пегасов. Время для последнего броска!', {
        fx: 'sparkle',
        action: { label: '🗺️ Отправиться в путь! ✨', sound: 'magic', effect: 'fly', then: 'scene' },
      }),
    ],
  },
  c11b: {
    kicker: 'Королевство Тьмы',
    frames: [
      frame('finalBattle0', 'Впереди Королевство Тьмы, в окружении снежных гор, молний и гроз.', {
        fx: 'ice',
      }),
      frame('finalBattle1', 'Огромная армия миньонов тянется и идёт прямо к замку ужасного Ледяного Дракона.', { fx: 'ice' }),
      frame('finalBattleRide', 'А вот и Пегасы несут Мехринур и братьев прямо к подножию замка.', { fx: 'fly' }),
      frame('finalBattle2', 'Герои подходят вплотную и оценивают армию врага.', { fx: 'roar' }),
      frame('finalBattle3', 'Они смотрят и понимают: врагов слишком много, но отступать нельзя!', { fx: 'hit' }),
      frame('finalBattle4', 'Наши герои готовы к последнему противостоянию!', {
        fx: 'beast',
      }),
      frame('finalBattle5', 'Битва начинается! Миньоны окружают героев, а Мехринур использует свои артефакты.', {
        action: { label: '⚡ Поднять артефакты и отразить атаку!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c12: {
    kicker: 'Великая подмога',
    frames: [
      frame('finalBattle6', 'Артефакты помогают! Мехринур и братья сражаются с миньонами, побеждая многих из них.', {
        fx: 'magic',
      }),
      frame('finalBattle7', 'Но их слишком много, и силы наших героев на исходе.\nКак вдруг…', {
        fx: 'boom',
      }),
      frame('finalBattle8', 'На холме появляется подмога — вся её семья!', {
        fx: 'sparkle',
      }),
      frame('finalBattle9', 'А за ними — огромная армия!', {
        fx: 'sparkle',
      }),
      frame('finalBattle10', 'Армии вступают в ожесточённый бой друг с другом!', {
        fx: 'boom',
      }),
      frame('finalBattle11', 'Большая часть миньонов разбита — оставшиеся отступают, куда только глаза глядят!', {
        fx: 'sparkle',
      }),
      frame('finalBattle12', 'Но вдруг огромный Ледяной Дракон появляется из замка!', {
        fx: 'ice',
      }),
      frame('finalBattle13', 'Дракон нападает на героев, мощным дыханием сносит их всех, и только Мехринур находит в себе силы биться дальше!', {
        fx: 'ice',
      }),
      frame('finalBattle14', 'Ей удаётся отогнать Дракона ближе к замку и подойти вплотную.', { fx: 'ice' }),
      frame('finalBattle15', 'Дракон обрушивает всю свою мощь на Мехринур. Но та, используя Посох «Яхши» и поддержку близких, не отступает!', { fx: 'magic' }),
      frame('finalBattle16', 'Вся семья болеет за Мехринур и поддерживает её — энергия переполняет героиню, готовая высвободиться!', {
        fx: 'sparkle',
        action: { label: '✨ Высвободить энергию, сказав заветные слова Папы! ⚡', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c13: {
    kicker: 'Гранд-финал',
    frames: [
      frame('finalBattle17', 'Мехринур высвобождает всю свою энергию через посох, и золотой луч бьёт в Дракона!', { fx: 'flash' }),
      frame('finalBattle18', 'Дракон вспыхивает золотым светом и начинает исчезать!', {
        fx: 'magic',
      }),
      frame('finalBattle19', 'Происходит вспышка, всё окутывает дымом — Дракона не видно…', {
        fx: 'sparkle',
      }),
      frame('finalBattle20', 'Мехринур подходит ближе и видит женскую фигуру в дыму!', {
        fx: 'sparkle',
      }),
      frame('finalBattle21', 'Дым развеялся, и стало ясно: это же Мама!', { fx: 'flash' }),
      frame('savingPapa1', 'Мама подошла к дочке и объяснила, что на ней было древнее родовое проклятие, которое она больше не могла сдерживать во время бала.', { fx: 'heart' }),
      frame('savingPapa2', 'Она попросила прощения за все беды и отметила, что именно Мехринур окончательно разрушила чары!', { fx: 'sparkle' }),
      frame('savingPapa3', 'Мама поблагодарила Мехринур за все её старания и за спасение её самой и всего мира.', { fx: 'heart' }),
      frame('savingPapa4', 'Она указала на двери замка: «Беги к Папе, он ждёт тебя на вершине башни».', {
        action: { label: '🏃‍♀️ Бежать к Папе! 🏰', sound: 'magic', effect: 'fly', then: 'frame' },
      }),
      frame('savingPapa5', 'Мехринур сломя голову помчалась в замок, пересекая большой зал…', { fx: 'fly' }),
      frame('savingPapa6', 'Пробегая пролёты вверх по лестнице к самой высокой башне…', { fx: 'fly' }),
      frame('savingPapa7', 'Она уже совсем близко и видит последнюю дверь…', { fx: 'sparkle' }),
      frame('savingPapa8', 'Мехринур вбегает в комнату и видит его…'),
      frame('savingPapa9', 'Папа лежит на кровати и спит…'),
      frame('savingPapa10', 'Мехринур на радостях начинает кричать и будить Папу, но…'),
      frame('savingPapa11', 'Он не просыпается, как бы сильно она его ни звала…'),
      frame('savingPapa12', 'Тогда Мехринур вспоминает сказку о поцелуе истинной любви.', {
        action: { label: '❤️ Поцеловать Папу, чтобы разбудить! ❤️', sound: 'harp', effect: 'kiss', then: 'frame' },
      }),
      frame('savingPapa13', '', { fx: 'heart' }),
      frame('savingPapa14', 'Она смотрит на Папу и ждёт. Когда же он проснётся?', { fx: 'heart' }),
      frame('savingPapa15', 'Мехринур закрывает глаза и прижимается к Папе.\nКак вдруг…', { fx: 'heart' }),
      frame('savingPapa16', 'Папа открывает глаза и с улыбкой говорит:\n«Спасибо, дочка, что спасла меня и нас всех… Ты самая лучшая Принцесса-Рыцарь Королевства! Я тебя очень сильно люблю, ты мой настоящий хранитель — Ангел во плоти!»', {
        voice: PAPA_LINE,
        voiceFile: 'papa_final_voice',
        fx: 'sparkle',
      }),
      frame('savingPapa17', 'Папа встаёт, поднимая Мехринур высоко над головой.', {
        fx: 'sparkle',
      }),
      frame('savingPapa18', 'Он кружит дочку, и оба смеются от счастья!', { fx: 'sparkle' }),
      frame('savingPapa19', 'Папа выносит Мехринур на балкон, и вместе они смотрят на рассвет над Королевством.', {
        fx: 'fireworks',
      }),
      frame('savingPapa20', 'Папа желает, чтобы у неё всегда всё было хорошо, было множество друзей и интересных приключений: «Люблю тебя, дочка, и всегда буду любить!»', {
        fx: 'fireworks',
        replay: true,
      }),
      frame('savingPapa20', '', {
        fx: 'fireworks',
        menu: true,
      }),
    ],
  },
};

export const FLOW = [
  { id: 'c0', kind: 'comic', act: 'Акт 1', title: 'Начало' },
  { id: 'c1', kind: 'comic', act: 'Акт 1', title: 'Пролог. Старт' },
  { id: 'f1', kind: 'comic', act: 'Акт 1', title: 'Лес. Феруза в плену' },
  { id: 'g1', kind: 'game', act: 'Акт 1', title: 'Игра 1. Спасти Оракула' },
  { id: 'c2', kind: 'comic', act: 'Акт 1', title: 'Пророчество. Путь' },
  { id: 'g2', kind: 'game', act: 'Акт 1', title: 'Игра 2. Полёт над землёй' },
  { id: 'c3', kind: 'comic', act: 'Акт 2', title: 'Комикс 3. Осада и пещера' },
  { id: 'g3', kind: 'game', act: 'Акт 2', title: 'Игра 3. Бой в пещере' },
  { id: 'c4', kind: 'comic', act: 'Акт 2', title: 'Комикс 4. Обвал' },
  { id: 'g4', kind: 'game', act: 'Акт 2', title: 'Игра 4. Разорвать цепи' },
  { id: 'c5', kind: 'comic', act: 'Акт 2', title: 'Комикс 5. Пробуждение Оборотня' },
  { id: 'g5', kind: 'game', act: 'Акт 2', title: 'Игра 5. Загадка Мага' },
  { id: 'c6', kind: 'comic', act: 'Акт 2', title: 'Комикс 6. Дар Императрицы' },
  { id: 'g6', kind: 'game', act: 'Акт 3', title: 'Игра 6. Полёт на Луну' },
  { id: 'c7', kind: 'comic', act: 'Акт 3', title: 'Комикс 7. Ледяная Луна' },
  { id: 'g7', kind: 'game', act: 'Акт 3', title: 'Игра 7. Генерал Заяц' },
  { id: 'c8', kind: 'comic', act: 'Акт 3', title: 'Комикс 8. Тайна Ёлки' },
  { id: 'g8', kind: 'game', act: 'Акт 3', title: 'Игра 8. Лунная Ёлка' },
  { id: 'c9', kind: 'comic', act: 'Акт 3', title: 'Комикс 9. Архивариусы' },
  { id: 'c9b', kind: 'comic', act: 'Акт 4', title: 'Комикс. Королевство знаний' },
  { id: 'c9c', kind: 'comic', act: 'Акт 4', title: 'Трос. Мехринур' },
  { id: 'c10', kind: 'comic', act: 'Акт 4', title: 'Комикс 10. Человек-Паук' },
  { id: 'g9b', kind: 'game', act: 'Акт 4', title: 'Игра. Отмычки' },
  { id: 'c10b', kind: 'comic', act: 'Акт 4', title: 'Комикс. Паук свободен' },
  { id: 'c10c', kind: 'comic', act: 'Акт 4', title: 'Комикс. Башня архимага' },
  { id: 'g10', kind: 'game', act: 'Акт 4', title: 'Игра 10. Почини артефакт' },
  { id: 'c11', kind: 'comic', act: 'Акт 4', title: 'Комикс 11. Посох «Яхши»' },
  { id: 'c11b', kind: 'comic', act: 'Акт 5', title: 'Комикс. Королевство Тьмы' },
  { id: 'g11', kind: 'game', act: 'Акт 5', title: 'Игра 11. Заряди артефакты' },
  { id: 'c12', kind: 'comic', act: 'Акт 5', title: 'Комикс 12. Дракон' },
  { id: 'g12', kind: 'game', act: 'Акт 5', title: 'Игра 12. Заветные слова' },
  { id: 'c13', kind: 'comic', act: 'Акт 5', title: 'Комикс 13. Финал' },
];

export const CHAPTERS = [
  {
    act: 'Акт 1. Светлое царство',
    items: [
      { num: 1, title: 'Новогодний бал', from: 1, to: 2 },
      { num: 2, title: 'Ледяной дракон', from: 3, to: 13 },
      { num: 3, title: 'Феруза в плену', from: 14, to: 14 },
      { trial: true, title: 'Спасти Оракула', from: 15, to: 15 },
      { num: 4, title: 'Пророчество Оракула', from: 16, to: 24 },
      { trial: true, title: 'Полёт над землёй', from: 25, to: 25 },
    ],
  },
  {
    act: 'Акт 2. Богатое королевство',
    items: [
      { num: 5, title: 'Осада золотых ворот', from: 26, to: 28 },
      { num: 6, title: 'Пещера Защитника', from: 29, to: 31 },
      { trial: true, title: 'Бой в пещере', from: 32, to: 32 },
      { num: 7, title: 'Обвал', from: 33, to: 34 },
      { trial: true, title: 'Разорвать цепи', from: 35, to: 35 },
      { num: 8, title: 'Пробуждение Оборотня', from: 36, to: 43 },
      { num: 9, title: 'Замок и Тёмный Маг', from: 44, to: 47 },
      { trial: true, title: 'Загадка Мага', from: 48, to: 48 },
      { num: 10, title: 'Дар Императрицы', from: 49, to: 52 },
    ],
  },
  {
    act: 'Акт 3. Лунный город',
    items: [
      { num: 11, title: 'Полёт на Луну', from: 53, to: 54 },
      { trial: true, title: 'Собрать игрушки', from: 55, to: 55 },
      { num: 12, title: 'Ледяная Луна', from: 56, to: 63 },
      { trial: true, title: 'Генерал Заяц', from: 64, to: 64 },
      { num: 13, title: 'Тайна ёлки', from: 65, to: 66 },
      { trial: true, title: 'Нарядить ёлку', from: 67, to: 67 },
      { num: 14, title: 'Кристаллы Архивариусов', from: 68, to: 72 },
    ],
  },
  {
    act: 'Акт 4. Страна Магии',
    items: [
      { num: 15, title: 'Город в тумане', from: 73, to: 79 },
      { num: 16, title: 'Тропа над обрывом', from: 80, to: 80 },
      { num: 17, title: 'Человек-Паук Мустафо', from: 81, to: 83 },
      { trial: true, title: 'Открыть клетку', from: 84, to: 84 },
      { num: 18, title: 'Мост к башне', from: 85, to: 88 },
      { num: 19, title: 'Башня архимага', from: 89, to: 91 },
      { trial: true, title: 'Починить артефакт', from: 92, to: 92 },
      { num: 20, title: 'Посох «Яхши»', from: 93, to: 97 },
    ],
  },
  {
    act: 'Акт 5. Королевство Тьмы',
    items: [
      { num: 21, title: 'У врат Тьмы', from: 98, to: 104 },
      { trial: true, title: 'Сила артефактов', from: 105, to: 105 },
      { num: 22, title: 'Великая подмога', from: 106, to: 111 },
      { num: 23, title: 'Ледяной дракон', from: 112, to: 116 },
      { trial: true, title: 'Заветные слова Папы', from: 117, to: 117 },
      { num: 24, title: 'Мама свободна', from: 118, to: 126 },
      { num: 25, title: 'Папа просыпается', from: 127, to: 143 },
    ],
  },
];

const ORDER = FLOW.map((item) => item.id);

const FIRST_SEEN = {
  mehrinur: 'c1',
  mama: 'c1',
  papa: 'c1',
  feruza: 'c1',
  boriykhoja: 'c2',
  azizkhoja: 'c3',
  marhabo: 'c6',
  zubair: 'c7',
  zulfiya: 'c9',
  munira: 'c9',
  mustafo: 'c10',
  ulugbek: 'c9b',
};

export function sceneIndex(id) {
  return ORDER.indexOf(id);
}

export function nextId(id) {
  const index = sceneIndex(id);
  if (index < 0 || index >= ORDER.length - 1) return 'c1';
  return ORDER[index + 1];
}

export function seenBefore(id) {
  const index = sceneIndex(id);
  return Object.entries(FIRST_SEEN)
    .filter(([, at]) => sceneIndex(at) < index)
    .map(([who]) => who);
}

export function getCharacter(id) {
  return ASSETS_CONFIG.characters[id];
}
