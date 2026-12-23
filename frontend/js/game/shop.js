/**
 * ЭКОНОМИЧЕСКИЕ ФОРМУЛЫ И РАСЧЁТ НАГРАД:
 * - Цена скупки предмета на Рынке: getSellPrice(item) = max(1, floor(item.price * 0.6)) (60% от базовой стоимости).
 * - Оптовая покупка: buyItemBulk(id, qty) проверяет баланс (монеты или гемы) на сумму price * qty.
 */

let marketSellCat = 'all';
let marketSellQuery = '';

/**
 * Функция `setMarketSellCat`.
 * @param {any} cat
 * @returns {any}
 */
function setMarketSellCat(cat) {
    marketSellCat = cat;
    renderShop();
}

/**
 * Функция `setMarketSellQuery`.
 * @param {any} q
 * @returns {any}
 */
function setMarketSellQuery(q) {
    marketSellQuery = (q || '').trim().toLowerCase();
    renderShop();
}

let activeMerchantMode = 'buy';

/**
 * Функция `openSpecificShop`.
 * @param {any} mode
 * @returns {any}
 */
function openSpecificShop(mode) {
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    if (curLocId !== 'kingdom_market' && curLocId !== 'secret_lab' && !(mode === 'forge_sell' && curLocId === 'city_forge')) {
        showToast('Торговый квартал находится в Городе');
        if (typeof switchScreen === 'function') switchScreen('screen-map');
        if (typeof setMapCategoryFilter === 'function') setMapCategoryFilter('city');
        return;
    }
    activeMerchantMode = mode || 'buy';
    if (activeMerchantMode === 'sell' || activeMerchantMode === 'forge_sell') {
        shopTab = 'market';
    } else {
        shopTab = 'coins';
        shopSubCat = ['food', 'potions', 'alloys', 'gear', 'seeds', 'res'].includes(activeMerchantMode)
            ? activeMerchantMode
            : 'all';
    }
    openShopSheet();
}

let shopTab = 'coins';
let shopSubCat = 'all';

let GEM_OFFERS = [
    { id: 'gem_energy', tag: 'ЭНЕРГИЯ', name: 'Полный заряд энергии', desc: 'Восстанавливает энергию до максимума', price: 5, effect: 'full_energy', val: 1 },
    { id: 'gem_pack', tag: 'НАБОР', name: 'Сундук снабжения', desc: '+5 дерева, руды, мяса, ткани и мяты', price: 10, effect: 'pack', val: 5 },
    { id: 'gem_core_heart', tag: 'ИМБА · S', name: 'Сердце Древнего Ядра', desc: '+50 к макс. энергии навсегда и полный заряд', price: 35, effect: 'max_energy', val: 50 },
    { id: 'gem_monarch_elixir', tag: 'ИМБА · S', name: 'Эликсир Монарха', desc: '+3 уровня, +150 RP и +500 монет', price: 50, effect: 'monarch', val: 3 },
    { id: 'gem_gene_box', tag: 'БИО · A', name: 'Контейнер редких генов', desc: '+2 каждого гена, +2 катализатора и +10 очк. лаб.', price: 30, effect: 'bio_pack', val: 2 }
];

/**
 * Функция `switchShopTab`.
 * @param {any} tab
 * @returns {any}
 */
function switchShopTab(tab) { shopTab = tab; renderShop(); }
/**
 * Функция `switchShopSubCat`.
 * @param {any} cat
 * @returns {any}
 */
function switchShopSubCat(cat) { shopSubCat = cat; renderShop(); }
/**
 * Функция `getSellPrice`.
 * @param {any} it
 * @returns {any}
 */
function getSellPrice(it) { return typeof GameMath !== 'undefined' ? GameMath.getSellPrice(it, activeMerchantMode) : Math.max(1, Math.floor((it.price || 10) * 0.6)); }

/**
 * Функция `buyItemBulk`.
 * @param {any} id
 * @param {any} qty
 * @returns {any}
 */
function buyItemBulk(id, qty) {
    const it = ITEMS[id];
    if (!it || !it.price || it.price <= 0) return;
    const isGems = it.currency === 'gems';
    const bal = isGems ? (State.user.gems || 0) : (State.user.coins || 0);
    if (bal < it.price * qty) return showToast(isGems ? 'Недостаточно гемов' : 'Недостаточно монет');
    for (let i = 0; i < qty; i++) buyItem(id);
    if (qty > 1) showToast('Куплено: ' + it.name + ' x' + qty);
}

/**
 * Функция `renderShop`.
 * @returns {any}
 */
function renderShop() {
    const list = document.getElementById('shop-items-list');
    if (!list) return;
    const sheetTitleEl = document.querySelector('#shopSheet .sheet-head h3');
    if (sheetTitleEl) {
        sheetTitleEl.textContent = activeMerchantMode === 'forge_sell' ? 'Лавка Кузнеца (Руда и сплавы)' : (activeMerchantMode === 'sell' ? 'Рынок (Динамические цены)' : 'Магазин');
    }

    const tabsHtml =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab ' + (shopTab === 'coins' ? 'active' : '') + '" onclick="switchShopTab(\'coins\')">Монеты (' + State.user.coins + ')</div>' +
            
            '<div class="tab ' + (shopTab === 'gems' ? 'active' : '') + '" onclick="switchShopTab(\'gems\')">Гемы (' + (State.user.gems || 0) + ')</div>' +
        '</div>';

if (shopTab === 'market') {
    const isForgeBuyer = (activeMerchantMode === 'forge_sell');
    const inv = (State.inventory || []).filter(s => {
        if (!s || s.count <= 0) return false;
        const it = ITEMS[s.item_id] || { id: s.item_id, name: s.item_id, tag: 'РЕС', price: 10 };
        const isOre = typeof GameMath !== 'undefined' ? GameMath.isOreOrAlloy(it) : false;
        return isForgeBuyer ? isOre : !isOre;
    });

    if (inv.length === 0) {
        list.innerHTML = '<p class="hint-text">' + (isForgeBuyer ? 'У вас нет руды, угля или слитков для сдачи Кузнецу' : 'В инвентаре пока нечего продать на Рынке (руда сдаётся в Кузнице)') + '</p>';
        return;
    }

    const marketCards = inv.map(s => {
        const it = ITEMS[s.item_id] || { id: s.item_id, name: s.item_id, tag: 'РЕС', price: 10 };
        const sellOne = getSellPrice(it);
        const sellAll = sellOne * s.count;
        const mult = (!isForgeBuyer && typeof GameMath !== 'undefined') ? GameMath.getMarketMultiplier(it.id) : 1;
        const multColor = mult >= 2.0 ? '#f59e0b' : (mult >= 1.2 ? '#10b981' : (mult < 0.9 ? '#ef4444' : 'var(--text-muted)'));
        const multBadge = isForgeBuyer
            ? '<span style="color:#38bdf8;font-weight:700;">Курс Кузнеца (75%)</span>'
            : '<span style="color:' + multColor + ';font-weight:700;">Спрос: x' + mult.toFixed(2) + (mult >= 2.0 ? ' (ПИК!)' : '') + '</span>';

        return '<div class="shop-item">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
                '<div style="display:flex;gap:12px;align-items:center;">' +
                    '<div class="loc-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.tag || 'РЕС')) + '</div>' +
                    '<div><h3>' + esc(it.name) + ' <span style="color:var(--text-muted);font-size:12px;">x' + s.count + '</span></h3><p style="font-size:11px;color:var(--text-muted);">Цена: <b>' + sellOne + ' мон.</b> · ' + multBadge + '</p></div>' +
                '</div>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
                '<button class="btn-craft active" style="flex:1;" onclick="sellItem(\'' + esc(s.item_id) + '\', 1)">Продать 1 (+' + sellOne + ')</button>' +
                (s.count > 1 ? '<button class="btn-craft active" style="flex:1;" onclick="sellItem(\'' + esc(s.item_id) + '\', ' + s.count + ')">Всё (+' + sellAll + ')</button>' : '') +
            '</div>' +
        '</div>';
    }).join('');
    list.innerHTML = marketCards;
    return;
}

    if (shopTab === 'gems') {
        const offerCards = GEM_OFFERS.map(g => {
            const can = (State.user.gems || 0) >= g.price;
            return '<div class="shop-item">' +
                '<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">' +
                    '<div class="loc-icon">' + g.tag + '</div>' +
                    '<div><h3>' + g.name + '</h3><p style="font-size:11px;color:var(--text-muted);">' + g.desc + '</p></div>' +
                '</div>' +
                '<button class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="buyGemOffer(\'' + g.id + '\')"' : 'disabled') + '>Купить за ' + g.price + ' гем.</button>' +
            '</div>';
        }).join('');

        const gemItems = Object.values(ITEMS).filter(it => it && it.inShop !== false && it.price > 0 && it.currency === 'gems');
        const customGemCards = gemItems.map(it => {
            const can1 = (State.user.gems || 0) >= it.price;
            const can5 = (State.user.gems || 0) >= it.price * 5;
            const bagBadge = ' <span style="color:var(--text-muted);font-size:11px;">(в сумке: ' + countItem(it.id) + ')</span>';
            return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
                '<div style="display:flex;gap:12px;align-items:center;">' +
                    '<div class="loc-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.tag || 'ТОВАР')) + '</div>' +
                    '<div><h3>' + esc(it.name) + bagBadge + '</h3><p style="font-size:12px;color:#38bdf8;">' + it.price + ' гем.</p></div>' +
                '</div>' +
                '<div style="display:flex;gap:6px;flex-shrink:0;">' +
                    '<button type="button" class="btn-craft ' + (can1 ? 'active' : '') + '" style="width:auto;padding:8px 12px;" ' + (can1 ? 'onclick="buyItemBulk(\'' + esc(it.id) + '\', 1)"' : 'disabled') + '>Купить</button>' +
                    '<button type="button" class="btn-craft ' + (can5 ? 'active' : '') + '" style="width:auto;padding:8px 10px;" ' + (can5 ? 'onclick="buyItemBulk(\'' + esc(it.id) + '\', 5)"' : 'disabled') + '>x5</button>' +
                '</div>' +
            '</div>';
        }).join('');

        const extraSection = customGemCards ? ('<p class="settings-group-title" style="margin:12px 0 8px 2px;">Товары за гемы</p>' + customGemCards) : '';
        list.innerHTML = tabsHtml + offerCards + extraSection;
        return;
    }

const isChemOrSeed = it => it.id.startsWith('chem_') || it.id.startsWith('seed_') || ['ОКСИД', 'МЕТАЛЛ', 'КИСЛОТА', 'ЩЁЛОЧЬ', 'СПИРТ', 'ГАЛОГЕН', 'СЕМЯ', 'ГИБРИД'].includes(it.tag);
const getShopGroup = it => {
    const tag = (it.tag || '').toUpperCase();
    const id = (it.id || '').toLowerCase();
    if (it.gardenType === 'seed' || it.gardenRole === 'seed' || tag === 'СЕМЯ' || id.startsWith('seed_')) return 'Травница (Семена)';
    if (['РУДА', 'МЕТАЛЛ', 'СПЛАВ'].includes(tag) || id.includes('ore') || id.includes('coal') || id.includes('ingot') || id.includes('alloy')) return 'Руда и сплавы';
    if (id.startsWith('med_') || ['МЕД', 'БИОМЕД', 'ФАРМА', 'ЗЕЛЬЕ', 'АЛХИМ'].includes(tag)) return 'Зелья';
    if (it.edible || ['ЕДА'].includes(tag)) return 'Еда';
    if (tag === 'ЧЕРТЁЖ' || id.startsWith('bp_')) return 'Чертежи';
    if (['КРАФТ', 'КОВКА', 'ИНСТР', 'ШЛЕМ', 'БРОНЯ', 'АРТЕФАКТ', 'ОРУЖ'].includes(tag)) return 'Снаряжение';
    return 'Ресурсы';
};

const subCatsList = [
    { id: 'all',     label: 'Всё' },
    { id: 'alloys',  label: 'Руда и сплавы' },
    { id: 'res',     label: 'Ресурсы' },
    { id: 'food',    label: 'Трактир (Еда)' },
    { id: 'gear',    label: 'Снаряжение' },
    { id: 'potions', label: 'Лавка Зелий' },
    { id: 'seeds',   label: 'Травница' }
];
const subFilterHtml = '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:10px;">' +
    subCatsList.map(sc =>
        '<button type="button" class="task-btn ' + (shopSubCat === sc.id ? 'active' : '') + '" style="padding:5px 9px;font-size:10px;" onclick="shopSubCat=\'' + sc.id + '\'; renderShop();">' + sc.label + '</button>'
    ).join('') +
'</div>';

const allItems = Object.values(ITEMS).filter(it => it && it.currency !== 'gems' && it.price && it.price > 0 && (it.inShop !== false || it.gardenType === 'seed' || it.gardenRole === 'seed'));
const renderCard = it => {
    const can1 = State.user.coins >= it.price;
    const can5 = State.user.coins >= it.price * 5;
    const bagBadge = ' <span style="color:var(--text-muted);font-size:11px;white-space:nowrap;">(в сумке: ' + countItem(it.id) + ')</span>';
    return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
        '<div style="display:flex;gap:12px;align-items:center;">' +
            '<div class="loc-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.tag || 'ТОВАР')) + '</div>' +
            '<div><h3>' + esc(it.name) + bagBadge + '</h3><p style="font-size:12px;color:var(--text-muted);">' + it.price + ' монет</p></div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;flex-shrink:0;">' +
            '<button type="button" class="btn-craft ' + (can1 ? 'active' : '') + '" style="width:auto;padding:8px 12px;" ' + (can1 ? 'onclick="buyItemBulk(\'' + esc(it.id) + '\', 1)"' : 'disabled') + '>Купить</button>' +
            '<button type="button" class="btn-craft ' + (can5 ? 'active' : '') + '" style="width:auto;padding:8px 10px;" ' + (can5 ? 'onclick="buyItemBulk(\'' + esc(it.id) + '\', 5)"' : 'disabled') + '>x5</button>' +
        '</div>' +
    '</div>';
};

const renderGroupSection = (title, groupItems) => {
    if (!groupItems.length) return '';
    return '<p class="settings-group-title" style="margin:10px 0 8px 2px;">' + title + '</p>' + groupItems.map(renderCard).join('');
};

let coinCards = '';
if (shopSubCat === 'all') {
    coinCards = ['Руда и сплавы', 'Ресурсы', 'Еда', 'Снаряжение', 'Чертежи', 'Зелья', 'Травница (Семена)']
        .map(g => renderGroupSection(g, allItems.filter(it => getShopGroup(it) === g)))
        .join('');
} else if (shopSubCat === 'alloys') {
    coinCards = allItems.filter(it => getShopGroup(it) === 'Руда и сплавы').map(renderCard).join('');
} else if (shopSubCat === 'food') {
    coinCards = allItems.filter(it => getShopGroup(it) === 'Еда').map(renderCard).join('');
} else if (shopSubCat === 'potions' || shopSubCat === 'med') {
    coinCards = allItems.filter(it => getShopGroup(it) === 'Зелья').map(renderCard).join('');
} else if (shopSubCat === 'seeds') {
    coinCards = allItems.filter(it => getShopGroup(it) === 'Травница (Семена)').map(renderCard).join('');
} else if (shopSubCat === 'gear') {
    coinCards = ['Снаряжение', 'Чертежи']
        .map(g => renderGroupSection(g, allItems.filter(it => getShopGroup(it) === g)))
        .join('');
} else if (shopSubCat === 'res') {
    coinCards = allItems.filter(it => getShopGroup(it) === 'Ресурсы').map(renderCard).join('');
}
    const showTabs = (activeMerchantMode === 'buy');
    const showSubFilters = (activeMerchantMode === 'buy' && shopTab === 'coins');
    list.innerHTML = (showTabs ? tabsHtml : '') + (showSubFilters ? subFilterHtml : '') + (coinCards || '<p class="hint-text">На этом прилавке пока пусто</p>');
}

/**
 * Функция `sellItem`.
 * @param {any} id
 * @param {any} qty
 * @returns {any}
 */
function sellItem(id, qty) {
    const actual = Math.min(countItem(id), qty);
    if (actual <= 0) return;
    const it = ITEMS[id] || { name: id, price: 10 };
    const gain = getSellPrice(it) * actual;
    removeItem(id, actual);
    State.user.coins += gain;
    saveState(); updateAllUI(); renderShop();
    showToast('Продано: +' + gain + ' монет');
}

/**
 * Функция `buyGemOffer`.
 * @param {any} id
 * @returns {any}
 */
function buyGemOffer(id) {
    const off = GEM_OFFERS.find(x => x.id === id);
    if (!off) return;
    if ((State.user.gems || 0) < off.price) return showToast('Недостаточно гемов');
    if (off.effect === 'max_energy') {
        State.user.gems -= off.price;
        State.user.maxEnergy += (off.val || 50);
        State.user.energy = State.user.maxEnergy;
        saveState(); updateAllUI(); renderShop();
        return showToast('Макс. энергия увеличена на +' + (off.val || 50) + '!');
    }
    if (off.effect === 'monarch') {
        State.user.gems -= off.price;
        const lv = off.val || 3;
        State.user.level += lv;
        State.user.xpThreshold = Math.floor(150 * Math.pow(1.65, State.user.level - 1));
        State.user.freePoints += lv * 3;
        State.user.coins += 500;
        if (typeof addRankPoints === 'function') addRankPoints(150);
        saveState(); updateAllUI(); renderShop();
        return showToast('Получено: +' + lv + ' ур., +150 RP и +500 монет!');
    }
    if (off.effect === 'bio_pack') {
        State.user.gems -= off.price;
        ['gene_beast', 'gene_polymer', 'gene_revenant', 'chem_catalyst'].forEach(k => addItem(k, off.val || 2));
        if (State.labCrew) State.labCrew.labPoints = (State.labCrew.labPoints || 0) + 10;
        saveState(); updateAllUI(); renderShop();
        return showToast('Получен набор редких генов и +10 очков лаборатории!');
    }
    if (off.effect === 'give_item') {
        State.user.gems -= off.price;
        const got = [];
        if (Array.isArray(off.lootList) && off.lootList.length > 0) {
            off.lootList.forEach(d => {
                if (Math.random() * 100 < (d.chance || 100)) {
                    const qty = typeof rollWeightedQuantity === 'function' ? rollWeightedQuantity(d.min, d.max, d.chance) : (d.min || 1);
                    addItem(d.id, qty);
                    got.push(((ITEMS[d.id] && ITEMS[d.id].name) || d.id) + ' x' + qty);
                }
            });
        } else if (off.itemId) {
            addItem(off.itemId, off.val || 1);
            got.push(((ITEMS[off.itemId] && ITEMS[off.itemId].name) || off.itemId) + ' x' + (off.val || 1));
        }
        saveState(); updateAllUI(); renderShop();
        return showToast(got.length ? ('Получено: ' + got.join(', ')) : 'Набор открыт!');
    }
    const offer = GEM_OFFERS.find(x => x.id === id);
    if (!offer || (State.user.gems || 0) < offer.price) return showToast('Недостаточно гемов');
    State.user.gems -= offer.price;
    if (id === 'gem_energy') {
        State.user.energy = State.user.maxEnergy;
        showToast('Энергия полностью восстановлена');
    } else if (id === 'gem_pack') {
        ['item_wood', 'item_ore', 'item_meat', 'item_cloth', 'item_mint'].forEach(k => addItem(k, 5));
        showToast('Получен сундук снабжения');
    } else if (id === 'gem_daily') {
        State.dailyResetAt = 0;
        if (typeof checkTimedQuests === 'function') checkTimedQuests();
        else if (typeof checkDailyQuests === 'function') checkDailyQuests();
        if (currentScreen === 'screen-quests' && typeof renderQuests === 'function') renderQuests();
        showToast('Ежедневные задания обновлены');
    }
    saveState(); updateAllUI(); renderShop();
}

/**
 * Функция `buyItem`.
 * @param {any} id
 * @returns {any}
 */
function buyItem(id) {
    const it = ITEMS[id];
    if (!it || !it.price || it.price <= 0) return;
    const isGems = it.currency === 'gems';
    if (isGems) {
        if ((State.user.gems || 0) < it.price) return;
        State.user.gems -= it.price;
    } else {
        if ((State.user.coins || 0) < it.price) return;
        State.user.coins -= it.price;
    }
    addItem(id, 1);
    showToast('Куплено: ' + it.name);
    saveState(); updateAllUI();
    if (typeof renderShop === 'function') renderShop();
}

/**
 * Функция `openShopSheet`.
 * @returns {any}
 */
function openShopSheet() {
    const _sh = document.getElementById('shopSheet');
    const _ov = document.getElementById('shopOverlay') || document.querySelector('.sheet-overlay');
    if (_sh) { _sh.style.display = ''; _sh.classList.add('open'); }
    if (_ov) { _ov.style.display = ''; _ov.classList.add('active'); }
    setTimeout(() => {
        const h3 = document.querySelector('#shopSheet .sheet-head h3');
        if (h3) h3.textContent = (activeMerchantMode === 'sell') ? 'Рынок' : 'Магазин';
    }, 0);
    if (typeof renderShop === 'function') renderShop();
    document.getElementById('shopOverlay').classList.add('active');
    document.getElementById('shopSheet').classList.add('open');
}

/**
 * Функция `closeShopSheet`.
 * @returns {any}
 */
function closeShopSheet() {
    document.getElementById('shopOverlay').classList.remove('active');
    document.getElementById('shopSheet').classList.remove('open');
}
