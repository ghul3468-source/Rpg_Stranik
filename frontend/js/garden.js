let pendingGardenSlot = null;
const GARDEN_UNLOCK_LEVELS = new Array(1, 4, 8);

function ensureGardenState() {
    if (!Array.isArray(State.garden) || State.garden.length < 3) {
        State.garden = [
            { slot: 0, plantId: null, readyAt: 0 },
            { slot: 1, plantId: null, readyAt: 0 },
            { slot: 2, plantId: null, readyAt: 0 }
        ];
    }
}

function openSeedShopSheet() {
    let ov = document.getElementById('seedShopOverlay');
    let sh = document.getElementById('seedShopSheet');
    if (!ov) {
        ov = document.createElement('div');
        ov.id = 'seedShopOverlay';
        ov.className = 'sheet-overlay';
        ov.onclick = closeSeedShopSheet;
        document.body.appendChild(ov);
    }
    if (!sh) {
        sh = document.createElement('div');
        sh.id = 'seedShopSheet';
        sh.className = 'bottom-sheet';
        sh.innerHTML =
            '<div class="sheet-header">' +
                '<h3>Лавка семян</h3>' +
                '<button type="button" class="sheet-close" onclick="closeSeedShopSheet()">Закрыть</button>' +
            '</div>' +
            '<div id="seed-shop-body"></div>';
        document.body.appendChild(sh);
    }
    renderSeedShopBody();
    ov.classList.add('active');
    sh.classList.add('open');
}

function closeSeedShopSheet() {
    const ov = document.getElementById('seedShopOverlay');
    const sh = document.getElementById('seedShopSheet');
    if (ov) ov.classList.remove('active');
    if (sh) sh.classList.remove('open');
}

function buySeedItem(seedId, price) {
    if ((State.user.coins || 0) < price) return showToast('Недостаточно монет');
    State.user.coins -= price;
    addItem(seedId, 1);
    saveState();
    updateAllUI();
    renderSeedShopBody();
    renderGarden();
    const it = ITEMS[seedId] || { name: seedId };
    showToast('Куплено: ' + it.name);
}

function renderSeedShopBody() {
    const body = document.getElementById('seed-shop-body');
    if (!body) return;
    const plants = Array.isArray(GARDEN_PLANTS) ? GARDEN_PLANTS : [];
    const cards = plants.map(pl => {
        const it = ITEMS[pl.seed];
        if (!it) return '';
        const price = it.price && it.price > 0 ? it.price : 60;
        const have = countItem(pl.seed);
        const can = (State.user.coins || 0) >= price;
        return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div>' +
                '<h3 style="font-size:14px;">' + esc(it.name) + ' <span style="color:var(--text-muted);font-size:11px;">(в сумке: ' + have + ')</span></h3>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">Рост: ' + pl.sec + ' сек · Урожай: x' + pl.count + ' · ' + price + ' мон.</p>' +
            '</div>' +
            '<button type="button" class="btn-craft ' + (can ? 'active' : '') + '" style="width:auto;padding:8px 14px;" ' +
                (can ? 'onclick="buySeedItem(\'' + esc(pl.seed) + '\',' + price + ')"' : 'disabled') + '>Купить</button>' +
        '</div>';
    }).join('');

    body.innerHTML =
        '<div style="font-size:12px;color:var(--text-muted);margin-bottom:10px;">Баланс: <b style="color:var(--accent);">' + (State.user.coins || 0) + ' мон.</b></div>' +
        (cards || '<p class="hint-text">Семян пока нет</p>');
}

function startPlantingFromGarden(slotIdx) {
    ensureGardenState();
    const reqLvl = GARDEN_UNLOCK_LEVELS[slotIdx] || 1;
    if ((State.user.level || 1) < reqLvl) {
        return showToast('Грядка откроется на ' + reqLvl + ' уровне');
    }
    const hasAnySeeds = GARDEN_PLANTS.some(p => countItem(p.seed) > 0);
    if (!hasAnySeeds) {
        showToast('Нет семян — купите их в Лавке семян');
        return openSeedShopSheet();
    }
    pendingGardenSlot = slotIdx;
    if (typeof switchScreen === 'function') {
        switchScreen('screen-inventory');
    }
    setTimeout(() => {
        const sec = document.querySelector('.inv-carousel-wrapper[data-cat="СЕМЕНА И КУЛЬТУРЫ"]');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
}

function cancelPendingPlanting() {
    pendingGardenSlot = null;
    if (typeof renderInventory === 'function') renderInventory();
}

function plantSeedFromInventory(seedItemId) {
    if (pendingGardenSlot === null) return false;
    const plant = GARDEN_PLANTS.find(p => p.seed === seedItemId);
    if (!plant) return false;
    if (countItem(plant.seed) < 1) {
        showToast('Недостаточно семян');
        return true;
    }
    const slotIdx = pendingGardenSlot;
    pendingGardenSlot = null;
    removeItem(plant.seed, 1);
    State.garden[slotIdx] = {
        slot: slotIdx,
        plantId: plant.id,
        readyAt: Date.now() + plant.sec * 1000
    };
    saveState();
    updateAllUI();
    showToast('Посажено на грядку #' + (slotIdx + 1) + ': ' + plant.name);
    if (typeof switchScreen === 'function') switchScreen('screen-main');
    renderGarden();
    return true;
}

function harvestSlot(slotIdx) {
    ensureGardenState();
    const s = State.garden[slotIdx];
    if (!s || !s.plantId || Date.now() < s.readyAt) return;
    const plant = GARDEN_PLANTS.find(p => p.id === s.plantId);
    if (plant) {
        const bonus = Math.random() < (((State.user.skills && State.user.skills.gathering) || 0) * 0.08) ? 1 : 0;
        const total = plant.count + bonus;
        addItem(plant.crop, total);
        State.user.stats.plants += total;
        if (typeof updateQuestProgress === 'function') {
            updateQuestProgress('harvest', plant.crop, total);
            updateQuestProgress('harvest', 'any', total);
        }
        addXp(plant.xp);
        showToast('Собрано: ' + ((ITEMS[plant.crop] && ITEMS[plant.crop].name) || plant.crop) + ' x' + total);
    }
    State.garden[slotIdx] = { slot: slotIdx, plantId: null, readyAt: 0 };
    saveState();
    updateAllUI();
    renderGarden();
}

function renderGarden() {
    const box = document.getElementById('garden-widget');
    if (!box) return;
    ensureGardenState();
    const now = Date.now();
    const uLvl = State.user.level || 1;

    const slotsHtml = State.garden.map((s, idx) => {
        const reqLvl = GARDEN_UNLOCK_LEVELS[idx] || 1;
        if (uLvl < reqLvl) {
            return '<div style="background:var(--bg-main);border:1px dashed var(--border);border-radius:12px;padding:12px;margin-bottom:8px;opacity:0.65;display:flex;justify-content:space-between;align-items:center;">' +
                '<div><b style="font-size:12px;">Грядка #' + (idx + 1) + '</b><p style="font-size:10px;color:var(--text-muted);margin-top:2px;">Дополнительный участок</p></div>' +
                '<span style="font-size:11px;font-weight:700;color:var(--text-muted);">Откроется на ' + reqLvl + ' ур.</span>' +
                '</div>';
        }

        if (!s.plantId) {
            return '<div style="background:var(--bg-main);border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
                '<div>' +
                    '<b style="font-size:12px;">Грядка #' + (idx + 1) + '</b>' +
                    '<p style="font-size:10px;color:var(--text-muted);margin-top:2px;">Свободна · Выберите семена из инвентаря</p>' +
                '</div>' +
                '<button type="button" class="btn-craft active" style="width:auto;padding:8px 16px;" onclick="startPlantingFromGarden(' + idx + ')">Посадить</button>' +
                '</div>';
        }

        const plant = GARDEN_PLANTS.find(p => p.id === s.plantId) || GARDEN_PLANTS[0];
        const leftSec = Math.max(0, Math.ceil((s.readyAt - now) / 1000));
        const isReady = leftSec === 0;
        const pct = Math.min(100, Math.max(5, Math.round(((plant.sec - leftSec) / plant.sec) * 100)));

        return '<div style="background:var(--bg-main);border:1px solid ' + (isReady ? 'var(--accent)' : 'var(--border)') + ';border-radius:12px;padding:12px;margin-bottom:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:4px;">' +
                '<b>' + esc(plant.name) + '</b>' +
                '<span style="color:var(--accent);font-weight:700;">' + (isReady ? 'Созрело!' : (leftSec + ' сек')) + '</span>' +
            '</div>' +
            '<p style="font-size:10px;color:var(--text-muted);margin-bottom:6px;">' + esc(plant.note) + '</p>' +
            '<div class="progress-bg" style="margin-bottom:8px;"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            (isReady
                ? '<button type="button" class="btn-craft active" style="padding:8px;" onclick="harvestSlot(' + idx + ')">Собрать урожай (+' + plant.xp + ' XP)</button>'
                : '<div style="font-size:10px;color:var(--text-muted);text-align:center;">Рост культуры...</div>') +
            '</div>';
    }).join('');

    box.innerHTML = '<div class="barracks-card" style="margin-top:12px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;gap:8px;">' +
            '<div><h3>Огород</h3><p style="font-size:11px;color:var(--text-muted);">Выращивай культуры из семян</p></div>' +
            '<button type="button" class="task-btn active" onclick="openSeedShopSheet()">Лавка семян</button>' +
        '</div>' +
        slotsHtml +
        '</div>';
}

setInterval(() => {
    if (currentScreen === 'screen-main' && Array.isArray(State.garden) && State.garden.some(s => s.plantId)) {
        renderGarden();
    }
}, 1000);
