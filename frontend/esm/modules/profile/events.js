/**
 * Подмодуль `profile/events` (выделен без изменения `profile.js`).
 * @module esm/modules/profile/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `openAchievementsModal` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function openAchievementsModal() {
    let modal = document.getElementById('ach-modal-overlay');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'ach-modal-overlay';
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.65);z-index:1200;display:flex;align-items:center;justify-content:center;padding:16px;';
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        document.body.appendChild(modal);
    }
    const aMap = typeof getAchievementsMap === 'function' ? getAchievementsMap() : {};
    const unlocked = Array.isArray(State.user.unlockedAchievements) ? State.user.unlockedAchievements : [];
    const list = Object.values(aMap);

    modal.innerHTML =
        '<div class="craft-card" style="width:100%;max-width:480px;max-height:82dvh;overflow-y:auto;margin:0;position:relative;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
                '<h3 style="margin:0;">Достижения (' + unlocked.length + ' / ' + list.length + ')</h3>' +
                '<button type="button" class="task-btn" style="padding:5px 10px;" onclick="document.getElementById(\'ach-modal-overlay\').remove()">Закрыть</button>' +
            '</div>' +
            list.map(a => {
                const done = unlocked.includes(a.id);
                const cur = typeof getAchProgressValue === 'function' ? (Number(getAchProgressValue(a.type)) || 0) : 0;
                const need = Math.max(1, Number(a.target) || 1);
                const pct = done ? 100 : Math.min(100, Math.round((cur / need) * 100));
                return '<div style="padding:10px;border:1px solid ' + (done ? '#10b981' : 'var(--border)') + ';border-radius:10px;margin-bottom:8px;font-size:12px;background:rgba(255,255,255,0.02);">' +
                    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">' +
                        '<b>' + esc(a.name) + '</b>' +
                        '<span style="color:' + (done ? '#10b981' : 'var(--text-muted)') + ';font-weight:700;">' + (done ? 'Выполнено' : (cur + ' / ' + need)) + '</span>' +
                    '</div>' +
                    '<p style="color:var(--text-muted);font-size:11px;margin-bottom:6px;">' + esc(a.desc || '') + ' · Награда: +' + (a.coins || 0) + ' мон., +' + (a.gems || 0) + ' гем.</p>' +
                    '<div class="progress-bg" style="height:6px;"><div class="progress-fill" style="width:' + pct + '%;background:' + (done ? '#10b981' : 'var(--accent)') + ';"></div></div>' +
                '</div>';
            }).join('') +
        '</div>';
}

/**
 * Функция `isItemValidForSlot` (слой `events`).
 * @param {unknown} it
 * @param {unknown} slotInfo
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function isItemValidForSlot(it, slotInfo) {
    if (!it || !slotInfo) return false;
    const tag = (it.tag || '').toUpperCase().trim();
    const tp = (it.type || '').toUpperCase().trim();
    const nm = (it.name || '').toLowerCase();

    if (slotInfo.key === 'offhand') {
        if (typeof ReforgeLogic !== 'undefined' && ReforgeLogic.isTwoHanded(it)) return false;
        const offhandTags = ['ОРУЖ', 'АРТЕФАКТ', 'ИНСТР', 'ИНСТРУМЕНТ', 'КРАФТ', 'ЩИТ', 'SHIELD', 'TOOL'];
        if (offhandTags.includes(tag) || offhandTags.includes(tp)) return true;
        if (nm.includes('щит') || nm.includes('кирк') || nm.includes('топор') || nm.includes('серп') || nm.includes('молот') || nm.includes('нож') || nm.includes('факел')) return true;
    }
    return slotInfo.tags.includes(tag) || slotInfo.tags.includes(tp);
}

/**
 * Функция `startEquipFromProfile` (слой `events`).
 * @param {unknown} slotKey
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function startEquipFromProfile(slotKey) {
    const slotInfo = PLAYER_EQUIP_SLOTS.find(s => s.key === slotKey);
    if (!slotInfo) return;
    if (!isEquipSlotUnlocked(slotKey)) {
        return showToast('Слот закрыт: ' + (slotInfo.unlockHint || 'не выполнены условия'));
    }
    const inv = Array.isArray(State.inventory) ? State.inventory : [];
    const hasMatch = inv.some(s => (Number(s.count) || 0) > 0 && isItemValidForSlot(ITEMS[s.item_id], slotInfo));
    if (!hasMatch) {
        return showToast('Нет подходящего предмета для надевания');
    }
    pendingEquipSlot = slotKey;
    if (typeof switchScreen === 'function') switchScreen('screen-inventory');
    if (typeof renderInventory === 'function') renderInventory();
    showToast('Выберите предмет для слота: ' + slotInfo.label);
}

/**
 * Функция `cancelPendingEquip` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function cancelPendingEquip() {
    pendingEquipSlot = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `equipItemFromInventory` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function equipItemFromInventory(itemId) {
    if (!pendingEquipSlot) return false;
    const slotInfo = PLAYER_EQUIP_SLOTS.find(s => s.key === pendingEquipSlot);
    const it = ITEMS[itemId];
    if (!slotInfo || !it) return false;
    if (!isItemValidForSlot(it, slotInfo)) {
        showToast('Этот предмет не подходит для слота «' + slotInfo.label + '»');
        return false;
    }
    const targetSlot = pendingEquipSlot;
    pendingEquipSlot = null;
    equipPlayerItem(targetSlot, itemId);
    if (typeof switchScreen === 'function') switchScreen('screen-profile');
    return true;
}

/**
 * Функция `isEquipSlotUnlocked` (слой `events`).
 * @param {unknown} slotKey
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function isEquipSlotUnlocked(slotKey) {
    return typeof EquipmentLogic !== 'undefined' ? EquipmentLogic.isSlotUnlocked(slotKey) : true;
}

/**
 * Функция `ensurePlayerEquipment` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function ensurePlayerEquipment() {
    if (!State.user.equipment || typeof State.user.equipment !== 'object') {
        State.user.equipment = { helmet: null, armor: null, pants: null, boots: null, tool: null, offhand: null };
    }
}

/**
 * Функция `getPlayerEquipBonuses` (слой `events`).
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function getPlayerEquipBonuses() {
    ensurePlayerEquipment();
    if (typeof EquipmentLogic !== 'undefined') {
        return EquipmentLogic.calcTotalBonuses(State.user.equipment);
    }
    return { dropBonusPct: 0, xpBonusPct: 0 };
}

/**
 * Функция `equipPlayerItem` (слой `events`).
 * @param {unknown} slotKey
 * @param {unknown} itemId
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function equipPlayerItem(slotKey, itemId) {
    ensurePlayerEquipment();
    if (!itemId) return;
    if (countItem(itemId) < 1) return showToast('Предмет не найден в инвентаре');
    const prev = State.user.equipment[slotKey];
    if (prev) addItem(prev, 1);
    removeItem(itemId, 1);
    const _itObj = ITEMS[itemId];
    if (slotKey === 'offhand' && typeof ReforgeLogic !== 'undefined' && ReforgeLogic.isTwoHanded(_itObj)) {
        return showToast('Двуручное оружие нельзя взять во вторую руку!');
    }
    if (slotKey === 'tool' && typeof ReforgeLogic !== 'undefined' && ReforgeLogic.isTwoHanded(_itObj) && State.user.equipment.offhand) {
        State.user.equipment.offhand = null;
        showToast('Вторая рука освобождена (надето двуручное оружие)');
    }
    State.user.equipment[slotKey] = itemId;
    saveState();
    updateAllUI();
    renderEquipmentBoxInProfile();
    showToast('Экипировано: ' + ((ITEMS[itemId] && ITEMS[itemId].name) || itemId));
}

/**
 * Функция `unequipPlayerItem` (слой `events`).
 * @param {unknown} slotKey
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function unequipPlayerItem(slotKey) {
    ensurePlayerEquipment();
    const prev = State.user.equipment[slotKey];
    if (!prev) return;
    addItem(prev, 1);
    State.user.equipment[slotKey] = null;
    saveState();
    updateAllUI();
    renderEquipmentBoxInProfile();
    showToast('Снято в инвентарь: ' + ((ITEMS[prev] && ITEMS[prev].name) || prev));
}

/**
 * Функция `allocateSkill` (слой `events`).
 * @param {unknown} s
 * @returns {import("../../../ts/screen_contracts.js").ProfileSummary | unknown}
 */
export function allocateSkill(s) {
    if (State.user.freePoints <= 0) return showToast('Нет очков');
    if (!State.user.skills) State.user.skills = {};
    State.user.freePoints -= 1;
    State.user.skills[s] = (Number(State.user.skills[s]) || 0) + 1;
    if (s === 'stamina') {
        State.user.maxEnergy += 5;
        State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + 5);
    }
    saveState(); renderProfile(); updateAllUI();
}
