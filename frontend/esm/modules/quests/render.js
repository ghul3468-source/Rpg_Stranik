/**
 * Подмодуль `quests/render` (выделен без изменения `quests.js`).
 * @module esm/modules/quests/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `updateQuestProgress` (слой `render`).
 * @param {unknown} type
 * @param {unknown} targetId
 * @param {number} amount
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function updateQuestProgress(type, targetId, amount) {
    amount = amount || 1;
    let changed = false;
    const allDefs = getAllQuestDefs();
    State.quests.forEach(q => {
        if (q.status === 'active') {
            const data = allDefs.find(d => d.id === q.id);
            if (data && data.type === type && data.target === targetId) {
                q.progress += amount;
                if (q.progress >= data.count) q.status = 'completed';
                changed = true;
            }
        }
    });
    if (changed) saveState();
}

/**
 * Функция `renderNpcQuestsTab` (слой `render`).
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function renderNpcQuestsTab() {
    const list = document.getElementById('quests-list');
    if (!list) return;
    const map = window.NPC_QUESTS_DATA || {};
    const userNq = (State.user && State.user.npcQuests) || {};
    const allLocs = typeof getAllMapLocations === 'function' ? getAllMapLocations() : [];

    const entries = Object.values(map).filter(q => q && q.giver && q.giver !== 'none');
    let act = 0, done = 0;

    const cards = entries.map(q => {
        const st = userNq[q.id];
        const status = st ? st.status : 'available';
        if (status === 'claimed') { done++; return ''; }
        if (status === 'active' || status === 'completed') act++;

        const need = q.count || 1;
        const cur = !st ? 0 : (q.type === 'deliver' ? countItem(q.target) : (st.progress || 0));
        const isReady = st && (cur >= need || status === 'completed');
        const pct = Math.min(100, Math.round((Math.min(cur, need) / need) * 100));

        const locObj = allLocs.find(l => l.id === q.giver);
        const locName = locObj ? locObj.name : q.giver;
        const npcName = (locObj && Array.isArray(locObj.npcs) && locObj.npcs[0]) ? locObj.npcs[0].name : 'Местный житель';

        let badgeHtml = '<span style="font-size:10px;border:1px solid #f59e0b;color:#f59e0b;padding:1px 6px;border-radius:6px;margin-right:6px;">ОТ NPC</span>';
        let statusText = !st
            ? '<span style="font-size:11px;color:#f59e0b;">Можно взять у NPC</span>'
            : (isReady
                ? '<span style="font-size:11px;color:#10b981;font-weight:700;">Готово! Поговорите с NPC для сдачи</span>'
                : '<span style="font-size:11px;color:var(--text-muted);">В процессе</span>');

        const rewParts = [];
        if (q.reward && q.reward.coins > 0) rewParts.push('+' + q.reward.coins + ' мон.');
        if (q.reward && q.reward.xp > 0) rewParts.push('+' + q.reward.xp + ' XP');
        if (q.reward && q.reward.items) {
            Object.entries(q.reward.items).forEach(([iid, cnt]) => {
                if (cnt > 0) rewParts.push(((ITEMS[iid] && ITEMS[iid].name) || iid) + ' x' + cnt);
            });
        }

        const goBtn = '<button type="button" class="btn-craft active" style="margin-top:8px;" onclick="if(typeof travelToLocation===\'function\'){travelToLocation(\'' + esc(q.giver) + '\'); switchScreen(\'screen-map\');}">' +
            (isReady ? ('Перейти к NPC для сдачи (' + esc(locName) + ')') : (!st ? ('Взять у ' + esc(npcName) + ' (' + esc(locName) + ')') : ('К локации: ' + esc(locName)))) +
        '</button>';

        return '<div class="craft-card" style="border-left:3px solid ' + (isReady ? '#10b981' : '#f59e0b') + ';">' +
            '<div class="craft-header" style="margin-bottom:4px;">' +
                '<h3>' + badgeHtml + esc(q.title) + '</h3>' +
                '<span style="font-size:12px;color:var(--text-muted);">' + Math.min(cur, need) + '/' + need + '</span>' +
            '</div>' +
            '<p style="font-size:11px;color:var(--accent);margin-bottom:4px;">Выдаёт: <b>' + esc(npcName) + '</b> · ' + esc(locName) + '</p>' +
            '<p style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">' + esc(q.desc) + '</p>' +
            '<div class="progress-bg" style="margin-bottom:10px;"><div class="progress-fill" style="width:' + pct + '%;background:' + (isReady ? '#10b981' : '#f59e0b') + ';"></div></div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<p style="font-size:11px;color:var(--accent);font-weight:600;">Награда: ' + (rewParts.join(' · ') || 'Благодарность') + '</p>' +
                statusText +
            '</div>' +
            goBtn +
        '</div>';
    }).filter(Boolean);

    const actEl = document.getElementById('quest-active-count');
    const doneEl = document.getElementById('quest-done-count');
    if (actEl) actEl.textContent = act;
    if (doneEl) doneEl.textContent = done;

    list.innerHTML = cards.length
        ? cards.join('')
        : '<div class="craft-card"><p class="hint-text">Пока нет доступных поручений от NPC в локациях.</p></div>';
}

/**
 * Функция `renderQuests` (слой `render`).
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function renderQuests() {
    const tGuild = document.getElementById('qtab-guild');
    const tNpc = document.getElementById('qtab-npc');
    if (tGuild) tGuild.classList.toggle('active', questsMainTab === 'guild');
    if (tNpc) tNpc.classList.toggle('active', questsMainTab === 'npc');

    if (questsMainTab === 'npc') {
        return renderNpcQuestsTab();
    }

    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    const qContainer = document.getElementById('quests-list') || document.querySelector('#screen-quests .main-content');
    if (qContainer && curLocId !== 'guild_hall') {
        const locObj = (typeof getAllMapLocations === 'function' ? getAllMapLocations() : []).find(l => l.id === curLocId);
        const locName = locObj ? locObj.name : 'другой локации';
        qContainer.innerHTML =
            '<div class="craft-card" style="border:1px dashed var(--accent);text-align:center;padding:16px;">' +
                '<h3 style="margin-bottom:6px;">Доска заданий Гильдии</h3>' +
                '<p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Контракты и задания принимаются и сдаются только в <b>Гильдии охотников</b> (сейчас вы в: ' + esc(locName) + ').</p>' +
                '<button type="button" class="btn-main" style="margin-top:0;" onclick="if(typeof travelToLocation===\'function\'){travelToLocation(\'guild_hall\'); renderQuests();}">Отправиться в Гильдию охотников</button>' +
            '</div>';
        return;
    }
    syncQuestsWithLevel();
    const list = document.getElementById('quests-list');
    if (!list) return;
    list.innerHTML = '';
    let act = 0, done = 0;
    const allDefs = getAllQuestDefs();

    const curRIdx = getRankIndex(State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'));
    State.quests.forEach(q => {
        const data = allDefs.find(d => d.id === q.id);
        if (!data) return;
        if (q.status !== 'done' && getRankIndex(getQuestRank(data)) > curRIdx) return;
        if (q.status === 'active' || q.status === 'completed') act++;
        if (q.status === 'done') { done++; return; }

        let btn = '';
        if (q.status === 'available') btn = '<span class="text-link" onclick="startQuest(\'' + q.id + '\')">Начать</span>';
        else if (q.status === 'active') btn = '<span style="font-size:11px;color:var(--text-muted);">' + (data.type === 'deliver' ? 'Ждёт сдачи' : 'В процессе') + '</span>';
        else if (q.status === 'completed') btn = '<span class="text-link" style="color:#2e7d32;" onclick="claimReward(\'' + q.id + '\')">Забрать</span>';

        const pct = Math.min(100, (q.progress / data.count) * 100);
        const deliverBtn = (data.type === 'deliver' && q.status === 'active')
            ? '<button class="btn-craft active" style="margin-top:10px;" onclick="deliverQuest(\'' + q.id + '\')">Сдать ' + data.count + ' × ' + ((ITEMS[data.target] && ITEMS[data.target].name) || data.target) + '</button>'
            : '';

        const qRank = getQuestRank(data);
        const qrColor = HUNTER_RANK_COLORS[qRank] || 'var(--accent)';
        let tag = '<span style="font-size:10px;font-weight:800;border:1px solid ' + qrColor + ';color:' + qrColor + ';padding:1px 6px;border-radius:6px;margin-right:6px;">РАНГ ' + qRank + '</span>';
        if (q.isDaily) tag += '<span style="font-size:10px;background:var(--accent-light);color:var(--accent);padding:2px 6px;border-radius:6px;margin-right:6px;">24Ч</span>';
        if (q.isWeekly) tag += '<span style="font-size:10px;background:rgba(156,39,176,0.16);color:#9c27b0;padding:2px 6px;border-radius:6px;margin-right:6px;">7Д</span>';

        const rewRp = ' · +' + ((data.reward && data.reward.rp) ? data.reward.rp : (10 + getRankIndex(qRank) * 8)) + ' RP';
        const rewGems = ((data.reward && data.reward.gems) ? (' · +' + data.reward.gems + ' гем.') : '') + rewRp;

        const card = document.createElement('div');
        card.className = 'craft-card';
        card.innerHTML =
            '<div class="craft-header" style="margin-bottom:5px;"><h3>' + tag + esc(data.title) + '</h3>' +
            '<span style="font-size:12px;color:var(--text-muted);">' + q.progress + '/' + data.count + '</span></div>' +
            '<p style="font-size:11px;color:var(--text-muted);margin-bottom:12px;">' + esc(data.desc) + '</p>' +
            '<div class="progress-bg" style="margin-bottom:12px;"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<p style="font-size:11px;color:var(--accent);font-weight:600;">+' + (data.reward.coins || 0) + ' монет' + rewGems + '</p>' +
            btn + '</div>' + deliverBtn;
        list.appendChild(card);
    });

    document.getElementById('quest-active-count').textContent = act;
    document.getElementById('quest-done-count').textContent = done;
}
