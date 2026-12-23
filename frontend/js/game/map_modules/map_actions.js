// Автовынос обработчиков и логики из map.js

/**
 * Модульная функция `handleForgeMasterContract` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `isPlayerResting` (вынесена из map.js).
 * @returns {any}
 */
export function isPlayerResting() {
    return !!(State.user && State.user.isResting);
}

/**
 * Модульная функция `stopHutRest` (вынесена из map.js).
 * @param {any} reasonMsg
 * @returns {any}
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
 * Модульная функция `startHutRestLoop` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `toggleHutRest` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `switchArchitectSubTab` (вынесена из map.js).
 * @param {any} tab
 * @returns {any}
 */
export function switchArchitectSubTab(tab) {
    architectSubTab = tab;
    if (typeof renderMap === 'function') renderMap();
}

/**
 * Модульная функция `getBuildingsMap` (вынесена из map.js).
 * @returns {any}
 */
export function getBuildingsMap() {
    if (!window.BUILDINGS_CONFIG) {
        window.BUILDINGS_CONFIG = JSON.parse(JSON.stringify(DEFAULT_BUILDINGS));
    }
    return window.BUILDINGS_CONFIG;
}

/**
 * Модульная функция `hasBuilt` (вынесена из map.js).
 * @param {any} bId
 * @returns {any}
 */
export function hasBuilt(bId) {
    const built = Array.isArray(State.user.builtBuildings) ? State.user.builtBuildings : [];
    return built.includes(bId);
}

/**
 * Модульная функция `getBuiltGardenBedsCount` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `hasHomeWorkbenchBuilt` (вынесена из map.js).
 * @returns {any}
 */
export function hasHomeWorkbenchBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'workbench_unlock' && hasBuilt(b.id));
}

/**
 * Модульная функция `getHomeWorkbenchLevel` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `getHomeEnchanterLevel` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `hasHomeForgeBuilt` (вынесена из map.js).
 * @returns {any}
 */
export function hasHomeForgeBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'forge_unlock' && hasBuilt(b.id));
}

/**
 * Модульная функция `getHearthRestBonus` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `constructBuilding` (вынесена из map.js).
 * @param {any} bId
 * @returns {any}
 */
export function constructBuilding(bId) {
    const bMap = getBuildingsMap();
    const b = bMap[bId];
    if (!b) return;
    if (hasBuilt(b.id)) return showToast('Уже построено');
    if (b.minLvl && (State.user.level || 1) < b.minLvl) return showToast('Требуется ' + b.minLvl + ' уровень');
    if ((State.user.coins || 0) < (b.coins || 0)) return showToast('Недостаточно монет (нужно ' + b.coins + ')');

    for (const [iid, need] of Object.entries(b.cost || {})) {
        if (countItem(iid) < need) {
            const nm = (ITEMS[iid] && ITEMS[iid].name) || iid;
            return showToast('Не хватает материала: ' + nm + ' (' + countItem(iid) + '/' + need + ')');
        }
    }

    State.user.coins -= (b.coins || 0);
    for (const [iid, need] of Object.entries(b.cost || {})) {
        removeItem(iid, need);
    }

    if (!Array.isArray(State.user.builtBuildings)) State.user.builtBuildings = [];
    State.user.builtBuildings.push(b.id);

    saveState();
    updateAllUI();
    renderMap();
    updateMainScreenContext();
    showToast('Построено: ' + b.name + '!');
}

/**
 * Модульная функция `ensurePlayerLocation` (вынесена из map.js).
 * @returns {any}
 */
export function ensurePlayerLocation() {
    if (State.user && State.user.isResting && !hutRestTimerId) State.user.isResting = false;
    if (!State.user.currentLocId) {
        State.user.currentLocId = (State.user.energy || 0) <= 5 ? 'infirmary' : 'home_hut';
    }
}

/**
 * Модульная функция `getAllMapLocations` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `getDefaultLocRank` (вынесена из map.js).
 * @param {any} loc
 * @returns {any}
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
 * Модульная функция `setMapCategoryFilter` (вынесена из map.js).
 * @param {any} cat
 * @returns {any}
 */
export function setMapCategoryFilter(cat) {
    mapFilterCat = cat;
    renderMap();
}

/**
 * Модульная функция `travelToLocation` (вынесена из map.js).
 * @param {any} locId
 * @returns {any}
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
 * Модульная функция `restAtCurrentHub` (вынесена из map.js).
 * @param {any} hubType
 * @returns {any}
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
 * Модульная функция `getLocalNpcQuestStatus` (вынесена из map.js).
 * @param {any} locId
 * @returns {any}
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
 * Модульная функция `talkToLocalNpc` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `goToLocation` (вынесена из map.js).
 * @param {any} id
 * @returns {any}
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

/**
 * Модульная функция `syncRestLockOverlay` (вынесена из map.js).
 * @returns {any}
 */
export function syncRestLockOverlay() {
    const active = typeof isPlayerResting === 'function' && isPlayerResting();
    document.body.classList.toggle('player-resting-lock', active);
    let badge = document.getElementById('rest-active-banner');
    if (active) {
        if (!badge) {
            badge = document.createElement('div');
            badge.id = 'rest-active-banner';
            badge.setAttribute('data-rest-control', '1');
            badge.style.cssText = 'position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:9999;background:#065f46;color:#ecfdf5;border:1.5px solid #10b981;border-radius:12px;padding:8px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.45);cursor:pointer;display:flex;align-items:center;gap:8px;white-space:nowrap;';
            badge.innerHTML = '<span>🔥 Отдых у очага активен · Всё заблокировано</span><span style="background:#10b981;color:#052e16;padding:2px 8px;border-radius:8px;font-size:11px;">Встать</span>';
            badge.onclick = () => { if (typeof toggleHutRest === 'function') toggleHutRest(); };
            document.body.appendChild(badge);
        }
        badge.style.display = 'flex';
    } else if (badge) {
        badge.style.display = 'none';
    }
}
