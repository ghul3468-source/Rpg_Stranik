function renderProfile() {
    const u = State.user;
    if (!u) return;
    const lvl = u.level || 1;
    const rank = lvl >= 17 ? 'S' : (lvl >= 13 ? 'A' : (lvl >= 9 ? 'B' : (lvl >= 6 ? 'C' : (lvl >= 4 ? 'D' : (lvl >= 2 ? 'E' : 'F')))));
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
}

let currentProfileTab = 'skills';

function switchProfileTab(tab) {
    currentProfileTab = tab;
    const skillsBox = document.getElementById('sl-panel-skills');
    const statsBox = document.getElementById('sl-panel-stats');
    const btnSkills = document.getElementById('sl-tab-skills');
    const btnStats = document.getElementById('sl-tab-stats');

    if (skillsBox) skillsBox.style.display = (tab === 'skills') ? 'block' : 'none';
    if (statsBox) statsBox.style.display = (tab === 'stats') ? 'block' : 'none';
    if (btnSkills) btnSkills.classList.toggle('active', tab === 'skills');
    if (btnStats) btnStats.classList.toggle('active', tab === 'stats');
}
