/**
 * Подмодуль `admin/api` (выделен без изменения исходного `admin.js`).
 * @module esm/modules/admin/api
 */

/**
 * Функция `admDeleteCrewMember` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admDeleteCrewMember() {
    const memId = document.getElementById('my-mem-sel')?.value;
    if (!memId || !State.labCrew || !Array.isArray(State.labCrew.members)) return showToast('Выберите подопечного');
    const idx = State.labCrew.members.findIndex(x => x.id === memId);
    if (idx === -1) return;
    const m = State.labCrew.members[idx];
    if (m.equippedTool && typeof addItem === 'function') addItem(m.equippedTool, 1);
    State.labCrew.members.splice(idx, 1);
    if (typeof selectedLabMemberId !== 'undefined' && selectedLabMemberId === memId) selectedLabMemberId = null;
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    renderAdmin();
    showToast('Подопечный «' + m.name + '» удалён из отсека');
}

/**
 * Функция `loadMyCrewMemberToEdit` (слой `api`).
 * @param {unknown} memId
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadMyCrewMemberToEdit(memId) {
    const m = (State.labCrew?.members || []).find(x => x.id === memId);
    if (!m) return;
    document.getElementById('my-mem-name').value = m.name || '';
    document.getElementById('my-mem-gender').value = m.gender || 'm';
    document.getElementById('my-mem-age').value = typeof m.age === 'number' ? m.age : 22;
    document.getElementById('my-mem-job').value = m.affinityJob || m.tendency || 'gatherer';
    document.getElementById('my-mem-hobby').value = m.hobby || 'reading';
    document.getElementById('my-mem-int').value = m.stats?.int ?? 2;
    document.getElementById('my-mem-str').value = m.stats?.str ?? 2;
    document.getElementById('my-mem-will').value = m.stats?.will ?? 2;
    document.getElementById('my-mem-loyal').value = m.stats?.loyal ?? 3;
    if (document.getElementById('my-mem-lvl')) document.getElementById('my-mem-lvl').value = m.level || 1;
    if (document.getElementById('my-mem-hunger')) document.getElementById('my-mem-hunger').value = typeof m.hunger === 'number' ? m.hunger : 100;
    if (document.getElementById('my-mem-disease')) document.getElementById('my-mem-disease').value = m.disease || '';
    if (document.getElementById('my-mem-mut')) document.getElementById('my-mem-mut').value = m.mutId || '';
}

/**
 * Функция `saveMyCrewMemberEdit` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function saveMyCrewMemberEdit() {
    const memId = document.getElementById('my-mem-sel')?.value;
    const m = (State.labCrew?.members || []).find(x => x.id === memId);
    if (!m) return showToast('Выберите подопечного');

    const nm = document.getElementById('my-mem-name')?.value.trim();
    if (nm) m.name = nm;
    m.gender = document.getElementById('my-mem-gender')?.value === 'f' ? 'f' : 'm';
    const rawAge = document.getElementById('my-mem-age')?.value.trim();
    if (rawAge !== '') m.age = Math.max(0, parseInt(rawAge, 10) || 0);

    m.affinityJob = document.getElementById('my-mem-job')?.value || 'gatherer';
    m.tendency = m.affinityJob;
    m.hobby = document.getElementById('my-mem-hobby')?.value || 'reading';

    if (!m.stats) m.stats = { int: 2, str: 2, will: 2, loyal: 3 };
    const rInt = document.getElementById('my-mem-int')?.value.trim();
    const rStr = document.getElementById('my-mem-str')?.value.trim();
    const rWill = document.getElementById('my-mem-will')?.value.trim();
    const rLoy = document.getElementById('my-mem-loyal')?.value.trim();
    if (rInt !== '') m.stats.int = Math.max(1, parseInt(rInt, 10) || 1);
    if (rStr !== '') m.stats.str = Math.max(1, parseInt(rStr, 10) || 1);
    if (rWill !== '') m.stats.will = Math.max(1, parseInt(rWill, 10) || 1);
    if (rLoy !== '') m.stats.loyal = Math.max(1, parseInt(rLoy, 10) || 1);

    const rLvl = document.getElementById('my-mem-lvl')?.value.trim();
    if (rLvl !== '') m.level = Math.max(1, parseInt(rLvl, 10) || 1);
    const rHun = document.getElementById('my-mem-hunger')?.value.trim();
    m.hunger = rHun !== '' ? Math.max(0, Math.min(100, parseInt(rHun, 10) || 100)) : 100;

    const disVal = document.getElementById('my-mem-disease')?.value || '';
    m.disease = disVal || null;
    m.diseaseTicks = disVal ? Math.max(1, m.diseaseTicks || 1) : 0;

    const mutVal = document.getElementById('my-mem-mut')?.value || '';
    if (mutVal && typeof MUTAGEN_RECIPES !== 'undefined') {
        const mutObj = MUTAGEN_RECIPES.find(x => x.id === mutVal);
        if (mutObj) {
            m.mutated = true;
            m.mutId = mutObj.id;
            m.form = mutObj.formTitle || mutObj.name;
            m.formTag = mutObj.formTag || 'МУТАНТ';
            m.serumTier = Math.max(1, m.serumTier || 1);
        }
    } else if (mutVal === 'clear') {
        m.mutated = false;
        m.mutId = null;
        const lowR = typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F';
        m.form = 'Человек [' + (m.rank || lowR) + ']';
        m.formTag = 'РАНГ ' + (m.rank || lowR);
        m.serumTier = 0;
    }

    if (typeof saveState === 'function') saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    renderAdmin();
    showToast('Подопечный обновлён!');
}

/**
 * Функция `loadNpcQuestToEditor` (слой `api`).
 * @param {unknown} nqId
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadNpcQuestToEditor(nqId) {
    const map = getNpcQuestsMap();
    const q = map[nqId];
    if (!q) return;
    document.getElementById('ed-nq-id').value = q.id || nqId;
    document.getElementById('ed-nq-giver').value = q.giver || 'none';
    document.getElementById('ed-nq-title').value = q.title || '';
    document.getElementById('ed-nq-dialog-give').value = q.dialogGive || '';
    document.getElementById('ed-nq-dialog-done').value = q.dialogDone || '';
    document.getElementById('ed-nq-desc').value = q.desc || '';
    document.getElementById('ed-nq-type').value = q.type || 'deliver';
    document.getElementById('ed-nq-target').value = q.target || '';
    document.getElementById('ed-nq-cnt').value = q.count || 1;
    document.getElementById('ed-nq-lvl').value = q.minLevel || 1;
    document.getElementById('ed-nq-coins').value = (q.reward && q.reward.coins) || 0;
    document.getElementById('ed-nq-xp').value = (q.reward && q.reward.xp) || 0;
    const rit = q.reward && q.reward.items ? Object.keys(q.reward.items)[0] || '' : '';
    const rcnt = rit ? q.reward.items[rit] : 0;
    document.getElementById('ed-nq-ritem').value = rit;
    document.getElementById('ed-nq-rcnt').value = rcnt;
}

/**
 * Функция `admSaveNpcQuest` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveNpcQuest() {
    const id = (document.getElementById('ed-nq-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID NPC-квеста');
    const giver = document.getElementById('ed-nq-giver')?.value || 'none';
    const rit = document.getElementById('ed-nq-ritem')?.value || '';
    const rcnt = parseInt(document.getElementById('ed-nq-rcnt')?.value || '0', 10) || 0;
    const data = {
        id,
        giver,
        title: (document.getElementById('ed-nq-title')?.value || '').trim() || id,
        dialogGive: (document.getElementById('ed-nq-dialog-give')?.value || '').trim() || 'У меня есть для тебя поручение.',
        dialogDone: (document.getElementById('ed-nq-dialog-done')?.value || '').trim() || 'Отличная работа, вот твоя награда!',
        desc: (document.getElementById('ed-nq-desc')?.value || '').trim() || 'Поручение от местного жителя.',
        type: document.getElementById('ed-nq-type')?.value || 'deliver',
        target: (document.getElementById('ed-nq-target')?.value || '').trim() || 'item_ore',
        count: Math.max(1, parseInt(document.getElementById('ed-nq-cnt')?.value || '1', 10) || 1),
        minLevel: Math.max(1, parseInt(document.getElementById('ed-nq-lvl')?.value || '1', 10) || 1),
        reward: {
            coins: Math.max(0, parseInt(document.getElementById('ed-nq-coins')?.value || '0', 10) || 0),
            xp: Math.max(0, parseInt(document.getElementById('ed-nq-xp')?.value || '0', 10) || 0),
            items: {}
        }
    };
    if (rit && rcnt > 0) data.reward.items[rit] = rcnt;
    getNpcQuestsMap()[id] = data;
    admPost({ action: 'save_override', kind: 'npc_quests', key: id, data });
}

/**
 * Функция `loadItemToEditor` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadItemToEditor(id) {
    const it = ITEMS[id]; if (!it) return;
    document.getElementById('ed-it-id').value = it.id || id;
    document.getElementById('ed-it-name').value = it.name || '';
    if (document.getElementById('ed-it-tag')) document.getElementById('ed-it-tag').value = it.tag || 'РЕС';
    if (document.getElementById('ed-it-rank')) document.getElementById('ed-it-rank').value = it.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    if (document.getElementById('ed-it-price')) document.getElementById('ed-it-price').value = it.price || '';
    if (document.getElementById('ed-it-curr')) document.getElementById('ed-it-curr').value = it.currency || 'coins';
    if (document.getElementById('ed-it-inshop')) document.getElementById('ed-it-inshop').checked = it.inShop !== false;
    if (document.getElementById('ed-it-twohanded')) document.getElementById('ed-it-twohanded').checked = !!it.twoHanded;
    if (document.getElementById('ed-it-desc')) document.getElementById('ed-it-desc').value = it.desc || '';
    const eff = document.getElementById('ed-it-effects-list');
    if (eff) {
        eff.innerHTML = '';
        (it.effects || []).forEach(e => addItemEffectRow(e.type, e.value));
    }
    checkDuplicateItemId();
}

/**
 * Функция `loadLocToEditor` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadLocToEditor(id) {
    const loc = LOCATIONS.find(l => l.id === id); if (!loc) return;
    document.getElementById('ed-loc-id').value = loc.id || '';
    document.getElementById('ed-loc-name').value = loc.name || '';
    document.getElementById('ed-loc-tag').value = loc.tag || '';
    if (document.getElementById('ed-loc-rank')) document.getElementById('ed-loc-rank').value = loc.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    document.getElementById('ed-loc-cost').value = loc.cost || 1;
    document.getElementById('ed-loc-lvl').value = loc.minLvl || 1;
    if (document.getElementById('ed-loc-desc')) document.getElementById('ed-loc-desc').value = loc.desc || '';
    const box = document.getElementById('ed-loc-drops-list');
    if (box) {
        box.innerHTML = '';
        (loc.drops || []).forEach(d => addLocDropRow(d.id, d.min, d.max));
    }
}

/**
 * Функция `loadRecToEditor` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadRecToEditor(id) {
    const rec = RECIPES.find(r => r.id === id); if (!rec) return;
    document.getElementById('ed-rec-id').value = rec.id || '';
    document.getElementById('ed-rec-name').value = rec.name || '';
    document.getElementById('ed-rec-tag').value = rec.tag || '';
    if (document.getElementById('ed-rec-tab')) document.getElementById('ed-rec-tab').value = rec.tab || 'craft';
    if (document.getElementById('ed-rec-out')) document.getElementById('ed-rec-out').value = rec.outId || rec.id || '';
    document.getElementById('ed-rec-eng').value = rec.energy || 3;
    document.getElementById('ed-rec-xp').value = rec.xp || 5;
    const box = document.getElementById('ed-rec-req-list');
    if (box) {
        box.innerHTML = '';
        Object.entries(rec.req || {}).forEach(([k, v]) => addRecReqRow(k, v));
    }
}

/**
 * Функция `loadQuestToEditor` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadQuestToEditor(id) {
    const allQ = [...(typeof QUESTS_DATA !== 'undefined' ? QUESTS_DATA : []), ...(typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []), ...(typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : [])];
    const q = allQ.find(x => x.id === id); if (!q) return;
    if (document.getElementById('ed-q-id')) document.getElementById('ed-q-id').value = q.id || '';
    if (document.getElementById('ed-q-title')) document.getElementById('ed-q-title').value = q.title || '';
    if (document.getElementById('ed-q-desc')) document.getElementById('ed-q-desc').value = q.desc || '';
    if (document.getElementById('ed-q-type')) document.getElementById('ed-q-type').value = q.type || 'craft';
    if (document.getElementById('ed-q-target')) document.getElementById('ed-q-target').value = q.target || '';
    if (document.getElementById('ed-q-cnt')) document.getElementById('ed-q-cnt').value = q.count || q.need || 1;
    if (document.getElementById('ed-q-lvl')) document.getElementById('ed-q-lvl').value = q.minLevel || 1;
    if (document.getElementById('ed-q-rank')) document.getElementById('ed-q-rank').value = q.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const coins = (q.reward && typeof q.reward.coins === 'number') ? q.reward.coins : (q.coins || 0);
    if (document.getElementById('ed-q-coins')) document.getElementById('ed-q-coins').value = coins;
    const rit = (q.reward && q.reward.items) ? (Object.keys(q.reward.items)[0] || '') : '';
    const rcnt = rit ? q.reward.items[rit] : 0;
    if (document.getElementById('ed-q-ritem')) document.getElementById('ed-q-ritem').value = rit;
    if (document.getElementById('ed-q-rcnt')) document.getElementById('ed-q-rcnt').value = rcnt;
}

/**
 * Функция `admPost` (слой `api`).
 * @param {unknown} payload
 * @returns {Promise<import("../../../ts/game_types.js").ApiResponse | unknown>}
 */
export async function admPost(payload) {
    const d = await Api.post('/api/admin/action', payload);
    showToast(d.msg || 'Выполнено');
    const _scr = document.getElementById('screen-admin');
    const _prevScroll = _scr ? _scr.scrollTop : 0;
    await syncFromServer(); updateAllUI(); await renderAdmin();
    if (_scr) _scr.scrollTop = _prevScroll;
}

/**
 * Функция `admSendMail` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSendMail() {
    const mode = document.getElementById('mail-mode')?.value || 'all';
    const selected = Array.from(document.querySelectorAll('.mail-u-chk:checked')).map(x => x.value);
    const items = {};
    document.querySelectorAll('#mail-items-rows .mail-item-row').forEach(row => {
        const iid = row.querySelector('.mail-row-iid')?.value || '';
        const cnt = parseInt(row.querySelector('.mail-row-cnt')?.value || '0', 10);
        if (iid && cnt > 0) {
            items[iid] = (items[iid] || 0) + cnt;
        }
    });
    admPost({
        action: 'give_item',
        target_mode: mode,
        user_ids: selected,
        items,
        coins: parseInt(document.getElementById('mail-coins')?.value || '0', 10) || 0,
        gems: parseInt(document.getElementById('mail-gems')?.value || '0', 10) || 0,
        levels: parseInt(document.getElementById('mail-lvls')?.value || '0', 10) || 0,
        points: parseInt(document.getElementById('mail-pts')?.value || '0', 10) || 0,
        title: (document.getElementById('mail-title')?.value || '').trim() || 'Уведомление',
        body: (document.getElementById('mail-body')?.value || '').trim()
    });
}

/**
 * Функция `admSaveQuest` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveQuest() {
    const id = document.getElementById('ed-q-id').value.trim();
    if (!id) return showToast('Укажи ID');
    const rit = document.getElementById('ed-q-ritem').value;
    const rcnt = parseInt(document.getElementById('ed-q-rcnt').value || '0', 10);
    const data = {
        id,
        title: document.getElementById('ed-q-title').value.trim() || id,
        desc: document.getElementById('ed-q-desc').value.trim() || '...',
        type: document.getElementById('ed-q-type').value,
        target: document.getElementById('ed-q-target').value.trim() || 'core',
        count: Math.max(1, parseInt(document.getElementById('ed-q-cnt').value || '1', 10)),
        minLevel: Math.max(1, parseInt(document.getElementById('ed-q-lvl').value || '1', 10)),
        rank: (document.getElementById('ed-q-rank')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase(),
        dest: document.getElementById('ed-q-dest')?.value || 'main',
        reward: { coins: parseInt(document.getElementById('ed-q-coins').value || '0', 10), items: {} }
    };
    if (rit && rcnt > 0) data.reward.items[rit] = rcnt;
    admPost({ action: 'save_override', kind: 'quests', key: id, data });
}

/**
 * Функция `admSaveItem` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveItem() {
    const idEl = document.getElementById('ed-it-id');
    const id = (idEl ? idEl.value : '').trim();
    if (!id) return showToast('Укажите ID предмета');

    const name = (document.getElementById('ed-it-name')?.value || '').trim() || id;
    const tag = (document.getElementById('ed-it-tag')?.value || 'РЕС').trim();
    const rank = (document.getElementById('ed-it-rank')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase();
    const rawPrice = (document.getElementById('ed-it-price')?.value || '').trim();
    const price = rawPrice !== '' ? Math.max(0, parseInt(rawPrice, 10) || 0) : 0;
    const currency = document.getElementById('ed-it-curr')?.value === 'gems' ? 'gems' : 'coins';

    const inShop = !!document.getElementById('ed-it-inshop')?.checked;
    const isSeed = !!document.getElementById('ed-it-inseed')?.checked;
    const inLab = !!document.getElementById('ed-it-inlab')?.checked;
    const edible = !!document.getElementById('ed-it-edible')?.checked;
    const rawSat = (document.getElementById('ed-it-satiety')?.value || '').trim();
    const satiety = rawSat !== '' ? Math.max(0, parseInt(rawSat, 10) || 0) : 0;

    const fgId = document.getElementById('ed-it-foodgene')?.value || '';
    const rawFgPct = (document.getElementById('ed-it-foodgenepct')?.value || '').trim();
    const fgPct = rawFgPct !== '' ? Math.max(1, Math.min(100, parseInt(rawFgPct, 10) || 10)) : 10;
    const foodGenes = fgId ? [{ locusId: fgId, pct: fgPct }] : [];

    const chestKey = (document.getElementById('ed-it-key')?.value || '').trim();
    const chestLoot = typeof readLootRows === 'function' ? readLootRows('ed-it-chest-list') : [];
    const effects = typeof readItemEffectRows === 'function' ? readItemEffectRows() : [];
    const desc = (document.getElementById('ed-it-desc')?.value || '').trim();

    const data = {
        id,
        name,
        tag,
        rank,
        price,
        currency,
        inShop,
        inLab,
        gardenType: isSeed ? 'seed' : (tag === 'УРОЖАЙ' ? 'crop' : ''),
        gardenRole: isSeed ? 'seed' : (tag === 'УРОЖАЙ' ? 'crop' : ''),
        edible,
        satiety,
        foodGenes,
        chestKey,
        chestLoot,
        effects,
        desc
    };

    ITEMS[id] = Object.assign(ITEMS[id] || {}, data);
    if (typeof clearAdminDrafts === 'function') clearAdminDrafts();
    admPost({ action: 'save_override', kind: 'items', key: id, data });
}

/**
 * Функция `admSaveLoc` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveLoc() {
    const id = document.getElementById('ed-loc-id').value.trim(); if (!id) return showToast('ID');
    const drops = []; document.querySelectorAll('#ed-loc-drops-list .adm-drop-row').forEach(r => { const id = r.querySelector('.adm-drop-id').value; const mn = Math.max(1, parseInt(r.querySelector('.adm-drop-min').value || '1', 10)); const mx = Math.max(mn, parseInt(r.querySelector('.adm-drop-max').value || String(mn), 10)); if (id) drops.push(mn === 1 && mx === 1 ? id : { id, min: mn, max: mx }); });
    const data = { id, name: document.getElementById('ed-loc-name').value.trim() || id, tag: document.getElementById('ed-loc-tag').value.trim() || 'ЛОК',
        rank: ((document.getElementById('ed-loc-rank') || {}).value || 'E').toUpperCase(), energyCost: parseInt(document.getElementById('ed-loc-cost').value || '5', 10), minLevel: parseInt(document.getElementById('ed-loc-lvl').value || '1', 10), desc: ((document.getElementById('ed-loc-desc') || {}).value || '').trim(), drops: drops.length ? drops : ['item_wood'] };
    admPost({ action: 'save_override', kind: 'locs', key: id, data });
}

/**
 * Функция `admSaveRec` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveRec() {
    const id = document.getElementById('ed-rec-id').value.trim(); if (!id) return showToast('ID');
    const cost = {}; document.querySelectorAll('#ed-rec-req-list .adm-req-row').forEach(r => { const k = r.querySelector('.adm-req-id').value; const v = parseInt(r.querySelector('.adm-req-qty').value || '1', 10); if (k && v > 0) cost[k] = (cost[k] || 0) + v; });
    admPost({ action: 'save_override', kind: 'recipes', key: id, data });
}

/**
 * Функция `admSaveDesign` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveDesign() {
    admPost({ action: 'save_theme', theme: {
        accent: document.getElementById('des-accent').value.trim(),
        accentLight: document.getElementById('des-light').value.trim(),
        accentGlow: document.getElementById('des-glow').value.trim(),
        radius: document.getElementById('des-rad').value.trim()
    }});
}

/**
 * Функция `admSaveRoles` (слой `api`).
 * @param {unknown} uid
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveRoles(uid) {
    const list = Array.from(document.querySelectorAll('.role-chk-' + uid + ':checked')).map(x => x.value);
    admPost({ action: 'role', user_id: uid, roles: list });
}

/**
 * Функция `saveAdminDrafts` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function saveAdminDrafts() {
    const tab = document.getElementById('adm-tab-edit');
    const qTab = document.getElementById('adm-tab-quests');
    if (!tab && !qTab) return;
    const fields = {};
    document.querySelectorAll('#screen-admin input[id], #screen-admin select[id], #screen-admin textarea[id]').forEach(el => {
        fields[el.id] = el.value;
    });
    const effects = [];
    document.querySelectorAll('#ed-it-effects-list .adm-eff-row').forEach(row => {
        effects.push({
            type: row.querySelector('.adm-eff-type').value,
            val: row.querySelector('.adm-eff-val').value
        });
    });
    try {
        const drops = []; document.querySelectorAll('#ed-loc-drops-list .adm-drop-row').forEach(r => drops.push({ id: r.querySelector('.adm-drop-id').value, min: r.querySelector('.adm-drop-min').value, max: r.querySelector('.adm-drop-max').value })); localStorage.setItem(ADM_DRAFT_KEY, JSON.stringify({ fields, effects, drops }));
    } catch (e) {}
}

/**
 * Функция `loadRankToEditor` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadRankToEditor(id) {
    const rk = RANKS_LIST.find(x => x.id === id);
    if (!rk) return;
    document.getElementById('ed-rk-id').value = rk.id;
    document.getElementById('ed-rk-order').value = rk.order;
    document.getElementById('ed-rk-name').value = rk.name || '';
    document.getElementById('ed-rk-color').value = rk.color || '#2b7fff';
    document.getElementById('ed-rk-rp').value = rk.rp || 0;
    document.getElementById('ed-rk-coins').value = rk.coins || 0;
}

/**
 * Функция `admSaveRank` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveRank() {
    const id = (document.getElementById('ed-rk-id').value || '').trim().toUpperCase();
    if (!id) return showToast('Укажи код ранга (например G или SS)');
    const order = parseInt(document.getElementById('ed-rk-order').value || '15', 10);
    const old = RANKS_LIST.find(x => x.id === id);
    const data = {
        id,
        order,
        name: (document.getElementById('ed-rk-name').value || '').trim() || id,
        color: document.getElementById('ed-rk-color').value || '#2b7fff',
        rp: Math.max(0, parseInt(document.getElementById('ed-rk-rp').value || '50', 10)),
        coins: Math.max(0, parseInt(document.getElementById('ed-rk-coins').value || '100', 10)),
        items: (old && old.items) || {}
    };
    admPost({ action: 'save_override', kind: 'ranks', key: id, data });
}

/**
 * Функция `loadLabRoleToEditor` (слой `api`).
 * @param {unknown} roleId
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadLabRoleToEditor(roleId) {
    const map = typeof LAB_TENDENCIES !== 'undefined' ? LAB_TENDENCIES : {};
    const r = map[roleId];
    if (!r) return;
    if (document.getElementById('ed-lr-id')) document.getElementById('ed-lr-id').value = roleId;
    if (document.getElementById('ed-lr-name')) document.getElementById('ed-lr-name').value = r.name || '';
    if (document.getElementById('ed-lr-desc')) document.getElementById('ed-lr-desc').value = r.desc || '';
    if (document.getElementById('ed-lr-reqgene')) document.getElementById('ed-lr-reqgene').value = r.reqGene || '';
    if (document.getElementById('ed-lr-outdoor')) document.getElementById('ed-lr-outdoor').checked = !!r.outdoor;
    const box = document.getElementById('ed-lr-drops-list');
    if (box) {
        box.innerHTML = '';
        (r.drops || []).forEach(d => addLabRoleDropRow(d.id, d.chance, d.min, d.max));
    }
}

/**
 * Функция `admSaveLabRole` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveLabRole() {
    const id = (document.getElementById('ed-lr-id')?.value || '').trim();
    if (!id) return showToast('Введите ID роли');
    const name = (document.getElementById('ed-lr-name')?.value || '').trim() || id;
    const desc = (document.getElementById('ed-lr-desc')?.value || '').trim();
    const reqGene = document.getElementById('ed-lr-reqgene')?.value || '';
    const outdoor = !!document.getElementById('ed-lr-outdoor')?.checked;
    const drops = Array.from(document.querySelectorAll('#ed-lr-drops-list .lr-drop-row')).map(row => ({
        id: row.querySelector('.lr-id')?.value || 'item_ore',
        chance: Math.max(1, Math.min(100, parseInt(row.querySelector('.lr-ch')?.value || '50', 10) || 50)),
        min: Math.max(1, parseInt(row.querySelector('.lr-min')?.value || '1', 10) || 1),
        max: Math.max(1, parseInt(row.querySelector('.lr-max')?.value || '2', 10) || 2)
    }));
    const data = { id, name, desc, reqGene, outdoor, drops };
    if (typeof LAB_TENDENCIES !== 'undefined') LAB_TENDENCIES[id] = data;
    admPost({ action: 'save_override', kind: 'lab_roles', key: id, data });
}

/**
 * Функция `loadGemOfferToEditor` (слой `api`).
 * @param {unknown} gId
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function loadGemOfferToEditor(gId) {
    const list = typeof GEM_OFFERS !== 'undefined' ? GEM_OFFERS : [];
    const g = list.find(x => x.id === gId);
    if (!g) return;
    if (document.getElementById('ed-gm-id')) document.getElementById('ed-gm-id').value = g.id || '';
    if (document.getElementById('ed-gm-price')) document.getElementById('ed-gm-price').value = g.price || 10;
    if (document.getElementById('ed-gm-name')) document.getElementById('ed-gm-name').value = g.name || '';
    if (document.getElementById('ed-gm-desc')) document.getElementById('ed-gm-desc').value = g.desc || '';
    if (document.getElementById('ed-gm-eff')) document.getElementById('ed-gm-eff').value = g.effect || 'max_energy';
    if (document.getElementById('ed-gm-val')) document.getElementById('ed-gm-val').value = g.val || 1;
}

/**
 * Функция `admSaveGemOffer` (слой `api`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admSaveGemOffer() {
    const id = (document.getElementById('ed-gm-id')?.value || '').trim();
    if (!id) return showToast('Введите ID гем-товара');
    const price = Math.max(1, parseInt(document.getElementById('ed-gm-price')?.value || '10', 10) || 10);
    const name = (document.getElementById('ed-gm-name')?.value || '').trim() || id;
    const desc = (document.getElementById('ed-gm-desc')?.value || '').trim();
    const effect = document.getElementById('ed-gm-eff')?.value || 'max_energy';
    const val = Math.max(1, parseInt(document.getElementById('ed-gm-val')?.value || '1', 10) || 1);
    const data = { id, tag: 'ГЕМ', name, desc, price, effect, val };
    admPost({ action: 'save_override', kind: 'gem_offers', key: id, data });
}
