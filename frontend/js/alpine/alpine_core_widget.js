/**
 * ============================================================================
 * РЕАКТИВНЫЙ КОМПОНЕНТ ALPINE.JS (frontend/js/alpine/alpine_core_widget.js)
 * ============================================================================
 * Демонстрирует переход от ручного поиска элементов в DOM (document.getElementById)
 * к декларативному реактивному состоянию через Alpine.data().
 * ============================================================================
 */
document.addEventListener('alpine:init', () => {
    Alpine.data('coreStatusWidget', () => ({
        level: 1,
        xp: 0,
        xpThreshold: 150,
        energy: 50,
        maxEnergy: 50,
        coins: 0,
        gems: 0,

        init() {
            this.syncFromState();
            setInterval(() => this.syncFromState(), 500);
        },

        /**
         * Синхронизирует реактивные поля компонента с глобальным объектом State.user
         * без ручного изменения innerHTML / textContent.
         */
        syncFromState() {
            if (typeof State === 'undefined' || !State.user) return;
            const u = State.user;
            this.level = u.level || 1;
            this.xp = u.xp || 0;
            this.xpThreshold = u.xpThreshold || 150;
            this.energy = Number(u.energy || 0).toFixed(1);
            this.maxEnergy = u.maxEnergy || 50;
            this.coins = u.coins || 0;
            this.gems = u.gems || 0;
        },

        get xpPercent() {
            return Math.min(100, Math.round((this.xp / Math.max(1, this.xpThreshold)) * 100));
        }
    }));
});
