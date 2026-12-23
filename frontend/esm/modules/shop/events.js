/**
 * Подмодуль `shop/events` (выделен без изменения `shop.js`).
 * @module esm/modules/shop/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `openSpecificShop` (слой `events`).
 * @param {unknown} mode
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function openSpecificShop(mode) {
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

/**
 * Функция `switchShopTab` (слой `events`).
 * @param {string} tab
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function switchShopTab(tab) { shopTab = tab; renderShop(); }

/**
 * Функция `switchShopSubCat` (слой `events`).
 * @param {unknown} cat
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function switchShopSubCat(cat) { shopSubCat = cat; renderShop(); }

/**
 * Функция `openShopSheet` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function openShopSheet() {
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
 * Функция `closeShopSheet` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function closeShopSheet() {
    document.getElementById('shopOverlay').classList.remove('active');
    document.getElementById('shopSheet').classList.remove('open');
}
