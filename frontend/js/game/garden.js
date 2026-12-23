let pendingGardenSlot = null;
const GARDEN_UNLOCK_LEVELS = new Array(1, 4, 8);

/**
 * Функция `ensureGardenState`.
 * @returns {any}
 */
function ensureGardenState() {
    const builtBeds = typeof getBuiltGardenBedsCount === 'function' ? getBuiltGardenBedsCount() : 0;
    if (!Array.isArray(State.garden)) State.garden = [];
    while (State.garden.length < builtBeds) {
        State.garden.push({ plantId: null, plantedAt: 0, readyAt: 0 });
    }
    if (State.garden.length > builtBeds) {
        // Не удаляем грядку, если на ней уже что-то растёт, иначе обрезаем лишние пустые
        while (State.garden.length > builtBeds && !State.garden[State.garden.length - 1].plantId) {
            State.garden.pop();
        }
    }
}

/**
 * Функция `openSeedShopSheet`.
 * @returns {any}
 */
function openSeedShopSheet() {
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    if (curLocId !== 'kingdom_market') {
        showToast('Лавка Травницы находится в Торговом квартале города');
        if (typeof switchScreen === 'function') switchScreen('screen-map');
        if (typeof setMapCategoryFilter === 'function') setMapCategoryFilter('city');
        return;
    }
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
            '<div class="sheet-handle" onclick="closeSeedShopSheet()"></div>' +
            '<div class="sheet-head">' +
                '<div><h3>Лавка семян</h3><p id="seed-shop-balance">Баланс: 0 мон.</p></div>' +
                '<button type="button" class="sheet-close" onclick="closeSeedShopSheet()">Закрыть</button>' +
            '</div>' +
            '<div class="sheet-body" id="seed-shop-body"></div>';
        document.body.appendChild(sh);
    }
    renderSeedShopBody();
    ov.classList.add('active');
    sh.classList.add('open');
}

/**
 * Функция `closeSeedShopSheet`.
 * @returns {any}
 */
function closeSeedShopSheet() {
    const ov = document.getElementById('seedShopOverlay');
    const sh = document.getElementById('seedShopSheet');
    if (ov) ov.classList.remove('active');
    if (sh) sh.classList.remove('open');
}

/**
 * Функция `buySeedItem`.
 * @param {any} seedId
 * @param {any} price
 * @param {any} qty
 * @returns {any}
 */
function buySeedItem(seedId, price, qty) {
    const count = qty || 1;
    const total = price * count;
    const it = ITEMS[seedId] || { name: seedId };
    const isGems = it.currency === 'gems';
    if (isGems) {
        if ((State.user.gems || 0) < total) return showToast('Недостаточно гемов');
        State.user.gems -= total;
    } else {
        if ((State.user.coins || 0) < total) return showToast('Недостаточно монет');
        State.user.coins -= total;
    }
    addItem(seedId, count);
    saveState();
    updateAllUI();
    renderSeedShopBody();
    renderGarden();
    showToast('Куплено: ' + it.name + (count > 1 ? ' x' + count : ''));
}

/**
 * Функция `renderSeedShopBody`.
 * @returns {any}
 */
function renderSeedShopBody() {
    const body = document.getElementById('seed-shop-body');
    const balEl = document.getElementById('seed-shop-balance');
    const coins = State.user.coins || 0;
    if (balEl) balEl.textContent = 'Баланс: ' + coins + ' мон.';
    if (!body) return;

    const plants = Array.isArray(GARDEN_PLANTS) ? GARDEN_PLANTS : [];
    const plantBySeed = {};
    plants.forEach(pl => { plantBySeed[pl.seed] = pl; });

    // Берём базовые семена из GARDEN_PLANTS + любые предметы, которым в админке включили кнопку "Сем." (gardenType === 'seed')
    const seedItems = Object.values(ITEMS).filter(it => {
        if (!it || typeof it.price !== 'number' || it.price <= 0) return false;
        if (it.gardenType === 'seed') return true;
        const pl = plantBySeed[it.id];
        return !!pl && it.tag !== 'ГИБРИД' && it.gardenType !== '';
    });

    const gems = State.user.gems || 0;
    const cards = seedItems.map(it => {
        const pl = plantBySeed[it.id];
        const price = it.price;
        const isGems = it.currency === 'gems';
        const bal = isGems ? gems : coins;
        const have = countItem(it.id);
        const can1 = bal >= price;
        const can5 = bal >= price * 5;
        const infoLine = pl
            ? ('Рост: ' + pl.sec + ' сек · Урожай: x' + pl.count + ' · ' + price + (isGems ? ' гем.' : ' мон.'))
            : ('Цена: ' + price + (isGems ? ' гем.' : ' мон.'));
        return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div style="display:flex;gap:10px;align-items:center;">' +
                '<div class="loc-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.tag || 'СЕМЯ')) + '</div>' +
                '<div>' +
                    '<h3 style="font-size:14px;">' + esc(it.name) + ' <span style="color:var(--text-muted);font-size:11px;">(в сумке: ' + have + ')</span></h3>' +
                    '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">' + infoLine + '</p>' +
                    (pl && pl.note ? '<p style="font-size:10px;color:var(--accent);margin-top:2px;">' + esc(pl.note) + '</p>' : '') +
                '</div>' +
            '</div>' +
            '<div style="display:flex;gap:6px;flex-shrink:0;">' +
                '<button type="button" class="btn-craft ' + (can1 ? 'active' : '') + '" style="width:auto;padding:8px 12px;" ' +
                    (can1 ? 'onclick="buySeedItem(\'' + esc(it.id) + '\',' + price + ',1)"' : 'disabled') + '>Купить</button>' +
                '<button type="button" class="btn-craft ' + (can5 ? 'active' : '') + '" style="width:auto;padding:8px 10px;" ' +
                    (can5 ? 'onclick="buySeedItem(\'' + esc(it.id) + '\',' + price + ',5)"' : 'disabled') + '>x5</button>' +
            '</div>' +
        '</div>';
    }).join('');

    body.innerHTML = (cards || '<p class="hint-text">Семян пока нет</p>') +
        '<p class="hint-text" style="margin-top:8px;">Гибридные семена можно вывести только путём селекции в Лаборатории.</p>';
}

/**
 * Функция `startPlantingFromGarden`.
 * @param {any} slotIdx
 * @returns {any}
 */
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
    if (typeof renderInventory === 'function') {
        renderInventory();
    }
    setTimeout(() => {
        const sec = document.querySelector('.inv-carousel-wrapper[data-cat="СЕМЕНА И КУЛЬТУРЫ"]');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
}

/**
 * Функция `cancelPendingPlanting`.
 * @returns {any}
 */
function cancelPendingPlanting() {
    pendingGardenSlot = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `plantSeedFromInventory`.
 * @param {any} seedItemId
 * @returns {any}
 */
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

/**
 * Функция `harvestSlot`.
 * @param {any} slotIdx
 * @returns {any}
 */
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

/**
 * Функция `renderGarden`.
 * @returns {any}
 */
function renderGarden() {
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    if (curLocId !== 'home_hut') {
        if (typeof updateMainScreenContext === 'function') updateMainScreenContext();
        return;
    }
    const builtBeds = typeof getBuiltGardenBedsCount === 'function' ? getBuiltGardenBedsCount() : 0;
    const box = document.getElementById('garden-widget');
    if (!box) return;

    const enchHtml = typeof renderHomeEnchanterCardHtml === 'function' ? renderHomeEnchanterCardHtml() : '';
    if (builtBeds <= 0) {
        box.innerHTML =
            '<div class="craft-card" style="border:1.5px dashed var(--border);">' +
                '<h3 style="margin-bottom:4px;">Участок возле хижины</h3>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">Огород ещё не разбит. Посетите <b>Архитектурное бюро</b> в Городе, чтобы построить первые 2 грядки.</p>' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-map\'); if(typeof setMapCategoryFilter===\'function\') setMapCategoryFilter(\'city\');">К Зодчему в Город</button>' +
            '</div>' + enchHtml;
        return;
    }

    ensureGardenState();
    const now = Date.now();

    const slotsHtml = State.garden.map((s, idx) => {
        if (!s.plantId) {
            return '<div style="background:var(--bg-main);border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
                '<div>' +
                    '<b style="font-size:13px;">Грядка #' + (idx + 1) + '</b>' +
                    '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">Свободна · Выберите семена из инвентаря</p>' +
                '</div>' +
                '<button type="button" class="btn-craft active" style="width:auto;padding:8px 16px;margin-top:0;" onclick="startPlantingFromGarden(' + idx + ')">Посадить</button>' +
            '</div>';
        }

        const it = ITEMS[s.plantId] || { name: s.plantId };
        const isReady = now >= (s.readyAt || 0);
        const leftSec = Math.max(0, Math.ceil(((s.readyAt || 0) - now) / 1000));
        const totalMs = Math.max(1000, (s.readyAt || 0) - (s.plantedAt || 0));
        const pct = isReady ? 100 : Math.min(99, Math.max(5, Math.round(((now - (s.plantedAt || 0)) / totalMs) * 100)));

        return '<div style="background:var(--bg-main);border:1px solid ' + (isReady ? '#10b981' : 'var(--border)') + ';border-radius:12px;padding:12px;margin-bottom:8px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px;">' +
                '<div>' +
                    '<b style="font-size:13px;">Грядка #' + (idx + 1) + ' · ' + esc(it.name) + '</b>' +
                    '<p style="font-size:11px;color:' + (isReady ? '#10b981' : 'var(--text-muted)') + ';margin-top:2px;">' +
                        (isReady ? 'Урожай созрел!' : ('Созревание: ' + leftSec + ' сек.')) +
                    '</p>' +
                '</div>' +
                (isReady
                    ? '<button type="button" class="btn-craft active" style="width:auto;padding:8px 16px;margin-top:0;background:#10b981;" onclick="harvestSlot(' + idx + ')">Собрать</button>'
                    : '<span style="font-size:11px;font-weight:700;color:var(--accent);">' + pct + '%</span>') +
            '</div>' +
            '<div class="progress-bg" style="height:5px;"><div class="progress-fill" style="width:' + pct + '%;background:' + (isReady ? '#10b981' : 'var(--accent)') + ';"></div></div>' +
        '</div>';
    }).join('');

    box.innerHTML =
        '<div class="craft-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
                '<div>' +
                    '<h3 style="margin:0;">Огород (' + State.garden.length + ' ' + (State.garden.length === 1 ? 'грядка' : (State.garden.length < 5 ? 'грядки' : 'грядок')) + ')</h3>' +
                    '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">Новые грядки строятся в Архитектурном бюро</p>' +
                '</div>' +
                '<button type="button" class="task-btn" style="padding:6px 10px;font-size:11px;" onclick="switchScreen(\'screen-map\'); if(typeof setMapCategoryFilter===\'function\') setMapCategoryFilter(\'city\');">+ Грядка</button>' +
            '</div>' +
            slotsHtml +
        '</div>' + enchHtml;
}
