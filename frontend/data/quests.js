let QUESTS_DATA = [
    { id: 'q1', title: 'Первое ремесло', desc: 'Создай один походный факел', minLevel: 1, type: 'craft', target: 'item_torch', count: 1, reward: { coins: 25, gems: 1, items: { item_cloth: 2 } } },
    { id: 'q2', title: 'Разведчик леса', desc: 'Сходи в лес 4 раза', minLevel: 1, type: 'map', target: 'loc_forest', count: 4, reward: { coins: 40, gems: 1, items: { item_wood: 6 } } },
    { id: 'q_loot_mint', title: 'Дикорастущая мята', desc: 'Найди 2 куста мяты во время похода в лес', minLevel: 1, type: 'loot', target: 'item_mint', count: 2, reward: { coins: 50, gems: 1, items: { seed_mint: 2 } } },
    { id: 'q3', title: 'Искра ядра', desc: 'Сделай 60 кликов', minLevel: 2, type: 'click', target: 'core', count: 60, reward: { coins: 65, gems: 2, items: { item_sage: 3 } } },
    { id: 'q4', title: 'Алхимик-практик', desc: 'Свари 2 эликсира концентрации', minLevel: 3, type: 'craft', target: 'item_elixir_focus', count: 2, reward: { coins: 90, gems: 2, items: { item_ration: 2 } } },
    { id: 'q5', title: 'Кузнец хребта', desc: 'Выкуй 3 стальных слитка', minLevel: 5, type: 'craft', target: 'item_ingot', count: 3, reward: { coins: 150, gems: 3, items: { item_nightshade: 1 } } },
    { id: 'q_garden_1', title: 'Первый урожай', desc: 'Вырасти и собери 3 куста мяты на грядке', minLevel: 1, type: 'harvest', target: 'item_mint', count: 3, reward: { coins: 45, gems: 1, items: { seed_sage: 2 } } },
    { id: 'q6', title: 'Запас древесины', desc: 'Принеси старосте 10 дерева', minLevel: 4, type: 'deliver', target: 'item_wood', count: 10, reward: { coins: 80, gems: 2, items: { item_ration: 1 } } }
];

let DAILY_QUESTS_POOL = [
    { id: 'dq_clicks', title: 'Ежедневный импульс', desc: 'Сделай 35 кликов по ядру', type: 'click', target: 'core', count: 35, reward: { coins: 45, gems: 2 } },
    { id: 'dq_forest', title: 'Патруль чащи', desc: 'Сходи в дремучий лес 3 раза', type: 'map', target: 'loc_forest', count: 3, reward: { coins: 50, gems: 2 } },
    { id: 'dq_grotto', title: 'Проверка грота', desc: 'Сходи в сырой грот 2 раза', type: 'map', target: 'loc_grotto', count: 2, reward: { coins: 60, gems: 2 } },
    { id: 'dq_rope', title: 'Заказ на верёвки', desc: 'Скрафти 2 крепкие верёвки', type: 'craft', target: 'item_rope', count: 2, reward: { coins: 55, gems: 3 } },
    { id: 'dq_harvest', title: 'Садовник Ядра', desc: 'Собери любой урожай с грядок 4 раза', type: 'harvest', target: 'any', count: 4, reward: { coins: 55, gems: 2 } },
    { id: 'dq_wood', title: 'Сбор брёвен', desc: 'Сдай 8 дерева на склад', type: 'deliver', target: 'item_wood', count: 8, reward: { coins: 65, gems: 2 } }
];

let WEEKLY_QUESTS_POOL = [
    { id: 'wq_clicks', title: 'Недельный резонанс', desc: 'Сделай 250 кликов по ядру', type: 'click', target: 'core', count: 250, reward: { coins: 220, gems: 10, items: { item_elixir_focus: 1 } } },
    { id: 'wq_ingots', rank: 'C', title: 'Большая плавка', desc: 'Выкуй 5 стальных слитков', type: 'craft', target: 'item_ingot', count: 5, reward: { coins: 280, gems: 12, items: { item_ration: 2 } } },
    { id: 'wq_ore', rank: 'D', title: 'Поставка руды', desc: 'Сдай 20 железной руды', type: 'deliver', target: 'item_ore', count: 20, reward: { coins: 250, gems: 10 } },
    { id: 'wq_swamp', rank: 'D', title: 'Экспедиция в топи', desc: 'Сходи на болото 8 раз', type: 'map', target: 'loc_swamp', count: 8, reward: { coins: 240, gems: 11, items: { item_nightshade: 1 } } }
];
