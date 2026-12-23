let admEditMainTab = 'general';
let admGenSubTab = 'items';
let quickItemsSearchQuery = '';
let quickItemsShopFilter = 'all';

/**
 * Функция `switchAdmEditMainTab`.
 * @param {any} tab
 * @param {any} el
 * @returns {any}
 */
function switchAdmEditMainTab(tab, el) {
    admEditMainTab = tab;
    document.querySelectorAll('#adm-edit-maintabs .tab').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    const gBox = document.getElementById('adm-mainbox-general');
    const lBox = document.getElementById('adm-mainbox-lab');
    if (gBox) gBox.style.display = (tab === 'general') ? 'block' : 'none';
    if (lBox) lBox.style.display = (tab === 'lab') ? 'block' : 'none';
}

/**
 * Функция `switchAdmGenSubTab`.
 * @param {any} sub
 * @param {any} el
 * @returns {any}
 */
function switchAdmGenSubTab(sub, el) {
    admGenSubTab = sub;
    document.querySelectorAll('#adm-gen-subtabs .task-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    ['items', 'locs', 'recs', 'builds', 'achs', 'ench'].forEach(k => {
        const box = document.getElementById('adm-gen-box-' + k);
        if (box) box.style.display = (k === sub) ? 'block' : 'none';
    });
}

/**
 * Функция `filterQuickItemsList`.
 * @param {any} q
 * @returns {any}
 */
function filterQuickItemsList(q) {
    quickItemsSearchQuery = (q || '').trim().toLowerCase();
    refreshQuickItemsListOnly();
}

/**
 * Функция `setQuickItemsShopFilter`.
 * @param {any} f
 * @returns {any}
 */
function setQuickItemsShopFilter(f) {
    quickItemsShopFilter = f;
    const bar = document.getElementById('quick-items-filter-bar');
    if (bar) {
        bar.querySelectorAll('button').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.qfilter === f);
        });
    }
    refreshQuickItemsListOnly();
}

/**
 * Функция `getItemAdminShopBadge`.
 * @param {any} it
 * @returns {any}
 */
function getItemAdminShopBadge(it) {
    const tag = (it.tag || '').toUpperCase();
    const isGems = it.currency === 'gems';
    const priceTxt = (it.price > 0) ? (' · ' + it.price + (isGems ? 'г' : 'м')) : '';
    const isSeed = (it.gardenType === 'seed' || it.gardenRole === 'seed');
    const isLab = !!it.inLab;
    const inShop = (it.inShop !== false) && (it.price > 0);

    if (isSeed) return { label: 'Травница' + priceTxt, color: '#10b981', active: true, group: 'seeds' };
    if (isLab) return { label: 'Реактивы' + priceTxt, color: '#a855f7', active: true, group: 'lab' };
    if (!inShop) return { label: 'Скрыт', color: 'var(--text-muted)', active: false, group: 'hidden' };

    if (it.edible || tag === 'ЕДА') return { label: 'Трактир' + priceTxt, color: '#fb7185', active: true, group: 'food' };
    if (['ЗЕЛЬЕ', 'АЛХИМ', 'МЕД', 'БИОМЕД', 'ФАРМА'].includes(tag) || it.id.startsWith('med_')) {
        return { label: 'Зелья' + priceTxt, color: '#c084fc', active: true, group: 'potions' };
    }
    if (['КРАФТ', 'КОВКА', 'ИНСТР', 'ШЛЕМ', 'БРОНЯ', 'АРТЕФАКТ', 'ОРУЖ', 'ЧЕРТЁЖ'].includes(tag) || it.id.startsWith('bp_')) {
        return { label: 'Снаряж.' + priceTxt, color: '#60a5fa', active: true, group: 'gear' };
    }
    if (['РУДА', 'МЕТАЛЛ', 'СПЛАВ'].includes(tag) || it.id.includes('ore') || it.id.includes('coal') || it.id.includes('alloy')) {
        return { label: 'Руда/Сплав' + priceTxt, color: '#f59e0b', active: true, group: 'alloys' };
    }
    return { label: 'Магазин' + priceTxt, color: '#38bdf8', active: true, group: 'res' };
}

/**
 * Функция `admSaveItemQuickSilent`.
 * @param {any} itemId
 * @param {any} patch
 * @returns {any}
 */
async function admSaveItemQuickSilent(itemId, patch) {
    const it = ITEMS[itemId];
    if (!it) return;
    Object.assign(it, patch);
    refreshQuickItemsListOnly();

    try {
        const d = typeof Api !== 'undefined'
            ? await Api.post('/api/admin/action', { action: 'save_override', kind: 'items', key: itemId, data: { ...it } })
            : await (await fetch('/api/admin/action', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'save_override', kind: 'items', key: itemId, data: { ...it } })
            })).json();
        if (typeof showToast === 'function') showToast(d.msg || 'Сохранено: ' + it.name);
        if (typeof updateAllUI === 'function') updateAllUI();
    } catch (e) {
        if (typeof showToast === 'function') showToast('Ошибка сохранения');
    }
}

/**
 * Функция `openQuickItemModal`.
 * @param {any} itemId
 * @returns {any}
 */
function openQuickItemModal(itemId) {
    const it = ITEMS[itemId];
    if (!it) return;
    let modal = document.getElementById('adm-quick-price-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'adm-quick-price-modal';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:4000;display:flex;align-items:center;justify-content:center;padding:16px;';
        modal.onclick = (e) => { if (e.target === modal) closeQuickPriceModal(); };
        document.body.appendChild(modal);
    }
    const inShop = (it.inShop !== false) && (it.price > 0);
    const isSeed = (it.gardenType === 'seed' || it.gardenRole === 'seed');
    const isLab = !!it.inLab;
    const curr = it.currency === 'gems' ? 'gems' : 'coins';

    modal.innerHTML =
        '<div class="craft-card" style="width:100%;max-width:340px;border:1px solid var(--accent);box-shadow:0 10px 30px rgba(0,0,0,0.6);">' +
            '<h3 style="margin-bottom:2px;">' + esc(it.name) + '</h3>' +
            '<p style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">ID: ' + esc(it.id) + ' · Тег: ' + esc(it.tag || 'РЕС') + '</p>' +
            '<div style="display:flex;gap:6px;margin-bottom:10px;">' +
                '<input id="qp-price" class="adm-input" type="number" style="margin-bottom:0;flex:1;" value="' + (it.price || '') + '" placeholder="Цена">' +
                '<select id="qp-curr" class="adm-input" style="margin-bottom:0;width:115px;">' +
                    '<option value="coins"' + (curr === 'coins' ? ' selected' : '') + '>Монеты</option>' +
                    '<option value="gems"' + (curr === 'gems' ? ' selected' : '') + '>Гемы</option>' +
                '</select>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;font-size:12px;">' +
                '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="qp-inshop" type="checkbox" ' + (inShop ? 'checked' : '') + '> Торговый квартал (Магазин)</label>' +
                '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="qp-seed" type="checkbox" ' + (isSeed ? 'checked' : '') + '> Лавка Травницы (Семена)</label>' +
                '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input id="qp-lab" type="checkbox" ' + (isLab ? 'checked' : '') + '> Лавка Реактивов (Лаборатория)</label>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
                '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="saveQuickItemModal(\'' + esc(it.id) + '\')">Сохранить</button>' +
                '<button type="button" class="task-btn" style="padding:0 14px;" onclick="closeQuickPriceModal()">Закрыть</button>' +
            '</div>' +
        '</div>';
    modal.style.display = 'flex';
}

/**
 * Функция `closeQuickPriceModal`.
 * @returns {any}
 */
function closeQuickPriceModal() {
    const modal = document.getElementById('adm-quick-price-modal');
    if (modal) modal.style.display = 'none';
}

/**
 * Функция `saveQuickItemModal`.
 * @param {any} itemId
 * @returns {any}
 */
function saveQuickItemModal(itemId) {
    const it = ITEMS[itemId];
    if (!it) return;
    const inShop = !!document.getElementById('qp-inshop')?.checked;
    const isSeed = !!document.getElementById('qp-seed')?.checked;
    const inLab = !!document.getElementById('qp-lab')?.checked;
    const rawPrice = (document.getElementById('qp-price')?.value || '').trim();
    const price = rawPrice !== '' ? Math.max(0, parseInt(rawPrice, 10) || 0) : 0;
    const currency = document.getElementById('qp-curr')?.value === 'gems' ? 'gems' : 'coins';
    const gardenType = isSeed ? 'seed' : (it.gardenType === 'seed' ? '' : (it.gardenType || ''));

    closeQuickPriceModal();
    admSaveItemQuickSilent(itemId, { inShop, price, currency, gardenType, gardenRole: gardenType, inLab });
}

/**
 * Функция `buildQuickItemsRowsHtml`.
 * @returns {any}
 */
function buildQuickItemsRowsHtml() {
    const list = Object.values(ITEMS).filter(it => {
        if (!it || !it.id) return false;
        if (quickItemsSearchQuery) {
            const matchName = (it.name || '').toLowerCase().includes(quickItemsSearchQuery);
            const matchId = it.id.toLowerCase().includes(quickItemsSearchQuery);
            if (!matchName && !matchId) return false;
        }
        if (quickItemsShopFilter !== 'all') {
            const badge = getItemAdminShopBadge(it);
            if (badge.group !== quickItemsShopFilter) return false;
        }
        return true;
    });

    if (!list.length) {
        return '<div style="padding:14px;text-align:center;font-size:11px;color:var(--text-muted);">По выбранному фильтру предметов не найдено</div>';
    }

    return list.map(it => {
        const badge = getItemAdminShopBadge(it);
        const iconHtml = typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : '';
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-bottom:1px solid var(--border);font-size:11px;gap:6px;width:100%;box-sizing:border-box;">' +
            '<div onclick="openQuickItemModal(\'' + esc(it.id) + '\')" style="display:flex;align-items:center;gap:6px;flex:1;min-width:0;cursor:pointer;">' +
                '<div style="width:22px;height:22px;display:flex;align-items:center;justify-content:center;flex-shrink:0;">' + iconHtml + '</div>' +
                '<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"><b>' + esc(it.name) + '</b></div>' +
            '</div>' +
            '<button type="button" class="task-btn ' + (badge.active ? 'active' : '') + '" style="padding:4px 8px;font-size:10px;white-space:nowrap;flex-shrink:0;border-color:' + badge.color + ';" onclick="openQuickItemModal(\'' + esc(it.id) + '\')">' + esc(badge.label) + ' ▾</button>' +
            '<button type="button" class="task-btn" style="padding:4px 7px;font-size:10px;white-space:nowrap;flex-shrink:0;" onclick="loadItemToEditor(\'' + esc(it.id) + '\'); document.getElementById(\'adm-card-items\')?.scrollIntoView({behavior:\'smooth\'});">Ред.</button>' +
        '</div>';
    }).join('');
}

/**
 * Функция `refreshQuickItemsListOnly`.
 * @returns {any}
 */
function refreshQuickItemsListOnly() {
    const box = document.getElementById('quick-items-list-body');
    if (!box) return;
    const savedScroll = box.scrollTop;
    box.innerHTML = buildQuickItemsRowsHtml();
    box.scrollTop = savedScroll;
}

/**
 * Функция `renderQuickItemsMatrixHtml`.
 * @returns {any}
 */
function renderQuickItemsMatrixHtml() {
    const filters = [
        { id: 'all',     label: 'Все' },
        { id: 'food',    label: 'Трактир' },
        { id: 'potions', label: 'Зелья' },
        { id: 'gear',    label: 'Снаряжение' },
        { id: 'seeds',   label: 'Травница' },
        { id: 'alloys',  label: 'Руда/Сплавы' },
        { id: 'res',     label: 'Магазин' },
        { id: 'lab',     label: 'Реактивы' },
        { id: 'hidden',  label: 'Скрытые' }
    ];

    return '<div class="craft-card" style="margin-bottom:10px;border:1px solid var(--accent);width:100%;box-sizing:border-box;overflow:hidden;">' +
        '<h3 style="margin-bottom:8px;">Сортировка товаров и прилавков</h3>' +
        '<input type="text" class="adm-input no-draft" style="margin-bottom:8px;padding:6px 10px;font-size:11px;" placeholder="Поиск ресурса по названию или ID..." value="' + esc(quickItemsSearchQuery) + '" oninput="filterQuickItemsList(this.value)">' +
        '<div id="quick-items-filter-bar" style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">' +
            filters.map(f =>
                '<button type="button" data-qfilter="' + f.id + '" class="task-btn ' + (quickItemsShopFilter === f.id ? 'active' : '') + '" style="padding:4px 8px;font-size:10px;" onclick="setQuickItemsShopFilter(\'' + f.id + '\')">' + f.label + '</button>'
            ).join('') +
        '</div>' +
        '<div id="quick-items-list-body" style="max-height:240px;overflow-y:auto;overflow-x:hidden;border:1px solid var(--border);border-radius:10px;background:var(--bg-main);">' +
            buildQuickItemsRowsHtml() +
        '</div>' +
    '</div>';
}

/**
 * Функция `addBuildingMatRow`.
 * @param {any} itemId
 * @param {any} qty
 * @returns {any}
 */
function addBuildingMatRow(itemId = '', qty = '') {
    const list = document.getElementById('ed-bld-mats-list');
    if (!list) return;
    const iOpts = Object.values(ITEMS).map(i =>
        '<option value="' + esc(i.id) + '"' + (i.id === itemId ? ' selected' : '') + '>' + esc(i.name) + '</option>'
    ).join('');
    const row = document.createElement('div');
    row.className = 'bld-mat-row';
    row.style.cssText = 'display:flex;gap:6px;margin-bottom:6px;align-items:center;';
    row.innerHTML =
        '<select class="adm-input bld-mat-id" style="margin-bottom:0;flex:1.5;">' +
            '<option value="">-- Материал --</option>' + iOpts +
        '</select>' +
        '<input class="adm-input bld-mat-qty" type="number" style="margin-bottom:0;width:75px;" value="' + qty + '" placeholder="Шт.">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>';
    list.appendChild(row);
}

/**
 * Функция `loadBuildingToEditor`.
 * @param {any} bId
 * @returns {any}
 */
function loadBuildingToEditor(bId) {
    const bMap = typeof getBuildingsMap === 'function' ? getBuildingsMap() : {};
    const b = bMap[bId];
    if (!b) return;
    document.getElementById('ed-bld-id').value = b.id || bId;
    document.getElementById('ed-bld-name').value = b.name || '';
    document.getElementById('ed-bld-type').value = b.type || 'garden_slot';
    document.getElementById('ed-bld-val').value = b.val || '';
    document.getElementById('ed-bld-coins').value = b.coins || '';
    document.getElementById('ed-bld-desc').value = b.desc || '';
    const box = document.getElementById('ed-bld-mats-list');
    if (box) {
        box.innerHTML = '';
        const entries = Object.entries(b.cost || {});
        if (entries.length) {
            entries.forEach(([iid, q]) => addBuildingMatRow(iid, q));
        } else {
            addBuildingMatRow();
        }
    }
}

/**
 * Функция `admSaveBuilding`.
 * @returns {any}
 */
function admSaveBuilding() {
    const id = (document.getElementById('ed-bld-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID постройки');
    const name = (document.getElementById('ed-bld-name')?.value || '').trim() || id;
    const type = document.getElementById('ed-bld-type')?.value || 'garden_slot';
    const rawVal = (document.getElementById('ed-bld-val')?.value || '').trim();
    const val = rawVal !== '' ? (parseInt(rawVal, 10) || 1) : 1;
    const rawCoins = (document.getElementById('ed-bld-coins')?.value || '').trim();
    const coins = rawCoins !== '' ? Math.max(0, parseInt(rawCoins, 10) || 0) : 0;
    const desc = (document.getElementById('ed-bld-desc')?.value || '').trim();

    const cost = {};
    document.querySelectorAll('#ed-bld-mats-list .bld-mat-row').forEach(row => {
        const iid = row.querySelector('.bld-mat-id')?.value || '';
        const q = parseInt(row.querySelector('.bld-mat-qty')?.value || '0', 10);
        if (iid && q > 0) cost[iid] = (cost[iid] || 0) + q;
    });

    const data = { id, name, type, val, coins, cost, desc };
    if (typeof getBuildingsMap === 'function') {
        getBuildingsMap()[id] = data;
    }
    admPost({ action: 'save_override', kind: 'buildings', key: id, data });
}

/**
 * Функция `renderBuildingsEditorCardHtml`.
 * @returns {any}
 */
function renderBuildingsEditorCardHtml() {
    const bMap = typeof getBuildingsMap === 'function' ? getBuildingsMap() : {};
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '">' + esc(i.name) + '</option>').join('');

    return '<div class="craft-card" style="border:1px solid var(--accent);">' +
        '<h3 style="margin-bottom:8px;">Архитектурное бюро (Постройки)</h3>' +
        '<select class="adm-input" onchange="loadBuildingToEditor(this.value)">' +
            '<option value="">-- Выбрать постройку или создать новую --</option>' +
            Object.values(bMap).map(b => '<option value="' + esc(b.id) + '">' + esc(b.name) + ' [' + esc(b.id) + ']</option>').join('') +
        '</select>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<input id="ed-bld-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID (напр. garden_bed_5)">' +
            '<input id="ed-bld-coins" class="adm-input" type="number" style="margin-bottom:0;width:110px;" placeholder="Цена (мон.)">' +
        '</div>' +
        '<input id="ed-bld-name" class="adm-input" placeholder="Название постройки">' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<select id="ed-bld-type" class="adm-input" style="margin-bottom:0;flex:1.5;">' +
                '<option value="garden_unlock">Открыть огород (кол-во грядок)</option>' +
                '<option value="garden_slot">Добавить грядку (номер грядки)</option>' +
                '<option value="workbench_unlock">Мастерская: Открыть домашний верстак</option>' +
                '<option value="workbench_bonus">Мастерская: Улучшить стол мастера</option>' +
                '<option value="enchanter_unlock">Мастерская: Открыть домашнюю чаровальню</option>' +
                '<option value="enchanter_upgrade">Мастерская: Улучшить чаровальню</option>' +
                '<option value="forge_unlock">Мастерская: Открыть домашнюю кузницу (20 ур.)</option>' +
                '<option value="hearth_bonus">Дом: Улучшить очаг (+энергия отдыха)</option>' +
            '</select>' +
            '<input id="ed-bld-val" class="adm-input" type="number" style="margin-bottom:0;width:95px;" placeholder="Знач. (напр. 5)">' +
        '</div>' +
        '<div style="margin:6px 0 8px;padding:10px;border:1px dashed var(--border);border-radius:10px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                '<span style="font-size:11px;font-weight:700;color:var(--text-muted);">Требуемые материалы</span>' +
                '<button type="button" class="task-btn active" style="padding:4px 10px;font-size:10px;" onclick="addBuildingMatRow()">+ Материал</button>' +
            '</div>' +
            '<div id="ed-bld-mats-list">' +
                '<div class="bld-mat-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">' +
                    '<select class="adm-input bld-mat-id" style="margin-bottom:0;flex:1.5;"><option value="">-- Материал --</option>' + iOpts + '</select>' +
                    '<input class="adm-input bld-mat-qty" type="number" style="margin-bottom:0;width:75px;" placeholder="Шт.">' +
                    '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
                '</div>' +
            '</div>' +
        '</div>' +
        '<textarea id="ed-bld-desc" class="adm-input" rows="2" placeholder="Описание постройки для игрока..."></textarea>' +
        '<div style="display:flex;gap:8px;margin-top:6px;">' +
            '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveBuilding()">Сохранить постройку</button>' +
            '<button type="button" class="btn-main" style="margin-top:0;width:auto;padding:0 16px;background:#d9363e;box-shadow:none;" onclick="admDelObj(\'buildings\', document.getElementById(\'ed-bld-id\').value)">Удалить</button>' +
        '</div>' +
    '</div>';
}

/**
 * Функция `loadAchievementToEditor`.
 * @param {any} aId
 * @returns {any}
 */
function loadAchievementToEditor(aId) {
    const aMap = typeof getAchievementsMap === 'function' ? getAchievementsMap() : {};
    const a = aMap[aId];
    if (!a) return;
    document.getElementById('ed-ach-id').value = a.id || aId;
    document.getElementById('ed-ach-name').value = a.name || '';
    document.getElementById('ed-ach-type').value = a.type || 'clicks';
    document.getElementById('ed-ach-target').value = a.target || 100;
    document.getElementById('ed-ach-coins').value = a.coins || 0;
    document.getElementById('ed-ach-gems').value = a.gems || 0;
    document.getElementById('ed-ach-desc').value = a.desc || '';
}

/**
 * Функция `admSaveAchievement`.
 * @returns {any}
 */
function admSaveAchievement() {
    const id = (document.getElementById('ed-ach-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID ачивки');
    const name = (document.getElementById('ed-ach-name')?.value || '').trim() || id;
    const type = document.getElementById('ed-ach-type')?.value || 'clicks';
    const target = Math.max(1, parseInt(document.getElementById('ed-ach-target')?.value || '1', 10) || 1);
    const coins = Math.max(0, parseInt(document.getElementById('ed-ach-coins')?.value || '0', 10) || 0);
    const gems = Math.max(0, parseInt(document.getElementById('ed-ach-gems')?.value || '0', 10) || 0);
    const desc = (document.getElementById('ed-ach-desc')?.value || '').trim();

    const data = { id, name, type, target, coins, gems, desc };
    if (typeof getAchievementsMap === 'function') getAchievementsMap()[id] = data;
    admPost({ action: 'save_override', kind: 'achievements', key: id, data });
}

/**
 * Функция `renderAchievementsEditorCardHtml`.
 * @returns {any}
 */
function renderAchievementsEditorCardHtml() {
    const aMap = typeof getAchievementsMap === 'function' ? getAchievementsMap() : {};
    return '<div class="craft-card" style="border:1px solid #f59e0b;">' +
        '<h3 style="margin-bottom:8px;">Достижения (Ачивки)</h3>' +
        '<select class="adm-input" onchange="loadAchievementToEditor(this.value)">' +
            '<option value="">-- Выбрать ачивку или создать новую --</option>' +
            Object.values(aMap).map(a => '<option value="' + esc(a.id) + '">' + esc(a.name) + ' [' + esc(a.id) + ']</option>').join('') +
        '</select>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<input id="ed-ach-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID (напр. ach_click_5000)">' +
            '<input id="ed-ach-target" class="adm-input" type="number" style="margin-bottom:0;width:110px;" placeholder="Цель (число)">' +
        '</div>' +
        '<input id="ed-ach-name" class="adm-input" placeholder="Название ачивки">' +
        '<select id="ed-ach-type" class="adm-input">' +
            '<option value="clicks">Условие: Клики по Ядру</option>' +
            '<option value="crafts">Условие: Скрафчено / Сковано раз</option>' +
            '<option value="ore">Условие: Добыто руды и угля</option>' +
            '<option value="plants">Условие: Собрано растений</option>' +
            '<option value="level">Условие: Достичь уровня</option>' +
        '</select>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<input id="ed-ach-coins" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Награда: Монеты">' +
            '<input id="ed-ach-gems" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Награда: Гемы">' +
        '</div>' +
        '<textarea id="ed-ach-desc" class="adm-input" rows="2" placeholder="Описание ачивки..."></textarea>' +
        '<div style="display:flex;gap:8px;margin-top:6px;">' +
            '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveAchievement()">Сохранить ачивку</button>' +
            '<button type="button" class="btn-main" style="margin-top:0;width:auto;padding:0 16px;background:#d9363e;box-shadow:none;" onclick="admDelObj(\'achievements\', document.getElementById(\'ed-ach-id\').value)">Удалить</button>' +
        '</div>' +
    '</div>';
}

/**
 * Функция `loadModifierToEditor`.
 * @param {any} modId
 * @returns {any}
 */
function loadModifierToEditor(modId) {
    const mMap = typeof ReforgeLogic !== 'undefined' ? ReforgeLogic.getModifiersMap() : {};
    const m = mMap[modId];
    if (!m) return;
    document.getElementById('ed-mod-id').value = m.id || modId;
    document.getElementById('ed-mod-name').value = m.name || '';
    document.getElementById('ed-mod-tier').value = m.tier || 'good';
    document.getElementById('ed-mod-color').value = m.color || '#38bdf8';
    document.getElementById('ed-mod-weight').value = m.weight || 10;
    document.getElementById('ed-mod-drop').value = m.dropPct || 0;
    document.getElementById('ed-mod-xp').value = m.xpPct || 0;
    document.getElementById('ed-mod-desc').value = m.desc || '';
}

/**
 * Функция `admSaveModifier`.
 * @returns {any}
 */
function admSaveModifier() {
    const id = (document.getElementById('ed-mod-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID зачарования');
    const name = (document.getElementById('ed-mod-name')?.value || '').trim() || id;
    const tier = document.getElementById('ed-mod-tier')?.value || 'good';
    const color = document.getElementById('ed-mod-color')?.value || '#38bdf8';
    const weight = Math.max(1, parseInt(document.getElementById('ed-mod-weight')?.value || '5', 10) || 5);
    const dropPct = parseInt(document.getElementById('ed-mod-drop')?.value || '0', 10) || 0;
    const xpPct = parseInt(document.getElementById('ed-mod-xp')?.value || '0', 10) || 0;
    const desc = (document.getElementById('ed-mod-desc')?.value || '').trim();

    const data = { id, name, tier, color, weight, dropPct, xpPct, desc };
    if (typeof ReforgeLogic !== 'undefined') ReforgeLogic.getModifiersMap()[id] = data;
    admPost({ action: 'save_override', kind: 'modifiers', key: id, data });
}

/**
 * Функция `renderEnchantmentsEditorCardHtml`.
 * @returns {any}
 */
function renderEnchantmentsEditorCardHtml() {
    const mMap = typeof ReforgeLogic !== 'undefined' ? ReforgeLogic.getModifiersMap() : {};
    return '<div class="craft-card" style="border:1px solid #a855f7;">' +
        '<h3 style="margin-bottom:8px;">Зачарования и качество (Перековка)</h3>' +
        '<select class="adm-input" onchange="loadModifierToEditor(this.value)">' +
            '<option value="">-- Выбрать качество или создать новое --</option>' +
            Object.values(mMap).map(m => '<option value="' + esc(m.id) + '">[' + esc(m.name) + '] (шанс ' + m.weight + ', добыча ' + (m.dropPct >= 0 ? '+' : '') + m.dropPct + '%)</option>').join('') +
        '</select>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<input id="ed-mod-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID (напр. mod_mythic)">' +
            '<input id="ed-mod-color" class="adm-input" type="color" style="margin-bottom:0;width:68px;height:40px;padding:3px;" value="#f59e0b">' +
        '</div>' +
        '<input id="ed-mod-name" class="adm-input" placeholder="Название (напр. Легендарный, Сломанный)">' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<select id="ed-mod-tier" class="adm-input" style="margin-bottom:0;flex:1.2;">' +
                '<option value="bad">Тип: Негативный (чаще)</option>' +
                '<option value="good">Тип: Хороший</option>' +
                '<option value="rare">Тип: Редкий</option>' +
                '<option value="legendary">Тип: Легендарный (редко)</option>' +
            '</select>' +
            '<input id="ed-mod-weight" class="adm-input" type="number" style="margin-bottom:0;flex:0.8;" placeholder="Вес шанса" value="10">' +
        '</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
            '<input id="ed-mod-drop" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Добыча % (напр. -10 или 25)">' +
            '<input id="ed-mod-xp" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Опыт % (напр. -10 или 30)">' +
        '</div>' +
        '<textarea id="ed-mod-desc" class="adm-input" rows="2" placeholder="Описание эффекта..."></textarea>' +
        '<div style="display:flex;gap:8px;margin-top:6px;">' +
            '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveModifier()">Сохранить зачарование</button>' +
            '<button type="button" class="btn-main" style="margin-top:0;width:auto;padding:0 16px;background:#d9363e;box-shadow:none;" onclick="admDelObj(\'modifiers\', document.getElementById(\'ed-mod-id\').value)">Удалить</button>' +
        '</div>' +
    '</div>';
}
