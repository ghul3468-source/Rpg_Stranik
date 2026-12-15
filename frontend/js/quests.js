function getAllQuestDefs() {
    const timed = (State.quests || []).filter(q => (q.isDaily || q.isWeekly) && q.def).map(q => q.def);
    return [...QUESTS_DATA, ...timed];
}

function checkTimedQuests() {
    const now = Date.now();
    let changed = false;

    if (!State.dailyResetAt || now >= State.dailyResetAt) {
        State.quests = (State.quests || []).filter(q => !q.isDaily);
        const dPool = typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : [];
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
        const wPool = typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : [];
        const pickedW = [...wPool].sort(() => Math.random() - 0.5).slice(0, 2);
        pickedW.forEach((wq, idx) => {
            const uid = wq.id + '_' + now + '_' + idx;
            State.quests.push({ id: uid, isWeekly: true, status: 'active', progress: 0, def: Object.assign({}, wq, { id: uid }) });
        });
        State.weeklyResetAt = now + 7 * 24 * 60 * 60 * 1000;
        changed = true;
    }

    if (changed) saveState();
}

function syncQuestsWithLevel() {
    checkTimedQuests();
    const lvl = State.user.level || 1;
    QUESTS_DATA.forEach(qd => {
        const minL = qd.minLevel || 1;
        if (lvl >= minL && !State.quests.find(x => x.id === qd.id)) {
            State.quests.push({ id: qd.id, status: 'active', progress: 0 });
        }
    });
}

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

function renderQuests() {
    syncQuestsWithLevel();
    const list = document.getElementById('quests-list');
    if (!list) return;
    list.innerHTML = '';
    let act = 0, done = 0;
    const allDefs = getAllQuestDefs();

    State.quests.forEach(q => {
        const data = allDefs.find(d => d.id === q.id);
        if (!data) return;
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

        let tag = '';
        if (q.isDaily) tag = '<span style="font-size:10px;background:var(--accent-light);color:var(--accent);padding:2px 6px;border-radius:6px;margin-right:6px;">24Ч</span>';
        if (q.isWeekly) tag = '<span style="font-size:10px;background:rgba(156,39,176,0.16);color:#9c27b0;padding:2px 6px;border-radius:6px;margin-right:6px;">7Д</span>';

        const rewGems = (data.reward && data.reward.gems) ? (' · +' + data.reward.gems + ' гем.') : '';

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

function startQuest(id) {
    const q = State.quests.find(x => x.id === id);
    if (q) { q.status = 'active'; saveState(); renderQuests(); }
}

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

function claimReward(id) {
    const q = State.quests.find(x => x.id === id);
    const data = getAllQuestDefs().find(d => d.id === id);
    if (q && data && q.status === 'completed') {
        q.status = 'done';
        State.user.coins += (data.reward.coins || 0);
        State.user.gems = (State.user.gems || 0) + (data.reward.gems || 0);
        if (data.reward.items) for (let k in data.reward.items) addItem(k, data.reward.items[k]);
        saveState(); renderQuests(); updateAllUI(); showToast('Награда получена');
    }
}
