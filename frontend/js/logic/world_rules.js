/**
 * ============================================================================
 * МОДУЛЬ ПРАВИЛ МИРА, ОГОРОДА И РЕМЕСЛА (js/logic/world_rules.js)
 * ============================================================================
 * Единые вычисления таймеров грядок, прогресса роста и проверок построек.
 * ============================================================================
 */
window.WorldLogic = {
    getGardenSlotProgress(slot, nowTs = Date.now()) {
        if (!slot || !slot.plantId) {
            return { planted: false, isReady: false, leftSec: 0, pct: 0 };
        }
        const readyAt = Number(slot.readyAt) || 0;
        const plantedAt = Number(slot.plantedAt) || 0;
        const isReady = nowTs >= readyAt;
        const leftSec = Math.max(0, Math.ceil((readyAt - nowTs) / 1000));
        const totalMs = Math.max(1000, readyAt - plantedAt);
        const pct = isReady
            ? 100
            : Math.min(99, Math.max(5, Math.round(((nowTs - plantedAt) / totalMs) * 100)));
        return { planted: true, isReady, leftSec, pct };
    }
};

