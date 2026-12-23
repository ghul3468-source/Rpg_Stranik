/**
 * Подмодуль `shop/api` (выделен без изменения `shop.js`).
 * @module esm/modules/shop/api
 */

/**
 * Функция `setMarketSellCat` (слой `api`).
 * @param {unknown} cat
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function setMarketSellCat(cat) {
    marketSellCat = cat;
    renderShop();
}

/**
 * Функция `setMarketSellQuery` (слой `api`).
 * @param {unknown} q
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function setMarketSellQuery(q) {
    marketSellQuery = (q || '').trim().toLowerCase();
    renderShop();
}

/**
 * Функция `getSellPrice` (слой `api`).
 * @param {unknown} it
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function getSellPrice(it) { return typeof GameMath !== 'undefined' ? GameMath.getSellPrice(it, activeMerchantMode) : Math.max(1, Math.floor((it.price || 10) * 0.6)); }

/**
 * Функция `buyItemBulk` (слой `api`).
 * @param {string | number} id
 * @param {number} qty
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function buyItemBulk(id, qty) {
    const it = ITEMS[id];
    if (!it || !it.price || it.price <= 0) return;
    const isGems = it.currency === 'gems';
    const bal = isGems ? (State.user.gems || 0) : (State.user.coins || 0);
    if (bal < it.price * qty) return showToast(isGems ? 'Недостаточно гемов' : 'Недостаточно монет');
    for (let i = 0; i < qty; i++) buyItem(id);
    if (qty > 1) showToast('Куплено: ' + it.name + ' x' + qty);
}

/**
 * Функция `sellItem` (слой `api`).
 * @param {string | number} id
 * @param {number} qty
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function sellItem(id, qty) {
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
 * Функция `buyGemOffer` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function buyGemOffer(id) {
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
 * Функция `buyItem` (слой `api`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").ShopOffer | unknown}
 */
export function buyItem(id) {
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
