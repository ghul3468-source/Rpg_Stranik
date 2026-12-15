let activeNpcId = null;

const RANK_UP_COSTS = { D: 10, C: 20, B: 35, A: 60 };
const RANK_ORDER = ['D', 'C', 'B', 'A', 'S'];

function ensureBarracksState() {
    if (!State.barracks || typeof State.barracks !== 'object') {
        State.barracks = { unlocked: true, workers: [] };
    }
    if (!Array.isArray(State.barracks.workers)) {
        State.barracks.workers = [];
    }
}

function getNextHireGemPrice() {
    ensureBarracksState();
    const prices = (typeof GAME_CONFIG !== 'undefined' && GAME_CONFIG.hireGemPrices) || [5, 10, 20, 35, 50];
    const n = State.barracks.workers.length;
    return prices[n] || 50;
}

function hireNewWorker() {
    ensureBarracksState();
    const maxW = (typeof GAME_CONFIG !== 'undefined' && GAME_CONFIG.maxWorkers) || 5;
    if (State.barracks.workers.length >= maxW) {
        return showToast('Максимум ' + maxW + ' бойцов');
    }
    const price = getNextHireGemPrice();
    if ((State.user.gems || 0) < price) {
        return showToast('Нужно ' + price + ' гемов');
    }
    State.user.gems -= price;
    const npc = typeof generateRandomNpc === 'function' ? generateRandomNpc() : {
        id: 'npc_' + Date.now(),
        name: 'Странник',
        rank: 'D',
        level: 1,
        xp: 0,
        xpNext: 50,
        affinity: 'hunt',
        hunger: 100,
        task: 'idle',
        gatheredTotal: 0
    };
    State.barracks.workers.push(npc);
    saveState();
    updateAllUI();
    renderBarracks();
    showToast('Нанят: ' + npc.name + ' [Ранг ' + npc.rank + ']');
}

function renderBarracks() {
    const box = document.getElementById('barracks-content');
    if (!box) return;

    const unlockLvl = (typeof GAME_CONFIG !== 'undefined' && GAME_CONFIG.barracksUnlockLevel) || 5;
    if (State.user.level < unlockLvl) {
        box.innerHTML = '<p class="hint-text">Казармы откроются на ' + unlockLvl + ' уровне</p>';
        return;
    }

    ensureBarracksState();
    State.barracks.unlocked = true;

    const workers = State.barracks.workers;
    const maxW = (typeof GAME_CONFIG !== 'undefined' && GAME_CONFIG.maxWorkers) || 5;
    const canHire = workers.length < maxW;
    const price = getNextHireGemPrice();

    let html = '<div class="barracks-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">' +
        '<h3>Отряд (' + workers.length + ' / ' + maxW + ')</h3>' +
        (canHire
            ? '<button class="task-btn active" onclick="hireNewWorker()">+ Нанять (' + price + ' гем.)</button>'
            : '<span style="font-size:12px;color:var(--accent);font-weight:600;">Максимум</span>') +
        '</div>' +
        '<p style="font-size:12px;color:var(--text-muted);margin-bottom:12px;">Нажмите на бойца, чтобы открыть статистику и назначить задачу</p>';

    if (workers.length === 0) {
        html += '<p class="hint-text" style="margin:14px 0;">В казарме никого нет. Наймите первого бойца за гемы!</p>';
    } else {
        html += workers.map(w => {
            const rInfo = NPC_DATA.ranks.find(r => r.id === w.rank) || NPC_DATA.ranks[0];
            const aInfo = NPC_DATA.affinities.find(a => a.id === w.affinity) || NPC_DATA.affinities[0];
            const tInfo = NPC_DATA.tasks.find(t => t.id === w.task) || NPC_DATA.tasks[0];
            return '<div class="worker-row" style="cursor:pointer;" onclick="openNpcSheet(\'' + esc(w.id) + '\')">' +
                '<div class="avatar" style="background:' + rInfo.color + ';">' + esc(w.rank) + '</div>' +
                '<div style="flex:1;">' +
                '<b>' + esc(w.name) + ' · Ур.' + w.level + '</b>' +
                '<p style="font-size:11px;color:var(--text-muted);">' + esc(aInfo.name) + ' · ' + esc(tInfo.name) + '</p>' +
                '<p style="font-size:10px;color:var(--text-muted);">Сытость: ' + Math.round(w.hunger) + '% · XP: ' + w.xp + '/' + w.xpNext + '</p>' +
                '</div>' +
                '<span style="font-size:18px;color:var(--accent);font-weight:700;">›</span>' +
                '</div>';
        }).join('');
    }

    box.innerHTML = html + '</div>';
}

function openNpcSheet(id) {
    activeNpcId = id;
    renderNpcSheet();
    document.getElementById('npcOverlay').classList.add('active');
    document.getElementById('npcSheet').classList.add('open');
}

function closeNpcSheet() {
    activeNpcId = null;
    document.getElementById('npcOverlay').classList.remove('active');
    document.getElementById('npcSheet').classList.remove('open');
}

function renderNpcSheet() {
    if (!activeNpcId) return;
    ensureBarracksState();
    const w = State.barracks.workers.find(x => x.id === activeNpcId);
    if (!w) return closeNpcSheet();

    const rInfo = NPC_DATA.ranks.find(r => r.id === w.rank) || NPC_DATA.ranks[0];
    const aInfo = NPC_DATA.affinities.find(a => a.id === w.affinity) || NPC_DATA.affinities[0];
    const bonus = Math.round((rInfo.mult - 1) * 100 + (w.level - 1) * 5);

    document.getElementById('npc-sheet-title').textContent = w.name + ' [Ранг ' + w.rank + ']';
    document.getElementById('npc-sheet-sub').textContent = 'Уровень ' + w.level + ' · Опыт ' + w.xp + ' / ' + w.xpNext;

    document.getElementById('npc-sheet-body').innerHTML =
        '<div class="stats-block">' +
        '<div class="stat-row"><span>Ранг</span><b style="color:' + rInfo.color + ';">' + w.rank + ' (x' + rInfo.mult + ')</b></div>' +
        '<div class="stat-row"><span>Склонность</span><b>' + esc(aInfo.name) + '</b></div>' +
        '<div class="stat-row"><span>Эффект тяги</span><span>' + esc(aInfo.desc) + '</span></div>' +
        '<div class="stat-row"><span>Бонус эффективности</span><b>+' + bonus + '%</b></div>' +
        '<div class="stat-row"><span>Добыто всего</span><b>' + (w.gatheredTotal || 0) + ' шт.</b></div>' +
        '<div class="stat-row"><span>Сытость</span><b>' + Math.round(w.hunger) + '%</b></div>' +
        '</div>' +
        '<p style="font-size:12px;font-weight:600;margin-bottom:8px;">Назначить задачу:</p>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;">' +
        NPC_DATA.tasks.map(t =>
            '<button class="task-btn ' + (w.task === t.id ? 'active' : '') + '" onclick="setWorkerTask(\'' + esc(w.id) + '\',\'' + t.id + '\')">' + t.name + '</button>'
        ).join('') +
        '</div>' +
        '<button class="btn-craft active" onclick="feedWorker(\'' + esc(w.id) + '\')">Покормить (походный паёк)</button>' +
        (w.rank !== 'S'
            ? '<button class="btn-craft active" style="margin-top:8px;" onclick="upgradeWorkerRank(\'' + esc(w.id) + '\')">Повысить ранг (' + (RANK_UP_COSTS[w.rank] || 50) + ' гем.)</button>'
            : '') +
        '<button class="btn-craft active" style="margin-top:8px;" onclick="rerollWorkerAffinity(\'' + esc(w.id) + '\')">Сменить тягу (5 гем.)</button>' +
        '<button class="btn-main" style="background:#d9363e;box-shadow:none;margin-top:8px;" onclick="dismissWorker(\'' + esc(w.id) + '\')">Уволить бойца</button>';
}

function setWorkerTask(id, task) {
    const w = State.barracks.workers.find(x => x.id === id);
    if (!w) return;
    w.task = task;
    saveState();
    renderNpcSheet();
    renderBarracks();
}

function feedWorker(id) {
    const w = State.barracks.workers.find(x => x.id === id);
    if (!w) return;
    if (countItem('item_ration') < 1) return showToast('Нужен походный паёк');
    removeItem('item_ration', 1);
    w.hunger = 100;
    saveState();
    renderNpcSheet();
    renderBarracks();
    showToast(w.name + ' накормлен');
}

function upgradeWorkerRank(id) {
    const w = State.barracks.workers.find(x => x.id === id);
    if (!w) return;
    const idx = RANK_ORDER.indexOf(w.rank);
    if (idx === -1 || idx >= RANK_ORDER.length - 1) return showToast('Максимальный ранг S');
    const cost = RANK_UP_COSTS[w.rank] || 50;
    if ((State.user.gems || 0) < cost) return showToast('Нужно ' + cost + ' гемов');
    State.user.gems -= cost;
    w.rank = RANK_ORDER[idx + 1];
    saveState();
    updateAllUI();
    renderNpcSheet();
    renderBarracks();
    showToast(w.name + ' повысил ранг до ' + w.rank);
}

function rerollWorkerAffinity(id) {
    const w = State.barracks.workers.find(x => x.id === id);
    if (!w) return;
    if ((State.user.gems || 0) < 5) return showToast('Нужно 5 гемов');
    const others = NPC_DATA.affinities.filter(a => a.id !== w.affinity);
    if (!others.length) return;
    State.user.gems -= 5;
    w.affinity = others[Math.floor(Math.random() * others.length)].id;
    saveState();
    updateAllUI();
    renderNpcSheet();
    renderBarracks();
    showToast('Новая склонность бойца!');
}

function dismissWorker(id) {
    if (!confirm('Уволить бойца?')) return;
    State.barracks.workers = State.barracks.workers.filter(x => x.id !== id);
    closeNpcSheet();
    saveState();
    renderBarracks();
}


setInterval(() => {
    if (!State.barracks || !Array.isArray(State.barracks.workers)) return;
    let changed = false;
    State.barracks.workers.forEach(w => {
        if (w.task === 'idle' || w.hunger <= 0) return;
        w.hunger = Math.max(0, w.hunger - 4);
        const taskDef = NPC_DATA.tasks.find(t => t.id === w.task);
        if (taskDef && taskDef.drops.length > 0) {
            const rInfo = NPC_DATA.ranks.find(r => r.id === w.rank) || NPC_DATA.ranks[0];
            const aInfo = NPC_DATA.affinities.find(a => a.id === w.affinity) || NPC_DATA.affinities[0];
            let mult = rInfo.mult + (w.level - 1) * 0.05;
            if (aInfo.task === w.task) mult += 0.4;
            if (aInfo.task === 'any') mult += 0.2;
            const qty = Math.max(1, Math.floor(mult * 0.6 + Math.random()));
            const drop = taskDef.drops[Math.floor(Math.random() * taskDef.drops.length)];
            addItem(drop, qty);
            w.gatheredTotal = (w.gatheredTotal || 0) + qty;
            w.xp = (w.xp || 0) + 5 * qty;
            while (w.xp >= w.xpNext) {
                w.xp -= w.xpNext;
                w.level += 1;
                w.xpNext = Math.floor(w.xpNext * 1.5);
            }
        }
        if (w.hunger === 0) w.task = 'idle';
        changed = true;
    });
    if (changed) {
        saveState();
        if (currentScreen === 'screen-barracks') renderBarracks();
        if (activeNpcId) renderNpcSheet();
    }
}, 30000);
