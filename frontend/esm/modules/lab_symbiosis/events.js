/**
 * Подмодуль `lab_symbiosis/events`.
 * @module esm/modules/lab_symbiosis/events
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `startGiveToolFromLab` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function startGiveToolFromLab(memberId) {
    pendingToolMemberId = memberId;
    if (typeof switchScreen === 'function') switchScreen('screen-inventory');
    if (typeof renderInventory === 'function') renderInventory();
    const mem = (State.labCrew?.members || []).find(m => m.id === memberId);
    showToast('Выберите инструмент для: ' + (mem ? mem.name : 'подопечного'));
}

/**
 * Функция `cancelPendingTool` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function cancelPendingTool() {
    pendingToolMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `giveToolFromInventory` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function giveToolFromInventory(itemId) {
    if (!pendingToolMemberId) return false;
    const it = ITEMS[itemId];
    if (!it || !['ИНСТР', 'КРАФТ', 'ОРУЖ'].includes((it.tag || '').toUpperCase())) {
        showToast('Этот предмет не является инструментом');
        return false;
    }
    const targetMemId = pendingToolMemberId;
    pendingToolMemberId = null;
    equipMemberTool(targetMemId, itemId);
    if (typeof switchScreen === 'function') switchScreen('screen-lab');
    if (typeof renderLabScreen === 'function') renderLabScreen();
    return true;
}

/**
 * Функция `rollLocationGatherDrops` (слой `events`).
 * @param {unknown} mem
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function rollLocationGatherDrops(mem) {
    const locs = typeof WORLD_LOCATIONS !== 'undefined' ? WORLD_LOCATIONS : [];
    const loc = locs.find(l => l.id === mem.gatherLocId) || locs[0];
    if (!loc || !Array.isArray(loc.drops)) return [];

    // Бонус от инструмента + бонус Силы + бонус любимой работы + бонус от еды (до +200%)
    const toolPct = typeof getMemberToolBuffPct === 'function' ? getMemberToolBuffPct(mem) : 0;
    const strPct = Math.max(0, ((mem.stats?.str || 2) - 2)) * 15;
    const affPct = (mem.affinityJob === 'gatherer') ? 35 : 0;
    const foodPct = (mem.speedBoostUntil && Date.now() < mem.speedBoostUntil) ? (mem.speedBoostPct || 0) : 0;
    const totalMult = 1 + (toolPct + strPct + affPct + foodPct) / 100;

    const loot = [];
    loc.drops.forEach(d => {
        if (Math.random() * 100 < (d.chance || 50)) {
            const baseQty = (d.min || 1) + Math.floor(Math.random() * Math.max(1, (d.max || 1) - (d.min || 1) + 1));
            const finalQty = Math.max(1, Math.round(baseQty * totalMult));
            loot.push({ id: d.id, qty: finalQty, locName: loc.name });
        }
    });
    return loot;
}

/**
 * Функция `getMemberToolBuffPct` (слой `events`).
 * @param {unknown} mem
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getMemberToolBuffPct(mem) {
    if (!mem || !mem.equippedTool || !ITEMS[mem.equippedTool]) return 0;
    const it = ITEMS[mem.equippedTool];
    const rankBonus = { F: 20, E: 25, D: 35, C: 45, B: 60, A: 80, S: 100 };
    return rankBonus[(it.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase()] || 25;
}

/**
 * Функция `equipMemberTool` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} itemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function equipMemberTool(memberId, itemId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !itemId) return;
    if (countItem(itemId) < 1) return showToast('Инструмента нет в инвентаре');
    if (mem.equippedTool) addItem(mem.equippedTool, 1);
    removeItem(itemId, 1);
    mem.equippedTool = itemId;
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast(mem.name + ' получил инструмент: ' + ((ITEMS[itemId] && ITEMS[itemId].name) || itemId));
}

/**
 * Функция `unequipMemberTool` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function unequipMemberTool(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.equippedTool) return;
    const prev = mem.equippedTool;
    addItem(prev, 1);
    mem.equippedTool = null;
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Инструмент возвращён в сумку');
}

/**
 * Функция `setMemberGatherLocation` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} locId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function setMemberGatherLocation(memberId, locId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    mem.gatherLocId = locId;
    const locObj = (typeof WORLD_LOCATIONS !== 'undefined' ? WORLD_LOCATIONS : []).find(l => l.id === locId);
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    if (locObj) showToast(mem.name + ' направлен на сбор в локацию: ' + locObj.name);
}

/**
 * Функция `getItemFoodGenes` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getItemFoodGenes(itemId) {
    const it = (typeof ITEMS !== 'undefined' && ITEMS[itemId]) ? ITEMS[itemId] : null;
    if (!it) return [];
    if (Array.isArray(it.foodGenes) && it.foodGenes.length > 0) return it.foodGenes;

    // Автоматические слабые гены для съедобных ресурсов по тегу (малая концентрация 5-15%)
    const tag = (it.tag || '').toUpperCase();
    if (itemId.includes('meat') || tag === 'ЕДА') return [{ locusId: 'bear_str', pct: 12 }, { locusId: 'wolf_scent', pct: 8 }];
    if (itemId.includes('mint') || tag === 'ТРАВА' || tag === 'УРОЖАЙ') return [{ locusId: 'human_speech', pct: 10 }, { locusId: 'empathy', pct: 8 }];
    if (tag === 'ЗЕЛЬЕ' || tag === 'АЛХИМ') return [{ locusId: 'ancestral_mem', pct: 18 }, { locusId: 'eagle_eye', pct: 12 }];
    return [{ locusId: 'self_control', pct: 6 }];
}

/**
 * Функция `absorbFoodFlora` (слой `events`).
 * @param {unknown} mem
 * @param {unknown} foodItemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function absorbFoodFlora(mem, foodItemId) {
    if (!mem) return '';
    if (!mem.gutFlora || typeof mem.gutFlora !== 'object') mem.gutFlora = {};
    const fGenes = getItemFoodGenes(foodItemId);
    const absorbedNotes = [];

    fGenes.forEach(fg => {
        const lid = fg.locusId;
        const gain = Math.max(1, Number(fg.pct) || 10);
        mem.gutFlora[lid] = Math.min(100, (mem.gutFlora[lid] || 0) + gain);

        const locObj = (typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : []).find(x => x.id === lid);
        const locName = locObj ? locObj.name : lid;

        // Если ген из еды накопился до 100% — он встраивается в геном подопечного!
        if (mem.gutFlora[lid] >= 100) {
            mem.gutFlora[lid] = 0;
            if (!mem.genome && typeof generateInitialGenome === 'function') {
                mem.genome = generateInitialGenome(mem.rank || 'C');
            }
            if (mem.genome && Array.isArray(mem.genome.loci) && typeof GENE_RANKS !== 'undefined') {
                const targetLocus = mem.genome.loci.find(l => l.id === lid);
                if (targetLocus) {
                    const nextIdx = Math.min(GENE_RANKS.length - 1, GENE_RANKS.indexOf(targetLocus.a1) + 1);
                    targetLocus.a1 = GENE_RANKS[nextIdx];
                    const expr = resolveLocusExpression(targetLocus.a1, targetLocus.a2);
                    Object.assign(targetLocus, expr);
                    absorbedNotes.push('Ген «' + locName + '» усвоен из еды (ранг ' + targetLocus.active + ')!');
                }
            }
        } else {
            absorbedNotes.push(locName + ' +' + gain + '% (' + mem.gutFlora[lid] + '%)');
        }
    });

    return absorbedNotes.length ? ('Флора еды: ' + absorbedNotes.join(', ')) : '';
}

/**
 * Функция `guideChildDevelopment` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} targetJobKey
 * @param {unknown} targetCharId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function guideChildDevelopment(memberId, targetJobKey, targetCharId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    if ((State.user.energy || 0) < 3) return showToast('Нужно 3 энергии для занятия с ребёнком');
    State.user.energy -= 3;

    if (targetJobKey && LAB_TENDENCIES[targetJobKey]) {
        mem.affinityJob = targetJobKey;
        mem.tendency = targetJobKey;
    }
    if (targetCharId) {
        mem.characterId = targetCharId;
    }
    mem.nurturePoints = (mem.nurturePoints || 0) + 1;
    // Каждый урок приближает взросление на 2 года
    mem.age = (typeof mem.age === 'number' ? mem.age : 0) + 2;

    if (mem.age >= 12 && !mem.characterFixed) {
        mem.characterFixed = true;
        const ch = CHILD_CHARACTERS_POOL.find(c => c.id === mem.characterId) || CHILD_CHARACTERS_POOL[0];
        if (!mem.stats) mem.stats = { int: 2, str: 2, will: 2, loyal: 3 };
        if (ch.id === 'curious') mem.stats.int += 2;
        if (ch.id === 'resilient') mem.stats.str += 2;
        if (ch.id === 'calm') mem.stats.will += 2;
        if (ch.id === 'devoted') mem.stats.loyal += 2;
        pushLabReport('Взросление: ' + mem.name + ' сформировал характер «' + ch.name + '» и тягу к работе.');
    }

    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Занятие проведено: ' + mem.name + ' (' + mem.age + ' л.)');
}

/**
 * Функция `applyFoodGeneticEffect` (слой `events`).
 * @param {unknown} mem
 * @param {unknown} foodItemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function applyFoodGeneticEffect(mem, foodItemId) {
    if (!mem) return '';
    const it = (typeof ITEMS !== 'undefined' && ITEMS[foodItemId]) ? ITEMS[foodItemId] : null;
    const tag = (it && it.tag) || '';
    const name = (it && it.name) || foodItemId;

    // Определяем склонность от еды
    let biasStat = 'Поиск';
    if (foodItemId.includes('meat') || tag === 'ЕДА') biasStat = 'Охрана';
    else if (foodItemId.includes('mint') || tag === 'ТРАВА') biasStat = 'Наука';
    else if (tag === 'ЗЕЛЬЕ' || tag === 'АЛХИМ') biasStat = 'Шахта';

    mem.lastFoodBias = biasStat;
    // Случайный процент ускорения (может выпасть до 200%!)
    const boostPct = typeof rollRandomSpeedBoostPct === 'function' ? rollRandomSpeedBoostPct(25, 200) : (25 + Math.floor(Math.random() * 176));
    mem.speedBoostPct = boostPct;
    mem.speedBoostUntil = Date.now() + 30 * 60 * 1000;

    return 'Еда (' + name + ') усилила ген [' + biasStat + '] и дала ускорение работы +' + boostPct + '% на 30 мин!';
}

/**
 * Функция `getDiseaseObj` (слой `events`).
 * @param {unknown} disId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getDiseaseObj(disId) {
    if (!disId) return null;
    return LAB_DISEASES_POOL.find(d => d.id === disId) || { id: disId, name: disId, penaltyDesc: 'Ослабление организма', cureItemId: 'med_tonic' };
}

/**
 * Функция `cureLabMemberDisease` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function cureLabMemberDisease(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.disease) return;
    const dis = getDiseaseObj(mem.disease);
    const cureId = (dis && dis.cureItemId) || 'med_tonic';
    if (countItem(cureId) < 1) {
        const cureName = (typeof ITEMS !== 'undefined' && ITEMS[cureId]) ? ITEMS[cureId].name : cureId;
        return showToast('Для лечения нужен предмет: ' + cureName);
    }
    removeItem(cureId, 1);
    mem.disease = null;
    pushLabReport('Лечение: ' + mem.name + ' излечен от болезни «' + dis.name + '»');
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast(mem.name + ' полностью здоров!');
}

/**
 * Функция `getNicheLifeStage` (слой `events`).
 * @param {unknown} age
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getNicheLifeStage(age) {
    const a = typeof age === 'number' ? age : 22;
    if (a < 12) return { id: 'child', title: 'Ребёнок',   canWork: false, onlyLightWork: false, canBreed: false, nextAge: 12 };
    if (a < 18) return { id: 'teen',  title: 'Подросток', canWork: true,  onlyLightWork: true,  canBreed: false, nextAge: 18 };
    if (a <= 55) return { id: 'adult', title: 'Взрослый',  canWork: true,  onlyLightWork: false, canBreed: true,  nextAge: 56 };
    return             { id: 'elder', title: 'Пожилой',   canWork: true,  onlyLightWork: false, canBreed: false, nextAge: null };
}

/**
 * Функция `getHobbyObj` (слой `events`).
 * @param {unknown} hobbyId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getHobbyObj(hobbyId) {
    return LAB_HOBBIES_POOL.find(h => h.id === hobbyId) || LAB_HOBBIES_POOL[0];
}

/**
 * Функция `pushLabReport` (слой `events`).
 * @param {unknown} text
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function pushLabReport(text) {
    ensureLabCrewState();
    if (!Array.isArray(State.labCrew.workLog)) State.labCrew.workLog = [];
    const now = new Date();
    const tm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    State.labCrew.workLog.unshift('[' + tm + '] ' + text);
    if (State.labCrew.workLog.length > 25) State.labCrew.workLog.length = 25;
}

/**
 * Функция `getFoodSatiety` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getFoodSatiety(itemId) {
    const it = ITEMS[itemId];
    if (!it) return 0;
    if (BASE_FOODS[itemId]) return BASE_FOODS[itemId];
    if (it.edible || it.tag === 'ЕДА') return Number(it.satiety) || 30;
    return 0;
}

/**
 * Функция `cancelPendingFeeding` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function cancelPendingFeeding() {
    pendingFeedMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `ensureLabCrewState` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function ensureLabCrewState() {
    if (!State.labCrew || typeof State.labCrew !== 'object') {
        State.labCrew = { pendingApp: null, members: [], rep: 10, labPoints: 2, skills: { stealth: 0, speed: 0, capacity: 0 }, labQuests: [] };
    }
    if (!Array.isArray(State.labCrew.members)) State.labCrew.members = [];
    if (typeof State.labCrew.rep !== 'number') State.labCrew.rep = 10;
    if (typeof State.labCrew.labPoints !== 'number') State.labCrew.labPoints = 2;
    if (!State.labCrew.skills) State.labCrew.skills = { stealth: 0, speed: 0, capacity: 0 };
    if (!Array.isArray(State.labCrew.labQuests)) State.labCrew.labQuests = [];
}

/**
 * Функция `getMaxLabMembers` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getMaxLabMembers() { ensureLabCrewState(); return 2 + (State.labCrew.skills.capacity || 0); }

/**
 * Функция `getSearchDurationSec` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getSearchDurationSec() {
    ensureLabCrewState();
    const baseHours = Math.max(0.5, 5.0 - ((State.labCrew.rep || 0) * 0.035) - ((State.labCrew.skills.speed || 0) * 0.45));
    return Math.max(1800, Math.round(baseHours * 3600));
}

/**
 * Функция `getDetectionRiskPct` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getDetectionRiskPct() {
    ensureLabCrewState();
    return Math.max(5, Math.min(75, Math.round(55 - (State.labCrew.rep || 0) * 0.35 - (State.labCrew.skills.stealth || 0) * 6)));
}

/**
 * Функция `formatDurationHMS` (слой `events`).
 * @param {unknown} sec
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function formatDurationHMS(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? (h + 'ч ' + m + 'м') : (m > 0 ? (m + 'м ' + s + 'с') : (s + 'с'));
}

/**
 * Функция `upgradeLabSkill` (слой `events`).
 * @param {unknown} sk
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function upgradeLabSkill(sk) {
    ensureLabCrewState();
    if ((State.labCrew.labPoints || 0) < 1) return showToast('Нет очков лаборатории');
    if ((State.labCrew.skills[sk] || 0) >= 5) return showToast('Максимум 5/5');
    State.labCrew.labPoints -= 1;
    State.labCrew.skills[sk] = (State.labCrew.skills[sk] || 0) + 1;
    saveState(); renderLabScreen();
    showToast('Улучшено! Очков осталось: ' + State.labCrew.labPoints);
}

/**
 * Функция `craftMutagenSerum` (слой `events`).
 * @param {unknown} mutId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function craftMutagenSerum(mutId) {
    const m = (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).find(x => x.id === mutId);
    if (!m) return;
    for (const [k, need] of Object.entries(m.cost)) if (countItem(k) < need) return showToast('Недостаточно компонентов');
    if (State.user.energy < m.energy) return showToast('Мало энергии');
    State.user.energy -= m.energy;
    for (const [k, need] of Object.entries(m.cost)) removeItem(k, need);
    addItem(m.serumId, 1); addXp(m.xp);
    ensureLabCrewState(); State.labCrew.labPoints += 1;
    if (typeof addRankPoints === 'function') addRankPoints(m.rp);
    saveState(); updateAllUI(); renderLabScreen();
    showToast('Создано: ' + m.name + ' (+1 очко лаб.)');
}

/**
 * Функция `acceptArrivedVolunteer` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function acceptArrivedVolunteer() {
    ensureLabCrewState();
    const app = State.labCrew.pendingApp;
    if (!app || Date.now() < app.readyAt) return;
    const gender = Math.random() < 0.5 ? 'm' : 'f';
    const rawNames = typeof RANDOM_VOLUNTEER_NAMES !== 'undefined' ? RANDOM_VOLUNTEER_NAMES : [{ name: 'Арен', gender: 'm' }, { name: 'Лира', gender: 'f' }];
    const filtered = rawNames.filter(x => { const g = typeof x === 'string' ? 'u' : (x.gender || 'u'); return g === gender || g === 'u'; }).map(x => typeof x === 'string' ? x : x.name);
    const names = filtered.length ? filtered : (gender === 'f' ? ['Лира', 'Мира', 'Нора'] : ['Арен', 'Кайрен', 'Торн']);
    const surnames = typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined' ? RANDOM_VOLUNTEER_SURNAMES : ['Вейн', 'Сорен', 'Эшвуд', 'Кроу', 'Фрост'];
    const pool = typeof VOLUNTEER_PROFILES !== 'undefined' ? VOLUNTEER_PROFILES : [{ role: 'Доброволец', story: 'Прибыл по контракту.' }];
    const usedNames = new Set(State.labCrew.members.map(m => m.name));
    let rName = '';
    for (let i = 0; i < 60; i++) {
        const cand = names[Math.floor(Math.random() * names.length)] + ' ' + surnames[Math.floor(Math.random() * surnames.length)];
        if (!usedNames.has(cand)) { rName = cand; break; }
    }
    if (!rName) rName = names[Math.floor(Math.random() * names.length)] + ' ' + surnames[Math.floor(Math.random() * surnames.length)];
    const rProf = pool[Math.floor(Math.random() * pool.length)];
    const tKeys = Object.keys(LAB_TENDENCIES).filter(k => !LAB_TENDENCIES[k].reqGene);

    const rec = typeof rollRecruitProfile === 'function' ? rollRecruitProfile() : { archetype: rProf.role, rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'), stats: { int: 2, str: 2, will: 2, loyal: 3 }, story: rProf.story, genome: null };
    State.labCrew.members.push({
        id: 'vol_' + Date.now(), name: rName, gender: gender, age: 19 + Math.floor(Math.random() * 16), role: rec.archetype, rank: rec.rank,
        stats: rec.stats, genome: rec.genome || (typeof generateInitialGenome === 'function' ? generateInitialGenome(rec.rank || 'C') : null), story: rec.story,
        form: 'Человек [' + rec.rank + ']', formTag: 'РАНГ ' + rec.rank, mutated: false, serumTier: 0,
        level: 1, hunger: 100, mind: 65, instinct: 35, mood: '😊',
        trainStage: 0, tendency: tKeys[Math.floor(Math.random() * tKeys.length)], affinityJob: tKeys[Math.floor(Math.random() * tKeys.length)], hobby: LAB_HOBBIES_POOL[Math.floor(Math.random() * LAB_HOBBIES_POOL.length)].id, tendencyLvl: 1, autoActive: true, loreChapter: 1
    });
    State.labCrew.pendingApp = null; State.labCrew.rep += 3;
    saveState(); renderLabScreen();
    showToast('Прибыл новый доброволец: ' + rName);
}

/**
 * Функция `applySerumToMember` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} mutId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function applySerumToMember(memberId, mutId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    const mut = (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).find(x => x.id === mutId);
    if (!mem || !mut) return;
    if (countItem(mut.serumId) < 1) return showToast('Нет нужной сыворотки');
    if (State.user.energy < 5) return showToast('Нужно 5 энергии');
    State.user.energy -= 5; removeItem(mut.serumId, 1);

    const tierMap = { mut_beast: 1, mut_polymer: 2, mut_revenant: 3 };
    const gene = typeof rollCosmeticGene === 'function' ? rollCosmeticGene() : { id: 'none', name: 'Чистый геном', bonus: '', penalty: '', color: '#8c8c8c', dropMult: 1, hungerMult: 1, bioMult: 1 };
    mem.mutated = true; mem.serumTier = tierMap[mut.id] || 1; mem.gene = gene;
    mem.form = mut.formTitle; mem.formTag = mut.formTag;
    mem.story += ' ' + mut.loreResult; mem.loreChapter = 2;
    State.labCrew.labPoints += 2; State.labCrew.rep += 5; addXp(35);
    saveState(); updateAllUI(); renderLabScreen();
    showToast(mem.name + ' стал: ' + mut.formTitle + ' (' + gene.name + ')!');
}

/**
 * Функция `setMemberJob` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} jobKey
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function setMemberJob(memberId, jobKey) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    const stage = getNicheLifeStage(mem.age);
    if (!stage.canWork) {
        return showToast('Ребёнок (' + (mem.age || 0) + ' л.) не может работать — дождитесь 12 лет');
    }
    const jobCfg = LAB_TENDENCIES[jobKey];
    if (stage.onlyLightWork && jobCfg && (jobCfg.outdoor || jobKey === 'miner' || jobKey === 'guard')) {
        return showToast('Подростку доступны только лёгкие работы (Собиратель или Садовник)');
    }
    if (!mem || !LAB_TENDENCIES[jobKey]) return;
    const reqG = LAB_TENDENCIES[jobKey].reqGene;
    if (reqG && (!mem.gene || mem.gene.id !== reqG)) return showToast('Для этой работы нужен особый ген!');
    mem.tendency = jobKey; saveState(); renderLabScreen();
    showToast(mem.name + ' назначен на работу: ' + LAB_TENDENCIES[jobKey].name);
}

/**
 * Функция `trainMemberMind` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function trainMemberMind(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.mutated || State.user.energy < 5) return showToast('Нужно 5 энергии');
    State.user.energy -= 5;
    mem.mind = Math.min(100, (mem.mind || 50) + 15);
    mem.instinct = Math.max(0, (mem.instinct || 50) - 8);
    saveState(); updateAllUI(); renderLabScreen();
    showToast(mem.name + ': Разум укреплён (' + mem.mind + '%)');
}

/**
 * Функция `feedLabMember` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function feedLabMember(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    if ((mem.hunger || 0) >= 100) return showToast('Подопечный уже сыт');
    if (Object.keys(ITEMS).some(id => getFoodSatiety(id) > 0 && countItem(id) > 0)) {
        pendingFeedMemberId = memberId;
        switchScreen('screen-inventory');
        if (typeof renderInventory === 'function') renderInventory();
        return;
    }
    if ((State.user.coins || 0) >= 15) { showToast('Еды нет — купите в Магазине!'); if (typeof openShopSheet === 'function') openShopSheet(); }
    else if ((State.user.energy || 0) >= 5) { showToast('Нет монет — добудьте еду в экспедиции!'); if (typeof openMapScreen === 'function') openMapScreen(); }
    else showToast('Нет еды, монет и энергии!');
}

/**
 * Функция `feedMemberWithItem` (слой `events`).
 * @param {unknown} itemId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function feedMemberWithItem(itemId) {
    const sat = getFoodSatiety(itemId);
    if (!pendingFeedMemberId || sat <= 0 || countItem(itemId) < 1) return false;
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === pendingFeedMemberId);
    pendingFeedMemberId = null;
    if (!mem) return false;
    removeItem(itemId, 1);
    mem.hunger = Math.min(100, (mem.hunger || 0) + sat);
    const _speedNote = typeof applyFoodGeneticEffect === 'function' ? applyFoodGeneticEffect(mem, itemId) : '';
    const _floraNote = typeof absorbFoodFlora === 'function' ? absorbFoodFlora(mem, itemId) : '';
    if (_floraNote) pushLabReport(mem.name + ': ' + _floraNote);
    saveState(); updateAllUI(); showToast(mem.name + ' покормлен!');
    switchScreen('screen-lab');
    return true;
}

/**
 * Функция `getMemberTrainCost` (слой `events`).
 * @param {unknown} mem
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getMemberTrainCost(mem) {
    const lvl = mem.level || 1;
    return { item_sage: lvl * 2, item_potion: Math.max(1, Math.floor(lvl / 2)) };
}

/**
 * Функция `trainMemberTendency` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function trainMemberTendency(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.mutated) return;
    const cost = getMemberTrainCost(mem);
    for (const [k, need] of Object.entries(cost)) if (countItem(k) < need) return showToast('Не хватает ресурсов');
    for (const [k, need] of Object.entries(cost)) removeItem(k, need);
    mem.tendencyLvl = (mem.tendencyLvl || 1) + 1; mem.level = (mem.level || 1) + 1;
    saveState(); renderLabScreen(); showToast(mem.name + ' обучен до Ур.' + mem.level + '!');
}

/**
 * Функция `toggleMemberAuto` (слой `events`).
 * @param {unknown} memberId
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function toggleMemberAuto(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    mem.autoActive = !mem.autoActive; saveState(); renderLabScreen();
}

/**
 * Функция `claimLabQuest` (слой `events`).
 * @param {unknown} qid
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function claimLabQuest(qid) {
    ensureLabCrewState();
    const q = (typeof LAB_QUESTS_LIST !== 'undefined' ? LAB_QUESTS_LIST : []).find(x => x.id === qid);
    if (!q || State.labCrew.labQuests.includes(qid)) return;
    if (q.type === 'item' && countItem(q.target) < q.need) return showToast('Недостаточно предметов');
    if (q.type === 'item') removeItem(q.target, q.need);
    State.labCrew.labQuests.push(qid); State.labCrew.labPoints += q.rewardPts; State.labCrew.rep += q.rewardRep;
    saveState(); renderLabScreen(); showToast('Контракт выполнен!');
}

/**
 * Функция `pickNameByGender` (слой `events`).
 * @param {unknown} gender
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function pickNameByGender(gender) {
    const rawNames = typeof RANDOM_VOLUNTEER_NAMES !== 'undefined' ? RANDOM_VOLUNTEER_NAMES : [];
    const list = rawNames
        .filter(x => { const g = typeof x === 'string' ? 'u' : (x.gender || 'u'); return g === gender || g === 'u'; })
        .map(x => typeof x === 'string' ? x : x.name);
    const fallback = gender === 'f' ? ['Лира', 'Мира', 'Селена', 'Нора'] : ['Кайрен', 'Даррен', 'Торн', 'Арен'];
    const pool = list.length ? list : fallback;
    const surnames = typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined' ? RANDOM_VOLUNTEER_SURNAMES : ['Эшвуд', 'Кроу', 'Фрост', 'Сорен'];
    return pool[Math.floor(Math.random() * pool.length)] + ' ' + surnames[Math.floor(Math.random() * surnames.length)];
}

/**
 * Функция `getAgeStageLabel` (слой `events`).
 * @param {unknown} age
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function getAgeStageLabel(age) {
    const a = typeof age === 'number' ? age : 22;
    if (a < 12) return 'Ребёнок';
    if (a < 18) return 'Подросток';
    if (a <= 55) return 'Взрослый';
    return 'Пожилой';
}

/**
 * Функция `growLabMemberAge` (слой `events`).
 * @param {unknown} memberId
 * @param {unknown} years
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function growLabMemberAge(memberId, years = 3) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    if ((State.user.energy || 0) < 3) return showToast('Нужно 3 энергии для шага роста');
    State.user.energy -= 3;
    mem.age = (typeof mem.age === 'number' ? mem.age : 22) + years;
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast(mem.name + ': возраст теперь ' + mem.age + ' л. (' + getAgeStageLabel(mem.age) + ')');
}

/**
 * Функция `breedLabMembers` (слой `events`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function breedLabMembers() {
    ensureLabCrewState();
    const id1 = document.getElementById('breed-p1')?.value;
    const id2 = document.getElementById('breed-p2')?.value;
    const mut1 = document.getElementById('breed-mut1')?.value || '';
    const mut2 = document.getElementById('breed-mut2')?.value || '';

    if (!id1 || !id2 || id1 === id2) return showToast('Выберите двух разных подопечных');
    const p1 = State.labCrew.members.find(m => m.id === id1);
    const p2 = State.labCrew.members.find(m => m.id === id2);
    if (!p1 || !p2) return;

    if ((p1.gender || 'm') === (p2.gender || 'm')) {
        return showToast('Нужны подопечные разного пола (М и Ж)');
    }

    const father = (p1.gender || 'm') === 'm' ? p1 : p2;
    const mother = (p1.gender || 'm') === 'f' ? p1 : p2;

    const cfg = typeof NICHE_BREED_CONFIG !== 'undefined' ? NICHE_BREED_CONFIG : {};
    const minAge = cfg.minBreedAge ?? 18;
    const maxAge = cfg.maxBreedAge ?? 60;
    const maxF = cfg.maxFemaleLitters ?? 3;
    const maxM = cfg.maxMaleLitters ?? 8;
    const cdMin = cfg.breedCooldownMin ?? 15;

    const a1 = typeof father.age === 'number' ? father.age : 22;
    const a2 = typeof mother.age === 'number' ? mother.age : 22;
    if (a1 < minAge || a2 < minAge) return showToast('Скрещивание доступно с ' + minAge + ' лет');
    if (a1 > maxAge || a2 > maxAge) return showToast('Возраст превышает лимит (' + maxAge + ' лет)');

    const mCount = mother.breedCount || 0;
    const fCount = father.breedCount || 0;
    if (mCount >= maxF) return showToast(mother.name + ' достигла лимита родов (' + mCount + '/' + maxF + ')');
    if (fCount >= maxM) return showToast(father.name + ' достиг лимита скрещиваний (' + fCount + '/' + maxM + ')');

    const now = Date.now();
    if (mother.breedCooldownUntil && now < mother.breedCooldownUntil) {
        const leftMin = Math.ceil((mother.breedCooldownUntil - now) / 60000);
        return showToast(mother.name + ' восстанавливается после родов (' + leftMin + ' мин.)');
    }

    const freeSlots = getMaxLabMembers() - State.labCrew.members.length;
    if (freeSlots < 1) return showToast('Нет свободных мест в отсеке');

    const ptsCost = cfg.labPointsCost ?? 2;
    const engCost = cfg.energyCost ?? 10;
    if ((State.labCrew.labPoints || 0) < ptsCost) return showToast('Нужно очков лаборатории: ' + ptsCost);
    if ((State.user.energy || 0) < engCost) return showToast('Нужно энергии: ' + engCost);

    if (!father.genome && typeof generateInitialGenome === 'function') father.genome = generateInitialGenome(father.rank || 'C');
    if (!mother.genome && typeof generateInitialGenome === 'function') mother.genome = generateInitialGenome(mother.rank || 'C');

    State.labCrew.labPoints -= ptsCost;
    State.user.energy -= engCost;
    mother.breedCount = mCount + 1;
    father.breedCount = fCount + 1;
    if (cdMin > 0) mother.breedCooldownUntil = now + cdMin * 60000;

    const twinsProb = (cfg.twinsChance ?? 15) / 100;
    const isTwins = (freeSlots >= 2) && (Math.random() < twinsProb);
    const babiesCount = isTwins ? 2 : 1;

    const bornNames = [];
    const tKeys = Object.keys(LAB_TENDENCIES).filter(k => !LAB_TENDENCIES[k].reqGene);

    for (let b = 0; b < babiesCount; b++) {
        const childGender = Math.random() < 0.5 ? 'm' : 'f';
        const childName = pickNameByGender(childGender);
        const childGenome = typeof breedGenomesNiche === 'function'
            ? breedGenomesNiche(father.genome, mother.genome, [mut1, mut2])
            : null;

        let bestRankIdx = 0;
        if (childGenome && Array.isArray(childGenome.loci) && typeof GENE_RANKS !== 'undefined') {
            childGenome.loci.forEach(l => {
                const idx = GENE_RANKS.indexOf(l.active);
                if (idx > bestRankIdx) bestRankIdx = idx;
            });
        }
        const childRank = (typeof GENE_RANKS !== 'undefined' ? GENE_RANKS[bestRankIdx] : 'E') || 'E';

        let childDisease = null;
        const disChance = (childGenome && childGenome.weakImmunity)
            ? ((cfg.sameImmDiseaseChance ?? 65) / 100)
            : ((cfg.baseDiseaseChance ?? 5) / 100);
        if (Math.random() < disChance && typeof LAB_DISEASES_POOL !== 'undefined' && LAB_DISEASES_POOL.length) {
            childDisease = LAB_DISEASES_POOL[Math.floor(Math.random() * LAB_DISEASES_POOL.length)].id;
        }
        const disObj = childDisease && typeof getDiseaseObj === 'function' ? getDiseaseObj(childDisease) : null;

        State.labCrew.members.push({
            id: 'vol_' + Date.now() + '_' + b,
            name: childName,
            gender: childGender,
            age: 0,
            breedCount: 0,
            disease: childDisease,
                gutFlora: mother.gutFlora ? Object.fromEntries(Object.entries(mother.gutFlora).map(([k, v]) => [k, Math.floor(v * 0.5)])) : {},
            fatherId: father.id,
                fatherName: father.name,
                motherId: mother.id,
                motherName: mother.name,
                generation: Math.max(father.generation || 1, mother.generation || 1) + 1,
                dominantParent: childGenome?.dominantParent || 'equal',
                speedBoostPct: typeof rollRandomSpeedBoostPct === 'function' ? rollRandomSpeedBoostPct(20, 200) : 50,
                role: isTwins ? 'Двойняшка (Пок. ' + (Math.max(father.generation || 1, mother.generation || 1) + 1) + ')' : 'Потомок (Пок. ' + (Math.max(father.generation || 1, mother.generation || 1) + 1) + ')',
            rank: childRank,
            stats: {
                int: Math.round(((father.stats?.int || 2) + (mother.stats?.int || 2)) / 2) + 1,
                str: Math.round(((father.stats?.str || 2) + (mother.stats?.str || 2)) / 2) + 1,
                will: Math.round(((father.stats?.will || 2) + (mother.stats?.will || 2)) / 2) + 1,
                loyal: 5
            },
            genome: childGenome,
            story: 'Родители: ' + father.name + ' и ' + mother.name + '.' + (disObj ? ' Болезнь: ' + disObj.name + '.' : ''),
            form: (father.mutated && mother.mutated && father.form !== mother.form)
                    ? ('Гибрид: ' + father.form.split(' ')[0] + '-' + mother.form.split(' ')[0] + ' [' + childRank + ']')
                    : ((childGenome?.dominantParent === 'father' && father.mutated)
                        ? (father.form + ' (Насл. отца)')
                        : ((childGenome?.dominantParent === 'mother' && mother.mutated)
                            ? (mother.form + ' (Насл. матери)')
                            : ('Гибрид [' + childRank + ']'))),
            formTag: 'РАНГ ' + childRank,
            mutated: !!(father.mutated || mother.mutated),
            serumTier: Math.max(father.serumTier || 0, mother.serumTier || 0),
            level: 1, hunger: 100, mind: 70, instinct: 40, mood: disObj ? 'Болен' : 'Норма',
            trainStage: 0,
            tendency: tKeys[Math.floor(Math.random() * tKeys.length)],
            affinityJob: (childGenome?.dominantParent === 'father')
                    ? (father.affinityJob || father.tendency || 'gatherer')
                    : ((childGenome?.dominantParent === 'mother')
                        ? (mother.affinityJob || mother.tendency || 'gatherer')
                        : (Math.random() < 0.5 ? (father.affinityJob || 'gatherer') : (mother.affinityJob || 'gatherer'))),
            hobby: Math.random() < 0.5 ? (father.hobby || 'reading') : (mother.hobby || 'botany'),
            tendencyLvl: 1, autoActive: true, loreChapter: 1
        });
        bornNames.push(childName + ' [' + (childGender === 'f' ? 'Ж' : 'М') + ']');
    }

    const baseDna = (typeof NICHE_BREED_CONFIG !== 'undefined' && typeof NICHE_BREED_CONFIG.dnaGain === 'number') ? NICHE_BREED_CONFIG.dnaGain : 2;
    const dnaGain = isTwins ? baseDna * 2 : baseDna;
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + dnaGain;
    pushLabReport((isTwins ? 'Двойняшки: ' : 'Потомок: ') + bornNames.join(' и ') + ' (+' + dnaGain + ' ДНК)');
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast((isTwins ? 'Родились двойняшки: ' : 'Выведен потомок: ') + bornNames.join(' и ') + ' · +' + dnaGain + ' Очков ДНК!');
}
