/**
 * ============================================================================
 * МОДУЛЬ ПРОГРЕССИИ, РАНГОВ И ДОСТИЖЕНИЙ (logic/progression.js)
 * ============================================================================
 * Чистая логика без привязки к DOM: формулы опыта, рангов и прогресса ачивок.
 * ============================================================================
 */
window.ProgressionLogic = {
    calcNextXpThreshold(currentThreshold) {
        return Math.floor((Number(currentThreshold) || 150) * 1.65);
    },

    getAchievementValue(type) {
        const u = (typeof State !== 'undefined' && State.user) || {};
        const st = u.stats || {};
        if (type === 'clicks' || type === 'coreClicks') return Math.max(Number(st.coreClicks) || 0, Number(st.clicks) || 0);
        if (type === 'crafts') return (Number(st.crafted) || 0) + (Number(st.forged) || 0);
        if (type === 'ore') return Number(st.ore) || 0;
        if (type === 'plants') return Number(st.plants) || 0;
        if (type === 'level') return Number(u.level) || 1;
        return 0;
    },

    calcProgressPercent(current, target) {
        const need = Math.max(1, Number(target) || 1);
        return Math.min(100, Math.max(0, Math.round(((Number(current) || 0) / need) * 100)));
    }
};

