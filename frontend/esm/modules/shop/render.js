/**
 * Подмодуль `shop/render` (выделен без изменения `shop.js`).
 * @module esm/modules/shop/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `renderShop` (слой `render`).
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function renderShop() {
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
