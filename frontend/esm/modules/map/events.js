/**
 * Подмодуль `map/events` (выделен без изменения исходного `map.js`).
 * @module esm/modules/map/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `handleForgeMasterContract` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function handleForgeMasterContract() {
    if (!State.user) return;
    if (!State.user.forgeContract) {
        const curCrafts = (State.user.stats && (State.user.stats.crafted || 0) + (State.user.stats.forged || 0)) || 0;
        State.user.forgeContract = {
            startCrafts: curCrafts,
            need: 3,
            rewardCoins: 140,
            rewardXp: 45,
            rewardRp: 12
        };
        saveState();
        if (typeof renderCurrentLocationPanel === 'function') renderCurrentLocationPanel();
        return showToast('Кузнец Торн выдал заказ: скрафтите или скуйте 3 предмета!');
    }
    const fc = State.user.forgeContract;
    const curCrafts = (State.user.stats && (State.user.stats.crafted || 0) + (State.user.stats.forged || 0)) || 0;
    const done = Math.max(0, curCrafts - (fc.startCrafts || 0));
    if (done < fc.need) {
        return showToast('Заказ Кузнеца: выполнено ' + done + ' / ' + fc.need + ' предметов');
    }
    State.user.coins = (State.user.coins || 0) + fc.rewardCoins;
    addXp(fc.rewardXp);
    if (typeof addRankPoints === 'function') addRankPoints(fc.rewardRp);
    State.user.forgeContract = null;
    saveState();
    updateAllUI();
    if (typeof renderCurrentLocationPanel === 'function') renderCurrentLocationPanel();
    showToast('Заказ Кузнеца выполнен! +' + fc.rewardCoins + ' мон., +' + fc.rewardXp + ' XP, +' + fc.rewardRp + ' RP');
}

/**
 * Функция `isPlayerResting` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function isPlayerResting() {
    return !!(State.user && State.user.isResting);
}

/**
 * Функция `stopHutRest` (слой `events`).
 * @param {unknown} reasonMsg
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function stopHutRest(reasonMsg = '') {
    if (State.user) State.user.isResting = false;
    if (hutRestTimerId) {
        clearInterval(hutRestTimerId);
        hutRestTimerId = null;
    }
    saveState();
    updateAllUI();
    renderMap();
    updateMainScreenContext();
    if (typeof syncRestLockOverlay === 'function') syncRestLockOverlay();
    if (reasonMsg) showToast(reasonMsg);
}

/**
 * Функция `startHutRestLoop` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function startHutRestLoop() {
    if (hutRestTimerId) clearInterval(hutRestTimerId);
    hutRestTimerId = setInterval(() => {
        if (!State.user || !State.user.isResting) {
            clearInterval(hutRestTimerId);
            hutRestTimerId = null;
            return;
        }
        if ((State.user.currentLocId || 'home_hut') !== 'home_hut') {
            stopHutRest('Отдых прерван');
            return;
        }
        const maxE = State.user.maxEnergy || 100;
        if ((State.user.energy || 0) >= maxE) {
            State.user.energy = maxE;
            stopHutRest('Вы полностью восстановили силы у очага!');
            return;
        }
        const tickGain = (typeof getHearthRestBonus === 'function' && getHearthRestBonus() > 0) ? 0.8 : 0.5;
        State.user.energy = Math.min(maxE, Math.round(((State.user.energy || 0) + tickGain) * 10) / 10);
        updateAllUI();
        if (State.user.energy >= maxE) {
            stopHutRest('Вы полностью восстановили силы у очага!');
        }
    }, 2000);
}

/**
 * Функция `toggleHutRest` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function toggleHutRest() {
    if (isPlayerResting()) {
        stopHutRest('Вы встали от очага');
        return;
    }
    if ((State.user.currentLocId || 'home_hut') !== 'home_hut') {
        return showToast('Отдыхать у очага можно только в Нашей хижине');
    }
    const maxE = State.user.maxEnergy || 100;
    if ((State.user.energy || 0) >= maxE) {
        return showToast('Энергия уже полная');
    }
    State.user.isResting = true;
    startHutRestLoop();
    saveState();
    updateAllUI();
    renderMap();
    updateMainScreenContext();
    if (typeof syncRestLockOverlay === 'function') syncRestLockOverlay();
    showToast('Вы сели отдохнуть у очага (+0.5 эн. / 2 сек.)');
}

/**
 * Функция `switchArchitectSubTab` (слой `events`).
 * @param {string} tab
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function switchArchitectSubTab(tab) {
    architectSubTab = tab;
    if (typeof renderMap === 'function') renderMap();
}

/**
 * Функция `hasBuilt` (слой `events`).
 * @param {unknown} bId
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function hasBuilt(bId) {
    const built = Array.isArray(State.user.builtBuildings) ? State.user.builtBuildings : [];
    return built.includes(bId);
}

/**
 * Функция `getBuiltGardenBedsCount` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getBuiltGardenBedsCount() {
    const bMap = getBuildingsMap();
    let beds = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'garden_unlock') beds = Math.max(beds, Number(b.val) || 2);
        if (b.type === 'garden_slot') beds = Math.max(beds, Number(b.val) || 3);
    });
    return beds;
}

/**
 * Функция `hasHomeWorkbenchBuilt` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function hasHomeWorkbenchBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'workbench_unlock' && hasBuilt(b.id));
}

/**
 * Функция `getHomeWorkbenchLevel` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getHomeWorkbenchLevel() {
    const bMap = getBuildingsMap();
    let lvl = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'workbench_unlock') lvl = Math.max(lvl, 1);
        if (b.type === 'workbench_bonus') lvl = Math.max(lvl, 2);
    });
    return lvl;
}

/**
 * Функция `getHomeEnchanterLevel` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getHomeEnchanterLevel() {
    const bMap = getBuildingsMap();
    let lvl = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'enchanter_unlock') lvl = Math.max(lvl, 1);
        if (b.type === 'enchanter_upgrade') lvl = Math.max(lvl, Number(b.val) || 2);
    });
    return lvl;
}

/**
 * Функция `hasHomeForgeBuilt` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function hasHomeForgeBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'forge_unlock' && hasBuilt(b.id));
}

/**
 * Функция `getHearthRestBonus` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getHearthRestBonus() {
    const bMap = getBuildingsMap();
    let bonus = 0;
    Object.values(bMap).forEach(b => {
        if (b.type === 'hearth_bonus' && hasBuilt(b.id)) bonus += (Number(b.val) || 20);
    });
    return bonus;
}

/**
 * Функция `ensurePlayerLocation` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function ensurePlayerLocation() {
    if (State.user && State.user.isResting && !hutRestTimerId) State.user.isResting = false;
    if (!State.user.currentLocId) {
        State.user.currentLocId = (State.user.energy || 0) <= 5 ? 'infirmary' : 'home_hut';
    }
}

/**
 * Функция `getAllMapLocations` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getAllMapLocations() {
    const wilds = (typeof LOCATIONS !== 'undefined' ? LOCATIONS : []).map(l => ({
        ...l,
        category: 'wild',
        isWild: true,
        travelCost: l.energyCost || 5
    }));
    return [...WORLD_HUBS, ...wilds];
}

/**
 * Функция `getDefaultLocRank` (слой `events`).
 * @param {import("../../../ts/game_types.js").MapLocation} loc
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getDefaultLocRank(loc) {
    if (loc.rank && typeof HUNTER_RANKS !== 'undefined' && HUNTER_RANKS.includes(loc.rank.toUpperCase())) return loc.rank.toUpperCase();
    const lvl = loc.minLevel || 1;
    if (lvl >= 15) return 'A';
    if (lvl >= 10) return 'B';
    if (lvl >= 5) return 'C';
    if (lvl >= 2) return 'D';
    return 'F';
}

/**
 * Функция `setMapCategoryFilter` (слой `events`).
 * @param {unknown} cat
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function setMapCategoryFilter(cat) {
    mapFilterCat = cat;
    renderMap();
}

/**
 * Функция `travelToLocation` (слой `events`).
 * @param {unknown} locId
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function travelToLocation(locId) {
    if (typeof isPlayerResting === 'function' && isPlayerResting()) return showToast('Вы отдыхаете у очага — сначала встаньте');
    ensurePlayerLocation();
    ensureRankState();
    const all = getAllMapLocations();
    const loc = all.find(x => x.id === locId);
    if (!loc) return;

    const minLvl = loc.minLevel || 1;
    if ((State.user.level || 1) < minLvl) {
        return showToast('Локация откроется на ' + minLvl + ' уровне');
    }
    const lRank = getDefaultLocRank(loc);
    if (getRankIndex(State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')) < getRankIndex(lRank)) {
        return showToast('Требуется ранг ' + lRank);
    }

    State.user.currentLocId = loc.id;
    saveState();
    updateAllUI();
    renderMap();
    updateMainScreenContext();
    showToast('Вы перешли в: ' + loc.name);
}

/**
 * Функция `restAtCurrentHub` (слой `events`).
 * @param {unknown} hubType
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function restAtCurrentHub(hubType) {
    if (hubType === 'hut') return toggleHutRest();
    const now = Date.now();
    if (mode === 'hut') {
        return toggleHutRest();
    }
    if (mode === 'infirmary') {
        if ((State.user.coins || 0) < 15) return showToast('Нужно 15 монет для лечения в лазарете');
        State.user.coins -= 15;
        State.user.energy = Math.min(State.user.maxEnergy || 100, (State.user.energy || 0) + 50);
        saveState(); updateAllUI(); renderMap();
        return showToast('Знахари восстановили силы (+50 энергии)');
    }
}

/**
 * Функция `getLocalNpcQuestStatus` (слой `events`).
 * @param {unknown} locId
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getLocalNpcQuestStatus(locId) {
    const map = window.NPC_QUESTS_DATA || {};
    if (!State.user.npcQuests) State.user.npcQuests = {};
    const userNq = State.user.npcQuests;
    const locQuests = Object.values(map).filter(q => q && q.giver === locId && q.giver !== 'none');

    // 1. Сначала проверяем уже взятый квест в этой локации
    for (const q of locQuests) {
        const st = userNq[q.id];
        if (st && (st.status === 'active' || st.status === 'completed')) {
            const need = q.count || 1;
            const cur = q.type === 'deliver' ? countItem(q.target) : (st.progress || 0);
            const ready = cur >= need || st.status === 'completed';
            return { state: ready ? 'ready' : 'active', quest: q, cur, need };
        }
    }

    // 2. Иначе ищем новый невыполненный квест в этой локации, подходящий по уровню
    for (const q of locQuests) {
        const st = userNq[q.id];
        if (!st && (State.user.level || 1) >= (q.minLevel || 1)) {
            return { state: 'available', quest: q, cur: 0, need: q.count || 1 };
        }
    }
    return null;
}

/**
 * Функция `talkToLocalNpc` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function talkToLocalNpc() {
    ensurePlayerLocation();
    const all = getAllMapLocations();
    const loc = all.find(x => x.id === State.user.currentLocId) || WORLD_HUBS[0];
    const pool = Array.isArray(loc.npcs) && loc.npcs.length ? loc.npcs : [
        { name: 'Путник', line: 'Будь осторожен на тропах — здесь легко потерять след.', giftCoins: 5 }
    ];
    const mainNpc = pool[0];
    const nqInfo = getLocalNpcQuestStatus(loc.id);

    // Приоритет: выдача или сдача NPC-квеста (работает без ожидания КД обычной беседы)
    if (nqInfo) {
        const q = nqInfo.quest;
        if (!State.user.npcQuests) State.user.npcQuests = {};

        if (nqInfo.state === 'available') {
            State.user.npcQuests[q.id] = { status: 'active', progress: 0, acceptedAt: Date.now() };
            saveState(); updateAllUI(); renderMap();
            return showToast(mainNpc.name + ': «' + (q.dialogGive || q.desc) + '» · Получен квест: ' + q.title);
        }

        if (nqInfo.state === 'ready') {
            const need = q.count || 1;
            if (q.type === 'deliver') {
                if (countItem(q.target) < need) {
                    const tName = (ITEMS[q.target] && ITEMS[q.target].name) || q.target;
                    return showToast(mainNpc.name + ': Нужно ещё ' + tName + ' (' + countItem(q.target) + '/' + need + ')');
                }
                removeItem(q.target, need);
            }
            State.user.npcQuests[q.id] = { status: 'claimed', progress: need, claimedAt: Date.now() };

            const rewParts = [];
            const rCoins = (q.reward && q.reward.coins) || 0;
            const rXp = (q.reward && q.reward.xp) || 0;
            if (rCoins > 0) {
                State.user.coins = (State.user.coins || 0) + rCoins;
                rewParts.push('+' + rCoins + ' мон.');
            }
            if (rXp > 0) {
                addXp(rXp);
                rewParts.push('+' + rXp + ' XP');
            }
            if (q.reward && q.reward.items) {
                Object.entries(q.reward.items).forEach(([iid, cnt]) => {
                    if (cnt > 0 && ITEMS[iid]) {
                        addItem(iid, cnt);
                        rewParts.push(ITEMS[iid].name + ' x' + cnt);
                    }
                });
            }
            saveState(); updateAllUI(); renderMap();
            return showToast(mainNpc.name + ': «' + (q.dialogDone || 'Спасибо за помощь!') + '»' + (rewParts.length ? (' · Награда: ' + rewParts.join(', ')) : ''));
        }

        if (nqInfo.state === 'active') {
            return showToast(mainNpc.name + ': Поручение «' + q.title + '» в процессе (' + nqInfo.cur + '/' + nqInfo.need + ')');
        }
    }

    const now = Date.now();
    if (State.user.nextNpcTalkAt && now < State.user.nextNpcTalkAt) {
        const sec = Math.ceil((State.user.nextNpcTalkAt - now) / 1000);
        return showToast('Вы недавно беседовали. Подождите ' + sec + ' сек.');
    }

    const npc = pool[Math.floor(Math.random() * pool.length)];
    State.user.nextNpcTalkAt = now + 60 * 1000;

    let rewardTxt = '';
    if (npc.giftItem && typeof ITEMS !== 'undefined' && ITEMS[npc.giftItem]) {
        const q = npc.giftQty || 1;
        addItem(npc.giftItem, q);
        rewardTxt = ' · Получено: ' + ITEMS[npc.giftItem].name + ' x' + q;
    } else if (npc.giftCoins) {
        State.user.coins = (State.user.coins || 0) + npc.giftCoins;
        rewardTxt = ' · +' + npc.giftCoins + ' мон.';
    } else if (npc.giftXp) {
        addXp(npc.giftXp);
        rewardTxt = ' · +' + npc.giftXp + ' XP';
    }

    saveState(); updateAllUI(); renderMap();
    showToast(npc.name + ': «' + npc.line + '»' + rewardTxt);
}

/**
 * Функция `updateMainScreenContext` (слой `events`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function updateMainScreenContext() {
    ensurePlayerLocation();
    const curLocId = State.user.currentLocId || 'home_hut';
    const allLocs = getAllMapLocations();
    const curLoc = allLocs.find(l => l.id === curLocId) || WORLD_HUBS[0];

    const labCard = document.querySelector('#screen-main .action-cards-row .shop-card:nth-child(2)');
if (labCard) {
    const restingNow = isPlayerResting();
    let titleText = restingNow ? 'ОТДЫХ АКТИВЕН' : 'Отдых у очага';
    let subText = restingNow ? 'Нажмите снова, чтобы встать' : ((getHearthRestBonus() > 0 ? '+0.8' : '+0.5') + ' эн. / 2с');
    let svgIcon = '<path d="M12 2c.5 4-2 6-2 9a4 4 0 0 0 8 0c0-2-1.5-4-3-6 0 2-1 3-2 3s-1-2-1-6z"/><path d="M5 20h14"/>';
    let clickFn = () => toggleHutRest();
    labCard.setAttribute('data-rest-control', '1');
    labCard.style.border = restingNow ? '1.5px solid #10b981' : '';
    labCard.style.background = restingNow ? 'rgba(16, 185, 129, 0.16)' : '';
    labCard.style.boxShadow = restingNow ? '0 0 14px rgba(16, 185, 129, 0.35)' : '';

    if (curLocId === 'kingdom_market') {
    bodyHtml =
        '<div class="craft-card" style="border:1px solid var(--accent);">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                '<div><h3 style="margin:0;">Торговый квартал</h3><p style="font-size:11px;color:var(--text-muted);">Лавки и городской рынок</p></div>' +
                '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                '<button type="button" class="btn-craft active" style="margin-top:0;" onclick="openSpecificShop(\'buy\')">Магазин</button>' +
                '<button type="button" class="btn-craft active" style="margin-top:0;" onclick="openSpecificShop(\'sell\')">Рынок</button>' +
            '</div>' +
        '</div>';
} else if (curLocId === 'city_architect') {
        titleText = 'Зодчий';
        subText = 'Постройки';
        svgIcon = '<path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/>';
        clickFn = () => { switchScreen('screen-map'); setMapCategoryFilter('city'); };
    } else if (curLocId === 'city_forge') {
    const fc = State.user && State.user.forgeContract;
    const curCrafts = (State.user && State.user.stats && ((State.user.stats.crafted || 0) + (State.user.stats.forged || 0))) || 0;
    const fcDone = fc ? Math.max(0, curCrafts - (fc.startCrafts || 0)) : 0;
    const fcLabel = !fc
        ? 'Заказ Мастера-кузнеца (Квест на крафт)'
        : (fcDone >= fc.need ? ('Сдать заказ Кузнецу (' + fcDone + '/' + fc.need + ' — Готово!)') : ('Заказ Кузнеца: ' + fcDone + ' / ' + fc.need + ' изделий'));

    extraActionHtml =
        '<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">' +
            '<div style="font-size:11px;color:#10b981;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.25);border-radius:10px;padding:8px 10px;">' +
                'Бонус Кузницы: <b>-1 энергия</b> на ремесло, <b>+30% XP</b> и <b>+15% шанс</b> двойного изделия!' +
            '</div>' +
            '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-craft\'); if(typeof switchCraftTab===\'function\') switchCraftTab(\'forge\');">Кузнечный горн (Ковка и верстак)</button>' +
            '<button type="button" class="btn-craft active" style="background:#f59e0b;color:#111;" onclick="handleForgeMasterContract()">' + fcLabel + '</button>' +
            '<button type="button" class="btn-craft active" style="background:#0284c7;" onclick="openSpecificShop(\'forge_sell\')">Лавка Кузнеца (Сдать руду и сплавы)</button>' +
        '</div>';
} else if (curLocId === 'guild_hall') {
        titleText = 'Гильдия';
        subText = 'Доска заданий';
        svgIcon = '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/>';
        clickFn = () => { switchScreen('screen-quests'); if (typeof renderQuests === 'function') renderQuests(); };
    } else if (curLocId === 'infirmary') {
        titleText = 'Лазарет';
        subText = 'Лечение (+50 эн.)';
        svgIcon = '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>';
        clickFn = () => restAtCurrentHub('infirmary');
    } else if (curLocId === 'secret_lab') {
        titleText = 'Лаборатория';
        subText = 'Опыты и мутагены';
        svgIcon = '<path d="M9 3h6"/><path d="M10 3v6l-4 8a2 2 0 0 0 1.8 3h8.4a2 2 0 0 0 1.8-3l-4-8V3"/>';
        clickFn = () => { if (typeof openLabScreen === 'function') openLabScreen(); };
    } else if (curLoc.isWild) {
        titleText = 'Сбор ресурсов';
        subText = '-' + (curLoc.energyCost || 5) + ' энергии';
        svgIcon = '<polygon points="12 2 2 9 6 21 18 21 22 9 12 2"/>';
        clickFn = () => goToLocation(curLoc.id);
    }

    labCard.innerHTML =
        '<div class="shop-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + svgIcon + '</svg></div>' +
        '<div class="shop-info" style="min-width:0;"><p style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(titleText) + '</p><p style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(subText) + '</p></div>';
    labCard.removeAttribute('onclick');
    labCard.onclick = function(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        clickFn();
    };
    if (typeof syncRestLockOverlay === 'function') syncRestLockOverlay();
}

const widget = document.getElementById('garden-widget');
    if (!widget) return;

    if (curLocId === 'home_hut') {
        if (typeof renderGarden === 'function') renderGarden();
        return;
    }

    var bodyHtml = '';
    if (curLocId === 'kingdom_market') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid var(--accent);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Торговый квартал</h3><p style="font-size:11px;color:var(--text-muted);">Все прилавки и рынок города</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSpecificShop(\'buy\')">Общий Магазин</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSpecificShop(\'sell\')">Рынок (Продажа)</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSpecificShop(\'food\')">Трактир (Еда)</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSpecificShop(\'potions\')">Лавка Зелий</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSpecificShop(\'alloys\')">Руда и сплавы</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;" onclick="openSeedShopSheet()">Лавка Травницы</button>' +
                    '<button type="button" class="btn-craft active" style="font-size:11px;padding:8px 6px;grid-column:span 2;" onclick="openSpecificShop(\'gear\')">Снаряжение и Чертежи</button>' +
                '</div>' +
            '</div>';
    } else if (curLocId === 'city_architect') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid var(--accent);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Архитектурное бюро</h3><p style="font-size:11px;color:var(--text-muted);">Расширение владений и постройки</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                renderArchitectMenuHtml() +
            '</div>';
    } else if (curLocId === 'city_forge') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid var(--accent);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Город · Кузница</h3><p style="font-size:11px;color:var(--text-muted);">Наковальня и городской верстак</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
                    '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-craft\'); switchCraftTab(\'forge\');">Открыть Кузню</button>' +
                    '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-craft\'); switchCraftTab(\'craft\');">Верстак</button>' +
                '</div>' +
            '</div>';
    } else if (curLocId === 'guild_hall') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid var(--accent);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Гильдия охотников</h3><p style="font-size:11px;color:var(--text-muted);">Контракты, лазарет и ранги</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
                    '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-quests\'); if(typeof renderQuests===\'function\') renderQuests();">Доска заданий</button>' +
                    '<button type="button" class="btn-craft active" onclick="travelToLocation(\'infirmary\')">В Лазарет</button>' +
                '</div>' +
            '</div>';
    } else if (curLocId === 'infirmary') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid var(--accent);">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Лазарет Гильдии</h3><p style="font-size:11px;color:var(--text-muted);">Восстановление сил и знахари</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'guild_hall\')">В Гильдию</button>' +
                '</div>' +
                '<button type="button" class="btn-craft active" onclick="restAtCurrentHub(\'infirmary\')">Восстановить силы (+50 эн. · 15 мон.)</button>' +
            '</div>';
    } else if (curLocId === 'secret_lab') {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid #a855f7;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">Тайная Лаборатория</h3><p style="font-size:11px;color:var(--text-muted);">Био-отсек и синтез сывороток</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">' +
                    '<button type="button" class="btn-craft active" onclick="labTab=\'people\'; openLabScreen();">Био-отсек (Люди)</button>' +
                    '<button type="button" class="btn-craft active" onclick="labTab=\'mutagens\'; openLabScreen();">Мутагены</button>' +
                '</div>' +
            '</div>';
    } else {
        bodyHtml =
            '<div class="craft-card" style="border:1px solid #10b981;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<div><h3 style="margin:0;">' + esc(curLoc.name) + '</h3><p style="font-size:11px;color:var(--text-muted);">Вы находитесь в этой локации</p></div>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:10px;" onclick="travelToLocation(\'home_hut\')">Домой</button>' +
                '</div>' +
                '<button type="button" class="btn-go active" onclick="goToLocation(\'' + esc(curLoc.id) + '\')">Пройтись и собрать ресурсы (-' + (curLoc.energyCost || 5) + ' эн.)</button>' +
            '</div>';
    }

    widget.innerHTML = bodyHtml;
}

/**
 * Функция `goToLocation` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function goToLocation(id) {
    if (typeof isPlayerResting === 'function' && isPlayerResting()) return showToast('Вы отдыхаете у очага — сначала встаньте');
    ensureRankState();
    ensurePlayerLocation();
    const loc = LOCATIONS.find(l => l.id === id);
    if (!loc) return;
    const lRank = getDefaultLocRank(loc);
    if (getRankIndex(State.user.rank) < getRankIndex(lRank)) return showToast('Нужен ранг ' + lRank);
    if (State.user.energy < loc.energyCost) return showToast('Мало энергии');

    State.user.currentLocId = loc.id;
    State.user.energy -= loc.energyCost;
    const rawDrop = loc.drops[Math.floor(Math.random() * loc.drops.length)];
    const dropId = typeof rawDrop === 'object' && rawDrop ? rawDrop.id : rawDrop;
    const minQty = (typeof rawDrop === 'object' && rawDrop && Number(rawDrop.min) > 0) ? Number(rawDrop.min) : 1;
    const maxQty = (typeof rawDrop === 'object' && rawDrop && Number(rawDrop.max) >= minQty) ? Number(rawDrop.max) : minQty;
    const baseQty = minQty + Math.floor(Math.random() * (maxQty - minQty + 1));

    const equipBonus = (typeof getPlayerEquipBonuses === 'function' ? getPlayerEquipBonuses().dropBonusPct : 0);
    const skillExtra = Math.random() < (((State.user.skills.gathering || 0) * 0.08) + (equipBonus / 100)) ? 1 : 0;
    const bonus = baseQty + skillExtra;

    addItem(dropId, bonus);
    if (dropId === 'item_ore' || dropId === 'item_coal') State.user.stats.ore += bonus;
    if (dropId === 'item_mint' || dropId === 'item_sage') State.user.stats.plants += bonus;

    const rpGain = 3 + getRankIndex(lRank) * 3;
    addRankPoints(rpGain);

    updateQuestProgress('map', id);
    updateQuestProgress('loot', dropId, bonus);
    updateQuestProgress('loot', 'any', bonus);

    let extraMsg = '';
    if (Math.random() < 0.25) {
        const wildPool = ['item_mint', 'item_sage', 'item_wood'];
        const extraId = wildPool[Math.floor(Math.random() * wildPool.length)];
        addItem(extraId, 1);
        updateQuestProgress('loot', extraId, 1);
        updateQuestProgress('loot', 'any', 1);
        extraMsg = ' + по пути: ' + ((ITEMS[extraId] && ITEMS[extraId].name) || extraId) + ' x1';
    }
    saveState(); renderMap(); updateAllUI();
    showToast('Прогулка (' + loc.name + '): найдено ' + ((ITEMS[dropId] && ITEMS[dropId].name) || dropId) + ' x' + bonus + ' (+' + rpGain + ' RP)' + extraMsg);
}
