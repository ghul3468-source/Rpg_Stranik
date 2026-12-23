/**
 * Подмодуль `inventory/events` (выделен без изменения `inventory.js`).
 * @module esm/modules/inventory/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `getItemEffectsList` (слой `events`).
 * @param {unknown} it
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function getItemEffectsList(it) {
    if (!it) return [];
    if (Array.isArray(it.effects) && it.effects.length > 0) {
        return it.effects.filter(ef => ef && ef.type && Number(ef.value) > 0).map(ef => ({
            type: ef.type,
            value: Number(ef.value)
        }));
    }
    if (it.action && Number(it.value) > 0) {
        return [{ type: it.action, value: Number(it.value) }];
    }
    return [];
}

/**
 * Функция `formatEffectLabel` (слой `events`).
 * @param {unknown} ef
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function formatEffectLabel(ef) {
    const map = {
        energy: '+' + ef.value + ' энергии',
        xp: '+' + ef.value + ' XP',
        coins: '+' + ef.value + ' монет',
        gems: '+' + ef.value + ' гемов',
        max_energy: '+' + ef.value + ' к макс. энергии',
        points: '+' + ef.value + ' очк. навыков'
    };
    return map[ef.type] || ('+' + ef.value + ' ' + ef.type);
}

/**
 * Функция `closeItemDetails` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function closeItemDetails() {
    selectedInvItemId = null;
    document.querySelectorAll('.rpg-sys-panel').forEach(el => el.remove());
    document.querySelectorAll('.inv-slot.selected').forEach(el => el.classList.remove('selected'));
}

/**
 * Функция `openItemDetails` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function openItemDetails(itemId) {
    if (typeof pendingSerumMemberId !== 'undefined' && pendingSerumMemberId !== null) {
    const mutList = typeof getMutagenRecipes === 'function' ? getMutagenRecipes() : (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []);
    const matchedMut = mutList.find(m => m.serumId === itemId);
    if (!matchedMut) {
        return showToast('Этот предмет не является сывороткой');
    }
    const targetMemId = pendingSerumMemberId;
    pendingSerumMemberId = null;
    if (typeof applySerumToMember === 'function') {
        applySerumToMember(targetMemId, matchedMut.id);
    }
    switchScreen('screen-lab');
    if (typeof renderLabScreen === 'function') renderLabScreen();
    return;
}
        const it = ITEMS[itemId];
    if (!it) return;

    const wasSame = (selectedInvItemId === itemId);
    closeItemDetails();
    if (wasSame) return;

    selectedInvItemId = itemId;

    const invItem = State.inventory.find(x => x.item_id === itemId);
    const count = invItem ? invItem.count : 0;

    const slotEl = document.querySelector('.inv-slot[data-item-id="' + itemId + '"]');
    if (!slotEl) return;
    slotEl.classList.add('selected');

    const wrapper = slotEl.closest('.inv-carousel-wrapper') || slotEl.parentElement;

    const autoRank = {
        'РЕДК': 'A', 'ГИБРИД': 'A',
        'ФАРМА': 'B', 'БИОМЕД': 'B',
        'АЛХИМ': 'C', 'КОВКА': 'C', 'ИНСТР': 'C',
        'ЗЕЛЬЕ': 'D', 'МЕД': 'D', 'ЕДА': 'D'
    };
    const rankLetter = (it.rank || autoRank[it.tag] || (HUNTER_RANKS[0] || 'F')).toUpperCase();
    const rankLabel = 'РАНГ ' + rankLetter + ' · ' + (it.tag || 'ПРЕДМЕТ');

    const effectsList = getItemEffectsList(it);

    let statsHtml = '<div class="rpg-stat-line"><span>Категория</span><b>' + esc(it.tag || 'ПРЕДМЕТ') + '</b></div>' +
                    '<div class="rpg-stat-line"><span>Ранг объекта</span><b style="color:var(--accent);">' + esc(rankLetter) + '</b></div>' +
                    '<div class="rpg-stat-line"><span>В наличии</span><b>' + count + ' шт.</b></div>';

    if (it.price) {
        statsHtml += '<div class="rpg-stat-line"><span>Оценочная стоимость</span><b>' + it.price + ' мон.</b></div>';
    }
    if (effectsList.length > 0) {
        const effTitle = effectsList.length > 1 ? 'Гибридный эффект' : 'Активный эффект';
        const effText = effectsList.map(formatEffectLabel).join(' · ');
        statsHtml += '<div class="rpg-stat-line"><span>' + effTitle + '</span><b style="color:var(--accent);text-align:right;">' + esc(effText) + '</b></div>';
    }

    const descText = (it.desc && it.desc.trim()) ? it.desc.trim() : 'Системное описание не заполнено.';

    const panel = document.createElement('div');
    panel.className = 'rpg-sys-panel';
    panel.innerHTML =
        '<div class="rpg-sys-header">' +
            '<span class="rpg-sys-label">[ СИСТЕМА · АНАЛИЗ ОБЪЕКТА ]</span>' +
            '<button type="button" class="rpg-close-btn" onclick="closeItemDetails()">Закрыть ×</button>' +
        '</div>' +
        '<div class="rpg-item-hero">' +
            '<div class="rpg-item-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.name.charAt(0).toUpperCase())) + '</div>' +
            '<div>' +
                '<div class="rpg-item-name">' + esc(it.name) + '</div>' +
                '<div class="rpg-badges"><span class="rpg-badge">' + esc(rankLabel) + '</span></div>' +
            '</div>' +
        '</div>' +
        '<div class="rpg-stats-box">' + statsHtml + '</div>' +
        '<div class="rpg-desc">' + esc(descText) + '</div>' +
        (function() {
    const upTag = (it.tag || '').toUpperCase();
    let slotKey = '';
    if (upTag === 'ШЛЕМ') slotKey = 'helmet';
    else if (upTag === 'БРОНЯ') slotKey = 'armor';
    else if (upTag === 'ИНСТР' || upTag === 'КРАФТ' || upTag === 'ОРУЖ') slotKey = 'tool';
    else if (upTag === 'АРТЕФАКТ') slotKey = 'artifact';

    let extraBtn = '';
    if (slotKey && typeof equipPlayerItem === 'function') {
        extraBtn += '<button type="button" class="btn-craft active" style="margin-bottom:6px;" onclick="equipPlayerItem(\'' + slotKey + '\', \'' + esc(itemId) + '\'); closeItemDetails();">Надеть на себя (Профиль)</button>';
    }
    if ((upTag === 'ЧЕРТЁЖ' || itemId.startsWith('bp_')) && typeof RECIPES !== 'undefined') {
        const targetRec = RECIPES.find(r => r.blueprintId === itemId);
        if (targetRec && typeof learnRecipeBlueprint === 'function') {
            extraBtn += '<button type="button" class="btn-craft active" style="margin-bottom:6px;" onclick="learnRecipeBlueprint(\'' + esc(targetRec.id) + '\'); closeItemDetails();">Изучить чертёж (' + esc(targetRec.name) + ')</button>';
        }
    }
    return extraBtn;
})() +
                ((itemId.startsWith('serum_') || (it.tag || '').toUpperCase() === 'МУТАГЕН')
            ? '<button type="button" class="btn-craft active" onclick="startSerumInjectionFromInv(\'' + esc(itemId) + '\'); closeItemDetails();">Ввести добровольцу (Био-отсек)</button>'
            : '') +
        ((Array.isArray(it.chestLoot) && it.chestLoot.length > 0)
            ? '<button type="button" class="btn-craft active" onclick="openChestItem(\'' + esc(itemId) + '\'); closeItemDetails();">Открыть сундук' + (it.chestKey ? (' (нужен ' + esc((ITEMS[it.chestKey] && ITEMS[it.chestKey].name) || it.chestKey) + ')') : ' (без ключа)') + '</button>'
            : '') +
        ((typeof pendingGardenSlot !== 'undefined' && pendingGardenSlot !== null && Array.isArray(GARDEN_PLANTS) && GARDEN_PLANTS.some(gp => gp.seed === itemId))
            ? '<button type="button" class="btn-craft active" onclick="plantSeedFromInventory(\'' + esc(itemId) + '\'); closeItemDetails();">Посадить в грядку #' + (pendingGardenSlot + 1) + '</button>'
            : (effectsList.length > 0
                ? '<button type="button" class="btn-craft active" onclick="useItem(\'' + esc(itemId) + '\'); closeItemDetails();">Активировать предмет</button>'
                : ''));

    wrapper.appendChild(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Функция `useItem` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function useItem(id) {
    const it = ITEMS[id];
    const effects = getItemEffectsList(it);
    if (!it || effects.length === 0) return;
    if (countItem(id) < 1) return showToast('Предмет отсутствует');

    if (effects.length === 1 && effects[0].type === 'energy' && State.user.energy >= State.user.maxEnergy) {
        return showToast('Энергия уже полная');
    }

    const gainedMsgs = [];
    effects.forEach(ef => {
        const val = Number(ef.value) || 0;
        if (val <= 0) return;
        if (ef.type === 'energy') {
            State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + val);
        } else if (ef.type === 'xp') {
            addXp(val);
        } else if (ef.type === 'coins') {
            State.user.coins += val;
        } else if (ef.type === 'gems') {
            State.user.gems = (State.user.gems || 0) + val;
        } else if (ef.type === 'max_energy') {
            State.user.maxEnergy += val;
            State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + val);
        } else if (ef.type === 'points') {
            State.user.freePoints = (State.user.freePoints || 0) + val;
        }
        gainedMsgs.push(formatEffectLabel(ef));
    });

    removeItem(id, 1);
    saveState();
    updateAllUI();
    showToast(gainedMsgs.join(', '));
}

/**
 * Функция `openChestItem` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function openChestItem(itemId) {
    const it = ITEMS[itemId];
    if (!it || !Array.isArray(it.chestLoot) || it.chestLoot.length === 0) return;
    if (countItem(itemId) < 1) return showToast('Сундук отсутствует');
    if (it.chestKey) {
        if (countItem(it.chestKey) < 1) {
            const kName = (ITEMS[it.chestKey] && ITEMS[it.chestKey].name) || it.chestKey;
            return showToast('Требуется ключ: ' + kName);
        }
        removeItem(it.chestKey, 1);
    }
    removeItem(itemId, 1);
    const got = [];
    it.chestLoot.forEach(d => {
        if (Math.random() * 100 < (d.chance || 100)) {
            const qty = typeof rollWeightedQuantity === 'function' ? rollWeightedQuantity(d.min, d.max, d.chance) : (d.min || 1);
            addItem(d.id, qty);
            got.push(((ITEMS[d.id] && ITEMS[d.id].name) || d.id) + ' x' + qty);
        }
    });
    saveState(); updateAllUI();
    showToast(got.length ? ('Из сундука получено: ' + got.join(', ')) : 'Сундук оказался пуст...');
}

/**
 * Функция `startSerumInjectionFromInv` (слой `events`).
 * @param {unknown} serumItemId
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function startSerumInjectionFromInv(serumItemId) {
    pendingSerumItemId = serumItemId;
    if (typeof switchLabTab === 'function') labTab = 'people';
    switchScreen('screen-lab');
    if (typeof renderLabScreen === 'function') renderLabScreen();
}
