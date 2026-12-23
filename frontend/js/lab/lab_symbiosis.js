let pendingToolMemberId = null;

/**
 * Функция `startGiveToolFromLab`.
 * @param {any} memberId
 * @returns {any}
 */
function startGiveToolFromLab(memberId) {
    pendingToolMemberId = memberId;
    if (typeof switchScreen === 'function') switchScreen('screen-inventory');
    if (typeof renderInventory === 'function') renderInventory();
    const mem = (State.labCrew?.members || []).find(m => m.id === memberId);
    showToast('Выберите инструмент для: ' + (mem ? mem.name : 'подопечного'));
}

/**
 * Функция `cancelPendingTool`.
 * @returns {any}
 */
function cancelPendingTool() {
    pendingToolMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `giveToolFromInventory`.
 * @param {any} itemId
 * @returns {any}
 */
function giveToolFromInventory(itemId) {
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
 * Функция `rollLocationGatherDrops`.
 * @param {any} mem
 * @returns {any}
 */
function rollLocationGatherDrops(mem) {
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
 * Функция `getMemberToolBuffPct`.
 * @param {any} mem
 * @returns {any}
 */
function getMemberToolBuffPct(mem) {
    if (!mem || !mem.equippedTool || !ITEMS[mem.equippedTool]) return 0;
    const it = ITEMS[mem.equippedTool];
    const rankBonus = { F: 20, E: 25, D: 35, C: 45, B: 60, A: 80, S: 100 };
    return rankBonus[(it.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase()] || 25;
}

/**
 * Функция `equipMemberTool`.
 * @param {any} memberId
 * @param {any} itemId
 * @returns {any}
 */
function equipMemberTool(memberId, itemId) {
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
 * Функция `unequipMemberTool`.
 * @param {any} memberId
 * @returns {any}
 */
function unequipMemberTool(memberId) {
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
 * Функция `setMemberGatherLocation`.
 * @param {any} memberId
 * @param {any} locId
 * @returns {any}
 */
function setMemberGatherLocation(memberId, locId) {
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
 * Возвращает гены, содержащиеся в съедобном предмете (как в Wobbledogs)
 */
function getItemFoodGenes(itemId) {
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
 * Поглощение генов из съеденного объекта (накопление флоры желудка до 100% -> встраивание гена)
 */
function absorbFoodFlora(mem, foodItemId) {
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

const CHILD_CHARACTERS_POOL = [
    { id: 'curious',   name: 'Любознательный', desc: '+2 к Интеллекту при взрослении' },
    { id: 'resilient', name: 'Выносливый',     desc: '+2 к Силе и сниженный расход сытости' },
    { id: 'calm',      name: 'Спокойный',      desc: '+2 к Воле и устойчивость к стрессу' },
    { id: 'devoted',   name: 'Преданный',      desc: '+2 к Лояльности и бонус в команде' }
];

/**
 * Направление и обучение ребёнка (до 12 лет формирует характер и единственную тягу к работе)
 */
function guideChildDevelopment(memberId, targetJobKey, targetCharId) {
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
 * Применяет эффект еды к подопечному (влияет на гены и даёт случайное ускорение работы до 200%)
 */
function applyFoodGeneticEffect(mem, foodItemId) {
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

const LAB_DISEASES_POOL = [
    { id: 'dis_fever',    name: 'Генетическая лихорадка', penaltyDesc: '-30% к скорости работы', cureItemId: 'med_tonic' },
    { id: 'dis_weakness', name: 'Хрупкость суставов',     penaltyDesc: '-40% к объёму добычи',   cureItemId: 'med_salve' },
    { id: 'dis_hunger',   name: 'Метаболический сбой',    penaltyDesc: '+50% к расходу сытости', cureItemId: 'med_stim' },
    { id: 'dis_apathy',   name: 'Врождённая апатия',      penaltyDesc: 'Блокирует обучение речи', cureItemId: 'med_tonic' }
];

/**
 * Функция `getDiseaseObj`.
 * @param {any} disId
 * @returns {any}
 */
function getDiseaseObj(disId) {
    if (!disId) return null;
    return LAB_DISEASES_POOL.find(d => d.id === disId) || { id: disId, name: disId, penaltyDesc: 'Ослабление организма', cureItemId: 'med_tonic' };
}

/**
 * Функция `cureLabMemberDisease`.
 * @param {any} memberId
 * @returns {any}
 */
function cureLabMemberDisease(memberId) {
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

const LAB_HOBBIES_POOL = [
    { id: 'reading',    name: 'Чтение архивов',    bonusDesc: '+2 к Интеллекту (ускоряет исследования)' },
    { id: 'sparring',   name: 'Силовые тренировки', bonusDesc: '+2 к Силе (+30% к объёму добычи)' },
    { id: 'botany',     name: 'Уход за ростками',  bonusDesc: '+25% к урожаю в Огороде' },
    { id: 'meditation', name: 'Самоконтроль',      bonusDesc: '-20% к скорости голодания' },
    { id: 'tinkering',  name: 'Сборка механизмов', bonusDesc: '+15% к добыче руды и кристаллов' }
];

/**
 * Функция `getNicheLifeStage`.
 * @param {any} age
 * @returns {any}
 */
function getNicheLifeStage(age) {
    const a = typeof age === 'number' ? age : 22;
    if (a < 12) return { id: 'child', title: 'Ребёнок',   canWork: false, onlyLightWork: false, canBreed: false, nextAge: 12 };
    if (a < 18) return { id: 'teen',  title: 'Подросток', canWork: true,  onlyLightWork: true,  canBreed: false, nextAge: 18 };
    if (a <= 55) return { id: 'adult', title: 'Взрослый',  canWork: true,  onlyLightWork: false, canBreed: true,  nextAge: 56 };
    return             { id: 'elder', title: 'Пожилой',   canWork: true,  onlyLightWork: false, canBreed: false, nextAge: null };
}

/**
 * Функция `getHobbyObj`.
 * @param {any} hobbyId
 * @returns {any}
 */
function getHobbyObj(hobbyId) {
    return LAB_HOBBIES_POOL.find(h => h.id === hobbyId) || LAB_HOBBIES_POOL[0];
}

/**
 * Функция `pushLabReport`.
 * @param {any} text
 * @returns {any}
 */
function pushLabReport(text) {
    ensureLabCrewState();
    if (!Array.isArray(State.labCrew.workLog)) State.labCrew.workLog = [];
    const now = new Date();
    const tm = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    State.labCrew.workLog.unshift('[' + tm + '] ' + text);
    if (State.labCrew.workLog.length > 25) State.labCrew.workLog.length = 25;
}

const LAB_TENDENCIES = {
    miner: { name: 'Шахтёр', desc: 'Добывает железную руду и каменный уголь' },
    gatherer: { name: 'Собиратель (Поход по локациям)', desc: 'Ходит по выбранной локации карты и приносит её ресурсы', outdoor: true },
    garden: { name: 'Садовник', desc: 'Сажает семена и собирает урожай в огороде' },
    guard: { name: 'Охрана отсека', desc: 'Снижает риск раскрытия лаборатории и приносит монеты', outdoor: false },
    gem_miner: { name: 'Глубинный рудокоп [S-Ген]', desc: 'Добывает редкие кристаллы и ГЕМЫ в глубинных жилах', reqGene: 'prismatic', outdoor: true, drops: [{ id: 'item_ore', chance: 70, min: 2, max: 4 }, { id: 'chem_catalyst', chance: 25, min: 1, max: 1 }] }
};

const BASE_FOODS = { item_ration: 50, item_meat: 35 };
let pendingFeedMemberId = null;

/**
 * Функция `getFoodSatiety`.
 * @param {any} itemId
 * @returns {any}
 */
function getFoodSatiety(itemId) {
    const it = ITEMS[itemId];
    if (!it) return 0;
    if (BASE_FOODS[itemId]) return BASE_FOODS[itemId];
    if (it.edible || it.tag === 'ЕДА') return Number(it.satiety) || 30;
    return 0;
}

/**
 * Функция `cancelPendingFeeding`.
 * @returns {any}
 */
function cancelPendingFeeding() {
    pendingFeedMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

/**
 * Функция `ensureLabCrewState`.
 * @returns {any}
 */
function ensureLabCrewState() {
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
 * Функция `getMaxLabMembers`.
 * @returns {any}
 */
function getMaxLabMembers() { ensureLabCrewState(); return 2 + (State.labCrew.skills.capacity || 0); }

/**
 * Функция `getSearchDurationSec`.
 * @returns {any}
 */
function getSearchDurationSec() {
    ensureLabCrewState();
    const baseHours = Math.max(0.5, 5.0 - ((State.labCrew.rep || 0) * 0.035) - ((State.labCrew.skills.speed || 0) * 0.45));
    return Math.max(1800, Math.round(baseHours * 3600));
}

/**
 * Функция `getDetectionRiskPct`.
 * @returns {any}
 */
function getDetectionRiskPct() {
    ensureLabCrewState();
    return Math.max(5, Math.min(75, Math.round(55 - (State.labCrew.rep || 0) * 0.35 - (State.labCrew.skills.stealth || 0) * 6)));
}

/**
 * Функция `formatDurationHMS`.
 * @param {any} sec
 * @returns {any}
 */
function formatDurationHMS(sec) {
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h > 0 ? (h + 'ч ' + m + 'м') : (m > 0 ? (m + 'м ' + s + 'с') : (s + 'с'));
}

/**
 * Функция `upgradeLabSkill`.
 * @param {any} sk
 * @returns {any}
 */
function upgradeLabSkill(sk) {
    ensureLabCrewState();
    if ((State.labCrew.labPoints || 0) < 1) return showToast('Нет очков лаборатории');
    if ((State.labCrew.skills[sk] || 0) >= 5) return showToast('Максимум 5/5');
    State.labCrew.labPoints -= 1;
    State.labCrew.skills[sk] = (State.labCrew.skills[sk] || 0) + 1;
    saveState(); renderLabScreen();
    showToast('Улучшено! Очков осталось: ' + State.labCrew.labPoints);
}

/**
 * Функция `craftMutagenSerum`.
 * @param {any} mutId
 * @returns {any}
 */
function craftMutagenSerum(mutId) {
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
 * Функция `submitVolunteerRequest`.
 * @param {any} fastMode
 * @returns {any}
 */
function submitVolunteerRequest(fastMode = false) {
    ensureLabCrewState();
    if (State.labCrew.pendingApp) return showToast('Поиск уже запущен');
    if (State.labCrew.members.length >= getMaxLabMembers()) return showToast('Нет свободных мест');
    const cost = fastMode ? 80 : 40;
    if ((State.user.coins || 0) < cost) return showToast('Нужно ' + cost + ' монет');
    State.user.coins -= cost;

    const risk = fastMode ? 50 : getDetectionRiskPct();
    if (Math.random() * 100 < risk) {
        const loss = Math.min(State.labCrew.rep, fastMode ? 6 : 4);
        State.labCrew.rep = Math.max(0, State.labCrew.rep - loss);
        saveState(); updateAllUI(); renderLabScreen();
        return showToast('Провал! Нас заметили дозорные: -' + loss + ' rep');
    }
    const dur = fastMode ? 1800 : getSearchDurationSec();
    State.labCrew.rep += 2;
    State.labCrew.pendingApp = { readyAt: Date.now() + dur * 1000, fast: fastMode };
    saveState(); updateAllUI(); renderLabScreen();
    showToast('Скрытый поиск запущен (' + formatDurationHMS(dur) + ')');
}

/**
 * Функция `acceptArrivedVolunteer`.
 * @returns {any}
 */
function acceptArrivedVolunteer() {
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
 * Функция `applySerumToMember`.
 * @param {any} memberId
 * @param {any} mutId
 * @returns {any}
 */
function applySerumToMember(memberId, mutId) {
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
 * Функция `setMemberJob`.
 * @param {any} memberId
 * @param {any} jobKey
 * @returns {any}
 */
function setMemberJob(memberId, jobKey) {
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
 * Функция `trainMemberMind`.
 * @param {any} memberId
 * @returns {any}
 */
function trainMemberMind(memberId) {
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
 * Функция `feedLabMember`.
 * @param {any} memberId
 * @returns {any}
 */
function feedLabMember(memberId) {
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
 * Функция `feedMemberWithItem`.
 * @param {any} itemId
 * @returns {any}
 */
function feedMemberWithItem(itemId) {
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
 * Функция `getMemberTrainCost`.
 * @param {any} mem
 * @returns {any}
 */
function getMemberTrainCost(mem) {
    const lvl = mem.level || 1;
    return { item_sage: lvl * 2, item_potion: Math.max(1, Math.floor(lvl / 2)) };
}

/**
 * Функция `trainMemberTendency`.
 * @param {any} memberId
 * @returns {any}
 */
function trainMemberTendency(memberId) {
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
 * Функция `toggleMemberAuto`.
 * @param {any} memberId
 * @returns {any}
 */
function toggleMemberAuto(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem) return;
    mem.autoActive = !mem.autoActive; saveState(); renderLabScreen();
}

/**
 * Функция `claimLabQuest`.
 * @param {any} qid
 * @returns {any}
 */
function claimLabQuest(qid) {
    ensureLabCrewState();
    const q = (typeof LAB_QUESTS_LIST !== 'undefined' ? LAB_QUESTS_LIST : []).find(x => x.id === qid);
    if (!q || State.labCrew.labQuests.includes(qid)) return;
    if (q.type === 'item' && countItem(q.target) < q.need) return showToast('Недостаточно предметов');
    if (q.type === 'item') removeItem(q.target, q.need);
    State.labCrew.labQuests.push(qid); State.labCrew.labPoints += q.rewardPts; State.labCrew.rep += q.rewardRep;
    saveState(); renderLabScreen(); showToast('Контракт выполнен!');
}

setInterval(() => {
    if (!State.labCrew || !Array.isArray(State.labCrew.members)) return;
    let changed = false; const now = Date.now();
    State.labCrew.members.forEach(mem => {
        if (!mem.mutated || mem.autoActive === false) return;
        if (typeof mem.hunger !== 'number') mem.hunger = 100;
        if (mem.hunger <= 0) return;
        const gJobBonus = typeof getMemberGeneJobBonuses === 'function'
            ? getMemberGeneJobBonuses(mem)
            : { dropMult: 1.0, chanceBonus: 0, hungerSavePct: 0, doubleTickChance: 0, xpMult: 1.0 };
        const hungerLoss = Math.max(0.4, 2 * (1 - (gJobBonus.hungerSavePct || 0) / 100));
        mem.hunger = Math.max(0, +(mem.hunger - hungerLoss).toFixed(1));
        const cycles = (Math.random() * 100 < (gJobBonus.doubleTickChance || 0)) ? 2 : 1;
        const pwr = Math.max(1, Math.round((mem.tendencyLvl || 1) * (mem.serumTier || 1) * cycles * (gJobBonus.xpMult || 1)));
        if (mem.gene && mem.gene.gemGene && Math.random() < 0.08) { State.user.gems = (State.user.gems || 0) + 1; changed = true; }
        const rObj = LAB_TENDENCIES[mem.tendency];
        const isOut = rObj && (rObj.outdoor || ['miner', 'gatherer', 'gem_miner'].includes(mem.tendency));
        if (isOut) {
            State.labCrew.outdoorRisk = Math.min(100, (State.labCrew.outdoorRisk || 0) + 4);
            if (State.labCrew.outdoorRisk >= 100) {
                State.labCrew.outdoorRisk = 0;
                const repLoss = Math.min(State.labCrew.rep || 0, 5);
                State.labCrew.rep = Math.max(0, (State.labCrew.rep || 0) - repLoss);
                pushLabReport('ТРЕВОГА! Мутантов заметили на улице (-' + repLoss + ' rep)');
            }
            changed = true;
        }
        if (mem.tendency === 'guard') {
            addXp(pwr); State.user.coins = (State.user.coins || 0) + pwr; changed = true;
        } else if (mem.tendency === 'garden' && Array.isArray(State.garden)) {
            State.garden.forEach((slot, idx) => {
                const reqLvl = (typeof GARDEN_UNLOCK_LEVELS !== 'undefined' && GARDEN_UNLOCK_LEVELS[idx]) || 1;
                if ((State.user.level || 1) < reqLvl) return;
                if (slot.plantId && now >= slot.readyAt) {
                    const pl = (typeof GARDEN_PLANTS !== 'undefined' ? GARDEN_PLANTS : []).find(x => x.id === slot.plantId);
                    if (pl) { addItem(pl.crop, pl.count || 1); addXp(pl.xp || 5); }
                    slot.plantId = null; slot.readyAt = 0; changed = true;
                } else if (!slot.plantId && Array.isArray(GARDEN_PLANTS)) {
                    const seed = GARDEN_PLANTS.find(pl => countItem(pl.seed) > 0);
                    if (seed) { removeItem(seed.seed, 1); slot.plantId = seed.id; slot.readyAt = now + seed.sec * 1000; changed = true; }
                }
            });
            if (changed && typeof renderGarden === 'function' && currentScreen === 'screen-main') renderGarden();
        } else {
            const roleObj = LAB_TENDENCIES[mem.tendency];
            const defaultByJob = {
                miner: [{ id: 'item_ore', chance: 75, min: 1, max: 3 }, { id: 'item_coal', chance: 45, min: 1, max: 2 }],
                gatherer: [{ id: 'item_mint', chance: 75, min: 1, max: 3 }, { id: 'item_sage', chance: 45, min: 1, max: 2 }]
            };
            const customDrops = (roleObj && Array.isArray(roleObj.drops) && roleObj.drops.length) ? roleObj.drops : (defaultByJob[mem.tendency] || [{ id: 'item_mint', chance: 65, min: 1, max: 2 }]);
            const gMult = ((mem.gene && mem.gene.dropMult) || 1) * (gJobBonus.dropMult || 1) * cycles;
            customDrops.forEach(d => {
                const effChance = Math.min(100, (d.chance || 50) + (gJobBonus.chanceBonus || 0));
                if (Math.random() * 100 < effChance) {
                    const qty = typeof rollWeightedQuantity === 'function' ? rollWeightedQuantity(d.min, d.max, effChance) : d.min;
                    const finalQ = Math.max(1, Math.round(qty * gMult));
                    addItem(d.id, finalQ);
                    pushLabReport(mem.name + ' принёс: ' + ((ITEMS[d.id] && ITEMS[d.id].name) || d.id) + ' x' + finalQ + (cycles > 1 ? ' (2x цикл!)' : ''));
                    changed = true;
                }
            });
        }
    });
    if (changed) { saveState(); if (typeof updateAllUI === 'function') updateAllUI(); }
}, 20000);


/**
 * Функция `pickNameByGender`.
 * @param {any} gender
 * @returns {any}
 */
function pickNameByGender(gender) {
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
 * Функция `getAgeStageLabel`.
 * @param {any} age
 * @returns {any}
 */
function getAgeStageLabel(age) {
    const a = typeof age === 'number' ? age : 22;
    if (a < 12) return 'Ребёнок';
    if (a < 18) return 'Подросток';
    if (a <= 55) return 'Взрослый';
    return 'Пожилой';
}

/**
 * Функция `growLabMemberAge`.
 * @param {any} memberId
 * @param {any} years
 * @returns {any}
 */
function growLabMemberAge(memberId, years = 3) {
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
 * Функция `breedLabMembers`.
 * @returns {any}
 */
function breedLabMembers() {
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

/**
 * Функция `renderNicheBreedingCardHtml`.
 * @returns {any}
 */
function renderNicheBreedingCardHtml() {
    ensureLabCrewState();
    const members = State.labCrew.members || [];
    const cfg = typeof NICHE_BREED_CONFIG !== 'undefined' ? NICHE_BREED_CONFIG : {};
    const maxF = cfg.maxFemaleLitters ?? 3;
    const maxM = cfg.maxMaleLitters ?? 8;
    const now = Date.now();

    const males = members.filter(m => (m.gender || 'm') === 'm');
    const females = members.filter(m => (m.gender || 'm') === 'f');
    const loci = typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : [];

    const mOpts = males.map(m => '<option value="' + esc(m.id) + '">' + esc(m.name) + ' [М · ' + (typeof m.age === 'number' ? m.age : 22) + 'л · ' + (m.breedCount || 0) + '/' + maxM + ']</option>').join('');
    const fOpts = females.map(m => {
        const cdLeft = (m.breedCooldownUntil && now < m.breedCooldownUntil) ? (' · отдых ' + Math.ceil((m.breedCooldownUntil - now) / 60000) + 'м') : '';
        return '<option value="' + esc(m.id) + '">' + esc(m.name) + ' [Ж · ' + (typeof m.age === 'number' ? m.age : 22) + 'л · Роды:' + (m.breedCount || 0) + '/' + maxF + cdLeft + ']</option>';
    }).join('');

    const mutOpts = '<option value="">-- Целевой признак (от родителей) --</option>' +
        loci.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + ' (' + esc(l.stat) + ')</option>').join('');

    return '<div class="craft-card" style="width:100%;box-sizing:border-box;border:1px solid var(--accent);margin-top:10px;">' +
        '<div class="craft-header" style="margin-bottom:6px;"><div class="craft-title"><div class="craft-icon">ДНК</div><div><h3>Камера скрещивания</h3><p>Лимит родов Ж: ' + maxF + ' · Отдых: ' + (cfg.breedCooldownMin ?? 15) + ' мин · Двойня: ' + (cfg.twinsChance ?? 15) + '%</p></div></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;width:100%;">' +
            '<select id="breed-p1" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;"><option value="">-- Отец (М) --</option>' + mOpts + '</select>' +
            '<select id="breed-p2" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;"><option value="">-- Мать (Ж) --</option>' + fOpts + '</select>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;width:100%;">' +
            '<select id="breed-mut1" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' + mutOpts + '</select>' +
            '<select id="breed-mut2" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' + mutOpts + '</select>' +
        '</div>' +
        '<button type="button" class="btn-craft active" style="width:100%;margin-top:0;" onclick="breedLabMembers()">Запустить скрещивание (-' + (cfg.labPointsCost ?? 2) + ' очк. лаб., -' + (cfg.energyCost ?? 10) + ' эн.)</button>' +
    '</div>';
}
