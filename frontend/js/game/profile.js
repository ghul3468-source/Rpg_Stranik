/**
 * Функция `openAchievementsModal`.
 * @returns {any}
 */
function openAchievementsModal() {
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
 * Функция `openAchievementsModal`.
 * @returns {any}
 */
function openAchievementsModal() {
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
 * Функция `renderAchievementsInProfile`.
 * @returns {any}
 */
function renderAchievementsInProfile() {
    const oldBottom = document.getElementById('profile-achievements-box');
    if (oldBottom) oldBottom.remove();

    const panel = document.getElementById('sl-panel-ach');
    if (!panel) return;

    const aMap = typeof getAchievementsMap === 'function' ? getAchievementsMap() : {};
    const unlocked = Array.isArray(State.user.unlockedAchievements) ? State.user.unlockedAchievements : [];
    const list = Object.values(aMap);

    panel.innerHTML =
        '<div class="craft-card" style="margin-top:0;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
                '<h3 style="margin:0;font-size:15px;">Достижения</h3>' +
                '<span style="font-size:12px;color:var(--accent);font-weight:800;">' + unlocked.length + ' / ' + list.length + '</span>' +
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
 * Функция `isItemValidForSlot`.
 * @param {any} it
 * @param {any} slotInfo
 * @returns {any}
 */
function isItemValidForSlot(it, slotInfo) {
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

let pendingEquipSlot = null;

/**
 * Функция `startEquipFromProfile`.
 * @param {any} slotKey
 * @returns {any}
 */
function startEquipFromProfile(slotKey) {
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
 * Функция `cancelPendingEquip`.
 * @returns {any}
 */
function cancelPendingEquip() {
    pendingEquipSlot = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `equipItemFromInventory`.
 * @param {any} itemId
 * @returns {any}
 */
function equipItemFromInventory(itemId) {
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

const PLAYER_EQUIP_SLOTS = [
    { key: 'helmet',   label: 'Шлем',          tags: ['ШЛЕМ'], unlockHint: 'Открыто' },
    { key: 'armor',    label: 'Нагрудник',     tags: ['БРОНЯ', 'НАГРУДНИК'], unlockHint: 'Ур. 3 или Домашний верстак' },
    { key: 'pants',    label: 'Штаны',         tags: ['ШТАНЫ'], unlockHint: 'Ур. 3 или Домашний верстак' },
    { key: 'boots',    label: 'Обувь',         tags: ['ОБУВЬ'], unlockHint: 'Уровень 2' },
    { key: 'tool',     label: 'Основная рука', tags: ['ИНСТР', 'ИНСТРУМЕНТ', 'КРАФТ', 'ОРУЖ'], unlockHint: 'Открыто' },
    { key: 'offhand',  label: 'Вторая рука',   tags: ['ОРУЖ', 'АРТЕФАКТ', 'ИНСТР', 'ИНСТРУМЕНТ', 'КРАФТ', 'ЩИТ'], unlockHint: 'Ранг E или Уровень 5' }
];

/**
 * Функция `isEquipSlotUnlocked`.
 * @param {any} slotKey
 * @returns {any}
 */
function isEquipSlotUnlocked(slotKey) {
    return typeof EquipmentLogic !== 'undefined' ? EquipmentLogic.isSlotUnlocked(slotKey) : true;
}



/**
 * Функция `ensurePlayerEquipment`.
 * @returns {any}
 */
function ensurePlayerEquipment() {
    if (!State.user.equipment || typeof State.user.equipment !== 'object') {
        State.user.equipment = { helmet: null, armor: null, pants: null, boots: null, tool: null, offhand: null };
    }
}

/**
 * Функция `getPlayerEquipBonuses`.
 * @returns {any}
 */
function getPlayerEquipBonuses() {
    ensurePlayerEquipment();
    if (typeof EquipmentLogic !== 'undefined') {
        return EquipmentLogic.calcTotalBonuses(State.user.equipment);
    }
    return { dropBonusPct: 0, xpBonusPct: 0 };
}

/**
 * Функция `equipPlayerItem`.
 * @param {any} slotKey
 * @param {any} itemId
 * @returns {any}
 */
function equipPlayerItem(slotKey, itemId) {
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
 * Функция `unequipPlayerItem`.
 * @param {any} slotKey
 * @returns {any}
 */
function unequipPlayerItem(slotKey) {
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
 * Функция `renderEquipmentBoxInProfile`.
 * @returns {any}
 */
function renderEquipmentBoxInProfile() {
    ensurePlayerEquipment();
    const anchor = document.getElementById('prof-rank-card') || document.getElementById('prof-level')?.closest('.stats-block');
    if (!anchor) return;
    let box = document.getElementById('prof-equip-card');
    if (!box) {
        box = document.createElement('div');
        box.id = 'prof-equip-card';
        box.className = 'stats-block';
        box.style.marginTop = '12px';
        anchor.parentNode.insertBefore(box, anchor.nextSibling);
    }

    const bonuses = getPlayerEquipBonuses();
    const inv = Array.isArray(State.inventory) ? State.inventory : [];

    const slotsHtml = PLAYER_EQUIP_SLOTS.map(sl => {
        const curId = State.user.equipment[sl.key];
        const curItem = curId ? ITEMS[curId] : null;
        const iconHtml = typeof getItemIconHtml === 'function'
            ? getItemIconHtml(curItem || sl.tags[0])
            : '';

        // Подбираем подходящие предметы из сумки для этого слота
        const candidates = inv
            .map(s => ITEMS[s.item_id])
            .filter(it => isItemValidForSlot(it, sl));

        const actionControl = curItem
            ? '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;color:#ff4d4f;" onclick="unequipPlayerItem(\'' + sl.key + '\')">Снять</button>'
            : '<button type="button" class="task-btn ' + (candidates.length ? 'active' : '') + '" style="padding:5px 10px;font-size:10px;" onclick="startEquipFromProfile(\'' + sl.key + '\')">+ Надеть' + (candidates.length ? ' (' + candidates.length + ')' : '') + '</button>';

        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 8px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,0.02);gap:8px;">' +
            '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
                '<div class="loc-icon" style="width:32px;height:32px;flex-shrink:0;">' + iconHtml + '</div>' +
                '<div style="min-width:0;">' +
                    '<div style="font-size:10px;color:var(--text-muted);">' + sl.label + '</div>' +
                    '<div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + (curItem ? esc(curItem.name) : 'Пусто') + '</div>' +
                '</div>' +
            '</div>' +
            '<div style="flex-shrink:0;">' + actionControl + '</div>' +
        '</div>';
    }).join('');

    box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
            '<b style="font-size:14px;">Снаряжение</b>' +
            '<span style="font-size:11px;color:#10b981;">Добыча +' + bonuses.dropBonusPct + '% · Опыт +' + bonuses.xpBonusPct + '%</span>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:6px;">' + slotsHtml + '</div>';
}

/**
 * Функция `renderRankBoxInProfile`.
 * @returns {any}
 */
function renderRankBoxInProfile() {
    setTimeout(() => { if (typeof renderEquipmentBoxInProfile === 'function') renderEquipmentBoxInProfile(); }, 0);
    ensureRankState();
    const lvlEl = document.getElementById('prof-level');
    if (!lvlEl) return;
    let box = document.getElementById('prof-rank-card');
    if (!box) {
        box = document.createElement('div');
        box.id = 'prof-rank-card';
        box.className = 'stats-block';
        box.style.marginTop = '12px';
        const parentCard = lvlEl.closest('.stats-block') || lvlEl.parentElement;
        parentCard.parentNode.insertBefore(box, parentCard.nextSibling);
    }

    const r = State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const rp = State.user.rankPoints || 0;
    const rColor = HUNTER_RANK_COLORS[r] || 'var(--accent)';
    const check = canPromoteRank();

    if (check.max) {
        box.innerHTML =
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                '<div><b style="font-size:14px;">Ранг алхимика: <span style="color:' + rColor + ';">' + r + ' (МАКС.)</span></b>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">Накоплено очков исследований: ' + rp + ' RP</p></div>' +
            '</div>';
        return;
    }

    const req = check.req;
    const pct = Math.min(100, Math.round((rp / req.rp) * 100));
    const itemsReqs = Object.entries(req.items || {}).map(([id, need]) => {
        const have = countItem(id);
        const name = (ITEMS[id] && ITEMS[id].name) || id;
        const ok = have >= need;
        return '<span style="color:' + (ok ? '#10b981' : 'var(--text-muted)') + ';">' + esc(name) + ': ' + have + '/' + need + '</span>';
    }).join(' · ');

    const coinsOk = (State.user.coins || 0) >= req.coins;
    box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<b style="font-size:14px;">Ранг алхимика: <span style="color:' + rColor + ';">' + r + ' → ' + req.next + '</span></b>' +
            '<span style="font-size:12px;font-weight:700;color:var(--accent);">' + rp + ' / ' + req.rp + ' RP</span>' +
        '</div>' +
        '<div class="progress-bg" style="margin-bottom:8px;"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '<div style="font-size:11px;color:var(--text-muted);line-height:1.5;margin-bottom:10px;">' +
            '<div>Фонд лаборатории: <b style="color:' + (coinsOk ? '#10b981' : 'var(--text-main)') + ';">' + (State.user.coins || 0) + '/' + req.coins + ' мон.</b></div>' +
            '<div>Ресурсы: ' + itemsReqs + '</div>' +
        '</div>' +
        '<button type="button" class="btn-craft ' + (check.ok ? 'active' : '') + '" ' +
            (check.ok ? 'onclick="promoteHunterRank()"' : 'disabled') + '>' +
            (check.ok ? ('Пройти аттестацию на ранг ' + req.next) : 'Выполните условия для аттестации') +
        '</button>';
}

/**
 * Функция `renderProfile`.
 * @returns {any}
 */
function renderProfile() {
    if (typeof renderProfileHeader === 'function') renderProfileHeader();
    setTimeout(() => { if (typeof renderAchievementsInProfile === 'function') renderAchievementsInProfile(); }, 0);
    const u = State.user;
    document.getElementById('prof-level').textContent = 'Уровень ' + u.level + ' · ' + u.xp + ' / ' + u.xpThreshold + ' XP';
    document.getElementById('stat-ore').textContent = u.stats.ore;
    document.getElementById('stat-plants').textContent = u.stats.plants;
    document.getElementById('stat-forged').textContent = u.stats.forged;
    document.getElementById('stat-clicks').textContent = (Number(u.stats && (Number(u.stats && u.stats.coreClicks) || 0)) || 0);
    document.getElementById('prof-free-points').textContent = u.freePoints;
    renderRankBoxInProfile();
    ['gathering', 'mastery', 'luck', 'corePower', 'efficiency', 'stamina', 'regen'].forEach(k => {
        const el = document.getElementById('skill-' + k);
        if (el) el.textContent = u.skills[k] || 0;
    });
}

/**
 * Функция `allocateSkill`.
 * @param {any} s
 * @returns {any}
 */
function allocateSkill(s) {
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
