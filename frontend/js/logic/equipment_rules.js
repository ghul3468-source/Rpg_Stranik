/**
 * ============================================================================
 * МОДУЛЬ ПРАВИЛ ЭКИПИРОВКИ И БОНУСОВ СНАРЯЖЕНИЯ (logic/equipment_rules.js)
 * ============================================================================
 * Единый источник правил открытия слотов и расчёта бонусов от надетых вещей.
 * ============================================================================
 */
window.EquipmentLogic = {
    RANK_BONUSES: { F: 5, E: 10, D: 15, C: 22, B: 30, A: 40, S: 55 },

    isSlotUnlocked(slotKey) {
        const u = (typeof State !== 'undefined' && State.user) || {};
        const lvl = u.level || 1;
        const rank = (u.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase();
        const hasBench = typeof hasHomeWorkbenchBuilt === 'function' && hasHomeWorkbenchBuilt();

        if (slotKey === 'boots') return lvl >= 2;
        if (slotKey === 'armor' || slotKey === 'pants') return lvl >= 3 || hasBench;
        if (slotKey === 'offhand') {
            const mainId = u.equipment && u.equipment.tool;
            const mainIt = mainId && typeof ITEMS !== 'undefined' ? ITEMS[mainId] : null;
            if (typeof ReforgeLogic !== 'undefined' && ReforgeLogic.isTwoHanded(mainIt)) return false;
            return (typeof getRankIndex === 'function' ? getRankIndex(rank) > 0 : rank !== getLowestGameRank()) || lvl >= 5;
        }
        return true;
    },

    calcTotalBonuses(equipmentMap) {
        let dropBonusPct = 0;
        let xpBonusPct = 0;
        if (!equipmentMap || typeof ITEMS === 'undefined') return { dropBonusPct, xpBonusPct };

        Object.entries(equipmentMap).forEach(([slotKey, itemId]) => {
            const it = itemId ? ITEMS[itemId] : null;
            if (!it) return;
            const rVal = this.RANK_BONUSES[(it.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase()] || 10;
            const isToolTag = ['ИНСТР', 'ИНСТРУМЕНТ', 'КРАФТ', 'TOOL'].includes((it.tag || '').toUpperCase());
            if (['tool', 'helmet', 'boots'].includes(slotKey) || (slotKey === 'offhand' && isToolTag)) dropBonusPct += rVal;
            else if (['armor', 'pants', 'offhand'].includes(slotKey)) xpBonusPct += rVal;
            const mod = typeof ReforgeLogic !== 'undefined' ? ReforgeLogic.getItemModifier(itemId) : null;
            if (mod) {
                dropBonusPct += Number(mod.dropPct) || 0;
                xpBonusPct += Number(mod.xpPct) || 0;
            }
            if (Array.isArray(it.effects)) {
                it.effects.forEach(ef => {
                    if (ef.type === 'drop_boost') dropBonusPct += Number(ef.val) || 0;
                    if (ef.type === 'xp_boost') xpBonusPct += Number(ef.val) || 0;
                });
            }
        });
        return { dropBonusPct, xpBonusPct };
    }
};

