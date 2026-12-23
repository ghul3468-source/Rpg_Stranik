/**
 * Подмодуль `lab/events` (выделен без изменения исходного `lab.js`).
 * @module esm/modules/lab/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `extractMemberDnaSample` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function extractMemberDnaSample(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (typeof syncAllMembersLoci === 'function') syncAllMembersLoci();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem) return;
    const now = Date.now();
    if (mem.nextDnaSampleAt && now < mem.nextDnaSampleAt) {
        const sec = Math.ceil((mem.nextDnaSampleAt - now) / 1000);
        return showToast('Образец восстанавливается: подождите ' + sec + ' сек.');
    }
    if ((State.user.energy || 0) < 10) return showToast('Нужно 10 энергии для забора образца ДНК');

    State.user.energy -= 10;
    const gain = (mem.mutated || (mem.generation || 1) > 1) ? 2 : 1;
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + gain;
    mem.nextDnaSampleAt = now + 5 * 60 * 1000;
    if (typeof pushLabReport === 'function') pushLabReport('Взят образец ДНК (' + mem.name + '): +' + gain + ' ДНК');
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Анализ завершён: +' + gain + ' Очков ДНК!');
}

/**
 * Функция `evolveMemberTrait` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} traitId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function evolveMemberTrait(memberId, traitId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    const tr = EVOLUTION_TRAITS_POOL.find(t => t.id === traitId);
    if (!mem || !tr) return;
    if (!Array.isArray(mem.evoTraits)) mem.evoTraits = [];
    if (mem.evoTraits.includes(tr.id)) return showToast('Этот признак уже развит');
    const dna = State.labCrew.dnaPoints || 0;
    if (dna < tr.cost) return showToast('Недостаточно Очков ДНК (нужно ' + tr.cost + ')');

    State.labCrew.dnaPoints = dna - tr.cost;
    mem.evoTraits.push(tr.id);
    if (!mem.stats) mem.stats = { int: 2, str: 2, will: 2, loyal: 3 };
    tr.apply(mem);
    if (typeof pushLabReport === 'function') pushLabReport('Эволюция (' + mem.name + '): ' + tr.name);
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Признак развит: ' + tr.name + '!');
}

/**
 * Функция `awakenLocusGene` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} locusId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function awakenLocusGene(memberId, locusId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem || !mem.genome || !Array.isArray(mem.genome.loci)) return;
    const loc = mem.genome.loci.find(l => l.id === locusId);
    if (!loc) return;
    const dna = State.labCrew.dnaPoints || 0;
    if (dna < 2) return showToast('Нужно 2 Очка ДНК для пробуждения/усиления гена');

    const rankOrder = ['Нет', ...(typeof getOrderedRanksList === 'function' ? getOrderedRanksList() : ['F', 'E', 'D', 'C', 'B', 'A', 'S'])];
    if (loc.active === 'Нет' && loc.hidden && loc.hidden !== 'Нет') {
        loc.active = loc.hidden;
        loc.hidden = 'Нет';
    } else if (loc.active === 'Нет') {
        loc.active = typeof getLowestGameRank === 'function' ? getLowestGameRank() : (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    } else {
        const idx = rankOrder.indexOf(loc.active);
        if (idx >= rankOrder.length - 1) return showToast('Ген уже максимального ранга S');
        loc.active = rankOrder[Math.max(1, idx + 1)];
    }

    State.labCrew.dnaPoints = dna - 2;
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Ген «' + loc.name + '» усилен до [' + loc.active + ']!');
}

/**
 * Функция `removeLabMember` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function removeLabMember(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const list = State.labCrew.members || [];
    const idx = list.findIndex(m => m.id === memberId);
    if (idx === -1) return;
    const mem = list[idx];
    if (!confirm('Убрать подопечного «' + mem.name + '» из Био-отсека? Это действие необратимо.')) return;

    if (mem.equippedTool) {
        addItem(mem.equippedTool, 1);
    }
    list.splice(idx, 1);
    if (selectedLabMemberId === memberId) selectedLabMemberId = null;
    if (typeof pushLabReport === 'function') pushLabReport('Подопечный выведен из отсека: ' + mem.name);
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Подопечный ' + mem.name + ' удалён из отсека');
}

/**
 * Функция `stabilizeLabMember` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function stabilizeLabMember(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem || !mem.disease) return;
    if ((State.user.energy || 0) < 15) return showToast('Нужно 15 энергии для экстренной стабилизации');
    if ((State.labCrew.labPoints || 0) < 1) return showToast('Нужно 1 очко лаборатории');

    State.user.energy -= 15;
    State.labCrew.labPoints -= 1;
    mem.diseaseTicks = Math.max(0, (mem.diseaseTicks || 1) - 2);
    if (Math.random() < 0.45) {
        mem.disease = null;
        mem.diseaseTicks = 0;
        showToast(mem.name + ': кризис миновал, болезнь отступила!');
    } else {
        showToast(mem.name + ': состояние временно стабилизировано (риск снижен)');
    }
    saveState();
    updateAllUI();
    renderLabScreen();
}

/**
 * Функция `processLabDiseasesTick` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function processLabDiseasesTick() {
    if (!State || !State.labCrew || !Array.isArray(State.labCrew.members)) return;
    let changed = false;
    const survivors = [];

    for (const mem of State.labCrew.members) {
        // Шанс заболеть при сильном голоде (< 20%) или ослабленном иммунитете
        if (!mem.disease) {
            const hunger = typeof mem.hunger === 'number' ? mem.hunger : 100;
            const weak = mem.genome && mem.genome.weakImmunity;
            const sickChance = (hunger < 20 ? 0.12 : 0.015) * (weak ? 1.8 : 1.0);
            if (Math.random() < sickChance && typeof DISEASES_POOL !== 'undefined' && DISEASES_POOL.length) {
                const picked = DISEASES_POOL[Math.floor(Math.random() * DISEASES_POOL.length)];
                mem.disease = picked.id;
                mem.diseaseTicks = 1;
                changed = true;
                if (typeof pushLabReport === 'function') pushLabReport('Заболел подопечный: ' + mem.name + ' (' + picked.name + ')');
            }
            survivors.push(mem);
            continue;
        }

        // Болезнь прогрессирует
        mem.diseaseTicks = (mem.diseaseTicks || 1) + 1;
        changed = true;
        const hunger = typeof mem.hunger === 'number' ? mem.hunger : 100;
        const weak = mem.genome && mem.genome.weakImmunity;
        const baseLethal = Math.min(0.65, 0.05 * mem.diseaseTicks + (hunger < 30 ? 0.12 : 0) + (weak ? 0.08 : 0));

        if (mem.diseaseTicks >= 3 && Math.random() < baseLethal) {
            const disObj = typeof getDiseaseObj === 'function' ? getDiseaseObj(mem.disease) : null;
            const disName = disObj ? disObj.name : 'осложнение';
            if (mem.equippedTool) addItem(mem.equippedTool, 1);
            if (selectedLabMemberId === mem.id) selectedLabMemberId = null;
            if (typeof pushLabReport === 'function') pushLabReport('Летальный исход: ' + mem.name + ' (' + disName + ')');
            if (typeof showToast === 'function') showToast('Критическая потеря: ' + mem.name + ' скончался от болезни (' + disName + ')');
            continue;
        }
        survivors.push(mem);
    }

    if (survivors.length !== State.labCrew.members.length || changed) {
        State.labCrew.members = survivors;
        saveState();
        if (typeof currentScreen !== 'undefined' && currentScreen === 'screen-lab') renderLabScreen();
    }
}

/**
 * Функция `startSerumFromInventory` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function startSerumFromInventory(memberId) {
    pendingSerumMemberId = memberId;
    switchScreen('screen-inventory');
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `cancelPendingSerum` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function cancelPendingSerum() {
    pendingSerumMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `switchLabMemberSubTab` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} tabName
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function switchLabMemberSubTab(memberId, tabName) {
    labMemberSubTabs[memberId] = tabName;
    if (typeof renderLabScreen === 'function') renderLabScreen();
}

/**
 * Функция `toggleLabReportBox` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function toggleLabReportBox() {
    showLabReportBox = !showLabReportBox;
    renderLabScreen();
}

/**
 * Функция `collectBioDrop` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function collectBioDrop(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.mutated) return;
    const now = Date.now();
    if (mem.nextBioAt && now < mem.nextBioAt) return showToast('Ресурс ещё формируется');
    const dropMap = { 1: 'bio_fur', 2: 'bio_latex', 3: 'bio_ash' };
    const itemId = dropMap[mem.serumTier || 1] || 'bio_fur';
    addItem(itemId, 1);
    let gemTxt = '';
    if (mem.gene && mem.gene.gemGene) {
        const gGain = 1 + Math.floor(Math.random() * 2);
        State.user.gems = (State.user.gems || 0) + gGain;
        gemTxt = ' и +' + gGain + ' гем.';
    }
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + 1;
    mem.nextBioAt = now + 30 * 60 * 1000;
    saveState(); renderLabScreen();
    showToast('Собрано: ' + ((ITEMS[itemId] && ITEMS[itemId].name) || itemId) + gemTxt + ' · +1 Очко ДНК');
}

/**
 * Функция `openLabScreen` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function openLabScreen() {
    if ((State.user.level || 1) < 5) {
        return showToast('Лаборатория откроется на 5 уровне');
    }
    switchScreen('screen-lab');
    clearNavActive();
}

/**
 * Функция `switchLabTab` (слой `events`).
 * @param {string} tab
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function switchLabTab(tab) {
    labTab = tab;
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
}

/**
 * Функция `openChemShopSheet` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function openChemShopSheet() {
    let ov = document.getElementById('chemShopOverlay');
    let sh = document.getElementById('chemShopSheet');
    if (!ov) {
        ov = document.createElement('div');
        ov.id = 'chemShopOverlay';
        ov.className = 'sheet-overlay';
        ov.onclick = closeChemShopSheet;
        document.body.appendChild(ov);
    }
    if (!sh) {
        sh = document.createElement('div');
        sh.id = 'chemShopSheet';
        sh.className = 'bottom-sheet';
        sh.innerHTML =
            '<div class="sheet-handle" onclick="closeChemShopSheet()"></div>' +
            '<div class="sheet-head">' +
                '<div><h3>Лавка реактивов</h3><p id="chem-shop-bal">Баланс: 0 мон.</p></div>' +
                '<button type="button" class="sheet-close" onclick="closeChemShopSheet()">Закрыть</button>' +
            '</div>' +
            '<div class="sheet-body" id="chem-shop-body"></div>';
        document.body.appendChild(sh);
    }
    renderChemShopBody();
    ov.classList.add('active');
    sh.classList.add('open');
}

/**
 * Функция `closeChemShopSheet` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function closeChemShopSheet() {
    document.getElementById('chemShopOverlay')?.classList.remove('active');
    document.getElementById('chemShopSheet')?.classList.remove('open');
}

/**
 * Функция `buyChemItem` (слой `events`).
 * @param {string | number} id
 * @param {unknown} price
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function buyChemItem(id, price) {
    if ((State.user.coins || 0) < price) return showToast('Недостаточно монет');
    State.user.coins -= price;
    addItem(id, 1);
    saveState();
    updateAllUI();
    renderChemShopBody();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    showToast('Куплено: ' + ((ITEMS[id] && ITEMS[id].name) || id));
}

/**
 * Функция `doLabReaction` (слой `events`).
 * @param {unknown} rxId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function doLabReaction(rxId) {
    const rx = (typeof LAB_REACTIONS !== 'undefined' ? LAB_REACTIONS : []).find(x => x.id === rxId);
    if (!rx) return;
    for (const inp of rx.inputs) if (countItem(inp) < 1) return showToast('Недостаточно компонентов');
    if (State.user.energy < 4) return showToast('Нужно 4 энергии');
    State.user.energy -= 4;
    for (const inp of rx.inputs) removeItem(inp, 1);
    const qty = rx.count || 1;
    addItem(rx.result, qty);
    addXp(rx.xp || 15);
    const rpGain = Math.max(5, Math.round((rx.xp || 15) * 0.6));
    if (typeof addRankPoints === 'function') addRankPoints(rpGain);
    if (typeof updateQuestProgress === 'function') updateQuestProgress('craft', rx.result);
    saveState();
    updateAllUI();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    showToast('Синтезировано: ' + ((ITEMS[rx.result] && ITEMS[rx.result].name) || rx.result) + ' x' + qty + ' (+' + rpGain + ' RP)');
}

/**
 * Функция `doBrewPotion` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function doBrewPotion(id) {
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    for (let k in r.cost) if (countItem(k) < r.cost[k]) return showToast('Мало ингредиентов');
    if (State.user.energy < r.energy) return showToast('Мало энергии');
    State.user.energy -= r.energy;
    for (let k in r.cost) removeItem(k, r.cost[k]);
    const bonus = Math.random() < ((State.user.skills.mastery || 0) * 0.05) ? 2 : 1;
    addItem(r.result, bonus);
    addXp(r.xp);
    const rpGain = Math.max(4, Math.round((r.xp || 10) * 0.5)) * bonus;
    if (typeof addRankPoints === 'function') addRankPoints(rpGain);
    if (typeof updateQuestProgress === 'function') updateQuestProgress('craft', r.result);
    saveState();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    updateAllUI();
    showToast('Сварено: ' + r.name + ' x' + bonus + ' (+' + rpGain + ' RP)');
}

/**
 * Функция `toggleSelectLabMember` (слой `events`).
 * @param {string | number} id
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function toggleSelectLabMember(id) {
    if (typeof pendingSerumItemId !== 'undefined' && pendingSerumItemId) {
        const mem = (State.labCrew?.members || []).find(m => m.id === id);
        const mut = (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).find(x => x.serumId === pendingSerumItemId);
        pendingSerumItemId = null;
        if (mem && !mem.mutated && mut && typeof applySerumToMember === 'function') {
            applySerumToMember(mem.id, mut.id);
            return;
        }
        showToast('Этот подопечный уже прошёл трансформацию');
    }
    selectedLabMemberId = (selectedLabMemberId === id) ? null : id;
    renderLabScreen();
}
