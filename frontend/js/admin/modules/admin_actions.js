// Автовынос обработчиков и логики из admin.js

/**
 * Модульная функция `admApplyMySelfStats` (вынесена из admin.js).
 * @returns {any}
 */
export function admApplyMySelfStats() {
    const u = State.user;
    if (!u) return;
    const vCoins = document.getElementById('my-ed-coins')?.value.trim();
    const vGems  = document.getElementById('my-ed-gems')?.value.trim();
    const vLvl   = document.getElementById('my-ed-lvl')?.value.trim();
    const vEng   = document.getElementById('my-ed-eng')?.value.trim();
    const vMaxE  = document.getElementById('my-ed-maxeng')?.value.trim();
    const vPts   = document.getElementById('my-ed-pts')?.value.trim();

    if (vCoins !== '') u.coins = Math.max(0, parseInt(vCoins, 10) || 0);
    if (vGems  !== '') u.gems  = Math.max(0, parseInt(vGems, 10) || 0);
    if (vLvl   !== '') {
        u.level = Math.max(1, parseInt(vLvl, 10) || 1);
        u.xpThreshold = Math.floor(150 * Math.pow(1.65, u.level - 1));
    }
    if (vEng   !== '') u.energy = Math.max(0, parseInt(vEng, 10) || 0);
    if (vMaxE  !== '') u.maxEnergy = Math.max(10, parseInt(vMaxE, 10) || 100);
    if (vPts   !== '') u.freePoints = Math.max(0, parseInt(vPts, 10) || 0);

    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (State.labCrew) {
        const vLabPts = document.getElementById('my-ed-labpts')?.value.trim();
        const vLabRep = document.getElementById('my-ed-labrep')?.value.trim();
        const vLabDna = document.getElementById('my-ed-labdna')?.value.trim();
        const vLabRisk = document.getElementById('my-ed-labrisk')?.value.trim();
        const vLabCap = document.getElementById('my-ed-labcap')?.value.trim();
        if (vLabPts !== '') State.labCrew.labPoints = Math.max(0, parseInt(vLabPts, 10) || 0);
        if (vLabRep !== '') State.labCrew.rep = Math.max(0, parseInt(vLabRep, 10) || 0);
        if (vLabDna !== '') State.labCrew.dnaPoints = Math.max(0, parseInt(vLabDna, 10) || 0);
        if (vLabRisk !== '') State.labCrew.outdoorRisk = Math.max(0, Math.min(100, parseInt(vLabRisk, 10) || 0));
        if (vLabCap !== '') {
            if (!State.labCrew.skills) State.labCrew.skills = { stealth: 0, speed: 0, capacity: 0 };
            State.labCrew.skills.capacity = Math.max(0, parseInt(vLabCap, 10) || 0);
        }
    }

    if (typeof saveState === 'function') saveState();
    if (typeof updateAllUI === 'function') updateAllUI();
    showToast('Ваши личные данные обновлены!');
}

/**
 * Модульная функция `admResetAllLabCooldowns` (вынесена из admin.js).
 * @returns {any}
 */
export function admResetAllLabCooldowns() {
    if (!State.labCrew) return;
    State.labCrew.pendingApp = null;
    (State.labCrew.members || []).forEach(m => {
        m.breedCooldownUntil = 0;
        m.nextDnaSampleAt = 0;
        m.nextBioAt = 0;
    });
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Все таймеры родов, образцов ДНК и био-даров сброшены!');
}

/**
 * Модульная функция `admHealAllLabCrew` (вынесена из admin.js).
 * @returns {any}
 */
export function admHealAllLabCrew() {
    if (!State.labCrew) return;
    (State.labCrew.members || []).forEach(m => {
        m.hunger = 100;
        m.mind = 100;
        m.instinct = 10;
        m.disease = null;
        m.diseaseTicks = 0;
    });
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    if (typeof renderAdmin === 'function') renderAdmin();
    showToast('Весь отсек полностью накормлен и вылечен!');
}

/**
 * Модульная функция `admDeleteCrewMember` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `loadMyCrewMemberToEdit` (вынесена из admin.js).
 * @param {any} memId
 * @returns {any}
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
 * Модульная функция `saveMyCrewMemberEdit` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `filterSelectOptionsByQuery` (вынесена из admin.js).
 * @param {any} selectEl
 * @param {any} query
 * @returns {any}
 */
export function filterSelectOptionsByQuery(selectEl, query) {
    if (!selectEl) return;
    const q = (query || '').trim().toLowerCase();
    if (!selectEl._allOptionsBackup) {
        selectEl._allOptionsBackup = Array.from(selectEl.options).map(opt => ({
            value: opt.value,
            text: opt.text,
            group: opt.parentElement && opt.parentElement.tagName === 'OPTGROUP' ? opt.parentElement.label : ''
        }));
    }
    const prevVal = selectEl.value;
    const filtered = selectEl._allOptionsBackup.filter(o =>
        !o.value || !q || o.text.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
    selectEl.innerHTML = filtered.map(o =>
        '<option value="' + esc(o.value) + '">' + esc(o.text) + '</option>'
    ).join('');
    if (filtered.some(o => o.value === prevVal)) selectEl.value = prevVal;
}

/**
 * Модульная функция `attachSearchToAllItemSelects` (вынесена из admin.js).
 * @returns {any}
 */
export function attachSearchToAllItemSelects() {
    document.querySelectorAll('select.adm-item-searchable').forEach(sel => {
        if (sel.dataset.searchAttached) return;
        sel.dataset.searchAttached = '1';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'adm-input';
        inp.style.cssText = 'margin-bottom:4px;padding:6px 10px;font-size:11px;';
        inp.placeholder = 'Поиск предмета...';
        inp.oninput = () => filterSelectOptionsByQuery(sel, inp.value);
        sel.parentElement.insertBefore(inp, sel);
    });
}

/**
 * Модульная функция `onAdminItemTagChange` (вынесена из admin.js).
 * @param {any} tagVal
 * @returns {any}
 */
export function onAdminItemTagChange(tagVal) {
    const preset = (typeof ITEM_TAG_PRESETS !== 'undefined' ? ITEM_TAG_PRESETS : []).find(p => p.tag === tagVal);
    if (!preset) return;
    const sh = document.getElementById('ed-it-inshop');
    const sd = document.getElementById('ed-it-inseed');
    const lb = document.getElementById('ed-it-inlab');
    if (sh) sh.checked = !!preset.shop;
    if (sd) sd.checked = !!preset.seed;
    if (lb) lb.checked = !!preset.lab;
}

/**
 * Модульная функция `addMailItemRow` (вынесена из admin.js).
 * @param {any} defaultId
 * @param {any} defaultCount
 * @returns {any}
 */
export function addMailItemRow(defaultId = '', defaultCount = '') {
    const list = document.getElementById('mail-items-rows') || document.getElementById('mail-items-list');
    if (!list) return;
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === defaultId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    const row = document.createElement('div');
    row.className = 'mail-item-row';
    row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap;padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,0.02);';
    row.innerHTML =
        '<input type="text" class="adm-input no-draft" style="margin-bottom:4px;width:100%;padding:6px 10px;font-size:11px;" placeholder="Поиск предмета для этой строки..." oninput="filterSelectOptionsByQuery(this.parentElement.querySelector(\'.mail-row-iid\'), this.value)">' +
        '<select class="adm-input mail-row-iid" style="margin-bottom:0;flex:1.5;min-width:0;">' +
            '<option value="">-- Без предмета --</option>' + iOpts +
        '</select>' +
        '<input class="adm-input mail-row-cnt" type="number" style="margin-bottom:0;width:85px;" value="' + defaultCount + '" placeholder="Кол-во">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>';
    list.appendChild(row);
}

/**
 * Модульная функция `getNpcQuestsMap` (вынесена из admin.js).
 * @returns {any}
 */
export function getNpcQuestsMap() {
    if (!window.NPC_QUESTS_DATA) window.NPC_QUESTS_DATA = {};
    return window.NPC_QUESTS_DATA;
}

/**
 * Модульная функция `switchAdmQuestSubTab` (вынесена из admin.js).
 * @param {any} sub
 * @param {any} el
 * @returns {any}
 */
export function switchAdmQuestSubTab(sub, el) {
    admQuestPeriod = sub;
    document.querySelectorAll('#adm-q-subtabs .tab').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');

    const stdBox = document.getElementById('adm-q-standard-box');
    const npcBox = document.getElementById('adm-q-npc-box');
    if (sub === 'npc') {
        if (stdBox) stdBox.style.display = 'none';
        if (npcBox) npcBox.style.display = 'block';
        return;
    }
    if (stdBox) stdBox.style.display = 'block';
    if (npcBox) npcBox.style.display = 'none';

    const sStory = document.getElementById('q-sel-story');
    const sDaily = document.getElementById('q-sel-daily');
    const sWeekly = document.getElementById('q-sel-weekly');
    if (sStory) sStory.style.display = sub === 'story' ? 'block' : 'none';
    if (sDaily) sDaily.style.display = sub === '24h' ? 'block' : 'none';
    if (sWeekly) sWeekly.style.display = sub === '7d' ? 'block' : 'none';
    updateQuestDestValue();
}

/**
 * Модульная функция `loadNpcQuestToEditor` (вынесена из admin.js).
 * @param {any} nqId
 * @returns {any}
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
 * Модульная функция `admSaveNpcQuest` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `addRecReqRow` (вынесена из admin.js).
 * @param {any} itemId
 * @param {any} qty
 * @returns {any}
 */
export function addRecReqRow(itemId = '', qty = 1) {
    const box = document.getElementById('ed-rec-req-list');
    if (box) box.insertAdjacentHTML('beforeend', renderRecReqRow(itemId, qty));
}

/**
 * Модульная функция `addLocDropRow` (вынесена из admin.js).
 * @param {any} itemId
 * @param {any} minQ
 * @param {any} maxQ
 * @returns {any}
 */
export function addLocDropRow(itemId = '', minQ = 1, maxQ = 2) {
    const box = document.getElementById('ed-loc-drops-list');
    if (box) box.insertAdjacentHTML('beforeend', renderLocDropRow(itemId, minQ, maxQ));
}

/**
 * Модульная функция `addItemEffectRow` (вынесена из admin.js).
 * @param {any} type
 * @param {any} value
 * @returns {any}
 */
export function addItemEffectRow(type = 'energy', value = 10) {
    const box = document.getElementById('ed-it-effects-list');
    if (box) box.insertAdjacentHTML('beforeend', renderItemEffectRow(type, value));
}

/**
 * Модульная функция `checkDuplicateItemId` (вынесена из admin.js).
 * @returns {any}
 */
export function checkDuplicateItemId() {
    const id = (document.getElementById('ed-it-id')?.value || '').trim();
    const st = document.getElementById('ed-it-id-status');
    if (!st) return;
    st.innerHTML = (id && ITEMS[id]) ? '<span style="font-size:11px;color:#f59e0b;">Предмет с таким ID уже существует (будет обновлён)</span>' : '';
}

/**
 * Модульная функция `clearItemEditor` (вынесена из admin.js).
 * @returns {any}
 */
export function clearItemEditor() {
    ['ed-it-id', 'ed-it-name', 'ed-it-price', 'ed-it-satiety', 'ed-it-foodgenepct', 'ed-it-key', 'ed-it-desc'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
    });
    const eff = document.getElementById('ed-it-effects-list'); if (eff) eff.innerHTML = '';
    const ch = document.getElementById('ed-it-chest-list'); if (ch) ch.innerHTML = '';
    checkDuplicateItemId();
}

/**
 * Модульная функция `loadItemToEditor` (вынесена из admin.js).
 * @param {any} id
 * @returns {any}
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
 * Модульная функция `loadLocToEditor` (вынесена из admin.js).
 * @param {any} id
 * @returns {any}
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
 * Модульная функция `loadRecToEditor` (вынесена из admin.js).
 * @param {any} id
 * @returns {any}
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
 * Модульная функция `loadQuestToEditor` (вынесена из admin.js).
 * @param {any} id
 * @returns {any}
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
 * Модульная функция `appendDropId` (вынесена из admin.js).
 * @param {any} val
 * @returns {any}
 */
export function appendDropId(val) { addLocDropRow(val, 1, 2); }

/**
 * Модульная функция `appendReqId` (вынесена из admin.js).
 * @param {any} val
 * @returns {any}
 */
export function appendReqId(val) { addRecReqRow(val, 1); }

/**
 * Модульная функция `makeRefRow` (вынесена из admin.js).
 * @param {any} label
 * @param {any} codeVal
 * @param {any} copyable
 * @returns {any}
 */
export function makeRefRow(label, codeVal, copyable) {
    if (!copyable) {
        return '<div class="ref-row"><span class="ref-code" style="cursor:default;">' + esc(label) + '</span><span class="ref-label">' + esc(codeVal) + '</span></div>';
    }
    return '<div class="ref-row">' +
        '<button type="button" class="ref-code copyable" onclick="copyId(\'' + esc(codeVal) + '\')" title="Нажмите, чтобы скопировать">' + esc(codeVal) + '</button>' +
        '<span class="ref-label">' + esc(label) + '</span>' +
    '</div>';
}

/**
 * Модульная функция `admPost` (вынесена из admin.js).
 * @param {any} payload
 * @returns {any}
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
 * Модульная функция `admSendMail` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `admSaveQuest` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `admSaveItem` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `admSaveLoc` (вынесена из admin.js).
 * @returns {any}
 */
export function admSaveLoc() {
    const id = document.getElementById('ed-loc-id').value.trim(); if (!id) return showToast('ID');
    const drops = []; document.querySelectorAll('#ed-loc-drops-list .adm-drop-row').forEach(r => { const id = r.querySelector('.adm-drop-id').value; const mn = Math.max(1, parseInt(r.querySelector('.adm-drop-min').value || '1', 10)); const mx = Math.max(mn, parseInt(r.querySelector('.adm-drop-max').value || String(mn), 10)); if (id) drops.push(mn === 1 && mx === 1 ? id : { id, min: mn, max: mx }); });
    const data = { id, name: document.getElementById('ed-loc-name').value.trim() || id, tag: document.getElementById('ed-loc-tag').value.trim() || 'ЛОК',
        rank: ((document.getElementById('ed-loc-rank') || {}).value || 'E').toUpperCase(), energyCost: parseInt(document.getElementById('ed-loc-cost').value || '5', 10), minLevel: parseInt(document.getElementById('ed-loc-lvl').value || '1', 10), desc: ((document.getElementById('ed-loc-desc') || {}).value || '').trim(), drops: drops.length ? drops : ['item_wood'] };
    admPost({ action: 'save_override', kind: 'locs', key: id, data });
}

/**
 * Модульная функция `admSaveRec` (вынесена из admin.js).
 * @returns {any}
 */
export function admSaveRec() {
    const id = document.getElementById('ed-rec-id').value.trim(); if (!id) return showToast('ID');
    const cost = {}; document.querySelectorAll('#ed-rec-req-list .adm-req-row').forEach(r => { const k = r.querySelector('.adm-req-id').value; const v = parseInt(r.querySelector('.adm-req-qty').value || '1', 10); if (k && v > 0) cost[k] = (cost[k] || 0) + v; });
    admPost({ action: 'save_override', kind: 'recipes', key: id, data });
}

/**
 * Модульная функция `admDelObj` (вынесена из admin.js).
 * @param {any} kind
 * @param {any} key
 * @returns {any}
 */
export function admDelObj(kind, key) {
    if (!key) return showToast('ID');
    if (confirm('Удалить ' + key + '?')) admPost({ action: 'delete_override', kind, key });
}

/**
 * Модульная функция `admSaveDesign` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `admResetDesign` (вынесена из admin.js).
 * @returns {any}
 */
export function admResetDesign() { admPost({ action: 'save_theme', theme: {} }); setTimeout(() => location.reload(), 350); }

/**
 * Модульная функция `admBan` (вынесена из admin.js).
 * @param {any} uid
 * @param {any} b
 * @returns {any}
 */
export function admBan(uid, b) { admPost({ action: 'ban', user_id: uid, banned: b }); }

/**
 * Модульная функция `admDel` (вынесена из admin.js).
 * @param {any} uid
 * @returns {any}
 */
export function admDel(uid) { if (confirm('Удалить?')) admPost({ action: 'delete', user_id: uid }); }

/**
 * Модульная функция `admSaveRoles` (вынесена из admin.js).
 * @param {any} uid
 * @returns {any}
 */
export function admSaveRoles(uid) {
    const list = Array.from(document.querySelectorAll('.role-chk-' + uid + ':checked')).map(x => x.value);
    admPost({ action: 'role', user_id: uid, roles: list });
}

/**
 * Модульная функция `saveAdminDrafts` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `restoreAdminDrafts` (вынесена из admin.js).
 * @returns {any}
 */
export function restoreAdminDrafts() {
    try {
        const raw = localStorage.getItem(ADM_DRAFT_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.fields) {
            Object.entries(data.fields).forEach(([id, val]) => {
                const el = document.getElementById(id);
                if (el && id !== 'ed-it-select') el.value = val;
            });
        }
        const box = document.getElementById('ed-it-effects-list');
        if (box && Array.isArray(data.effects) && data.effects.length > 0) {
            box.innerHTML = '';
            data.effects.forEach(ef => addItemEffectRow(ef.type, ef.val));
        }
        const dBox = document.getElementById('ed-loc-drops-list'); if (dBox && Array.isArray(data.drops) && data.drops.length) { dBox.innerHTML = ''; data.drops.forEach(d => addLocDropRow(d.id, d.min, d.max)); }
        if (typeof checkDuplicateItemId === 'function') checkDuplicateItemId();
    } catch (e) {}
}

/**
 * Модульная функция `clearAdminDrafts` (вынесена из admin.js).
 * @returns {any}
 */
export function clearAdminDrafts() {
    try { localStorage.removeItem(ADM_DRAFT_KEY); } catch (e) {}
}

/**
 * Модульная функция `admApplySelfRank` (вынесена из admin.js).
 * @returns {any}
 */
export function admApplySelfRank() {
    ensureRankState();
    const rk = document.getElementById('self-rank-sel')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const rp = Math.max(0, parseInt(document.getElementById('self-rp-inp')?.value || '0', 10));
    State.user.rank = rk;
    State.user.rankPoints = rp;
    saveState();
    updateAllUI();
    if (typeof renderProfile === 'function') renderProfile();
    if (typeof renderStatusScreen === 'function') renderStatusScreen();
    showToast('Установлен ранг ' + rk + ' (' + rp + ' RP)');
}

/**
 * Модульная функция `loadRankToEditor` (вынесена из admin.js).
 * @param {any} id
 * @returns {any}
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
 * Модульная функция `admSaveRank` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `admDelRank` (вынесена из admin.js).
 * @returns {any}
 */
export function admDelRank() {
    const id = (document.getElementById('ed-rk-id').value || '').trim().toUpperCase();
    if (!id) return showToast('Выбери или введи код ранга');
    if (RANKS_LIST.length <= 1) return showToast('Нельзя удалить последний ранг');
    if (confirm('Удалить ранг ' + id + '?')) {
        admPost({ action: 'delete_override', kind: 'ranks', key: id });
    }
}

/**
 * Модульная функция `addLabRoleDropRow` (вынесена из admin.js).
 * @param {any} itemId
 * @param {any} chance
 * @param {any} minV
 * @param {any} maxV
 * @returns {any}
 */
export function addLabRoleDropRow(itemId = 'item_ore', chance = 50, minV = 1, maxV = 3) {
    const box = document.getElementById('ed-lr-drops-list');
    if (!box) return;
    const opts = Object.values(ITEMS).map(it => '<option value="' + esc(it.id) + '"' + (it.id === itemId ? ' selected' : '') + '>' + esc(it.name) + '</option>').join('');
    box.insertAdjacentHTML('beforeend',
        '<div class="lr-drop-row" style="display:flex;gap:4px;align-items:center;margin-bottom:6px;">' +
            '<select class="adm-input lr-id" style="margin-bottom:0;flex:1.6;padding:8px;">' + opts + '</select>' +
            '<input class="adm-input lr-ch" type="number" min="1" max="100" value="' + chance + '" placeholder="%" style="margin-bottom:0;flex:0.5;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input lr-min" type="number" min="1" value="' + minV + '" placeholder="Мин" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input lr-max" type="number" min="1" value="' + maxV + '" placeholder="Макс" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<button type="button" class="adm-btn danger" style="padding:8px;" onclick="this.parentElement.remove()">×</button>' +
        '</div>'
    );
}

/**
 * Модульная функция `loadLabRoleToEditor` (вынесена из admin.js).
 * @param {any} roleId
 * @returns {any}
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
 * Модульная функция `admSaveLabRole` (вынесена из admin.js).
 * @returns {any}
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
 * Модульная функция `loadGemOfferToEditor` (вынесена из admin.js).
 * @param {any} gId
 * @returns {any}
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
 * Модульная функция `admSaveGemOffer` (вынесена из admin.js).
 * @returns {any}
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

/**
 * Модульная функция `admInstantVolunteer` (вынесена из admin.js).
 * @returns {any}
 */
export function admInstantVolunteer() {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (!State.labCrew) State.labCrew = { members: [], labPoints: 0, rep: 0, labQuests: [], skills: { stealth: 0, speed: 0, capacity: 0 } };
    if (typeof getMaxLabMembers === 'function' && State.labCrew.members.length >= getMaxLabMembers()) {
        if (!State.labCrew.skills) State.labCrew.skills = { stealth: 0, speed: 0, capacity: 0 };
        State.labCrew.skills.capacity = (State.labCrew.skills.capacity || 0) + 1;
    }
    State.labCrew.pendingApp = { readyAt: Date.now() - 1000, fast: true };
    if (typeof acceptArrivedVolunteer === 'function') {
        acceptArrivedVolunteer();
    }
    if (typeof labTab !== 'undefined') labTab = 'people';
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    if (typeof renderAdmin === 'function') renderAdmin();
    showToast('Доброволец сразу зачислен в Био-отсек (вкладка «Люди»)!');
}

/**
 * Модульная функция `admAddLabBonus` (вынесена из admin.js).
 * @param {any} pts
 * @param {any} rep
 * @returns {any}
 */
export function admAddLabBonus(pts = 5, rep = 15) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (!State.labCrew) return;
    const addP = Number(pts) || 5;
    const addR = Number(rep) || 15;
    State.labCrew.labPoints = (State.labCrew.labPoints || 0) + addP;
    State.labCrew.rep = (State.labCrew.rep || 0) + addR;
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + 10;
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Начислено: +' + addP + ' очк. лаб., +' + addR + ' rep и +10 Очков ДНК');
}

/**
 * Модульная функция `addLootRow` (вынесена из admin.js).
 * @param {any} containerId
 * @param {any} itemId
 * @param {any} chance
 * @param {any} minV
 * @param {any} maxV
 * @returns {any}
 */
export function addLootRow(containerId, itemId = 'item_ore', chance = 50, minV = 1, maxV = 2) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const opts = Object.values(ITEMS).map(it => '<option value="' + esc(it.id) + '"' + (it.id === itemId ? ' selected' : '') + '>' + esc(it.name) + '</option>').join('');
    box.insertAdjacentHTML('beforeend',
        '<div class="loot-row" style="display:flex;gap:4px;align-items:center;margin-bottom:6px;">' +
            '<select class="adm-input loot-id" style="margin-bottom:0;flex:1.6;padding:8px;">' + opts + '</select>' +
            '<input class="adm-input loot-ch" type="number" min="1" max="100" value="' + chance + '" placeholder="%" style="margin-bottom:0;flex:0.5;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input loot-min" type="number" min="1" value="' + minV + '" placeholder="Мин" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input loot-max" type="number" min="1" value="' + maxV + '" placeholder="Макс" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<button type="button" class="adm-btn danger" style="padding:8px;" onclick="this.parentElement.remove()">×</button>' +
        '</div>'
    );
}

/**
 * Модульная функция `readLootRows` (вынесена из admin.js).
 * @param {any} containerId
 * @returns {any}
 */
export function readLootRows(containerId) {
    return Array.from(document.querySelectorAll('#' + containerId + ' .loot-row')).map(row => ({
        id: row.querySelector('.loot-id')?.value || 'item_ore',
        chance: Math.max(1, Math.min(100, parseInt(row.querySelector('.loot-ch')?.value || '50', 10) || 50)),
        min: Math.max(1, parseInt(row.querySelector('.loot-min')?.value || '1', 10) || 1),
        max: Math.max(1, parseInt(row.querySelector('.loot-max')?.value || '2', 10) || 2)
    }));
}
