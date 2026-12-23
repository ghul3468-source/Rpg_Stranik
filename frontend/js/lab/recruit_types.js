const RECRUIT_ARCHETYPES = [
    { id: 'homeless', name: 'Бездомный', freq: 35, rankCap: 'D', stats: { int: 1, str: 2, will: 2, loyal: 4 }, note: 'Легко соглашается, высокая лояльность, но низкий интеллект.' },
    { id: 'sick', name: 'Отчаявшийся больной', freq: 30, rankCap: 'C', stats: { int: 2, str: 1, will: 3, loyal: 5 }, note: 'Соглашается ради исцеления, слабая сила, но предан лаборатории.' },
    { id: 'adventurer', name: 'Авантюрист', freq: 18, rankCap: 'B', stats: { int: 3, str: 4, will: 3, loyal: 3 }, note: 'Сбалансированный и сильный боец с высоким потенциалом.' },
    { id: 'criminal', name: 'Преступник', freq: 12, rankCap: 'A', stats: { int: 2, str: 5, will: 2, loyal: 1 }, note: 'Высокая сила для шахты и охраны, но низкая лояльность (риск бунта).' },
    { id: 'scientist', name: 'Учёный-неудачник', freq: 5, rankCap: 'S', stats: { int: 5, str: 1, will: 4, loyal: 4 }, note: 'Редкий кандидат: даёт бонус к научным очкам и обучению.' }
];

/**
 * Функция `rollRecruitProfile`.
 * @returns {any}
 */
function rollRecruitProfile() {
    const total = RECRUIT_ARCHETYPES.reduce((s, a) => s + a.freq, 0);
    let r = Math.random() * total, arch = RECRUIT_ARCHETYPES[0];
    for (const a of RECRUIT_ARCHETYPES) {
        if (r < a.freq) { arch = a; break; }
        r -= a.freq;
    }
    const rank = typeof rollGeneRank === 'function' ? rollGeneRank(arch.rankCap) : (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const rBonus = { F: 0, E: 1, D: 2, C: 4, B: 6, A: 9, S: 12 }[rank] || 0;
    const genome = typeof generateInitialGenome === 'function' ? generateInitialGenome(rank) : null;
    return {
        archetype: arch.name,
        archId: arch.id,
        rank,
        stats: {
            int: arch.stats.int + Math.floor(rBonus * 0.6),
            str: arch.stats.str + Math.floor(rBonus * 0.6),
            will: arch.stats.will + Math.floor(rBonus * 0.5),
            loyal: Math.min(10, arch.stats.loyal + Math.floor(rBonus * 0.3))
        },
        story: arch.note,
        genome
    };
}
