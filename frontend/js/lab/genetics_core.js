/**
 * Функция `getOrderedRanksList`.
 * @returns {any}
 */
function getOrderedRanksList() {
    if (typeof window !== 'undefined' && Array.isArray(window.RANKS_LIST) && window.RANKS_LIST.length) {
        return [...window.RANKS_LIST]
            .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0))
            .map(r => r.id);
    }
    return typeof GENE_RANKS !== 'undefined' ? GENE_RANKS : ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
}

/**
 * Функция `getLowestGameRank`.
 * @returns {any}
 */
function getLowestGameRank() {
    const list = getOrderedRanksList();
    return list[0] || 'F';
}

/**
 * Функция `getHighestGameRank`.
 * @returns {any}
 */
function getHighestGameRank() {
    const list = getOrderedRanksList();
    return list[list.length - 1] || 'S';
}

const GENE_RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const GENE_RANK_META = {
    F: { color: '#8c8c8c', chance: 40, bonus: 0.5 },
    E: { color: '#10b981', chance: 25, bonus: 1.0 },
    D: { color: '#3b82f6', chance: 15, bonus: 2.0 },
    C: { color: '#a855f7', chance: 10, bonus: 3.0 },
    B: { color: '#f97316', chance: 6,  bonus: 5.0 },
    A: { color: '#ef4444', chance: 3,  bonus: 8.0 },
    S: { color: '#eab308', chance: 1,  bonus: 12.0 }
};

const GENE_TYPES_POOL = [
    { id: 'instinct', name: 'Инстинкт', effect: 'drop_mult', desc: 'Увеличивает объём добычи ресурсов' },
    { id: 'mind', name: 'Разум', effect: 'xp_bonus', desc: 'Усиливает опыт, охрану и обучение' },
    { id: 'harvest_boost', name: 'Добыча ресурсов (+%)', effect: 'drop_mult', desc: 'Прямой множитель количества ресурсов' },
    { id: 'drop_chance', name: 'Чутьё на находки (+% шанс)', effect: 'chance_bonus', desc: 'Повышает шанс успешной добычи' },
    { id: 'stamina_save', name: 'Выносливость (-голод)', effect: 'hunger_save', desc: 'Снижает трату сытости при работе' },
    { id: 'double_cycle', name: 'Сверхскорость (2x цикл)', effect: 'double_tick', desc: 'Шанс сработать дважды за цикл' }
];

/**
 * Функция `getMemberGeneJobBonuses`.
 * @param {any} mem
 * @returns {any}
 */
function getMemberGeneJobBonuses(mem) {
    const res = { dropMult: 1.0, chanceBonus: 0, hungerSavePct: 0, doubleTickChance: 0, xpMult: 1.0 };
    if (!mem || !mem.genome || !Array.isArray(mem.genome.loci)) return res;
    const ranks = getOrderedRanksList();
    const tPool = typeof GENE_TYPES_POOL !== 'undefined' ? GENE_TYPES_POOL : [];
    const lPool = typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : [];
    const curJob = mem.tendency || 'gatherer';

    mem.genome.loci.forEach(loc => {
        const act = loc.active || 'Нет';
        if (act === 'Нет') return;
        const base = lPool.find(x => x.id === loc.id) || loc;
        const targetJob = base.targetJob || 'all';
        if (targetJob !== 'all' && targetJob !== curJob) return;

        const rIdx = Math.max(0, ranks.indexOf(act));
        const stepMult = Math.max(1.0, Number(base.rankStepMult) || 1.35);
        const rMult = Math.pow(stepMult, rIdx);
        const basePct = Number(base.bonusPct) || 8;
        const totalPct = basePct * rMult;

        const gType = tPool.find(t => t.id === (base.type || 'instinct'));
        const eff = gType ? gType.effect : 'drop_mult';

        if (eff === 'drop_mult') {
            res.dropMult += totalPct / 100;
        } else if (eff === 'chance_bonus') {
            res.chanceBonus += totalPct * 0.6;
        } else if (eff === 'hunger_save') {
            res.hungerSavePct = Math.min(75, res.hungerSavePct + totalPct * 0.7);
        } else if (eff === 'double_tick') {
            res.doubleTickChance = Math.min(60, res.doubleTickChance + totalPct * 0.5);
        } else if (eff === 'xp_bonus') {
            res.xpMult += totalPct / 100;
            res.dropMult += (totalPct * 0.4) / 100;
        }
    });
    return res;
}

const GENE_LOCI_POOL = [
    { id: 'wolf_scent', name: 'Волчий нюх', type: 'instinct', stat: 'Поиск' },
    { id: 'cat_claws', name: 'Кошачьи когти', type: 'instinct', stat: 'Шахта' },
    { id: 'bear_str', name: 'Медвежья сила', type: 'instinct', stat: 'Охрана' },
    { id: 'eagle_eye', name: 'Орлиный глаз', type: 'instinct', stat: 'Точность' },
    { id: 'fox_tail', name: 'Лисий хвост', type: 'instinct', stat: 'Скорость' },
    { id: 'human_speech', name: 'Человеческая речь', type: 'mind', stat: 'Обучение' },
    { id: 'ancestral_mem', name: 'Память предков', type: 'mind', stat: 'Наука' },
    { id: 'empathy', name: 'Эмпатия', type: 'mind', stat: 'Лояльность' },
    { id: 'self_control', name: 'Самоконтроль', type: 'mind', stat: 'Воля' }
];

/**
 * Функция `syncAllMembersLoci`.
 * @returns {any}
 */
function syncAllMembersLoci() {
    if (typeof State === 'undefined' || !State.labCrew || !Array.isArray(State.labCrew.members)) return;
    const pool = typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : [];
    if (!pool.length) return;
    let changed = false;

    State.labCrew.members.forEach(mem => {
        if (!mem.genome || typeof mem.genome !== 'object') {
            mem.genome = { loci: [], immunity: ['E', 'D'], weakImmunity: false };
            changed = true;
        }
        if (!Array.isArray(mem.genome.loci)) {
            mem.genome.loci = [];
            changed = true;
        }
        pool.forEach(base => {
            const existing = mem.genome.loci.find(x => x.id === base.id);
            if (!existing) {
                mem.genome.loci.push({
                    id: base.id,
                    name: base.name,
                    stat: base.stat,
                    active: 'Нет',
                    hidden: 'Нет'
                });
                changed = true;
            } else {
                if (existing.name !== base.name || existing.stat !== base.stat) {
                    existing.name = base.name;
                    existing.stat = base.stat;
                    changed = true;
                }
            }
        });
    });

    if (changed && typeof saveState === 'function') saveState();
}

/**
 * Функция `rollGeneRank`.
 * @param {any} maxCap
 * @returns {any}
 */
function rollGeneRank(maxCap = 'S') {
    const capIdx = GENE_RANKS.indexOf(maxCap);
    const pool = GENE_RANKS.slice(0, capIdx >= 0 ? capIdx + 1 : 7);
    const total = pool.reduce((s, r) => s + GENE_RANK_META[r].chance, 0);
    let rnd = Math.random() * total;
    for (const r of pool) {
        if (rnd < GENE_RANK_META[r].chance) return r;
        rnd -= GENE_RANK_META[r].chance;
    }
    return 'F';
}

/**
 * Функция `resolveLocusExpression`.
 * @param {any} a1
 * @param {any} a2
 * @returns {any}
 */
function resolveLocusExpression(a1, a2) {
    const i1 = GENE_RANKS.indexOf(a1), i2 = GENE_RANKS.indexOf(a2);
    const diff = Math.abs(i1 - i2);
    const high = i1 >= i2 ? a1 : a2, low = i1 >= i2 ? a2 : a1;
    if (diff >= 2) return { active: high, hidden: low, mode: 'Полное доминирование', mult: 1.0 };
    if (diff === 1) return { active: high, hidden: low, mode: 'Неполное доминирование', mult: 0.85 };
    return { active: high, hidden: low, mode: 'Кодоминирование (-20%)', mult: 1.6 };
}

/**
 * Функция `generateInitialGenome`.
 * @param {any} rank
 * @returns {any}
 */
function generateInitialGenome(rank) {
    const r = (rank || getLowestGameRank()).toUpperCase();
    const loci = (typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : []).map(l => {
        const roll = Math.random();
        // 45% - признака вообще нет [Нет / Нет]
        // 25% - скрытый носитель [Нет / ранг]
        // 30% - активный признак [ранг / Нет] или [ранг / ранг]
        let active = 'Нет';
        let hidden = 'Нет';
        if (roll >= 0.70) {
            active = r;
            hidden = Math.random() < 0.35 ? r : 'Нет';
        } else if (roll >= 0.45) {
            active = 'Нет';
            hidden = r;
        }
        return { id: l.id, name: l.name, stat: l.stat, active, hidden };
    });
    const immPool = ['F', 'E', 'D', 'C', 'B', 'A'];
    const i1 = immPool[Math.floor(Math.random() * immPool.length)];
    const i2 = immPool[Math.floor(Math.random() * immPool.length)];
    return {
        loci,
        immunity: [i1, i2],
        weakImmunity: i1 === i2 && ['F', 'E'].includes(i1)
    };
}

/**
 * Функция `breedGenomes`.
 * @param {any} g1
 * @param {any} g2
 * @returns {any}
 */
function breedGenomes(g1, g2) {
    const childLoci = GENE_LOCI_POOL.map((loc, idx) => {
        const p1 = g1.loci[idx], p2 = g2.loci[idx];
        let a1 = Math.random() < 0.5 ? p1.a1 : p1.a2;
        let a2 = Math.random() < 0.5 ? p2.a1 : p2.a2;
        // Шанс мутации (повышение ранга аллеля на 1 ступень)
        if (Math.random() < 0.12) {
            const ni = Math.min(GENE_RANKS.length - 1, GENE_RANKS.indexOf(a1) + 1);
            a1 = GENE_RANKS[ni];
        }
        const expr = resolveLocusExpression(a1, a2);
        return { id: loc.id, name: loc.name, stat: loc.stat, a1, a2, ...expr };
    });
    const imm1 = g1.immunity[Math.floor(Math.random() * 2)];
    const imm2 = g2.immunity[Math.floor(Math.random() * 2)];
    return { loci: childLoci, immunity: [imm1, imm2], weakImmunity: (imm1 === imm2 && (imm1 === 'F' || imm1 === 'E')) };
}


// Конфигурация механики скрещивания (редактируется через админ-панель)
const NICHE_BREED_CONFIG = {
    mutationChance: 15,   // Базовый шанс случайной мутации (%)
    slotBonusChance: 35,  // Шанс мутации для выбранного в слоте локуса (%)
    labPointsCost: 2,     // Стоимость скрещивания в очках лаборатории
    energyCost: 10,       // Расход энергии на процедуру
    minBreedAge: 18,      // Мин. возраст для скрещивания
    maxBreedAge: 60,        // Макс. возраст для скрещивания
    maxFemaleLitters: 3,    // Лимит беременностей для Ж
    maxMaleLitters: 8,      // Лимит скрещиваний для М
    breedCooldownMin: 15,   // Восстановление Ж после родов (в минутах)
    twinsChance: 15,        // Шанс рождения двойняшек (%)
    sameImmDiseaseChance: 65, // Шанс болезни при совпадении аллелей иммунитета (%)
    baseDiseaseChance: 5    // Базовый шанс врождённой болезни (%)
};

/**
 * Скрещивание двух геномов по схеме Niche:
 * - По каждому локусу потомок получает 1 случайный аллель от родителя 1 и 1 от родителя 2.
 * - Выбранные в слотах мутации (targetLociIds) имеют повышенный шанс повысить ранг аллеля.
 */
function breedGenomesNiche(g1, g2, targetLociIds = []) {
    const targets = new Set((targetLociIds || []).filter(Boolean));
    const baseProb = (NICHE_BREED_CONFIG.mutationChance || 15) / 100;
    const slotProb = (NICHE_BREED_CONFIG.slotBonusChance || 35) / 100;

    const childLoci = GENE_LOCI_POOL.map((loc, idx) => {
        const p1 = (g1.loci && g1.loci[idx]) || { a1: 'F', a2: 'F' };
        const p2 = (g2.loci && g2.loci[idx]) || { a1: 'F', a2: 'F' };
        let a1 = Math.random() < 0.5 ? p1.a1 : p1.a2;
        let a2 = Math.random() < 0.5 ? p2.a1 : p2.a2;

        const prob1 = targets.has(loc.id) ? slotProb : baseProb;
        const prob2 = targets.has(loc.id) ? slotProb : baseProb;

        if (Math.random() < prob1) {
            const ni = Math.min(GENE_RANKS.length - 1, GENE_RANKS.indexOf(a1) + 1);
            a1 = GENE_RANKS[ni];
        }
        if (Math.random() < prob2) {
            const ni = Math.min(GENE_RANKS.length - 1, GENE_RANKS.indexOf(a2) + 1);
            a2 = GENE_RANKS[ni];
        }
        const expr = resolveLocusExpression(a1, a2);
        return { id: loc.id, name: loc.name, stat: loc.stat, a1, a2, ...expr };
    });

    const imm1 = (g1.immunity || ['F', 'E'])[Math.floor(Math.random() * 2)];
    const imm2 = (g2.immunity || ['F', 'E'])[Math.floor(Math.random() * 2)];
    const weakImm = (imm1 === imm2);
    return { loci: childLoci, immunity: [imm1, imm2], weakImmunity: weakImm };
}


/**
 * Подсчитывает суммарную силу генома родителя (для определения, в кого больше пойдёт ребёнок)
 */
function calcParentGenePower(member) {
    if (!member) return 0;
    let power = (member.level || 1) * 2 + ((member.stats?.int || 2) + (member.stats?.str || 2) + (member.stats?.will || 2));
    if (member.mutated) power += 10 + (member.serumTier || 1) * 5;
    if (member.genome && Array.isArray(member.genome.loci)) {
        member.genome.loci.forEach(l => {
            const idx = GENE_RANKS.indexOf(l.active);
            if (idx >= 0) power += (idx + 1) * 2;
        });
    }
    return power;
}

/**
 * Генерирует случайный бонус ускорения работы/развития (от 20% до 200%)
 */
function rollRandomSpeedBoostPct(minPct = 20, maxPct = 200) {
    const lo = Math.max(5, Math.min(200, minPct));
    const hi = Math.max(lo, Math.min(200, maxPct));
    return lo + Math.floor(Math.random() * (hi - lo + 1));
}

/**
 * Скрещивание с учётом силы родителей и влияния еды
 */
function breedGenomesWithDominance(father, mother, targetLociIds = [], foodBiasStat = '') {
    const pFather = calcParentGenePower(father);
    const pMother = calcParentGenePower(mother);
    // Вероятность унаследовать аллель от отца (от 30% до 70% в зависимости от силы генов)
    const fatherBias = pFather === pMother ? 0.5 : (pFather > pMother ? 0.68 : 0.32);
    const dominantParent = pFather > pMother ? 'father' : (pMother > pFather ? 'mother' : 'equal');

    const targets = new Set((targetLociIds || []).filter(Boolean));
    const baseProb = (NICHE_BREED_CONFIG.mutationChance || 15) / 100;
    const slotProb = (NICHE_BREED_CONFIG.slotBonusChance || 35) / 100;

    const g1 = father.genome || generateInitialGenome(father.rank || 'C');
    const g2 = mother.genome || generateInitialGenome(mother.rank || 'C');

    const childLoci = GENE_LOCI_POOL.map((loc, idx) => {
        const p1 = (g1.loci && g1.loci[idx]) || { a1: 'F', a2: 'F' };
        const p2 = (g2.loci && g2.loci[idx]) || { a1: 'F', a2: 'F' };

        // Склонение к более сильному родителю при выборе аллелей
        const pickFrom1 = Math.random() < fatherBias ? p1.a1 : p1.a2;
        const pickFrom2 = Math.random() < (1 - fatherBias) ? p2.a1 : p2.a2;
        let a1 = pickFrom1;
        let a2 = pickFrom2;

        // Влияние еды: если еда усиливает характеристику этого локуса, повышаем шанс мутации
        const foodMatch = foodBiasStat && (loc.stat || '').toLowerCase().includes(foodBiasStat.toLowerCase());
        const prob = targets.has(loc.id) ? slotProb : (foodMatch ? Math.min(0.85, baseProb + 0.30) : baseProb);

        if (Math.random() < prob) {
            const ni = Math.min(GENE_RANKS.length - 1, GENE_RANKS.indexOf(a1) + 1);
            a1 = GENE_RANKS[ni];
        }
        const expr = resolveLocusExpression(a1, a2);
        return { id: loc.id, name: loc.name, stat: loc.stat, a1, a2, ...expr };
    });

    const imm1 = (g1.immunity || ['F', 'E'])[Math.floor(Math.random() * 2)];
    const imm2 = (g2.immunity || ['F', 'E'])[Math.floor(Math.random() * 2)];
    const weakImm = (imm1 === imm2);

    return {
        loci: childLoci,
        immunity: [imm1, imm2],
        weakImmunity: weakImm,
        dominantParent,
        fatherPower: pFather,
        motherPower: pMother
    };
}
