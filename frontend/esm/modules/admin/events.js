/**
 * Подмодуль `admin/events` (выделен без изменения исходного `admin.js`).
 * @module esm/modules/admin/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `admApplyMySelfStats` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admResetAllLabCooldowns` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admHealAllLabCrew` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `filterSelectOptionsByQuery` (слой `events`).
 * @param {unknown} selectEl
 * @param {string} query
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `attachSearchToAllItemSelects` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `onAdminItemTagChange` (слой `events`).
 * @param {unknown} tagVal
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `addMailItemRow` (слой `events`).
 * @param {unknown} defaultId
 * @param {unknown} defaultCount
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `getNpcQuestsMap` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function getNpcQuestsMap() {
    if (!window.NPC_QUESTS_DATA) window.NPC_QUESTS_DATA = {};
    return window.NPC_QUESTS_DATA;
}

/**
 * Функция `updateQuestDestValue` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function updateQuestDestValue() {
    const destInp = document.getElementById('ed-q-dest');
    const areaSel = document.getElementById('ed-q-area');
    const areaWrap = document.getElementById('ed-q-area-wrap');
    if (!destInp) return;
    if (admQuestPeriod === 'story') {
        if (areaWrap) areaWrap.style.display = 'none';
        destInp.value = 'main';
    } else if (admQuestPeriod === '24h' || admQuestPeriod === '7d') {
        if (areaWrap) areaWrap.style.display = 'block';
        const isLab = areaSel && areaSel.value === 'lab';
        destInp.value = (admQuestPeriod === '24h') ? (isLab ? 'lab_daily' : 'daily') : (isLab ? 'lab_weekly' : 'weekly');
    }
}

/**
 * Функция `switchAdmQuestSubTab` (слой `events`).
 * @param {unknown} sub
 * @param {unknown} el
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `addRecReqRow` (слой `events`).
 * @param {unknown} itemId
 * @param {number} qty
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function addRecReqRow(itemId = '', qty = 1) {
    const box = document.getElementById('ed-rec-req-list');
    if (box) box.insertAdjacentHTML('beforeend', renderRecReqRow(itemId, qty));
}

/**
 * Функция `addLocDropRow` (слой `events`).
 * @param {unknown} itemId
 * @param {unknown} minQ
 * @param {unknown} maxQ
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function addLocDropRow(itemId = '', minQ = 1, maxQ = 2) {
    const box = document.getElementById('ed-loc-drops-list');
    if (box) box.insertAdjacentHTML('beforeend', renderLocDropRow(itemId, minQ, maxQ));
}

/**
 * Функция `addItemEffectRow` (слой `events`).
 * @param {unknown} type
 * @param {unknown} value
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function addItemEffectRow(type = 'energy', value = 10) {
    const box = document.getElementById('ed-it-effects-list');
    if (box) box.insertAdjacentHTML('beforeend', renderItemEffectRow(type, value));
}

/**
 * Функция `checkDuplicateItemId` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function checkDuplicateItemId() {
    const id = (document.getElementById('ed-it-id')?.value || '').trim();
    const st = document.getElementById('ed-it-id-status');
    if (!st) return;
    st.innerHTML = (id && ITEMS[id]) ? '<span style="font-size:11px;color:#f59e0b;">Предмет с таким ID уже существует (будет обновлён)</span>' : '';
}

/**
 * Функция `clearItemEditor` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `appendDropId` (слой `events`).
 * @param {unknown} val
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function appendDropId(val) { addLocDropRow(val, 1, 2); }

/**
 * Функция `appendReqId` (слой `events`).
 * @param {unknown} val
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function appendReqId(val) { addRecReqRow(val, 1); }

/**
 * Функция `makeRefRow` (слой `events`).
 * @param {unknown} label
 * @param {unknown} codeVal
 * @param {unknown} copyable
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admDelObj` (слой `events`).
 * @param {unknown} kind
 * @param {string} key
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admDelObj(kind, key) {
    if (!key) return showToast('ID');
    if (confirm('Удалить ' + key + '?')) admPost({ action: 'delete_override', kind, key });
}

/**
 * Функция `admResetDesign` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admResetDesign() { admPost({ action: 'save_theme', theme: {} }); setTimeout(() => location.reload(), 350); }

/**
 * Функция `admBan` (слой `events`).
 * @param {unknown} uid
 * @param {unknown} b
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admBan(uid, b) { admPost({ action: 'ban', user_id: uid, banned: b }); }

/**
 * Функция `admDel` (слой `events`).
 * @param {unknown} uid
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function admDel(uid) { if (confirm('Удалить?')) admPost({ action: 'delete', user_id: uid }); }

/**
 * Функция `restoreAdminDrafts` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `clearAdminDrafts` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function clearAdminDrafts() {
    try { localStorage.removeItem(ADM_DRAFT_KEY); } catch (e) {}
}

/**
 * Функция `admApplySelfRank` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admDelRank` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `addLabRoleDropRow` (слой `events`).
 * @param {unknown} itemId
 * @param {unknown} chance
 * @param {unknown} minV
 * @param {unknown} maxV
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admInstantVolunteer` (слой `events`).
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `admAddLabBonus` (слой `events`).
 * @param {unknown} pts
 * @param {unknown} rep
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `addLootRow` (слой `events`).
 * @param {unknown} containerId
 * @param {unknown} itemId
 * @param {unknown} chance
 * @param {unknown} minV
 * @param {unknown} maxV
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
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
 * Функция `readLootRows` (слой `events`).
 * @param {unknown} containerId
 * @returns {import("../../../ts/game_types.js").ApiResponse | unknown}
 */
export function readLootRows(containerId) {
    return Array.from(document.querySelectorAll('#' + containerId + ' .loot-row')).map(row => ({
        id: row.querySelector('.loot-id')?.value || 'item_ore',
        chance: Math.max(1, Math.min(100, parseInt(row.querySelector('.loot-ch')?.value || '50', 10) || 50)),
        min: Math.max(1, parseInt(row.querySelector('.loot-min')?.value || '1', 10) || 1),
        max: Math.max(1, parseInt(row.querySelector('.loot-max')?.value || '2', 10) || 2)
    }));
}
