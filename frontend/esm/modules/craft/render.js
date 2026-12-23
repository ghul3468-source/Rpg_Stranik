/**
 * Подмодуль `craft/render` (выделен без изменения `craft.js`).
 * @module esm/modules/craft/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `renderActiveCraftBanner` (слой `render`).
 * @param {unknown} container
 * @param {unknown} currentTab
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function renderActiveCraftBanner(container, currentTab) {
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

/**
 * Функция `renderReforgeTabHtml` (слой `render`).
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function renderReforgeTabHtml() {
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
 * Функция `renderCraftTab` (слой `render`).
 * @param {string} tab
 * @returns {import("../../../ts/screen_contracts.js").CraftRecipe | unknown}
 */
export function renderCraftTab(tab) {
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
