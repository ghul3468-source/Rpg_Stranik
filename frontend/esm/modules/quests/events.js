/**
 * Подмодуль `quests/events` (выделен без изменения `quests.js`).
 * @module esm/modules/quests/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `getAllQuestDefs` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function getAllQuestDefs() {
    const timed = (State.quests || []).filter(q => (q.isDaily || q.isWeekly) && q.def).map(q => q.def);
    return [...QUESTS_DATA, ...timed];
}

/**
 * Функция `checkTimedQuests` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function checkTimedQuests() {
    const now = Date.now();
    let changed = false;
    const pRankIdx = getRankIndex((State.user && State.user.rank) || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'));

    if (!State.dailyResetAt || now >= State.dailyResetAt) {
        State.quests = (State.quests || []).filter(q => !q.isDaily);
        const dPool = (typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []).filter(q => getRankIndex(getQuestRank(q)) <= pRankIdx);
        const pickedD = [...dPool].sort(() => Math.random() - 0.5).slice(0, 3);
        pickedD.forEach((dq, idx) => {
            const uid = dq.id + '_' + now + '_' + idx;
            State.quests.push({ id: uid, isDaily: true, status: 'active', progress: 0, def: Object.assign({}, dq, { id: uid }) });
        });
        State.dailyResetAt = now + 24 * 60 * 60 * 1000;
        changed = true;
    }

    const hasWeekly = (State.quests || []).some(q => q.isWeekly && q.status !== 'done');
    if (!State.weeklyResetAt || now >= State.weeklyResetAt || !hasWeekly) {
        State.quests = (State.quests || []).filter(q => !q.isWeekly);
        const wPool = (typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : []).filter(q => getRankIndex(getQuestRank(q)) <= pRankIdx);
        const pickedW = [...wPool].sort(() => Math.random() - 0.5).slice(0, 2);
        pickedW.forEach((wq, idx) => {
            const uid = wq.id + '_' + now + '_' + idx;
            State.quests.push({ id: uid, isWeekly: true, status: 'active', progress: 0, def: Object.assign({}, wq, { id: uid }) });
        });
        State.weeklyResetAt = now + 7 * 24 * 60 * 60 * 1000;
        changed = true;
    }

    if (State.user && State.user.npcQuests && window.NPC_QUESTS_DATA) {
        Object.entries(State.user.npcQuests).forEach(([nqId, st]) => {
            if (!st || st.status !== 'active') return;
            const def = window.NPC_QUESTS_DATA[nqId];
            if (def && def.type === type && (def.target === targetId || def.target === 'any')) {
                st.progress = (st.progress || 0) + amount;
                if (st.progress >= (def.count || 1)) st.status = 'completed';
                changed = true;
            }
        });
    }
    if (changed) saveState();
}

/**
 * Функция `getQuestRank` (слой `events`).
 * @param {unknown} qd
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function getQuestRank(qd) {
    if (qd && qd.rank && HUNTER_RANKS.includes(qd.rank.toUpperCase())) return qd.rank.toUpperCase();
    const lvl = (qd && qd.minLevel) || 1;
    if (lvl >= 10) return 'B';
    if (lvl >= 5) return 'C';
    if (lvl >= 2) return 'D';
    return 'F';
}

/**
 * Функция `formatMs` (слой `events`).
 * @param {unknown} ms
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function formatMs(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(sec / 86400);
    const h = String(Math.floor((sec % 86400) / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return (d > 0 ? d + 'д ' : '') + h + ':' + m + ':' + s;
}

/**
 * Функция `switchQuestsMainTab` (слой `events`).
 * @param {string} tab
 * @param {unknown} el
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function switchQuestsMainTab(tab, el) {
    questsMainTab = tab === 'npc' ? 'npc' : 'guild';
    document.querySelectorAll('#quests-main-tabs .tab').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    else {
        const target = document.getElementById(questsMainTab === 'npc' ? 'qtab-npc' : 'qtab-guild');
        if (target) target.classList.add('active');
    }
    renderQuests();
}

/**
 * Функция `startQuest` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function startQuest(id) {
    const q = State.quests.find(x => x.id === id);
    if (q) { q.status = 'active'; saveState(); renderQuests(); }
}

/**
 * Функция `deliverQuest` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function deliverQuest(id) {
    const q = State.quests.find(x => x.id === id);
    const data = getAllQuestDefs().find(d => d.id === id);
    if (!q || !data || data.type !== 'deliver') return;
    if (countItem(data.target) < data.count) return showToast('Недостаточно ресурсов');
    removeItem(data.target, data.count);
    q.progress = data.count;
    q.status = 'completed';
    saveState(); renderQuests(); showToast('Сдано! Заберите награду');
}

/**
 * Функция `claimReward` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function claimReward(id) {
    const q = State.quests.find(x => x.id === id);
    const data = getAllQuestDefs().find(d => d.id === id);
    if (q && data && q.status === 'completed') {
        q.status = 'done';
        const rpReward = (data.reward && data.reward.rp) ? data.reward.rp : (10 + getRankIndex(getQuestRank(data)) * 8);
        addRankPoints(rpReward);
        State.user.coins += (data.reward.coins || 0);
        State.user.gems = (State.user.gems || 0) + (data.reward.gems || 0);
        if (data.reward.items) for (let k in data.reward.items) addItem(k, data.reward.items[k]);
        saveState(); renderQuests(); updateAllUI(); showToast('Награда получена');
    }
}
