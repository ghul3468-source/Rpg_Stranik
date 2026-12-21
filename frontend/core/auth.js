if (typeof window.applyThemeConfig !== 'function') {
    window.applyThemeConfig = function(cfg) { window.CURRENT_THEME_CFG = cfg || {}; };
}
if (typeof window.placeNavBar !== 'function') {
    window.placeNavBar = function() {};
}

if (typeof window.State === 'undefined') {
    window.State = {
        username: 'Странник', role: 'user', mails: [],
        user: {
            level: 1, xp: 0, xpThreshold: 150, energy: 50, maxEnergy: 50,
            coins: 50, gems: 10, rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'), rankPoints: 0, freePoints: 0,
            currentLocId: 'home_hut', builtBuildings: [], unlockedBlueprints: [],
            equipment: { helmet: null, armor: null, tool: null, artifact: null },
            skills: { gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 },
            stats: { clicks: 0, ore: 0, plants: 0, forged: 0 }
        },
        barracks: { unlocked: false, workers: [] }, garden: [],
        labCrew: { pendingApp: null, members: [], rep: 10, labPoints: 2, skills: { stealth: 0, speed: 0, capacity: 0 }, labQuests: [] },
        discoveredRx: [], dailyResetAt: 0, weeklyResetAt: 0, inventory: [], quests: []
    };
}
if (typeof window.esc !== 'function') {
    window.esc = function(s) {
        return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    };
}
if (typeof window.resetLocalState !== 'function') {
    window.resetLocalState = function() {
        State.username = 'Странник';
        State.role = 'user';
        State.mails = [];
        State.user = {
            level: 1, xp: 0, xpThreshold: 150, energy: 50, maxEnergy: 50,
            coins: 50, gems: 10, rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'), rankPoints: 0, freePoints: 0,
            currentLocId: 'home_hut', builtBuildings: [], unlockedBlueprints: [],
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
    };
}

async function doRegister() {
    const username = document.getElementById('reg-login').value.trim();
    const password = document.getElementById('reg-pass').value.trim();
    const err = document.getElementById('reg-error');
    const d = await Api.post('/api/auth/register', { username, password });
    if (!d.ok) { err.textContent = d.msg; err.style.display = 'block'; return; }
    if (d.token) localStorage.setItem('rpg_auth_token', d.token);
    err.style.display = 'none';
    await enterGame(true);
}

async function doLogin() {
    const username = document.getElementById('login-user').value.trim();
    const password = document.getElementById('login-pass').value.trim();
    const err = document.getElementById('login-error');
    const d = await Api.post('/api/auth/login', { username, password });
    if (!d.ok) { err.textContent = d.msg; err.style.display = 'block'; return; }
    if (d.token) localStorage.setItem('rpg_auth_token', d.token);
    err.style.display = 'none';
    await enterGame(true);
}

async function syncFromServer() {
    const _tok = localStorage.getItem('rpg_auth_token') || '';
    const data = await Api.get('/api/me' + (_tok ? '?_tok=' + encodeURIComponent(_tok) : ''));
    if (!data.auth) return false;
    resetLocalState();
    State.username = data.username;
    State.role = data.role;
    State.mails = data.mails || [];
    if (data.state && data.state.user) {
        const savedSk = (data.state.user && data.state.user.skills) || {};
        Object.assign(State.user, data.state.user);
        State.user.skills = Object.assign({ gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 }, savedSk);
        if (typeof State.user.gems !== 'number') State.user.gems = 10;
        if (data.state.barracks) {
            State.barracks.unlocked = !!data.state.barracks.unlocked;
            State.barracks.workers = Array.isArray(data.state.barracks.workers) ? data.state.barracks.workers : [];
        }
        State.garden = Array.isArray(data.state.garden) ? data.state.garden : [];
        if (data.state.labCrew && typeof data.state.labCrew === 'object') {
            const lc = data.state.labCrew;
            State.labCrew = {
                pendingApp: lc.pendingApp || null,
                members: Array.isArray(lc.members) ? lc.members : [],
                rep: typeof lc.rep === 'number' ? lc.rep : 10,
                labPoints: typeof lc.labPoints === 'number' ? lc.labPoints : 2,
                dnaPoints: typeof lc.dnaPoints === 'number' ? lc.dnaPoints : 0,
                skills: Object.assign({ stealth: 0, speed: 0, capacity: 0 }, lc.skills || {}),
                labQuests: Array.isArray(lc.labQuests) ? lc.labQuests : []
            };
        }
            State.discoveredRx = Array.isArray(data.state.discoveredRx) ? data.state.discoveredRx : [];
            State.lastSeenAt = data.state.lastSeenAt || Date.now();
            State.dailyResetAt = data.state.dailyResetAt || 0;
        State.weeklyResetAt = data.state.weeklyResetAt || 0;
        State.inventory = data.state.inventory || [];
        State.quests = data.state.quests || [];
    }
    if (data.overrides) {
    if (data.overrides && data.overrides.system_wipe && data.overrides.system_wipe.wipe_all && !data.overrides.system_wipe.wipe_all.deleted) {
    if (typeof ITEMS !== 'undefined') Object.keys(ITEMS).forEach(k => delete ITEMS[k]);
    if (typeof LOCATIONS !== 'undefined') LOCATIONS.length = 0;
    if (typeof RECIPES !== 'undefined') RECIPES.length = 0;
    if (typeof QUESTS_DATA !== 'undefined') QUESTS_DATA.length = 0;
    if (typeof DAILY_QUESTS_POOL !== 'undefined') DAILY_QUESTS_POOL.length = 0;
    if (typeof WEEKLY_QUESTS_POOL !== 'undefined') WEEKLY_QUESTS_POOL.length = 0;
    if (typeof DEFAULT_BUILDINGS !== 'undefined') Object.keys(DEFAULT_BUILDINGS).forEach(k => delete DEFAULT_BUILDINGS[k]);
    if (typeof window.BUILDINGS_CONFIG !== 'undefined') Object.keys(window.BUILDINGS_CONFIG).forEach(k => delete window.BUILDINGS_CONFIG[k]);
}
        for (const [k, v] of Object.entries(data.overrides.modifiers || {})) {
            if (typeof ReforgeLogic !== 'undefined') {
                const mMap = ReforgeLogic.getModifiersMap();
                if (v.deleted) delete mMap[k];
                else if (v.data) mMap[k] = v.data;
            }
        }
        for (const [k, v] of Object.entries(data.overrides.achievements || {})) {
            if (typeof getAchievementsMap === 'function') {
                const aMap = getAchievementsMap();
                if (v.deleted) delete aMap[k];
                else if (v.data) aMap[k] = v.data;
            }
        }
        for (const [k, v] of Object.entries(data.overrides.buildings || {})) {
            if (typeof getBuildingsMap === 'function') {
                const bMap = getBuildingsMap();
                if (v.deleted) delete bMap[k];
                else if (v.data) bMap[k] = v.data;
            }
        }
        if (!window.NPC_QUESTS_DATA) window.NPC_QUESTS_DATA = {};
        for (const [k, v] of Object.entries(data.overrides.npc_quests || {})) {
            if (v.deleted) delete window.NPC_QUESTS_DATA[k];
            else if (v.data) window.NPC_QUESTS_DATA[k] = v.data;
        }
        if (data.overrides.niche_cfg && data.overrides.niche_cfg.main && data.overrides.niche_cfg.main.data && typeof NICHE_BREED_CONFIG !== 'undefined') {
            Object.assign(NICHE_BREED_CONFIG, data.overrides.niche_cfg.main.data);
        }
        for (const [k, v] of Object.entries(data.overrides.lab_diseases || {})) {
            if (typeof DISEASES_POOL !== 'undefined') {
                const idx = DISEASES_POOL.findIndex(x => x.id === k);
                if (v.deleted && idx >= 0) DISEASES_POOL.splice(idx, 1);
                else if (v.data) {
                    if (idx >= 0) DISEASES_POOL[idx] = v.data;
                    else DISEASES_POOL.push(v.data);
                }
            }
        }
        for (const [k, v] of Object.entries(data.overrides.gene_types || {})) {
            if (typeof GENE_TYPES_POOL !== 'undefined') {
                const idx = GENE_TYPES_POOL.findIndex(x => x.id === k);
                if (v.deleted && idx >= 0) GENE_TYPES_POOL.splice(idx, 1);
                else if (v.data) {
                    if (idx >= 0) GENE_TYPES_POOL[idx] = v.data;
                    else GENE_TYPES_POOL.push(v.data);
                }
            }
        }
        for (const [k, v] of Object.entries(data.overrides.gene_loci || {})) {
            if (typeof GENE_LOCI_POOL !== 'undefined') {
                const idx = GENE_LOCI_POOL.findIndex(x => x.id === k);
                if (v.deleted && idx >= 0) GENE_LOCI_POOL.splice(idx, 1);
                else if (v.data) {
                    if (idx >= 0) GENE_LOCI_POOL[idx] = v.data;
                    else GENE_LOCI_POOL.push(v.data);
                }
            }
        }
        if (typeof syncAllMembersLoci === 'function') syncAllMembersLoci();
        for (const [k, v] of Object.entries(data.overrides.items || {})) {
            if (v.deleted) delete ITEMS[k];
            else ITEMS[k] = v.data;
        }
        for (const [k, v] of Object.entries(data.overrides.locs || {})) {
            const idx = LOCATIONS.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) LOCATIONS.splice(idx, 1); }
            else if (idx !== -1) LOCATIONS[idx] = v.data;
            else LOCATIONS.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.recipes || {})) {
            const idx = RECIPES.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) RECIPES.splice(idx, 1); }
            else if (idx !== -1) RECIPES[idx] = v.data;
            else RECIPES.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.quests || {})) {
            const idx = QUESTS_DATA.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) QUESTS_DATA.splice(idx, 1); }
            else if (idx !== -1) QUESTS_DATA[idx] = v.data;
            else QUESTS_DATA.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.daily_quests || {})) {
            const idx = DAILY_QUESTS_POOL.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) DAILY_QUESTS_POOL.splice(idx, 1); }
            else if (idx !== -1) DAILY_QUESTS_POOL[idx] = v.data; else DAILY_QUESTS_POOL.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.weekly_quests || {})) {
            const idx = WEEKLY_QUESTS_POOL.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) WEEKLY_QUESTS_POOL.splice(idx, 1); }
            else if (idx !== -1) WEEKLY_QUESTS_POOL[idx] = v.data; else WEEKLY_QUESTS_POOL.push(v.data);
        }
    }
            for (const [k, v] of Object.entries(data.overrides.ranks || {})) {
            const idx = RANKS_LIST.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1 && RANKS_LIST.length > 1) RANKS_LIST.splice(idx, 1); }
            else if (idx !== -1) RANKS_LIST[idx] = v.data;
            else RANKS_LIST.push(v.data);
        }
        if (typeof rebuildRanksCache === 'function') rebuildRanksCache();
            for (const [k, v] of Object.entries(data.overrides.lab_roles || {})) {
            if (typeof LAB_TENDENCIES !== 'undefined') {
                if (v.deleted) delete LAB_TENDENCIES[k];
                else LAB_TENDENCIES[k] = v.data;
            }
        }
            for (const [k, v] of Object.entries(data.overrides.gem_offers || {})) {
            if (typeof GEM_OFFERS !== 'undefined') {
                const idx = GEM_OFFERS.findIndex(x => x.id === k);
                if (v.deleted) { if (idx !== -1) GEM_OFFERS.splice(idx, 1); }
                else if (idx !== -1) GEM_OFFERS[idx] = v.data;
                else GEM_OFFERS.push(v.data);
            }
        }
            for (const [k, v] of Object.entries(data.overrides.genes || {})) {
            if (typeof COSMETIC_GENES !== 'undefined') {
                const idx = COSMETIC_GENES.findIndex(x => x.id === k);
                if (v.deleted) { if (idx !== -1) COSMETIC_GENES.splice(idx, 1); }
                else if (idx !== -1) COSMETIC_GENES[idx] = v.data;
                else COSMETIC_GENES.push(v.data);
            }
        }
        for (const [k, v] of Object.entries(data.overrides.npc_names || {})) {
            if (typeof RANDOM_VOLUNTEER_NAMES !== 'undefined' && v.data && v.data.name) {
                const idx = RANDOM_VOLUNTEER_NAMES.findIndex(x => (typeof x === 'string' ? x : x.name) === v.data.name);
                if (v.deleted) {
                    if (idx !== -1) RANDOM_VOLUNTEER_NAMES.splice(idx, 1);
                } else {
                    const entry = { name: v.data.name, gender: v.data.gender || 'm' };
                    if (idx !== -1) RANDOM_VOLUNTEER_NAMES[idx] = entry;
                    else RANDOM_VOLUNTEER_NAMES.push(entry);
                }
            }
        }
            for (const [k, v] of Object.entries(data.overrides.mutagens || {})) {
            if (typeof MUTAGEN_RECIPES !== 'undefined') {
                const idx = MUTAGEN_RECIPES.findIndex(x => x.id === k);
                if (v.deleted) { if (idx !== -1) MUTAGEN_RECIPES.splice(idx, 1); }
                else if (idx !== -1) MUTAGEN_RECIPES[idx] = v.data;
                else MUTAGEN_RECIPES.push(v.data);
            }
        }
    
if (data.overrides.niche_cfg && data.overrides.niche_cfg.main && data.overrides.niche_cfg.main.data && typeof NICHE_BREED_CONFIG !== 'undefined') {
    Object.assign(NICHE_BREED_CONFIG, data.overrides.niche_cfg.main.data);
}
for (const [k, v] of Object.entries(data.overrides.gene_loci || {})) {
    if (typeof GENE_LOCI_POOL !== 'undefined' && v.data) {
        const idx = GENE_LOCI_POOL.findIndex(x => x.id === k);
        if (v.deleted) { if (idx !== -1) GENE_LOCI_POOL.splice(idx, 1); }
        else if (idx !== -1) GENE_LOCI_POOL[idx] = v.data;
        else GENE_LOCI_POOL.push(v.data);
    }
}

    
for (const [k, v] of Object.entries(data.overrides.npc_surnames || {})) {
    if (typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined') {
        const sName = (v.data && v.data.name) || k.replace(/^surname_/, '');
        const idx = RANDOM_VOLUNTEER_SURNAMES.indexOf(sName);
        if (v.deleted) {
            if (idx !== -1) RANDOM_VOLUNTEER_SURNAMES.splice(idx, 1);
        } else if (v.data && v.data.name && idx === -1) {
            RANDOM_VOLUNTEER_SURNAMES.push(v.data.name);
        }
    }
}


function processOfflineTimeProgress() {
    const now = Date.now();
    const prev = Number(State.lastSeenAt) || now;
    const elapsedMs = Math.max(0, now - prev);
    State.lastSeenAt = now;

    // 1. Всегда проверяем и обновляем 24ч и 7д квесты по реальному времени
    if (typeof checkTimedQuests === 'function') {
        try { checkTimedQuests(); } catch (e) {}
    }

    // Если прошло меньше 30 секунд — офлайн-симуляция не требуется
    if (elapsedMs < 30000) return;

    const elapsedSec = Math.floor(elapsedMs / 1000);
    const summaryParts = [];

    // 2. Восстановление энергии за время отсутствия (учитываем отдых у очага и базовую регенерацию)
    if (State.user) {
        const maxE = State.user.maxEnergy || 50;
        const curE = State.user.energy || 0;
        if (curE < maxE) {
            const regenSkill = (State.user.skills && State.user.skills.regen) || 0;
            const perSec = State.user.isResting
                ? ((typeof getHearthRestBonus === 'function' && getHearthRestBonus() > 0) ? 0.4 : 0.25)
                : (0.08 + regenSkill * 0.03);
            const gainedE = Math.min(maxE - curE, Math.floor(elapsedSec * perSec));
            if (gainedE > 0) {
                State.user.energy = curE + gainedE;
                summaryParts.push('+' + gainedE + ' эн.');
            }
        }
    }

    // 3. Симуляция пропущенных рабочих циклов Био-отсека (1 цикл = 20 сек, максимум до 7 дней = 30240 циклов)
    const maxCycles = Math.min(30240, Math.floor(elapsedSec / 20));
    let totalLabCycles = 0;
    let totalItemsGained = 0;

    if (maxCycles > 0 && State.labCrew && Array.isArray(State.labCrew.members)) {
        State.labCrew.members.forEach(mem => {
            if (!mem.mutated || mem.autoActive === false) return;
            if (typeof mem.hunger !== 'number') mem.hunger = 100;
            if (mem.hunger <= 0) return;

            const gJobBonus = typeof getMemberGeneJobBonuses === 'function'
                ? getMemberGeneJobBonuses(mem)
                : { dropMult: 1.0, chanceBonus: 0, hungerSavePct: 0, doubleTickChance: 0, xpMult: 1.0 };
            const hungerLoss = Math.max(0.4, 2 * (1 - (gJobBonus.hungerSavePct || 0) / 100));
            const possibleTicks = Math.min(maxCycles, Math.floor(mem.hunger / hungerLoss));
            if (possibleTicks <= 0) return;

            mem.hunger = Math.max(0, +(mem.hunger - possibleTicks * hungerLoss).toFixed(1));
            totalLabCycles += possibleTicks;

            const doubleMult = 1 + (gJobBonus.doubleTickChance || 0) / 100;
            const effTicks = Math.max(1, Math.round(possibleTicks * doubleMult));
            const pwr = Math.max(1, Math.round((mem.tendencyLvl || 1) * (mem.serumTier || 1) * (gJobBonus.xpMult || 1)));

            if (mem.tendency === 'guard') {
                if (typeof addXp === 'function') addXp(pwr * effTicks);
                State.user.coins = (State.user.coins || 0) + pwr * effTicks;
                totalItemsGained += effTicks;
            } else {
                const roleObj = (typeof LAB_TENDENCIES !== 'undefined') ? LAB_TENDENCIES[mem.tendency] : null;
                const defaultByJob = {
                    miner: [{ id: 'item_ore', chance: 75, min: 1, max: 3 }, { id: 'item_coal', chance: 45, min: 1, max: 2 }],
                    gatherer: [{ id: 'item_mint', chance: 75, min: 1, max: 3 }, { id: 'item_sage', chance: 45, min: 1, max: 2 }]
                };
                const customDrops = (roleObj && Array.isArray(roleObj.drops) && roleObj.drops.length)
                    ? roleObj.drops
                    : (defaultByJob[mem.tendency] || [{ id: 'item_mint', chance: 65, min: 1, max: 2 }]);
                const gMult = ((mem.gene && mem.gene.dropMult) || 1) * (gJobBonus.dropMult || 1);

                customDrops.forEach(d => {
                    const effChance = Math.min(100, (d.chance || 50) + (gJobBonus.chanceBonus || 0)) / 100;
                    const avgQty = ((d.min || 1) + (d.max || 2)) / 2;
                    const expectedTotal = Math.floor(effTicks * effChance * avgQty * gMult);
                    if (expectedTotal > 0 && typeof addItem === 'function') {
                        addItem(d.id, expectedTotal);
                        totalItemsGained += expectedTotal;
                    }
                });
            }
        });

        // Прогресс болезней за прошедшие часы (1 проверка болезни = 1 час)
        const diseaseHours = Math.min(48, Math.floor(elapsedSec / 3600));
        if (diseaseHours > 0 && typeof processLabDiseasesTick === 'function') {
            for (let h = 0; h < diseaseHours; h++) {
                processLabDiseasesTick();
            }
        }
    }

    if (totalLabCycles > 0) {
        summaryParts.push('отсек: ' + totalLabCycles + ' циклов');
    }

    const hrs = Math.floor(elapsedSec / 3600);
    const mins = Math.floor((elapsedSec % 3600) / 60);
    const timeLabel = hrs > 0 ? (hrs + ' ч. ' + mins + ' мин.') : (mins + ' мин.');

    if (summaryParts.length && typeof pushLabReport === 'function') {
        pushLabReport('Офлайн-прогресс за ' + timeLabel + ': ' + summaryParts.join(', '));
    }
    if (elapsedSec >= 120 && typeof showToast === 'function') {
        setTimeout(() => {
            showToast('С возвращением! Прошло ' + timeLabel + (summaryParts.length ? (' (' + summaryParts.join(', ') + ')') : ''));
        }, 600);
    }
    if (typeof saveState === 'function') saveState(true);
}

    if (data.theme_cfg) applyThemeConfig(data.theme_cfg);
    try { if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel(); } catch (e) { console.error(e); }
    try { processOfflineTimeProgress(); } catch (e) { console.error(e); }
    return true;
}

async function enterGame(isManual = false) {
    try {
        if (await syncFromServer()) {
            placeNavBar();
            document.getElementById('game-header').style.display = 'flex';
            document.getElementById('main-nav').style.display = 'flex';
            goToMain();
            updateAllUI();
        } else if (isManual) {
            ['reg-error', 'login-error'].forEach(id => {
                const el = document.getElementById(id);
                if (el) { el.textContent = 'Не удалось сохранить сессию. Разрешите cookies для 127.0.0.1'; el.style.display = 'block'; }
            });
        }
    } catch (e) {
        console.error(e);
        const el = document.getElementById('login-error') || document.getElementById('reg-error');
        if (el) { el.textContent = 'Ошибка входа: ' + (e && e.message ? e.message : e); el.style.display = 'block'; }
    }
}

async function logout() {
    toggleMenu();
    closeShopSheet();
    if (typeof closeNpcSheet === 'function') closeNpcSheet();
    await Api.post('/api/auth/logout');
    localStorage.removeItem('rpg_auth_token');
    resetLocalState();
    document.getElementById('game-header').style.display = 'none';
    document.getElementById('main-nav').style.display = 'none';
    switchScreen('screen-login');
    clearNavActive();
}

async function resetProgress() {
    if (confirm('Сбросить весь прогресс и очистить почту?')) {
        await Api.post('/api/reset');
        resetLocalState();
        try { if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel(); } catch (e) { console.error(e); }
        saveState();
        setTimeout(() => location.reload(), 300);
    }
}
document.addEventListener('DOMContentLoaded', () => { enterGame(false); });

window.addEventListener('load', function() { enterGame(false); });
