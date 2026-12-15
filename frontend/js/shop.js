let shopTab = 'coins';

const GEM_OFFERS = [
    { id: 'gem_energy', tag: 'ЭНЕРГИЯ', name: 'Полный заряд энергии', desc: 'Восстанавливает энергию до максимума', price: 5 },
    { id: 'gem_pack', tag: 'НАБОР', name: 'Сундук снабжения', desc: '+5 дерева, руды, мяса, ткани и мяты', price: 10 },
    { id: 'gem_daily', tag: 'КВЕСТЫ', name: 'Новые ежедневные задания', desc: 'Мгновенно обновляет 3 задания 24ч', price: 8 }
];

function switchShopTab(tab) {
    shopTab = tab;
    renderShop();
}

function getSellPrice(it) {
    return Math.max(1, Math.floor((it.price || 10) * 0.6));
}

function renderShop() {
    const list = document.getElementById('shop-items-list');
    if (!list) return;

    const tabsHtml =
        '<div class="tabs" style="margin-bottom:14px;">' +
            '<div class="tab ' + (shopTab === 'coins' ? 'active' : '') + '" onclick="switchShopTab(\'coins\')">Монеты (' + State.user.coins + ')</div>' +
            '<div class="tab ' + (shopTab === 'market' ? 'active' : '') + '" onclick="switchShopTab(\'market\')">Рынок</div>' +
            '<div class="tab ' + (shopTab === 'gems' ? 'active' : '') + '" onclick="switchShopTab(\'gems\')">Гемы (' + (State.user.gems || 0) + ')</div>' +
        '</div>';

    if (shopTab === 'market') {
        const inv = State.inventory || [];
        if (inv.length === 0) {
            list.innerHTML = tabsHtml + '<p class="hint-text">В инвентаре пока нечего продать</p>';
            return;
        }
        const marketCards = inv.map(s => {
            const it = ITEMS[s.item_id] || { id: s.item_id, name: s.item_id, tag: 'РЕС', price: 10 };
            const sellOne = getSellPrice(it);
            const sellAll = sellOne * s.count;
            return '<div class="shop-item">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
                    '<div style="display:flex;gap:12px;align-items:center;">' +
                        '<div class="loc-icon">' + esc(it.tag || 'РЕС') + '</div>' +
                        '<div><h3>' + esc(it.name) + ' <span style="color:var(--text-muted);font-size:12px;">x' + s.count + '</span></h3><p style="font-size:11px;color:var(--text-muted);">Цена скупки: ' + sellOne + ' мон./шт.</p></div>' +
                    '</div>' +
                '</div>' +
                '<div style="display:flex;gap:8px;">' +
                    '<button class="btn-craft active" style="flex:1;" onclick="sellItem(\'' + esc(s.item_id) + '\', 1)">Продать 1 (+' + sellOne + ')</button>' +
                    (s.count > 1 ? '<button class="btn-craft active" style="flex:1;" onclick="sellItem(\'' + esc(s.item_id) + '\', ' + s.count + ')">Всё (+' + sellAll + ')</button>' : '') +
                '</div>' +
            '</div>';
        }).join('');
        list.innerHTML = tabsHtml + marketCards;
        return;
    }

    if (shopTab === 'gems') {
        const cards = GEM_OFFERS.map(g => {
            const can = (State.user.gems || 0) >= g.price;
            return '<div class="shop-item">' +
                '<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">' +
                    '<div class="loc-icon">' + g.tag + '</div>' +
                    '<div><h3>' + g.name + '</h3><p style="font-size:11px;color:var(--text-muted);">' + g.desc + '</p></div>' +
                '</div>' +
                '<button class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="buyGemOffer(\'' + g.id + '\')"' : 'disabled') + '>Купить за ' + g.price + ' гем.</button>' +
            '</div>';
        }).join('');
        list.innerHTML = tabsHtml + cards;
        return;
    }

    const isChemOrSeed = it => it.id.startsWith('chem_') || it.id.startsWith('seed_') || ['ОКСИД', 'МЕТАЛЛ', 'КИСЛОТА', 'ЩЁЛОЧЬ', 'СПИРТ', 'ГАЛОГЕН', 'СЕМЯ', 'ГИБРИД'].includes(it.tag);
    const coinCards = Object.values(ITEMS).filter(it => it.price && it.price > 0 && !isChemOrSeed(it)).map(it => {
        const can = State.user.coins >= it.price;
        return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;">' +
            '<div style="display:flex;gap:12px;align-items:center;">' +
                '<div class="loc-icon">' + esc(it.tag || 'ТОВАР') + '</div>' +
                '<div><h3>' + esc(it.name) + '</h3><p>' + it.price + ' монет</p></div>' +
            '</div>' +
            '<button class="btn-craft ' + (can ? 'active' : '') + '" style="width:auto;padding:8px 16px;" ' + (can ? 'onclick="buyItem(\'' + esc(it.id) + '\')"' : 'disabled') + '>Купить</button>' +
        '</div>';
    }).join('');
    list.innerHTML = tabsHtml + coinCards;
}

function sellItem(id, qty) {
    const have = countItem(id);
    const actual = Math.min(have, qty);
    if (actual <= 0) return;
    const it = ITEMS[id] || { name: id, price: 10 };
    const gain = getSellPrice(it) * actual;
    removeItem(id, actual);
    State.user.coins += gain;
    saveState();
    updateAllUI();
    renderShop();
    showToast('Продано: +' + gain + ' монет');
}

function buyGemOffer(id) {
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
        if (typeof checkDailyQuests === 'function') checkDailyQuests();
        if (currentScreen === 'screen-quests' && typeof renderQuests === 'function') renderQuests();
        showToast('Ежедневные задания обновлены');
    }
    saveState(); updateAllUI(); renderShop();
}
