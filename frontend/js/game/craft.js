
/**
 * Функция `getRecipeCraftDurationSec`.
 * @param {any} r
 * @returns {any}
 */
function getRecipeCraftDurationSec(r) {
    if (!r) return 5;
    if (Number(r.craftTime) > 0) return Number(r.craftTime);
    const base = isHandCraftRecipe(r) ? 6 : 14;
    const mastery = (State.user && State.user.skills && Number(State.user.skills.mastery)) || 0;
    const inForge = ((State.user && State.user.currentLocId) === 'city_forge');
    const mult = Math.max(0.4, 1 - mastery * 0.04 - (inForge ? 0.2 : 0));
    return Math.max(3, Math.round((base + (r.energy || 1) * 2) * mult));
}

/**
 * Функция `checkActiveCraftCompletion`.
 * @returns {any}
 */
function checkActiveCraftCompletion() {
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
 * Функция `renderActiveCraftBanner`.
 * @param {any} container
 * @param {any} currentTab
 * @returns {any}
 */
function renderActiveCraftBanner(container, currentTab) {
    if (!container || !State || !State.user) return;
    checkActiveCraftCompletion();
    const ac = State.user.activeCraft;
    if (!ac) return;

    const now = Date.now();
    const total = Math.max(1000, ac.endsAt - ac.startedAt);
    const leftMs = Math.max(0, ac.endsAt - now);
    const leftSec = Math.ceil(leftMs / 1000);
    const pct = Math.min(100, Math.max(0, Math.round(((total - leftMs) / total) * 100)));

    const box = document.createElement('div');
    box.id = 'active-craft-panel';
    box.className = 'craft-card';
    box.style.cssText = 'border:1px solid var(--accent);background:rgba(255,107,0,0.07);margin-bottom:12px;';
    box.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<b style="font-size:13px;">Мастерская: создаётся «' + esc(ac.name) + '» (x' + ac.bonus + ')</b>' +
            '<span id="active-craft-sec" style="font-size:12px;font-weight:700;color:var(--accent);">' + leftSec + ' сек.</span>' +
        '</div>' +
        '<div class="progress-bg" style="height:7px;margin-bottom:4px;">' +
            '<div id="active-craft-bar" class="progress-fill" style="width:' + pct + '%;background:var(--accent);transition:width 0.3s linear;"></div>' +
        '</div>' +
        '<div style="font-size:10px;color:var(--text-muted);">Процесс идёт даже в оффлайне — можно закрыть игру или заняться другими делами.</div>';
    container.appendChild(box);
}

setInterval(() => {
    if (!State || !State.user || !State.user.activeCraft) return;
    const ac = State.user.activeCraft;
    const now = Date.now();
    if (now >= ac.endsAt) {
        const finishedTab = ac.tab || 'craft';
        if (checkActiveCraftCompletion()) {
            const activeTabEl = document.querySelector('#screen-craft .tab.active');
            const curTab = activeTabEl ? (activeTabEl.getAttribute('data-tab') || finishedTab) : finishedTab;
            renderCraftTab(curTab);
        }
        return;
    }
    const secEl = document.getElementById('active-craft-sec');
    const barEl = document.getElementById('active-craft-bar');
    if (secEl && barEl) {
        const total = Math.max(1000, ac.endsAt - ac.startedAt);
        const leftMs = Math.max(0, ac.endsAt - now);
        secEl.textContent = Math.ceil(leftMs / 1000) + ' сек.';
        barEl.style.width = Math.min(100, Math.round(((total - leftMs) / total) * 100)) + '%';
    }
}, 500);

/**
 * Функция `reforgeItemAction`.
 * @param {any} itemId
 * @returns {any}
 */
function reforgeItemAction(itemId) {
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
 * Функция `renderReforgeTabHtml`.
 * @returns {any}
 */
function renderReforgeTabHtml() {
    if (typeof ReforgeLogic === 'undefined') return '';
    const gearInBag = (State.inventory || [])
        .filter(s => s.count > 0 && ITEMS[s.item_id] && ReforgeLogic.isEquippableItem(ITEMS[s.item_id]))
        .map(s => ITEMS[s.item_id]);

    if (!gearInBag.length) {
        return '<div class="craft-card"><p class="hint-text">В инвентаре нет экипировки или инструментов для перековки.</p></div>';
    }

    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    const inCityForge = curLocId === 'city_forge';
    const inHomeForge = curLocId === 'home_hut' && typeof hasHomeForgeBuilt === 'function' && hasHomeForgeBuilt();
    const tip = inCityForge
        ? '<div style="font-size:11px;color:#10b981;margin-bottom:10px;"><b>Городская Кузня:</b> скидка на перековку и +50% шанс редкого качества!</div>'
        : (inHomeForge
            ? '<div style="font-size:11px;color:#f59e0b;margin-bottom:10px;"><b>Домашняя кузница (слабая чаровальня):</b> позволяет перековывать вещи дома, но шанс редких чар ниже, чем у городского кузнеца.</div>'
            : '<div style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">Перековка меняет модификатор предмета (требуются монеты и 1 руда).</div>');

    return '<div class="craft-card">' + tip +
        gearInBag.map(it => {
            const curMod = ReforgeLogic.getItemModifier(it.id);
            const modLabel = curMod
                ? ('<span style="color:' + curMod.color + ';font-weight:700;">[' + esc(curMod.name) + '] (' + (curMod.dropPct >= 0 ? '+' : '') + curMod.dropPct + '% добыча, ' + (curMod.xpPct >= 0 ? '+' : '') + curMod.xpPct + '% XP)</span>')
                : '<span style="color:var(--text-muted);">[Обычное качество]</span>';
            const cost = ReforgeLogic.getReforgeCost(it);
            const can = (State.user.coins || 0) >= cost.coins && countItem('item_ore') >= cost.oreNeed;
            return '<div class="shop-item" style="margin-bottom:8px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                    '<div><b>' + esc(it.name) + '</b><div style="font-size:11px;margin-top:2px;">' + modLabel + '</div></div>' +
                '</div>' +
                '<button type="button" class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="reforgeItemAction(\'' + esc(it.id) + '\')"' : 'disabled') + '>' +
                    'Перековать (' + cost.coins + ' мон. + 1 руда)' +
                '</button>' +
            '</div>';
        }).join('') +
    '</div>';
}

/**
 * Функция `isHandCraftRecipe`.
 * @param {any} r
 * @returns {any}
 */
function isHandCraftRecipe(r) {
    if (!r) return false;
    if (r.handCraft === true) return true;
    const handIds = ['rec_rope', 'rec_torch', 'rec_cloth', 'rec_bandage'];
    if (handIds.includes(r.id) || handIds.includes(r.result)) return true;
    const nm = (r.name || '').toLowerCase();
    // Простые вещи, которые можно скрутить или собрать руками без верстака
    return nm.includes('верёв') || nm.includes('верев') || nm.includes('факел') || nm.includes('ткань') || nm.includes('бинт');
}

/**
 * Функция `hasWorkbenchAccess`.
 * @returns {any}
 */
function hasWorkbenchAccess() {
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    if (curLocId === 'city_forge') return true;
    if (curLocId === 'home_hut') {
        return typeof hasHomeWorkbenchBuilt === 'function' ? hasHomeWorkbenchBuilt() : false;
    }
    return false;
}

/**
 * Функция `isRecipeUnlocked`.
 * @param {any} r
 * @returns {any}
 */
function isRecipeUnlocked(r) {
    if (!r || !r.blueprintId) return true;
    const unlocked = Array.isArray(State.user.unlockedBlueprints) ? State.user.unlockedBlueprints : [];
    return unlocked.includes(r.blueprintId) || unlocked.includes(r.id);
}

/**
 * Функция `learnRecipeBlueprint`.
 * @param {any} recipeId
 * @returns {any}
 */
function learnRecipeBlueprint(recipeId) {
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
 * Функция `switchCraftTab`.
 * @param {any} tab
 * @param {any} el
 * @returns {any}
 */
function switchCraftTab(tab, el) {
    document.querySelectorAll('#screen-craft .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#screen-craft .tab-content').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('tab-' + tab)?.classList.add('active');
    renderCraftTab(tab);
}

/**
 * Функция `renderCraftTab`.
 * @param {any} tab
 * @returns {any}
 */
function renderCraftTab(tab) {
    const c = document.getElementById('tab-' + tab);
    if (!c) return;
    c.innerHTML = '';
    renderActiveCraftBanner(c, tab);

    const atBench = hasWorkbenchAccess();
    const curLocId = (State.user && State.user.currentLocId) || 'home_hut';
    const locObj = (typeof getAllMapLocations === 'function' ? getAllMapLocations() : []).find(l => l.id === curLocId);
    const locName = locObj ? locObj.name : 'походных условиях';

    const statusBanner = document.createElement('div');
    statusBanner.style.cssText = 'background:var(--bg-card);border:1px solid ' + (atBench ? '#10b981' : 'var(--border)') + ';border-radius:12px;padding:9px 12px;margin-bottom:10px;font-size:11px;display:flex;justify-content:space-between;align-items:center;gap:8px;';
    statusBanner.innerHTML = atBench
        ? '<span>Место: <b>' + esc(locName) + '</b> — доступны все рецепты (верстак и ручной крафт).</span>'
        : '<span>Место: <b>' + esc(locName) + '</b> — без верстака доступен только <b>ручной крафт</b> (верёвка, факел и т.д.).</span>' +
          '<button type="button" class="task-btn active" style="padding:5px 9px;font-size:10px;white-space:nowrap;" onclick="if(typeof travelToLocation===\'function\'){travelToLocation(typeof hasHomeWorkbenchBuilt === \'function\' && hasHomeWorkbenchBuilt() ? \'home_hut\' : \'city_forge\'); renderCraftTab(\'' + esc(tab) + '\');}">К верстаку</button>';
    c.appendChild(statusBanner);

    const visibleRecipes = RECIPES.filter(r => r.tab === tab && (atBench || isHandCraftRecipe(r)));
    if (visibleRecipes.length === 0) {
        const emptyHint = document.createElement('div');
        emptyHint.className = 'craft-card';
        emptyHint.style.textAlign = 'center';
        emptyHint.innerHTML = '<p class="hint-text">В этом разделе нет рецептов для ручного крафта без верстака.<br>Вернитесь в <b>Нашу хижину</b> или <b>Городскую Кузницу</b>, чтобы открыть сложные чертежи.</p>';
        c.appendChild(emptyHint);
        return;
    }
    visibleRecipes.forEach(r => {
        const unlocked = isRecipeUnlocked(r);
        const iconHtml = typeof getItemIconHtml === 'function' ? getItemIconHtml(ITEMS[r.result] || r.tag) : esc(r.tag);
        const card = document.createElement('div');
        card.className = 'craft-card';

        if (!unlocked) {
            const bpItem = ITEMS[r.blueprintId] || { id: r.blueprintId, name: 'Чертёж: ' + r.name };
            const haveBp = countItem(r.blueprintId) > 0;
            card.style.border = '1px dashed var(--border)';
            card.innerHTML =
                '<div class="craft-header">' +
                    '<div class="craft-title">' +
                        '<div class="craft-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml('ЧЕРТЁЖ') : 'ЧРТ') + '</div>' +
                        '<div><h3>' + esc(r.name) + ' <span style="font-size:10px;color:#eab308;">[Закрыто]</span></h3><p>Требуется изучение чертежа</p></div>' +
                    '</div>' +
                '</div>' +
                '<div class="craft-mats" style="color:#38bdf8;">Необходим чертёж: <b>' + esc(bpItem.name) + '</b></div>' +
                '<button type="button" class="btn-craft ' + (haveBp ? 'active' : '') + '" ' +
                    (haveBp ? 'onclick="learnRecipeBlueprint(\'' + esc(r.id) + '\')"' : 'disabled') + '>' +
                    (haveBp ? 'Изучить чертёж и открыть рецепт' : 'Нужен чертёж в инвентаре') +
                '</button>';
            c.appendChild(card);
            return;
        }

        const tableDisc = (curLocId === 'home_hut' && typeof getHomeWorkbenchLevel === 'function' && getHomeWorkbenchLevel() >= 2) ? 1 : 0;
        const reqEnergy = Math.max(1, (r.energy || 1) - tableDisc);
        let can = State.user.energy >= reqEnergy, mats = [];
        for (let k in r.cost) {
            const h = countItem(k);
            mats.push((ITEMS[k] ? ITEMS[k].name : k) + ' ' + h + ' / ' + r.cost[k]);
            if (h < r.cost[k]) can = false;
        }
        const handOk = isHandCraftRecipe(r);
        const benchOk = handOk || atBench;
        const canCreate = can && benchOk;
        const modeBadge = handOk
            ? '<span style="font-size:10px;color:#10b981;margin-left:6px;">[Ручной]</span>'
            : '<span style="font-size:10px;color:#38bdf8;margin-left:6px;">[Верстак]</span>';

        const btnLabel = !benchOk
            ? 'Нужен верстак (Хижина / Кузница)'
            : (can ? ('Создать (-' + reqEnergy + ' эн.)') : 'Недостаточно ресурсов');

        card.innerHTML =
            '<div class="craft-header">' +
                '<div class="craft-title">' +
                    '<div class="craft-icon">' + iconHtml + '</div>' +
                    '<div><h3>' + esc(r.name) + modeBadge + '</h3><p>+' + r.xp + ' XP · Время: ' + getRecipeCraftDurationSec(r) + ' сек.</p></div>' +
                '</div>' +
            '</div>' +
            '<div class="craft-mats">' + mats.join(' · ') + '</div>' +
            '<button type="button" class="btn-craft ' + (canCreate ? 'active' : '') + '" ' + (canCreate ? 'onclick="doCraft(\'' + esc(r.id) + '\')"' : 'disabled') + '>' +
                btnLabel +
            '</button>';
        c.appendChild(card);
    });

    const canReforgeHere = curLocId === 'city_forge' || (curLocId === 'home_hut' && typeof hasHomeForgeBuilt === 'function' && hasHomeForgeBuilt());
    if (tab === 'forge' && canReforgeHere && typeof renderReforgeTabHtml === 'function') {
        const refWrap = document.createElement('div');
        refWrap.style.marginTop = '12px';
        refWrap.innerHTML = '<h3 style="font-size:14px;margin-bottom:8px;">Перековка и чары</h3>' + renderReforgeTabHtml();
        c.appendChild(refWrap);
    }
}

/**
 * Функция `doCraft`.
 * @param {any} id
 * @returns {any}
 */
function doCraft(id) {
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
