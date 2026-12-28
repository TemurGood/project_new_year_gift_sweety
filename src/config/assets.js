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
    defenderThanks: art('🛡️', '#d7f5c8', '#2f6a38', 'Защитник благодарит героев', '/assets/illustrations/Defender_thanks_heroes.jpg'),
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
  c1: {
    kicker: 'Пролог',
    living: true,
    frames: [
      {
        image: '/assets/illustrations/Prologue0.jpg',
        alt: 'Светлое царство в солнечный зимний день',
        mood: 'warm',
        slot: 'high',
        lines: ['В далёком светлом царстве...'],
      },
      {
        image: '/assets/illustrations/Prologue1.jpg',
        alt: 'Новогодний бал, вся семья вместе',
        mood: 'warm',
        slot: 'high',
        lines: ['Но на новогоднем балу вся семья рядом и веселится!'],
      },
      {
        image: '/assets/illustrations/Prologue2.jpg',
        alt: 'Замок, над которым сгущается буря',
        mood: 'storm',
        slot: 'low',
        lines: ['Вдруг сгустились тучи'],
      },
      {
        image: '/assets/illustrations/Prologue3.jpg',
        alt: 'Молния бьёт в башню замка',
        mood: 'storm',
        slot: 'low',
        lines: [],
      },
      {
        image: '/assets/illustrations/Prologue4.jpg',
        alt: 'Семья смотрит на луч света в зале',
        mood: 'frost',
        slot: 'high',
        lines: [],
      },
      {
        image: '/assets/illustrations/Prologue5.jpg',
        alt: 'Мама исчезает в морозном свете',
        mood: 'frost',
        slot: 'high',
        lines: ['Ой! Вдруг подул холод...', 'Куда исчезла Мама?!'],
      },
      {
        image: '/assets/illustrations/Prologue6.jpg',
        alt: 'Ледяной Дракон в зале',
        mood: 'ice',
        slot: 'mid',
        lines: ['Ледяной Дракон!', 'Всё вокруг покрылось инеем и льдом!'],
      },
      {
        image: '/assets/illustrations/Prologue7.jpg',
        alt: 'Мехринур одна в зале, вокруг кружит ледяной вихрь',
        mood: 'ice',
        slot: 'high',
        lines: [],
      },
      {
        image: '/assets/illustrations/Prologue8.jpg',
        alt: 'Мехринур одна в зале',
        mood: 'alone',
        slot: 'high',
        lines: ['Все пропали...', 'Осталась только смелая Мехринур.'],
      },
      {
        image: '/assets/illustrations/Prologue9.jpg',
        alt: 'Ледяной Дракон смотрит в окно замка',
        mood: 'window',
        slot: 'high',
        lines: [],
      },
      {
        image: '/assets/illustrations/Prologue10.jpg',
        alt: 'В окне миньоны уводят Оракула',
        mood: 'window',
        slot: 'high',
        lines: ['Смотри в окно! Миньоны уводят Тётю-Оракула Ферузу!'],
      },
      {
        image: '/assets/illustrations/Prologue11.jpg',
        alt: 'Мехринур у семейного сундука со снаряжением',
        mood: 'chest',
        slot: 'high',
        lines: ['Мехринур пошла к семейному сундуку за снаряжением и мечом Папы'],
      },
      {
        image: '/assets/illustrations/Prologue12.jpg',
        alt: 'Мехринур в доспехах с мечом',
        mood: 'ready',
        slot: 'high',
        lines: ['Мехринур готова!'],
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
      frame('wrath0', 'Богатое королевство в беде. У золотых ворот плачет маленький житель, а на холме миньоны и огромный Тролль.'),
      frame('wrath1', 'Мехринур и Джедай Борийходжа прилетают к воротам. Малыш показывает на замок: королевство атакуют!'),
      frame('wrath2', 'Герои готовы. Мечи в руках, ворота открыты — пора спасать Богатое королевство.'),
      frame('siege', 'Огромный Тролль с дубиной стоит на мосту. Маленький житель шепчет: Защитник королевства, Азизходжа, в цепях — в пещере.'),
      frame('caveApproach', 'Мехринур и Борийходжа подходят ближе. В глубине пещеры видны цепи, миньоны и пленённый рыцарь.'),
      frame('caveInside', 'В пещере Азизходжа в цепях. Вокруг миньоны и два архиминьона-камикадзе с фейерверками.'),
    ],
  },
  c4: {
    kicker: 'Обвал',
    frames: [
      frame('collapse0', 'Первый камикадзе взрывается! Пещера рушится, а герои сражаются с миньонами.', {
        fx: 'boom',
      }),
      frame('collapse1', 'Джедай Борийходжа удерживает свод Силой и кричит: «Спасай Защитника!»', {
        fx: 'ice',
      }),
    ],
  },
  c5: {
    kicker: 'Пробуждение Оборотня',
    frames: [
      frame('collapse2', 'Азизходжа свободен! Но Борийходжа без сил лежит на льду, а свод всё ещё рушится.', {
        fx: 'sparkle',
      }),
      frame('collapse3', 'Защитник встаёт на колено со щитом и закрывает Мехринур. Камни падают всё ближе.'),
      frame('collapse4', 'Пещера обрушилась. Под грудой камней тишина, и героев не видно.'),
      frame('collapse4', 'Неужели путешествие окончено?..', {
        action: { label: '🦍 Разбросать камни!', sound: 'magic', effect: 'rubble', then: 'frame' },
      }),
      frame('kong', 'Из-под камней встаёт огромный Кинг-Конг и держит на руках Мехринур и Борийходжу. Похоже это Оборотень Защитник Азизходжа!', {
        fx: 'beast',
      }),
      frame('defenderThanksKong', 'Он благодарит за спасение и зовёт спасать королевство и Бабушку.'),
      frame('defenderThanks', 'Азизходжа снова становится рыцарем. Герои спешат к замку!', {
        fx: 'human',
      }),
      frame('richGeneral1', 'К героям подходит генерал Богатого королевства.'),
      frame('richGeneral2', 'Он говорит: «Я соберу войско и спасу жителей. А вы идите и спасите Императрицу!»'),
      frame('castleStand', 'У замка огромный Тролль. Джедай сдерживает миньонов: «Иди дальше, спаси Бабушку-Императрицу!»'),
      frame('godzillaRise', 'Азизходжа превращается в Годзиллу!', {
        fx: 'beast',
      }),
      frame('godzilla', 'Годзилла бьётся с Троллем! Джедай сдерживает миньонов, а Мехринур вбегает в замок.'),
      frame('mageFight', 'Мехринур вбегает в тронный зал и видит: Главный Маг держит Императрицу в плену!'),
    ],
  },
  c6: {
    kicker: 'Дар Императрицы',
    frames: [
      frame('mage', 'Маг повержен! Императрица спасена, а соратники вбегают в тронный зал.', {
        fx: 'sparkle',
      }),
      frame('grannyThanks', 'Бабушка-Императрица Мархабо благодарит за спасение королевства.', {
        fx: 'sparkle',
      }),
      frame('grannyPegasus', 'Она дарит великих Пегасов — Кобальта и Юаня.', {
        fx: 'magic',
      }),
      frame('empress', 'Она дарит великие доспехи «АвусиниВлачьКизи». Она обещает прийти в нужный час с огромными войсками.', {
        fx: 'sparkle',
      }),
      frame('moonFlight', 'Пегасы Кобальт и Юань несут героев к Луне. Впереди Ледяное королевство Архивариусов!', {
        action: { label: 'Собрать игрушки', sound: 'magic', effect: 'fly', then: 'scene' },
      }),
    ],
  },
  c7: {
    kicker: 'Ледяная Луна',
    frames: [
      frame('moonArrive', 'Герои прилетают на Луну. Впереди ледяной город, а у Ёлки миньоны жгут костёр.'),
      frame('moonCaptives', 'У древней Ёлки связаны Архивариусы. Огр сторожит пленников, а Разбойник Зубаир держит Звезду.'),
      frame('moonStand', 'Мехринур, Борийходжа и Азизходжа подходят ближе. Миньоны и Генерал Заяц готовы к бою!'),
      frame('moonKong', 'Азизходжа превращается в огромную гориллу! Пора спасать Архивариусов и Звезду.', {
        fx: 'beast',
      }),
      frame('moonBattle', 'Горилла бьётся с Огром. Мехринур идёт к Генералу Зайцу, а Зубаир сражается с миньонами.'),
      frame('moonWin', 'Огр и миньоны повержены! Генерал Заяц убегает со Звездой.', {
        fx: 'sparkle',
      }),
      frame('moonStar', 'Заяц поднимает Звезду и дразнит героев. Её нельзя упустить!', {
        fx: 'magic',
      }),
      frame('moonChase', 'Мехринур бросается в погоню. Заяц уносит Звезду всё дальше!', {
        action: { label: '🐰 Поймать Генерала Зайца!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c8: {
    kicker: 'Тайна Ёлки',
    frames: [
      frame('starSaved1', 'Мехринур спасла Звезду! Зубаир говорит: одной Звезды мало.', {
        fx: 'sparkle',
      }),
      frame('starSaved2', 'Без игрушек Звезда не сможет активировать энергию Ёлки, чтобы растопить город.', {
        action: { label: '🎄 Нарядить Ёлку!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c9: {
    kicker: 'Архивариусы',
    frames: [
      frame('moonSaved0', 'Ёлка наряжена! Звезда загорается на макушке.', { fx: 'flash' }),
      frame('moonSaved1', 'Звезда вспыхивает и будит энергию Ёлки. Лёд у корней начинает таять.', {
        fx: 'magic',
      }),
      frame('moonSaved2', 'Тепло расходится по Луне. Снег сходит с ветвей, и земля просыпается.', {
        fx: 'sparkle',
      }),
      frame('moonSaved3', 'Город растаял! Бабушка-Архивариус Зульфия и Тётя-Архивариус Мунира благодарят Мехринур и обещают прийти на помощь.', {
        fx: 'sparkle',
      }),
      frame('moonSaved4', 'Они дарят кристаллы силы — «Термезий» и «Тандырий». Все поздравляют Мехринур! Лунное царство спасено.', {
        fx: 'magic',
      }),
    ],
  },
  c9b: {
    kicker: 'Королевство знаний',
    frames: [
      frame('magicCity0', 'Пегасы несут героев к Королевству знаний и магии. Впереди город, укрытый туманом.'),
      frame('magicCity1', 'Над городом туман густеет. Пегасы теряют силу и снижаются!'),
      frame('magicCity2', 'Пегасы падают на улицы туманного города. Герои едва держатся в повозке.'),
      frame('magicCity3', 'Герои на земле. Пегасы без сил, а башня мага скрыта туманом.'),
      frame('magicCity4', 'Навстречу выходит девочка-маг. Она объясняет: туман гасит любую магию, и в городе всё замерло.'),
      frame('magicCity5', 'В тумане видна башня Дедушки-Архимага Улугбека. Дверь исчезла, силы братьев молчат.'),
      frame('magicCity6', 'Девочка-маг говорит: за обрывом в замке томится Человек-Паук. К нему ведёт тонкая верёвка, и пройти может только лёгкая Мехринур.'),
    ],
  },
  c9c: {
    kicker: 'Трос',
    frames: [
      frame('balanceWalk', 'Только храбрая Мехринур способна держать баланс и пройти по тросу.'),
    ],
  },
  c10: {
    kicker: 'Человек-Паук',
    frames: [
      frame('cageBoy0', 'Мехринур находит Человека-Паука Мустафо в клетке. Рядом Зубаир с планом замка.'),
      frame('cageBoy1', 'Мехринур бьёт мечом по клетке, но замок не поддаётся!'),
      frame('cageBoy2', 'Зубаир смекает: клетку не сломать силой. Мехринур может открыть замок отмычками.', {
        action: { label: '🗝️ Открыть замок отмычками!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c10b: {
    kicker: 'Человек-Паук',
    frames: [
      frame('cageFree0', 'Клетка открыта! Мустафо благодарит Мехринур и выходит на свободу.', {
        fx: 'sparkle',
      }),
      frame('cageFree1', 'Мустафо пускает паутину через обрыв. Туман его не берёт: он мутант, а не маг. Герои переходят к башне.', {
        fx: 'magic',
      }),
      frame('cageFree2', 'Герои подходят к башне Дедушки-Архимага Улугбека. Дверь всё ещё скрыта туманом.'),
      frame('cageFree3', 'Мустафо и Мехринур поднимаются по стене башни. Остальные ждут внизу у входа.'),
    ],
  },
  c10c: {
    kicker: 'Башня архимага',
    frames: [
      frame('mageTower0', 'Герои входят в башню. Дедушка-Архимаг Улугбек проснулся, но ничего не помнит. На постаменте лежит разбитый древний артефакт.'),
      frame('mageTower1', 'Улугбек растерян: туман окутал город, а память пропала. Герои рассказывают ему, что случилось.'),
      frame('mageTower2', 'Кольцо Света вспыхивает и указывает на разбитый артефакт. Его нужно починить!', {
        action: { label: '⚛️ Починить артефакт!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c11: {
    kicker: 'Посох «Яхши»',
    frames: [
      frame('mageSaved0', 'Артефакт снова цел! Кольца закружились, и свет вернулся.', { fx: 'flash' }),
      frame('mageSaved1', 'Память возвращается к Дедушке Улугбеку! Дракон заставил его наслать туман и стёр ему память. Этот артефакт — «Чинитель логики».', {
        fx: 'sparkle',
      }),
      frame('mageSaved2', 'Дедушка благодарит Мехринур и дарит древний Посох «Яхши» — Посох Добра и Могущества.', {
        fx: 'magic',
      }),
      frame('mageSaved3', 'Улугбек поднимает посох и произносит: «ДедасиниКизиси — ДедасиниКизиси!» Магия возвращается!', {
        fx: 'magic',
      }),
      frame('mageSaved4', 'Туман уходит из Королевства знаний. Город снова сияет. Чтобы посох проснулся в бою, нужны заветные слова, которые Папа говорил с детства. Герои отправляются в Королевство Тьмы.', {
        fx: 'sparkle',
      }),
    ],
  },
  c11b: {
    kicker: 'Королевство Тьмы',
    frames: [
      frame('finalBattle0', 'К Королевству Тьмы тянется огромная армия миньонов. Впереди тёмный замок и фиолетовые молнии.', {
        fx: 'ice',
      }),
      frame('finalBattle1', 'Через снежные горы враги идут длинной дорогой прямо к замку Ледяного Дракона.'),
      frame('finalBattleRide', 'Пегасы несут Мехринур и братьев к Королевству Тьмы. Внизу враги уже спешат к замку.'),
      frame('finalBattle2', 'Герои подходят к Королевству Тьмы. Вокруг замка собралась огромная армия миньонов.'),
      frame('finalBattle3', 'Мехринур и братья смотрят на замок. Врагов слишком много, но отступать нельзя.'),
      frame('finalBattle4', 'Азизходжа превращается в огромного ледяного зверя и встаёт на защиту семьи!', {
        fx: 'beast',
      }),
      frame('finalBattle5', 'Битва начинается! Миньоны окружают героев. Мехринур поднимает артефакты.', {
        action: { label: '⚡ Поднять артефакты и отразить атаку!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c12: {
    kicker: 'Великая подмога',
    frames: [
      frame('finalBattle6', 'Артефакты помогают! Мехринур и братья сражаются с миньонами и держат удар.', {
        fx: 'magic',
      }),
      frame('finalBattle7', 'Миньоны окружают героев. Врагов слишком много, и силы уже на исходе.', {
        fx: 'boom',
      }),
      frame('finalBattle8', 'На холме появляется вся семья: Защитник, Императрица, Архимаг, Архивариусы и Оракул.', {
        fx: 'sparkle',
      }),
      frame('finalBattle9', 'Семья приводит свои армии! Подмога прибыла.', {
        fx: 'sparkle',
      }),
      frame('finalBattle10', 'Армии семьи вступают в бой. Миньоны дрогнули!', {
        fx: 'boom',
      }),
      frame('finalBattle11', 'Миньоны разбиты! Вся семья снова вместе.', {
        fx: 'sparkle',
      }),
      frame('finalBattle12', 'Но из замка вылетает огромный Ледяной Дракон!', {
        fx: 'ice',
      }),
      frame('finalBattle13', 'Рык и ледяное дыхание Дракона гасят всех. Герои падают без сил.', {
        fx: 'ice',
      }),
      frame('finalBattle14', 'Одна Мехринур встаёт и с мечом подходит ближе к Ледяному Дракону.'),
      frame('finalBattle15', 'Дракон дышит льдом, но Мехринур поднимает Посох «Яхши» и не отступает.'),
      frame('finalBattle16', 'Вся семья и братья болеют за Мехринур! Пора сказать заветные слова.', {
        fx: 'sparkle',
        action: { label: '⚡ Поднять Посох «Яхши» и сказать заветные слова!', sound: 'magic', effect: 'flash', then: 'scene' },
      }),
    ],
  },
  c13: {
    kicker: 'Гранд-финал',
    frames: [
      frame('finalBattle17', 'Посох просыпается! Золотой луч бьёт в Дракона.', { fx: 'flash' }),
      frame('finalBattle18', 'Дракон вспыхивает золотым светом. Проклятие начинает спадать.', {
        fx: 'magic',
      }),
      frame('finalBattle19', 'Дракон исчезает. Мехринур поднимается к замку.', {
        fx: 'sparkle',
      }),
      frame('finalBattle20', 'У ворот в золотом сиянии появляется Мама!', {
        fx: 'sparkle',
      }),
      frame('finalBattle21', 'Мама снова с нами! Она стоит у дверей замка и ждёт Мехринур.', { fx: 'flash' }),
      frame('savingPapa1', 'У дверей замка Мехринур встречает Маму. Проклятие спало, и Мама снова рядом.'),
      frame('savingPapa2', 'Мама улыбается и протягивает руки к дочке.'),
      frame('savingPapa3', 'Мама благодарит Мехринур и говорит, что Папа всё ещё спит в высокой башне.'),
      frame('savingPapa4', 'Мама указывает на двери замка: «Беги к Папе, он ждёт тебя наверху».'),
      frame('savingPapa5', 'Мехринур бежит через большой зал замка к высокой башне.'),
      frame('savingPapa6', 'Мехринур бежит вверх по винтовой лестнице самой высокой башни.'),
      frame('savingPapa7', 'Наверху она видит тяжёлую дверь. За ней покои Папы.'),
      frame('savingPapa8', 'Мехринур входит и видит спящего Папу. Он лежит тихо и не шевелится.'),
      frame('savingPapa9', 'Она подходит ближе. Папа спит крепким волшебным сном.'),
      frame('savingPapa10', 'Мехринур снимает меч и посох. Сейчас важнее всего разбудить Папу.'),
      frame('savingPapa11', 'Она зовёт Папу и трясёт его, но он не просыпается.'),
      frame('savingPapa12', 'Тогда Мехринур вспоминает сказку о поцелуе истинной любви.', {
        action: { label: '💋 Поцеловать Папу в лоб и обнять', sound: 'harp', effect: 'kiss', then: 'frame' },
      }),
      frame('savingPapa13', 'Мехринур целует Папу в лоб.'),
      frame('savingPapa14', 'Она смотрит на Папу и ждёт. Неужели он проснётся?'),
      frame('savingPapa15', 'Мехринур обнимает Папу и закрывает глаза у него на груди.'),
      frame('savingPapa16', `Папа открывает глаза и улыбается. Он говорит: «${PAPA_LINE}»`, {
        voice: PAPA_LINE,
        voiceFile: 'papa_final_voice',
        fx: 'sparkle',
      }),
      frame('savingPapa17', 'Папа встаёт и поднимает Мехринур высоко над головой!', {
        fx: 'sparkle',
      }),
      frame('savingPapa18', 'Он кружит дочку, и оба смеются от счастья.'),
      frame('savingPapa19', 'Папа выносит Мехринур на балкон. Вместе они смотрят на рассвет над королевством.', {
        fx: 'fireworks',
      }),
      frame('savingPapa20', 'Папа желает, чтобы у неё всегда всё было хорошо, было множество друзей и интересных приключений: «Люблю тебя, дочка, и всегда буду любить».', {
        fx: 'fireworks',
        replay: true,
      }),
    ],
  },
};

export const FLOW = [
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
