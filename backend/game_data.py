DEFAULT_ITEMS = {
    "item_wood": {"name": "Дерево", "tag": "РЕС", "price": 12},
    "item_cloth": {"name": "Ткань", "tag": "РЕС", "price": 18},
    "item_mint": {"name": "Мята", "tag": "ТРАВА", "price": 15},
    "item_sage": {"name": "Шалфей", "tag": "ТРАВА", "price": 24},
    "item_nightshade": {"name": "Белладонна", "tag": "РЕДК", "price": 55},
    "item_ore": {"name": "Железная руда", "tag": "РУДА", "price": 25},
    "item_coal": {"name": "Каменный уголь", "tag": "РУДА", "price": 30},
    "item_ration": {"name": "Походный паёк", "tag": "ЕДА", "price": 35},
    "item_torch": {"name": "Походный факел", "tag": "КРАФТ", "price": 45},
    "item_rope": {"name": "Крепкая верёвка", "tag": "КРАФТ", "price": 35},
    "item_ingot": {"name": "Стальной слиток", "tag": "КОВКА", "price": 90},
    "item_pickaxe": {"name": "Тяжёлая кирка", "tag": "ИНСТР", "price": 180},
    "item_potion": {"name": "Настой бодрости (+15 эн.)", "tag": "ЗЕЛЬЕ", "price": 45, "action": "energy", "value": 15},
    "item_elixir_focus": {"name": "Эликсир концентрации (+25 XP)", "tag": "АЛХИМ", "price": 85, "action": "xp", "value": 25},
    "item_draught_vigor": {"name": "Отвар выносливости", "tag": "АЛХИМ", "price": 220, "action": "max_energy", "value": 5},
    "item_tincture_luck": {"name": "Настойка фортуны (+35 мон.)", "tag": "АЛХИМ", "price": 60, "action": "coins", "value": 35}
}

DEFAULT_LOCATIONS = [
    {"id": "loc_forest", "name": "Дремучий лес", "tag": "ЛЕС", "energyCost": 5, "minLevel": 1, "drops": ["item_wood", "item_cloth", "item_mint"]},
    {"id": "loc_grotto", "name": "Сырой грот", "tag": "ГРОТ", "energyCost": 8, "minLevel": 1, "drops": ["item_ore", "item_coal", "item_cloth"]},
    {"id": "loc_swamp", "name": "Болото", "tag": "БОЛ", "energyCost": 10, "minLevel": 2, "drops": ["item_mint", "item_sage", "item_ration"]},
    {"id": "loc_mountains", "name": "Хребет Великанов", "tag": "ГОРЫ", "energyCost": 14, "minLevel": 5, "drops": ["item_ore", "item_coal", "item_ingot"]},
    {"id": "loc_ruins", "name": "Проклятые руины", "tag": "РУИНЫ", "energyCost": 18, "minLevel": 10, "drops": ["item_nightshade", "item_ingot", "item_ration"]}
]

DEFAULT_RECIPES = [
    {"id": "r1", "result": "item_torch", "name": "Походный факел", "tag": "КРАФТ", "tab": "craft", "cost": {"item_wood": 4, "item_cloth": 2}, "energy": 4, "xp": 6},
    {"id": "r2", "result": "item_rope", "name": "Крепкая верёвка", "tag": "КРАФТ", "tab": "craft", "cost": {"item_cloth": 3}, "energy": 3, "xp": 4},
    {"id": "r3", "result": "item_ration", "name": "Походный паёк", "tag": "КРАФТ", "tab": "craft", "cost": {"item_mint": 2, "item_sage": 1}, "energy": 4, "xp": 7},
    {"id": "r4", "result": "item_ingot", "name": "Стальной слиток", "tag": "КОВКА", "tab": "forge", "cost": {"item_ore": 5, "item_coal": 2}, "energy": 7, "xp": 14},
    {"id": "r5", "result": "item_pickaxe", "name": "Тяжёлая кирка", "tag": "КОВКА", "tab": "forge", "cost": {"item_ingot": 3, "item_wood": 3}, "energy": 10, "xp": 22},
    {"id": "r6", "result": "item_potion", "name": "Настой бодрости", "tag": "АЛХИМ", "tab": "alchemy", "cost": {"item_mint": 4, "item_wood": 1}, "energy": 4, "xp": 9},
    {"id": "r7", "result": "item_elixir_focus", "name": "Эликсир концентрации", "tag": "АЛХИМ", "tab": "alchemy", "cost": {"item_sage": 3, "item_mint": 2}, "energy": 6, "xp": 14},
    {"id": "r8", "result": "item_tincture_luck", "name": "Настойка фортуны", "tag": "АЛХИМ", "tab": "alchemy", "cost": {"item_sage": 2, "item_coal": 1}, "energy": 5, "xp": 11},
    {"id": "r9", "result": "item_draught_vigor", "name": "Отвар выносливости", "tag": "АЛХИМ", "tab": "alchemy", "cost": {"item_nightshade": 2, "item_sage": 3, "item_ingot": 1}, "energy": 12, "xp": 30}
]

DEFAULT_QUESTS = [
    {"id": "q1", "title": "Первое ремесло", "desc": "Создай один походный факел", "minLevel": 1, "type": "craft", "target": "item_torch", "count": 1, "reward": {"coins": 25, "items": {"item_cloth": 2}}},
    {"id": "q2", "title": "Разведчик леса", "desc": "Сходи в лес 4 раза", "minLevel": 1, "type": "map", "target": "loc_forest", "count": 4, "reward": {"coins": 40, "items": {"item_wood": 6}}},
    {"id": "q3", "title": "Искра ядра", "desc": "Сделай 60 кликов", "minLevel": 2, "type": "click", "target": "core", "count": 60, "reward": {"coins": 65, "items": {"item_sage": 3}}},
    {"id": "q4", "title": "Алхимик-практик", "desc": "Свари 2 эликсира концентрации", "minLevel": 3, "type": "craft", "target": "item_elixir_focus", "count": 2, "reward": {"coins": 90, "items": {"item_ration": 2}}},
    {"id": "q5", "title": "Кузнец хребта", "desc": "Выкуй 3 стальных слитка", "minLevel": 5, "type": "craft", "target": "item_ingot", "count": 3, "reward": {"coins": 150, "items": {"item_nightshade": 1}}},
    {"id": "q6", "title": "Запас древесины", "desc": "Принеси 10 дерева старосте", "minLevel": 4, "type": "deliver", "target": "item_wood", "count": 10, "reward": {"coins": 80, "items": {"item_ration": 1}}}
]
