/**
 * Функция `getAllQuestDefs`.
 * @returns {any}
 */
function getAllQuestDefs() {
    const timed = (State.quests || []).filter(q => (q.isDaily || q.isWeekly) && q.def).map(q => q.def);
    return [...QUESTS_DATA, ...timed];
}

/**
 * Функция `checkTimedQuests`.
 * @returns {any}
 */
function checkTimedQuests() {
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
 * Функция `getQuestRank`.
 * @param {any} qd
 * @returns {any}
 */
function getQuestRank(qd) {
    if (qd && qd.rank && HUNTER_RANKS.includes(qd.rank.toUpperCase())) return qd.rank.toUpperCase();
    const lvl = (qd && qd.minLevel) || 1;
    if (lvl >= 10) return 'B';
    if (lvl >= 5) return 'C';
    if (lvl >= 2) return 'D';
    return 'F';
}

/**
 * Функция `syncQuestsWithLevel`.
 * @returns {any}
 */
function syncQuestsWithLevel() {
    ensureRankState();
    checkTimedQuests();
    const pIdx = getRankIndex(State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'));
    QUESTS_DATA.forEach(qd => {
        const qIdx = getRankIndex(getQuestRank(qd));
        if (pIdx >= qIdx && !State.quests.find(x => x.id === qd.id)) {
            State.quests.push({ id: qd.id, status: 'active', progress: 0 });
        }
    });
}

/**
 * Функция `updateQuestProgress`.
 * @param {any} type
 * @param {any} targetId
 * @param {any} amount
 * @returns {any}
 */
function updateQuestProgress(type, targetId, amount) {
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
 * Функция `formatMs`.
 * @param {any} ms
 * @returns {any}
 */
function formatMs(ms) {
    const sec = Math.max(0, Math.floor(ms / 1000));
    const d = Math.floor(sec / 86400);
    const h = String(Math.floor((sec % 86400) / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return (d > 0 ? d + 'д ' : '') + h + ':' + m + ':' + s;
}

setInterval(() => {
    const tEl = document.getElementById('daily-quest-timer');
    if (tEl && State.dailyResetAt) {
        const leftD = State.dailyResetAt - Date.now();
        const leftW = (State.weeklyResetAt || 0) - Date.now();
        if (leftD <= 0 || leftW <= 0) {
            checkTimedQuests();
            if (currentScreen === 'screen-quests') renderQuests();
        } else {
            tEl.textContent = '24ч: ' + formatMs(leftD) + ' · Неделя: ' + formatMs(leftW);
        }
    }
}, 1000);

let questsMainTab = 'guild';

/**
 * Функция `switchQuestsMainTab`.
 * @param {any} tab
 * @param {any} el
 * @returns {any}
 */
function switchQuestsMainTab(tab, el) {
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
 * Функция `renderNpcQuestsTab`.
 * @returns {any}
 */
function renderNpcQuestsTab() {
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
 * Функция `renderQuests`.
 * @returns {any}
 */
function renderQuests() {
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

/**
 * Функция `startQuest`.
 * @param {any} id
 * @returns {any}
 */
function startQuest(id) {
    const q = State.quests.find(x => x.id === id);
    if (q) { q.status = 'active'; saveState(); renderQuests(); }
}

/**
 * Функция `deliverQuest`.
 * @param {any} id
 * @returns {any}
 */
function deliverQuest(id) {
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
 * Функция `claimReward`.
 * @param {any} id
 * @returns {any}
 */
function claimReward(id) {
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
