/**
 * ============================================================================
 * МОДУЛЬ МОДИФИКАТОРОВ КАЧЕСТВА (ТЕРРАРИЯ-СТИЛЬ) И ПЕРЕКОВКИ (js/logic/reforge_logic.js)
 * ============================================================================
 * - Управляет пулом модификаторов (негативные, обычные, редкие, легендарные).
 * - Рассчитывает вероятность выпадения при крафте (негативные чаще, легендарные редко)
 *   и повышенный шанс удачи при работе в Городской Кузне.
 * - Проверяет правило двуручного оружия (twoHanded блокирует Вторую руку).
 * ============================================================================
 */
window.DEFAULT_MODIFIERS = {
    mod_broken: {
        id: 'mod_broken', name: 'Сломанный', tier: 'bad', color: '#ef4444', weight: 18,
        dropPct: -12, xpPct: -10, desc: 'Трещина в основе: снижает добычу и опыт.'
    },
    mod_clumsy: {
        id: 'mod_clumsy', name: 'Громоздкий', tier: 'bad', color: '#f97316', weight: 16,
        dropPct: -8, xpPct: -5, desc: 'Неудобный хват: замедляет работу.'
    },
    mod_dull: {
        id: 'mod_dull', name: 'Тупой', tier: 'bad', color: '#fb7185', weight: 15,
        dropPct: -10, xpPct: 0, desc: 'Затупленная кромка: хуже добывает ресурсы.'
    },
    mod_graceful: {
        id: 'mod_graceful', name: 'Изящный', tier: 'good', color: '#38bdf8', weight: 10,
        dropPct: 12, xpPct: 8, desc: 'Лёгкий и сбалансированный: повышает добычу.'
    },
    mod_infused: {
        id: 'mod_infused', name: 'Насыщенный', tier: 'good', color: '#a855f7', weight: 8,
        dropPct: 8, xpPct: 18, desc: 'Пропитан энергией Ядра: ускоряет рост опыта.'
    },
    mod_superior: {
        id: 'mod_superior', name: 'Превосходный', tier: 'rare', color: '#10b981', weight: 5,
        dropPct: 20, xpPct: 20, desc: 'Мастерская работа: мощный прирост ко всем параметрам.'
    },
    mod_legendary: {
        id: 'mod_legendary', name: 'Легендарный', tier: 'legendary', color: '#f59e0b', weight: 2,
        dropPct: 35, xpPct: 35, desc: 'Совершенство кузнечного искусства: максимальный бонус!'
    }
};

window.ReforgeLogic = {
    EQUIP_TAGS: ['ШЛЕМ', 'БРОНЯ', 'НАГРУДНИК', 'ШТАНЫ', 'ОБУВЬ', 'ОРУЖ', 'ЩИТ', 'ИНСТР', 'КРАФТ', 'АРТЕФАКТ'],

    getModifiersMap() {
        if (!window.MODIFIERS_CONFIG) {
            window.MODIFIERS_CONFIG = JSON.parse(JSON.stringify(DEFAULT_MODIFIERS));
        }
        return window.MODIFIERS_CONFIG;
    },

    isEquippableItem(it) {
        if (!it) return false;
        const tag = (it.tag || '').toUpperCase();
        return this.EQUIP_TAGS.includes(tag) || !!it.twoHanded;
    },

    isTwoHanded(it) {
        if (!it) return false;
        const name = (it.name || '').toLowerCase();
        return !!it.twoHanded || name.includes('двуруч');
    },

    /**
     * Бросок модификатора при создании или перековке предмета.
     * При первичном крафте шанс получить модификатор ~45% (из них негативные ~65%, редкие ~35%).
     * При перековке у Кузнеца модификатор выпадает всегда (100%), а в Кузнице шанс редких выше.
     */
    rollModifier(isReforge = false) {
        const curLocId = (typeof State !== 'undefined' && State.user && State.user.currentLocId) || 'home_hut';
        const inCityForge = curLocId === 'city_forge';
        const inHomeForge = curLocId === 'home_hut' && typeof hasHomeForgeBuilt === 'function' && hasHomeForgeBuilt();
        if (!isReforge) {
            const procChance = inCityForge ? 0.55 : (inHomeForge ? 0.48 : 0.42);
            if (Math.random() > procChance) return null;
        }
        const mods = Object.values(this.getModifiersMap());
        if (!mods.length) return null;

        const weighted = mods.map(m => {
            let w = Math.max(1, Number(m.weight) || 5);
            if (inCityForge && (m.tier === 'rare' || m.tier === 'legendary' || m.tier === 'good')) {
                w = Math.round(w * 1.5);
            } else if (inHomeForge && (m.tier === 'rare' || m.tier === 'legendary')) {
                w = Math.max(1, Math.round(w * 0.6));
            }
            if (isReforge && m.tier === 'bad') {
                w = Math.max(1, Math.round(w * (inCityForge ? 0.65 : 0.9)));
            }
            return { mod: m, w };
        });

        const totalW = weighted.reduce((acc, x) => acc + x.w, 0);
        let r = Math.random() * totalW;
        for (const entry of weighted) {
            r -= entry.w;
            if (r <= 0) return entry.mod.id;
        }
        return weighted[0].mod.id;
    },

    getItemModifier(itemId) {
        if (!itemId || typeof State === 'undefined' || !State.user) return null;
        const map = State.user.itemModifiers || {};
        const modId = map[itemId];
        if (!modId) return null;
        return this.getModifiersMap()[modId] || null;
    },

    setItemModifier(itemId, modId) {
        if (!itemId || typeof State === 'undefined' || !State.user) return;
        if (!State.user.itemModifiers || typeof State.user.itemModifiers !== 'object') {
            State.user.itemModifiers = {};
        }
        if (!modId) delete State.user.itemModifiers[itemId];
        else State.user.itemModifiers[itemId] = modId;
    },

    getReforgeCost(it) {
        const basePrice = Math.max(20, Number(it && it.price) || 40);
        const curLocId = (typeof State !== 'undefined' && State.user && State.user.currentLocId) || 'home_hut';
        const inCityForge = curLocId === 'city_forge';
        const mult = inCityForge ? 0.45 : 0.75;
        const coins = Math.max(15, Math.round(basePrice * mult));
        return { coins, oreNeed: 1 };
    }
};

