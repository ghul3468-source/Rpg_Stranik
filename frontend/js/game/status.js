/**
 * Функция `renderProfileHeader`.
 * @returns {any}
 */
function renderProfileHeader() {
    const u = State.user;
    if (!u) return;
    if (typeof ensureRankState === 'function') ensureRankState();
    const lvl = u.level || 1;
    const rank = (u.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase();
    const titles = {
        F: 'Новичок',
        E: 'Новичок',
        D: 'Следопыт Врат',
        C: 'Искатель Резонанса',
        B: 'Покоритель Подземелий',
        A: 'Мастер Ядра',
        S: 'Монарх Теней'
    };

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('prof-hunter-name', State.username || 'Охотник');
    set('prof-hunter-title', 'Титул: ' + (titles[rank] || 'Новичок'));
    set('prof-rank-emblem', rank);
    set('prof-rank-pill', 'РАНГ ' + rank);
    set('prof-level', 'Уровень ' + lvl + ' · ' + u.xp + ' / ' + u.xpThreshold + ' XP');

    const pct = Math.min(100, Math.round((u.xp / Math.max(1, u.xpThreshold)) * 100));
    set('prof-xp-pct', pct + '%');
    const fillEl = document.getElementById('prof-xp-fill');
    if (fillEl) fillEl.style.width = pct + '%';

    set('stat-ore', u.stats.ore);
    set('stat-plants', u.stats.plants);
    set('stat-forged', u.stats.forged);
    set('stat-clicks', u.stats.coreClicks);
    set('prof-free-points', u.freePoints);

    const banner = document.getElementById('sl-points-banner');
    if (banner) banner.classList.toggle('has-points', (u.freePoints || 0) > 0);

    ['gathering', 'mastery', 'luck', 'corePower', 'efficiency', 'stamina', 'regen'].forEach(k => {
        set('skill-' + k, (u.skills && u.skills[k]) || 0);
    });
    if (typeof renderRankBoxInProfile === 'function') renderRankBoxInProfile();
}

let currentProfileTab = 'skills';

/**
 * Функция `switchProfileTab`.
 * @param {any} tab
 * @returns {any}
 */
function switchProfileTab(tab) {
    ['skills', 'stats', 'ach'].forEach(k => {
        const btn = document.getElementById('sl-tab-' + k);
        const panel = document.getElementById('sl-panel-' + k);
        if (btn) btn.classList.toggle('active', k === tab);
        if (panel) panel.style.display = (k === tab) ? '' : 'none';
    });
    if (tab === 'ach' && typeof renderAchievementsInProfile === 'function') {
        renderAchievementsInProfile();
    }
}
