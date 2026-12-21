const GAME_CONFIG = {
    maxEnergy: 50,
    clickEnergyCost: 2,
    clickXp: 1,
    stackLimit: 9999,
    barracksUnlockLevel: 5,
    maxWorkers: 5,
    hireGemPrices: [5, 10, 20, 35, 50]
};

let ITEMS = {
    bp_scout_gear: { id: 'bp_scout_gear', name: 'Чертёж: Снаряжение следопыта', tag: 'ЧЕРТЁЖ', rank: 'D', price: 60, inShop: true, desc: 'Схема сборки укреплённого шлема и походного снаряжения.' },
    gear_scout_helm: { id: 'gear_scout_helm', name: 'Визор следопыта', tag: 'ШЛЕМ', rank: 'D', price: 0, inShop: false, desc: 'Усиливает поиск ресурсов (+15% к добыче).' },
    gear_leather_vest: { id: 'gear_leather_vest', name: 'Укреплённый жилет', tag: 'БРОНЯ', rank: 'E', price: 85, inShop: true, desc: 'Защищает от травм в вылазках (+10% к опыту).' },
    art_core_shard: { id: 'art_core_shard', name: 'Осколок резонатора', tag: 'АРТЕФАКТ', rank: 'C', price: 150, inShop: true, desc: 'Древний кристалл, ускоряющий изучение мира (+22% к опыту).' },
    item_wood: { id: 'item_wood', name: 'Дерево', tag: 'РЕС', price: 12 },
    item_cloth: { id: 'item_cloth', name: 'Ткань', tag: 'РЕС', price: 18 },
    item_meat: { id: 'item_meat', name: 'Сырое мясо', tag: 'ОХОТА', price: 22 },
    item_pelt: { id: 'item_pelt', name: 'Шкура зверя', tag: 'ОХОТА', price: 32 },
    item_mint: { id: 'item_mint', name: 'Мята', tag: 'ТРАВА', price: 15 },
    item_sage: { id: 'item_sage', name: 'Шалфей', tag: 'ТРАВА', price: 24 },
    item_nightshade: { id: 'item_nightshade', name: 'Белладонна', tag: 'РЕДК', price: 55 },
    item_ore: { id: 'item_ore', name: 'Железная руда', tag: 'РУДА', price: 25 },
    item_coal: { id: 'item_coal', name: 'Каменный уголь', tag: 'РУДА', price: 30 },
    item_ration: { id: 'item_ration', name: 'Походный паёк', tag: 'ЕДА', price: 35 },
    item_torch: { id: 'item_torch', name: 'Походный факел', tag: 'КРАФТ', price: 45 },
    item_rope: { id: 'item_rope', name: 'Крепкая верёвка', tag: 'КРАФТ', price: 35 },
    item_ingot: { id: 'item_ingot', name: 'Стальной слиток', tag: 'КОВКА', price: 90 },
    item_pickaxe: { id: 'item_pickaxe', name: 'Тяжёлая кирка', tag: 'ИНСТР', price: 180 },
    item_potion: { id: 'item_potion', name: 'Настой бодрости (+15 эн.)', tag: 'ЗЕЛЬЕ', price: 45, action: 'energy', value: 15 },
    item_elixir_focus: { id: 'item_elixir_focus', name: 'Эликсир концентрации (+25 XP)', tag: 'АЛХИМ', price: 85, action: 'xp', value: 25 },
    item_draught_vigor: { id: 'item_draught_vigor', name: 'Отвар выносливости', tag: 'АЛХИМ', price: 220, action: 'max_energy', value: 5 },
    item_tincture_luck: { id: 'item_tincture_luck', name: 'Настойка фортуны (+35 мон.)', tag: 'АЛХИМ', price: 60, action: 'coins', value: 35 }
};

let LOCATIONS = [
    { id: 'loc_forest', name: 'Дремучий лес', tag: 'ЛЕС', energyCost: 5, minLevel: 1, drops: ['item_wood', 'item_cloth', 'item_mint'] },
    { id: 'loc_grotto', name: 'Сырой грот', tag: 'ГРОТ', energyCost: 8, minLevel: 1, drops: ['item_ore', 'item_coal', 'item_cloth'] },
    { id: 'loc_swamp', name: 'Болото', tag: 'БОЛ', energyCost: 10, minLevel: 2, drops: ['item_mint', 'item_sage', 'item_ration'] },
    { id: 'loc_mountains', name: 'Хребет Великанов', tag: 'ГОРЫ', energyCost: 14, minLevel: 5, drops: ['item_ore', 'item_coal', 'item_ingot'] },
    { id: 'loc_ruins', name: 'Проклятые руины', tag: 'РУИНЫ', energyCost: 18, minLevel: 10, drops: ['item_nightshade', 'item_ingot', 'item_ration'] }
];

let RECIPES = [
    { id: 'rec_rope', tab: 'workshop', tag: 'РЕС', name: 'Плетёная верёвка', result: 'item_rope', handCraft: true, cost: { item_mint: 2 }, energy: 2, xp: 8 },

    { id: 'rec_scout_helm', tab: 'forge', tag: 'ШЛЕМ', name: 'Визор следопыта', result: 'gear_scout_helm', blueprintId: 'bp_scout_gear', cost: { item_ore: 3, item_cloth: 2 }, energy: 5, xp: 30 },

    { id: 'r1', result: 'item_torch', name: 'Походный факел', tag: 'КРАФТ', tab: 'craft', cost: { item_wood: 4, item_cloth: 2 }, energy: 4, xp: 6 },
    { id: 'r2', result: 'item_rope', name: 'Крепкая верёвка', tag: 'КРАФТ', tab: 'craft', cost: { item_cloth: 3 }, energy: 3, xp: 4 },
    { id: 'r3', result: 'item_ration', name: 'Походный паёк', tag: 'КРАФТ', tab: 'craft', cost: { item_meat: 1, item_mint: 2 }, energy: 4, xp: 7 },
    { id: 'r4', result: 'item_ingot', name: 'Стальной слиток', tag: 'КОВКА', tab: 'forge', cost: { item_ore: 5, item_coal: 2 }, energy: 7, xp: 14 },
    { id: 'r5', result: 'item_pickaxe', name: 'Тяжёлая кирка', tag: 'КОВКА', tab: 'forge', cost: { item_ingot: 3, item_wood: 3 }, energy: 10, xp: 22 },
    { id: 'r6', result: 'item_potion', name: 'Настой бодрости', tag: 'АЛХИМ', tab: 'alchemy', cost: { item_mint: 4, item_wood: 1 }, energy: 4, xp: 9 },
    { id: 'r7', result: 'item_elixir_focus', name: 'Эликсир концентрации', tag: 'АЛХИМ', tab: 'alchemy', cost: { item_sage: 3, item_mint: 2 }, energy: 6, xp: 14 },
    { id: 'r8', result: 'item_tincture_luck', name: 'Настойка фортуны', tag: 'АЛХИМ', tab: 'alchemy', cost: { item_sage: 2, item_coal: 1 }, energy: 5, xp: 11 },
    { id: 'r9', result: 'item_draught_vigor', name: 'Отвар выносливости', tag: 'АЛХИМ', tab: 'alchemy', cost: { item_nightshade: 2, item_sage: 3, item_ingot: 1 }, energy: 12, xp: 30 }
];
