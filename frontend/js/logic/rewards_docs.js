/**
 * ============================================================================
 * ДОКУМЕНТИРОВАННЫЕ ФОРМУЛЫ ПРОГРЕССИИ И НАГРАД (js/logic/rewards_docs.js)
 * ============================================================================
 * Содержит математические модели расчёта опыта, шансов дропа и наград.
 * ============================================================================
 */
window.RewardsAndProgressionDocs = {
    /**
     * Формула расчёта порога опыта для следующего уровня:
     *   XP_next = floor(XP_current * 1.65)
     *
     * @param {number} level - Текущий уровень игрока (от 1 и выше)
     * @returns {number} Необходимое количество XP для перехода на level + 1
     */
    calcLevelXpRequirement(level) {
        let threshold = 150;
        const safeLvl = Math.max(1, Number(level) || 1);
        for (let i = 1; i < safeLvl; i++) {
            threshold = Math.floor(threshold * 1.65);
        }
        return threshold;
    },

    /**
     * Алгоритм расчёта награды за экспедицию с учётом уровня локации и экипировки:
     *   1. Базовый опыт: baseXp * (1 + equipXpPct / 100)
     *   2. Итоговый шанс добычи: min(95%, baseChance + gathering * 2% + equipDropPct%)
     *   3. Множитель монет: round(baseCoins * (1 + luck * 0.05))
     *
     * @param {object} params - Параметры вылазки { baseXp, baseCoins, baseChance, gathering, luck, equipXpPct, equipDropPct }
     * @returns {object} Итоговые значения наград { xp, coins, dropChancePct }
     */
    calcExpeditionReward(params) {
        const xpMult = 1 + ((Number(params.equipXpPct) || 0) / 100);
        const coinMult = 1 + ((Number(params.luck) || 0) * 0.05);
        const rawDrop = (Number(params.baseChance) || 40)
            + ((Number(params.gathering) || 0) * 2)
            + (Number(params.equipDropPct) || 0);

        return {
            xp: Math.round((Number(params.baseXp) || 10) * xpMult),
            coins: Math.round((Number(params.baseCoins) || 5) * coinMult),
            dropChancePct: Math.min(95, Math.max(5, Math.round(rawDrop)))
        };
    }
};

