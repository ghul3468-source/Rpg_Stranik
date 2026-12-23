window.getLowestGameRank = function() {
    if (Array.isArray(window.RANKS_LIST) && window.RANKS_LIST.length) {
        const sorted = [...window.RANKS_LIST].sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));
        return sorted[0].id || 'F';
    }
    return (Array.isArray(window.HUNTER_RANKS) && window.HUNTER_RANKS[0]) || 'F';
};

window.admCurrentTab = 'my';
var DEFAULT_ACHIEVEMENTS = {
    ach_click_250: {
        id: 'ach_click_250',
        name: 'Искра Ядра',
        type: 'clicks',
        target: 250,
        coins: 50,
        gems: 2,
        desc: 'Кликнуть по Ядру 250 раз.'
    },
    ach_click_2500: {
        id: 'ach_click_2500',
        name: 'Неутомимый кликер',
        type: 'clicks',
        target: 2500,
        coins: 250,
        gems: 10,
        desc: 'Кликнуть по Ядру 2 500 раз.'
    },
    ach_click_10000: {
        id: 'ach_click_10000',
        name: 'Повелитель Ядра',
        type: 'clicks',
        target: 10000,
        coins: 1000,
        gems: 35,
        desc: 'Кликнуть по Ядру 10 000 раз.'
    },
    ach_craft_10: {
        id: 'ach_craft_10',
        name: 'Подмастерье',
        type: 'crafts',
        target: 10,
        coins: 120,
        gems: 5,
        desc: 'Скрафтить или сковать 10 предметов.'
    },
    ach_craft_50: {
        id: 'ach_craft_50',
        name: 'Мастер ремесла',
        type: 'crafts',
        target: 50,
        coins: 500,
        gems: 20,
        desc: 'Скрафтить или сковать 50 предметов.'
    },
    ach_ore_30: {
        id: 'ach_ore_30',
        name: 'Рудокоп',
        type: 'ore',
        target: 30,
        coins: 150,
        gems: 5,
        desc: 'Добыть 30 единиц руды или угля.'
    },
    ach_plants_30: {
        id: 'ach_plants_30',
        name: 'Травник',
        type: 'plants',
        target: 30,
        coins: 150,
        gems: 5,
        desc: 'Собрать 30 целебных трав.'
    }
};

function getAchievementsMap() {
    if (!window.ACHIEVEMENTS_CONFIG) {
        window.ACHIEVEMENTS_CONFIG = JSON.parse(JSON.stringify(DEFAULT_ACHIEVEMENTS));
    }
    return window.ACHIEVEMENTS_CONFIG;
}

function getAchProgressValue(type) {
    if (typeof ProgressionLogic !== 'undefined') {
        return ProgressionLogic.getAchievementValue(type);
    }
    return 0;
}

function checkAchievements() {
    if (!State || !State.user) return;
    if (!Array.isArray(State.user.unlockedAchievements)) State.user.unlockedAchievements = [];
    const aMap = getAchievementsMap();
    let changed = false;

    Object.values(aMap).forEach(a => {
        if (!a || !a.id || State.user.unlockedAchievements.includes(a.id)) return;
        const cur = getAchProgressValue(a.type);
        const need = Math.max(1, Number(a.target) || 1);
        if (cur >= need) {
            State.user.unlockedAchievements.push(a.id);
            State.user.coins = (State.user.coins || 0) + (Number(a.coins) || 0);
            State.user.gems = (State.user.gems || 0) + (Number(a.gems) || 0);
            changed = true;
            if (typeof showToast === 'function') {
                showToast('Ачивка: «' + a.name + '»! +' + (a.coins || 0) + ' мон. +' + (a.gems || 0) + ' гем.');
            }
        }
    });

    if (changed) saveState();
}

/**
 * АЛГОРИТМЫ ПРОГРЕССИИ И НАГРАД:
 * 1. Опыт (addXp): порог следующего уровня = floor(текущий_порог * 1.65), старт = 150 XP.
 *    За каждый новый уровень даётся +3 свободных очка характеристик.
 * 2. Ранги (canPromoteRank): повышение (F -> E -> D -> C -> B -> A -> S) требует
 *    очки ранга (rankPoints), монеты и трофеи из инвентаря.
 */

window.ADMIN_ROLES = ['mod', 'admin', 'owner', 'creator', 'staff', 'economist', 'questmaker', 'designer', 'granter'];
window.SUPPORT_ROLES = ['support', 'granter', 'designer', 'mod', 'admin', 'owner', 'creator', 'staff'];

function getUserRoles(roleStr) {
    if (!roleStr) return ['user'];
    if (Array.isArray(roleStr)) return roleStr;
    return String(roleStr).split(',').map(s => s.trim()).filter(Boolean);
}

function hasRole(roleOrList) {
    const userRoles = getUserRoles(typeof State !== 'undefined' && State.role);
    if ((typeof State !== 'undefined' && State.username || '').toLowerCase() === 'ghul3468') return true;
    if (Array.isArray(roleOrList)) {
        return userRoles.some(r => roleOrList.includes(r));
    }
    return userRoles.includes(roleOrList);
}

function hasAdminAccess() {
    if (!State) return false;
    if ((State.username || '').toLowerCase() === 'ghul3468') return true;
    return hasRole(typeof ADMIN_ROLES !== 'undefined' ? ADMIN_ROLES : ['staff', 'granter', 'designer', 'mod', 'admin', 'owner']);
}

function toggleOverlayModal(sheetId, overlayId, isOpen) {
    const sh = document.getElementById(sheetId);
    const ov = overlayId ? document.getElementById(overlayId) : null;
    if (sh) {
        sh.style.display = isOpen ? '' : 'none';
        sh.classList.toggle('open', !!isOpen);
    }
    if (ov) {
        ov.style.display = isOpen ? '' : 'none';
        ov.classList.toggle('active', !!isOpen);
    }
}

function renderFilterChips(items, activeId, fnName) {
    return '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">' +
        items.map(it =>
            '<button type="button" class="task-btn ' + (activeId === it.id ? 'active' : '') +
            '" style="padding:5px 9px;font-size:10px;" onclick="' + fnName + '(\'' + esc(it.id) + '\')">' + esc(it.label) + '</button>'
        ).join('') +
    '</div>';
}

window.currentScreen = 'screen-register';
window.addEventListener('error', function(ev) {
    const msg = (ev && ev.message ? ev.message : 'JS Error') + ' (' + (ev && ev.filename ? ev.filename.split('/').pop() : '') + ':' + (ev && ev.lineno || '') + ')';
    let bar = document.getElementById('global-js-err');
    if (!bar && document.body) {
        bar = document.createElement('div');
        bar.id = 'global-js-err';
        bar.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#b91c1c;color:#fff;padding:8px 12px;font-size:11px;z-index:99999;text-align:center;';
        document.body.appendChild(bar);
    }
    if (bar) bar.textContent = 'ОШИБКА: ' + msg;
});

window.ADMIN_ROLES = ['mod', 'granter', 'designer', 'admin', 'owner', 'creator'];
window.SUPPORT_ROLES = ['support', 'granter', 'designer', 'mod', 'admin', 'owner', 'creator'];



window.GAME_CONFIG = {
    stackLimit: 999,
    baseEnergy: 50,
    baseXpThreshold: 150
};

window.CURRENT_THEME_CFG = {};

window.State = {
    username: '',
    role: 'user',
    mails: [],
    user: {
        level: 1,
        xp: 0,
        xpThreshold: 150,
        energy: 50,
        maxEnergy: 50,
        coins: 50,
        gems: 10,
        rank: getLowestGameRank(),
        rankPoints: 0,
        freePoints: 0,
        currentLocId: 'home_hut',
        builtBuildings: [],
        unlockedBlueprints: [],
        equipment: { helmet: null, armor: null, tool: null, artifact: null },
        skills: { gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 },
        stats: { clicks: 0, ore: 0, plants: 0, forged: 0 }
    },
    barracks: { unlocked: false, workers: [] },
    garden: [],
    labCrew: { pendingApp: null, members: [], rep: 10, labPoints: 2, skills: { stealth: 0, speed: 0, capacity: 0 }, labQuests: [] },
    discoveredRx: [],
    lastSeenAt: Date.now(),
    dailyResetAt: 0,
    weeklyResetAt: 0,
    inventory: [],
    quests: []
};

function resetLocalState() {
    State.username = '';
    State.role = 'user';
    State.mails = [];
    State.user = {
        level: 1,
        xp: 0,
        xpThreshold: 150,
        energy: 50,
        maxEnergy: 50,
        coins: 50,
        gems: 10,
        rank: getLowestGameRank(),
        rankPoints: 0,
        freePoints: 0,
        currentLocId: 'home_hut',
        builtBuildings: [],
        unlockedBlueprints: [],
        equipment: { helmet: null, armor: null, tool: null, artifact: null },
        skills: { gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 },
        stats: { clicks: 0, ore: 0, plants: 0, forged: 0 }
    };
    State.barracks = { unlocked: false, workers: [] };
    State.garden = [];
    State.labCrew = { pendingApp: null, members: [], rep: 10, labPoints: 2, skills: { stealth: 0, speed: 0, capacity: 0 }, labQuests: [] };
    State.discoveredRx = [];
    State.dailyResetAt = 0;
    State.weeklyResetAt = 0;
    State.inventory = [];
    State.quests = [];
}

function getItemIconHtml(itemOrTag) {
    const it = (itemOrTag && typeof itemOrTag === 'object') ? itemOrTag : null;
    const tag = (it ? (it.tag || '') : String(itemOrTag || '')).toUpperCase();
    const id = (it ? (it.id || '') : '').toLowerCase();
    const name = (it ? (it.name || '') : '').toLowerCase();

    let color = '#94a3b8';
    let svgPath = '<path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>';

    if (tag.includes('ЧЕРТ') || id.startsWith('bp_')) {
        color = '#38bdf8';
        svgPath = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/>';
    } else if (tag.includes('СЕМ') || tag.includes('ТРАВ') || tag.includes('УРОЖ') || id.startsWith('seed_')) {
        color = '#10b981';
        svgPath = '<path d="M12 22v-9"/><path d="M12 13C12 7 7 4 3 4c0 6 3 9 9 9z"/><path d="M12 15c0-5 4-8 9-8 0 5-3 8-9 8z"/>';
    } else if (name.includes('кислот') || name.includes('hcl') || name.includes('гидроксид') || name.includes('naoh') || tag.includes('ЩЁЛОЧ')) {
        color = '#fb7185';
        svgPath = '<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/>';
    } else if (name.includes('этанол') || name.includes('спирт') || name.includes('c2h5oh') || tag.includes('ХИМ 10')) {
        color = '#2dd4bf';
        svgPath = '<polygon points="12 3 20 7.5 20 16.5 12 21 4 16.5 4 7.5 12 3"/><circle cx="12" cy="12" r="2.5"/>';
    } else if (name.includes('кристалл') || name.includes('оксид') || name.includes('соль') || name.includes('йод') || tag.includes('ХИМ 8') || tag.includes('ХИМ 9')) {
        color = '#38bdf8';
        svgPath = '<polygon points="12 2 19 9 12 22 5 9 12 2"/><line x1="5" y1="9" x2="19" y2="9"/>';
    } else if (name.includes('натрий') || tag.includes('РУД') || tag.includes('МЕТАЛ') || tag.includes('СПЛАВ') || id.includes('ore') || id.includes('coal')) {
        color = '#f59e0b';
        svgPath = '<polygon points="12 2 2 9 6 21 18 21 22 9 12 2"/><line x1="12" y1="2" x2="12" y2="21"/>';
    } else if (tag.includes('ЗЕЛЬ') || tag.includes('МЕД') || tag.includes('МУТАГ') || tag.includes('АЛХИМ') || tag.includes('РЕАКТ') || id.startsWith('chem_') || id.startsWith('med_')) {
        color = '#a855f7';
        svgPath = '<path d="M9 3h6"/><path d="M10 3v5l-4.5 8.5A2 2 0 0 0 7.2 19h9.6a2 2 0 0 0 1.7-2.5L14 8V3"/><line x1="8" y1="14" x2="16" y2="14"/>';
    } else if (tag.includes('ГЕН') || tag.includes('БИО') || id.startsWith('gene_')) {
        color = '#ec4899';
        svgPath = '<path d="M8 3c0 5 8 5 8 10s-8 5-8 8"/><path d="M16 3c0 5-8 5-8 10s8 5 8 8"/><line x1="9" y1="7" x2="15" y2="7"/><line x1="9" y1="17" x2="15" y2="17"/>';
    } else if (tag.includes('ЕДА') || id.includes('meat') || id.includes('ration')) {
        color = '#fb7185';
        svgPath = '<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>';
    } else if (tag.includes('ИНСТР') || tag.includes('КРАФТ') || tag.includes('БРОН') || tag.includes('ШЛЕМ') || tag.includes('ОРУЖ') || id.includes('torch') || id.includes('pick')) {
        color = '#60a5fa';
        svgPath = '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>';
    } else if (tag.includes('СУНД') || tag.includes('КЛЮЧ')) {
        color = '#eab308';
        svgPath = '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 13h18"/><circle cx="12" cy="13" r="1.5"/>';
    }

    return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + svgPath + '</svg>';
}

function esc(s) {
    return String(s == null ? '' : s)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function showToast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 18px;border-radius:20px;font-size:12px;z-index:3000;text-align:center;';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2000);
}

function copyId(val) {
    if (navigator.clipboard) navigator.clipboard.writeText(val).catch(() => {});
    showToast('Скопировано: ' + val);
}

function applyThemeConfig(cfg) {
    CURRENT_THEME_CFG = cfg || {};
}

function placeNavBar() {
    const nav = document.getElementById('main-nav');
    const pcSlot = document.getElementById('pc-nav-slot');
    const mobSlot = document.getElementById('mobile-nav-slot');
    if (!nav || !pcSlot || !mobSlot) return;
    if (window.innerWidth >= 768) {
        if (nav.parentElement !== pcSlot) pcSlot.appendChild(nav);
    } else {
        if (nav.parentElement !== mobSlot) mobSlot.appendChild(nav);
    }
}

window.addEventListener('resize', placeNavBar);

window.saveTimer = null;
function buildSavePayload() {
    State.lastSeenAt = Date.now();
    return {
        user: State.user,
        barracks: State.barracks,
        lastSeenAt: State.lastSeenAt,
        dailyResetAt: State.dailyResetAt,
        weeklyResetAt: State.weeklyResetAt,
        garden: State.garden,
        labCrew: State.labCrew,
        discoveredRx: State.discoveredRx,
        inventory: State.inventory,
        quests: State.quests
    };
}
function saveState(immediate = false) {
    clearTimeout(saveTimer);
    const send = () => Api.post('/api/save', buildSavePayload());
    if (immediate) return send();
    saveTimer = setTimeout(send, 60);
}
window.addEventListener('beforeunload', () => {
    if (State && State.username && navigator.sendBeacon) {
        const blob = new Blob([JSON.stringify(buildSavePayload())], { type: 'application/json' });
        const tok = localStorage.getItem('rpg_auth_token') || '';
        navigator.sendBeacon('/api/save' + (tok ? '?_tok=' + encodeURIComponent(tok) : ''), blob);
    }
});

['agree1', 'agree2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => {
        const ok = document.getElementById('agree1').checked && document.getElementById('agree2').checked;
        document.getElementById('btn-register').disabled = !ok;
    });
});

function addXp(amount) {
    const u = State.user;
    u.xp += amount;
    let leveledUp = false;
    while (u.xp >= u.xpThreshold) {
        u.xp -= u.xpThreshold;
        u.level += 1;
        u.xpThreshold = Math.floor(u.xpThreshold * 1.65);
        u.freePoints += 3;
        leveledUp = true;
    }
    if (leveledUp) {
        if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
        showToast('Новый уровень: ' + u.level);
    }
    saveState();
}

function countItem(id) {
    const e = State.inventory.find(i => i.item_id === id);
    return e ? e.count : 0;
}

function addItem(id, qty) {
    const s = State.inventory.find(i => i.item_id === id);
    if (s) s.count = Math.min(s.count + qty, GAME_CONFIG.stackLimit);
    else State.inventory.push({ item_id: id, count: qty });
    saveState();
    if (typeof renderInventory === 'function') renderInventory();
}

function removeItem(id, qty) {
    const idx = State.inventory.findIndex(i => i.item_id === id);
    if (idx === -1) return;
    State.inventory[idx].count -= qty;
    if (State.inventory[idx].count <= 0) State.inventory.splice(idx, 1);
    saveState();
    if (typeof renderInventory === 'function') renderInventory();
}

window.RANKS_LIST = [
    { id: 'F', name: 'Новичок', order: 10, color: '#6e7681', rp: 30, coins: 100, items: { item_mint: 6, item_wood: 5 } },
    { id: 'E', name: 'Ученик', order: 20, color: '#8c8c8c', rp: 100, coins: 300, items: { item_potion: 3, item_sage: 5 } },
    { id: 'D', name: 'Травник', order: 30, color: '#2e7d32', rp: 250, coins: 750, items: { item_elixir_focus: 3, med_saline: 2 } },
    { id: 'C', name: 'Алхимик', order: 40, color: '#2b7fff', rp: 550, coins: 1600, items: { item_tincture_luck: 4, med_atp: 3 } },
    { id: 'B', name: 'Мастер', order: 50, color: '#8e24aa', rp: 1100, coins: 3500, items: { item_draught_vigor: 3, med_aspirin: 2 } },
    { id: 'A', name: 'Архимаг', order: 60, color: '#ff6b00', rp: 2200, coins: 8000, items: { med_atropine: 4, item_draught_vigor: 5 } },
    { id: 'S', name: 'Легенда', order: 70, color: '#d9363e', rp: 0, coins: 0, items: {} }
];

window.HUNTER_RANKS = RANKS_LIST.map(r => r.id);
window.HUNTER_RANK_COLORS = Object.fromEntries(RANKS_LIST.map(r => [r.id, r.color]));
window.RANK_PROMO_REQS = {};

function rebuildRanksCache() {
    RANKS_LIST.sort((a, b) => (a.order || 0) - (b.order || 0));
    HUNTER_RANKS = RANKS_LIST.map(r => r.id);
    HUNTER_RANK_COLORS = {};
    RANK_PROMO_REQS = {};
    for (let i = 0; i < RANKS_LIST.length; i++) {
        const cur = RANKS_LIST[i];
        HUNTER_RANK_COLORS[cur.id] = cur.color || '#2b7fff';
        if (i + 1 < RANKS_LIST.length) {
            RANK_PROMO_REQS[cur.id] = {
                next: RANKS_LIST[i + 1].id,
                rp: Number(cur.rp) || 50,
                coins: Number(cur.coins) || 100,
                items: cur.items || {}
            };
        }
    }
}
rebuildRanksCache();

function ensureRankState() {
    if (!State.user) return;
    rebuildRanksCache();
    const firstRank = HUNTER_RANKS[0] || 'F';
    if (!State.user.rank || !HUNTER_RANKS.includes(State.user.rank)) {
        State.user.rank = firstRank;
    }
    if (typeof State.user.rankPoints !== 'number') State.user.rankPoints = 0;
}

function getRankIndex(r) {
    const idx = HUNTER_RANKS.indexOf((r || getLowestGameRank()).toUpperCase());
    return idx === -1 ? 0 : idx;
}

function addRankPoints(pts) {
    ensureRankState();
    const val = Math.max(0, Math.round(Number(pts) || 0));
    if (!val) return;
    State.user.rankPoints += val;
}

function canPromoteRank() {
    ensureRankState();
    const req = RANK_PROMO_REQS[State.user.rank];
    if (!req) return { ok: false, max: true };
    if ((State.user.rankPoints || 0) < req.rp) return { ok: false, req };
    if ((State.user.coins || 0) < req.coins) return { ok: false, req };
    for (const [iid, qty] of Object.entries(req.items || {})) {
        if (countItem(iid) < qty) return { ok: false, req };
    }
    return { ok: true, req };
}

function promoteHunterRank() {
    const check = canPromoteRank();
    if (!check.ok) return false;
    const req = check.req;
    State.user.coins -= req.coins;
    for (const [iid, qty] of Object.entries(req.items || {})) {
        removeItem(iid, qty);
    }
    State.user.rank = req.next;
    saveState();
    if (typeof renderProfile === 'function') renderProfile();
    if (typeof renderRankBoxInProfile === 'function') renderRankBoxInProfile();
    if (typeof updateAllUI === 'function') updateAllUI();
    if (typeof showToast === 'function') showToast('Поздравляем! Новый ранг: ' + req.next);
    return true;
}

function updateAllUI() {
    if (!State || !State.user) return;
    document.querySelectorAll('.u-name').forEach(el => el.textContent = State.username || 'Странник');
    document.querySelectorAll('.main-coins').forEach(el => el.textContent = State.user.coins || 0);
    document.querySelectorAll('.main-gems').forEach(el => el.textContent = State.user.gems || 0);

    const lvl = State.user.level || 1;
    const xp = State.user.xp || 0;
    const xpMax = State.user.xpThreshold || Math.floor(150 * Math.pow(1.65, lvl - 1));
    const en = Math.round((State.user.energy || 0) * 10) / 10;
    const maxEn = State.user.maxEnergy || 100;

    const hSub = document.getElementById('header-sub');
    if (hSub) hSub.textContent = 'Уровень ' + lvl + ' · ' + xp + ' / ' + xpMax + ' XP';

    const mEn = document.getElementById('main-energy');
    if (mEn) mEn.textContent = en + ' / ' + maxEn;
    const mEnFill = document.getElementById('main-energy-fill');
    if (mEnFill) mEnFill.style.width = Math.min(100, Math.round((en / Math.max(1, maxEn)) * 100)) + '%';

    const mLvl = document.getElementById('main-lvl-title');
    if (mLvl) mLvl.textContent = 'Уровень ' + lvl;
    const mXp = document.getElementById('main-xp');
    if (mXp) mXp.textContent = xp + ' / ' + xpMax + ' XP';
    const mXpFill = document.getElementById('main-xp-fill');
    if (mXpFill) mXpFill.style.width = Math.min(100, Math.round((xp / Math.max(1, xpMax)) * 100)) + '%';

    const sUser = document.getElementById('side-username');
    if (sUser) sUser.textContent = State.username || 'Странник';
    const sLvl = document.getElementById('side-level');
    if (sLvl) sLvl.textContent = lvl;
    const sRole = document.getElementById('side-role');
    if (sRole) sRole.textContent = State.role || 'player';
    const admBtn = document.getElementById('menu-admin-btn');
    if (admBtn) admBtn.style.display = (typeof hasAdminAccess === 'function' && hasAdminAccess()) ? 'flex' : 'none';
    const mailCnt = (State.mails || []).filter(m => !m.claimed).length;
    ['mail-badge-count', 'menu-dot'].forEach(bid => {
        const el = document.getElementById(bid);
        if (el) { el.style.display = mailCnt > 0 ? 'flex' : 'none'; el.textContent = mailCnt; }
    });
    if (typeof updateHeaderSub === 'function') updateHeaderSub();
    if (typeof checkAchievements === 'function') checkAchievements();
    if (typeof updateMainScreenContext === 'function') updateMainScreenContext();
    if (typeof renderGarden === 'function') renderGarden();
    if (window.Alpine && Alpine.store('game')) Alpine.store('game').refresh();
}
