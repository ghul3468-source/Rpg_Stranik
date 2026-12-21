/**
 * Реактивные компоненты и глобальное хранилище состояния на базе Alpine.js.
 * Позволяют декларативно связывать данные State с HTML через директивы
 * x-data, x-text, x-show и @click вместо ручного манипулирования DOM.
 */
document.addEventListener('alpine:init', () => {
    Alpine.store('game', {
        tick: 0,
        refresh() {
            this.tick++;
        },
        get user() {
            return State.user || {};
        },
        get coins() {
            return (State.user && State.user.coins) || 0;
        },
        get gems() {
            return (State.user && State.user.gems) || 0;
        },
        get isResting() {
            return !!(State.user && State.user.isResting);
        },
        get locationName() {
            const locId = (State.user && State.user.currentLocId) || 'home_hut';
            if (typeof getAllMapLocations === 'function') {
                const found = getAllMapLocations().find(l => l.id === locId);
                if (found) return found.name;
            }
            return 'Наша хижина';
        }
    });

    Alpine.data('profileComponent', () => ({
        get user() {
            Alpine.store('game').tick;
            return State.user;
        },
        get levelLabel() {
            return `Уровень ${this.user.level} · ${this.user.xp} / ${this.user.xpThreshold} XP`;
        },
        get rankLabel() {
            return `Ранг ${this.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')} (${this.user.rankPoints || 0} RP)`;
        },
        upgradeSkill(skillKey) {
            if (typeof allocateSkill === 'function') allocateSkill(skillKey);
        }
    }));

    Alpine.data('worldHudComponent', () => ({
        get isResting() {
            Alpine.store('game').tick;
            return !!(State.user && State.user.isResting);
        },
        get currentLocationName() {
            Alpine.store('game').tick;
            return Alpine.store('game').locationName;
        },
        toggleRest() {
            if (typeof toggleHutRest === 'function') toggleHutRest();
        }
    }));
});
