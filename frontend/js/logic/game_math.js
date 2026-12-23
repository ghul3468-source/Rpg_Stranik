/**
 * ============================================================================
 * ЕДИНЫЙ МОДУЛЬ МАТЕМАТИКИ, ЭКОНОМИКИ И БОНУСОВ РЕМЕСЛА (logic/game_math.js)
 * ============================================================================
 * Принцип DRY: все расчёты цен, редких множителей рынка, бонусов Кузницы
 * и классификации ресурсов сосредоточены здесь и переиспользуются во всех экранах.
 * ============================================================================
 */
window.GameMath = {
    /**
     * Проверяет, относится ли предмет к руде, углю или сплавам/слиткам.
     */
    isOreOrAlloy(it) {
        if (!it) return false;
        const tag = (it.tag || '').toUpperCase();
        const id = (it.id || '').toLowerCase();
        return ['РУДА', 'МЕТАЛЛ', 'СПЛАВ'].includes(tag) ||
            id.includes('ore') || id.includes('coal') || id.includes('ingot') || id.includes('alloy');
    },

    /**
     * Вычисляет редкий множитель спроса на Рынке для конкретного предмета.
     * Чем выше множитель — тем реже он выпадает:
     *   - обычный/сниженный (0.70x - 1.05x) — часто
     *   - повышенный (1.20x - 1.50x) — умеренно
     *   - высокий (1.60x - 1.90x) — редко
     *   - пиковый ажиотаж (2.05x - 2.40x) — очень редко
     */
    getMarketMultiplier(itemId) {
        const epoch = Math.floor(Date.now() / (1000 * 60 * 30)); // обновляется каждые 30 минут
        const str = String(itemId || '') + ':' + epoch;
        let h = 2166136261;
        for (let i = 0; i < str.length; i++) {
            h ^= str.charCodeAt(i);
            h = Math.imul(h, 16777619);
        }
        const roll = ((h >>> 0) % 1000) / 1000; // 0.000 .. 0.999
        if (roll < 0.55) return Number((0.70 + (roll / 0.55) * 0.35).toFixed(2));          // 0.70 .. 1.05 (55%)
        if (roll < 0.85) return Number((1.20 + ((roll - 0.55) / 0.30) * 0.30).toFixed(2)); // 1.20 .. 1.50 (30%)
        if (roll < 0.97) return Number((1.60 + ((roll - 0.85) / 0.12) * 0.30).toFixed(2)); // 1.60 .. 1.90 (12%)
        return Number((2.05 + ((roll - 0.97) / 0.03) * 0.35).toFixed(2));                  // 2.05 .. 2.40 (3%)
    },

    /**
     * Единый расчёт цены продажи предмета:
     * - В Кузнице (mode === 'forge_sell') за руду и сплавы платится стабильно 75% от базы.
     * - На Рынке (mode === 'sell') действует 60% от базы * живой множитель спроса.
     */
    getSellPrice(it, mode = 'sell') {
        const base = Math.max(2, Number(it && it.price) || 10);
        if (mode === 'forge_sell') {
            return Math.max(1, Math.floor(base * 0.75));
        }
        const mult = this.getMarketMultiplier(it && it.id);
        return Math.max(1, Math.round(base * 0.60 * mult));
    },

    /**
     * Возвращает бонусы ремесла, если игрок работает в Городской Кузнице ('city_forge').
     */
    getCraftBonuses() {
        const inForge = (typeof State !== 'undefined' && State.user && State.user.currentLocId === 'city_forge');
        return {
            inForge,
            energyDiscount: inForge ? 1 : 0,
            xpMultiplier: inForge ? 1.30 : 1.0,
            extraDoubleChance: inForge ? 0.15 : 0
        };
    }
};

