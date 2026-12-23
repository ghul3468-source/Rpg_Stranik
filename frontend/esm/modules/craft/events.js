/**
 * Подмодуль `craft/events` (выделен без изменения `craft.js`).
 * @module esm/modules/craft/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `getRecipeCraftDurationSec` (слой `events`).
 * @param {unknown} r
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function getRecipeCraftDurationSec(r) {
    if (!r) return 5;
    if (Number(r.craftTime) > 0) return Number(r.craftTime);
    const base = isHandCraftRecipe(r) ? 6 : 14;
    const mastery = (State.user && State.user.skills && Number(State.user.skills.mastery)) || 0;
    const inForge = ((State.user && State.user.currentLocId) === 'city_forge');
    const mult = Math.max(0.4, 1 - mastery * 0.04 - (inForge ? 0.2 : 0));
    return Math.max(3, Math.round((base + (r.energy || 1) * 2) * mult));
}

/**
 * Функция `checkActiveCraftCompletion` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function checkActiveCraftCompletion() {
    if (!State || !State.user || !State.user.activeCraft) return false;
    const ac = State.user.activeCraft;
    if (Date.now() < ac.endsAt) return false;

    State.user.activeCraft = null;
    addItem(ac.result, ac.bonus);
    const craftedItem = ITEMS[ac.result];
    let modToast = '';
    if (craftedItem && typeof ReforgeLogic !== 'undefined' && ReforgeLogic.isEquippableItem(craftedItem)) {
        const rolledModId = ReforgeLogic.rollModifier(false);
        if (rolledModId) {
            ReforgeLogic.setItemModifier(ac.result, rolledModId);
            const mInfo = ReforgeLogic.getModifiersMap()[rolledModId];
            if (mInfo) modToast = ' · Качество: ' + mInfo.name + '!';
        }
    }
    addXp(ac.xpGain || 5);
    if (!State.user.stats) State.user.stats = {};
    if (ac.tab === 'forge') State.user.stats.forged = (Number(State.user.stats.forged) || 0) + ac.bonus;
    if (typeof updateQuestProgress === 'function') updateQuestProgress('craft', ac.result);
    saveState();
    updateAllUI();
    showToast('Крафт завершён: ' + ac.name + ' x' + ac.bonus + modToast);
    return true;
}

/**
 * Функция `reforgeItemAction` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function reforgeItemAction(itemId) {
    const it = ITEMS[itemId];
    if (!it || typeof ReforgeLogic === 'undefined') return;
    if (countItem(itemId) <= 0) return showToast('У вас нет этого предмета');
    const cost = ReforgeLogic.getReforgeCost(it);
    if ((State.user.coins || 0) < cost.coins) return showToast('Нужно ' + cost.coins + ' монет');
    if (countItem('item_ore') < cost.oreNeed) return showToast('Нужна 1 руда для перековки');

    State.user.coins -= cost.coins;
    removeItem('item_ore', cost.oreNeed);
    const newModId = ReforgeLogic.rollModifier(true);
    ReforgeLogic.setItemModifier(itemId, newModId);
    const mInfo = newModId ? ReforgeLogic.getModifiersMap()[newModId] : null;
    saveState();
    updateAllUI();
    if (typeof renderCraftTab === 'function') renderCraftTab('reforge');
    showToast(mInfo ? ('Перековано! Новое качество: ' + mInfo.name) : 'Перековано: обычное качество');
}

/**
 * Функция `isHandCraftRecipe` (слой `events`).
 * @param {unknown} r
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function isHandCraftRecipe(r) {
    if (!r) return false;
    if (r.handCraft === true) return true;
    const handIds = ['rec_rope', 'rec_torch', 'rec_cloth', 'rec_bandage'];
    if (handIds.includes(r.id) || handIds.includes(r.result)) return true;
    const nm = (r.name || '').toLowerCase();
    // Простые вещи, которые можно скрутить или собрать руками без верстака
    return nm.includes('верёв') || nm.includes('верев') || nm.includes('факел') || nm.includes('ткань') || nm.includes('бинт');
}

/**
 * Функция `hasWorkbenchAccess` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function hasWorkbenchAccess() {
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    if (curLocId === 'city_forge') return true;
    if (curLocId === 'home_hut') {
        return typeof hasHomeWorkbenchBuilt === 'function' ? hasHomeWorkbenchBuilt() : false;
    }
    return false;
}

/**
 * Функция `isRecipeUnlocked` (слой `events`).
 * @param {unknown} r
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function isRecipeUnlocked(r) {
    if (!r || !r.blueprintId) return true;
    const unlocked = Array.isArray(State.user.unlockedBlueprints) ? State.user.unlockedBlueprints : [];
    return unlocked.includes(r.blueprintId) || unlocked.includes(r.id);
}

/**
 * Функция `learnRecipeBlueprint` (слой `events`).
 * @param {unknown} recipeId
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function learnRecipeBlueprint(recipeId) {
    const r = RECIPES.find(x => x.id === recipeId);
    if (!r || !r.blueprintId) return;
    if (countItem(r.blueprintId) < 1) {
        const bpName = (ITEMS[r.blueprintId] && ITEMS[r.blueprintId].name) || r.blueprintId;
        return showToast('В инвентаре нет чертежа: ' + bpName);
    }
    removeItem(r.blueprintId, 1);
    if (!Array.isArray(State.user.unlockedBlueprints)) State.user.unlockedBlueprints = [];
    if (!State.user.unlockedBlueprints.includes(r.blueprintId)) {
        State.user.unlockedBlueprints.push(r.blueprintId);
    }
    addXp(25);
    saveState();
    updateAllUI();
    renderCraftTab(r.tab);
    showToast('Изучен чертёж! Открыт крафт: ' + r.name);
}

/**
 * Функция `switchCraftTab` (слой `events`).
 * @param {string} tab
 * @param {unknown} el
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function switchCraftTab(tab, el) {
    document.querySelectorAll('#screen-craft .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#screen-craft .tab-content').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('tab-' + tab)?.classList.add('active');
    renderCraftTab(tab);
}

/**
 * Функция `doCraft` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function doCraft(id) {
    if (typeof isPlayerResting === 'function' && isPlayerResting()) return showToast('Вы отдыхаете у очага — сначала встаньте');
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    if (!isRecipeUnlocked(r)) return showToast('Сначала изучите чертёж этого рецепта');
    if (!isHandCraftRecipe(r) && !hasWorkbenchAccess()) return showToast('Для этого рецепта нужен верстак (Наша хижина или Королевство)');
    for (let k in r.cost) if (countItem(k) < r.cost[k]) return showToast('Мало ресурсов');
    const cBonus = typeof GameMath !== 'undefined' ? GameMath.getCraftBonuses() : { energyDiscount: 0, xpMultiplier: 1, extraDoubleChance: 0, inForge: false };
    const homeTableDisc = ((State.user.currentLocId || 'home_hut') === 'home_hut' && typeof getHomeWorkbenchLevel === 'function' && getHomeWorkbenchLevel() >= 2) ? 1 : 0;
    const finalEnergy = Math.max(1, (r.energy || 1) - (cBonus.energyDiscount || 0) - homeTableDisc);
    if (State.user.energy < finalEnergy) return showToast('Мало энергии');
    State.user.energy -= finalEnergy;
    for (let k in r.cost) removeItem(k, r.cost[k]);
    checkActiveCraftCompletion();
    if (State.user.activeCraft) {
        // Возвращаем списанные ресурсы, если мастерская уже занята
        State.user.energy += finalEnergy;
        for (let k in r.cost) addItem(k, r.cost[k]);
        return showToast('Мастерская уже занята: создаётся ' + State.user.activeCraft.name);
    }
    const doubleChance = ((State.user.skills && State.user.skills.mastery || 0) * 0.05) + cBonus.extraDoubleChance;
    const bonus = Math.random() < doubleChance ? 2 : 1;
    const durSec = getRecipeCraftDurationSec(r);
    const now = Date.now();
    State.user.activeCraft = {
        recipeId: r.id,
        result: r.result,
        name: r.name,
        tab: r.tab,
        bonus: bonus,
        xpGain: Math.round((r.xp || 5) * cBonus.xpMultiplier),
        startedAt: now,
        endsAt: now + durSec * 1000
    };
    saveState();
    renderCraftTab(r.tab);
    updateAllUI();
    showToast('Начато создание: ' + r.name + ' (' + durSec + ' сек.)');
}
