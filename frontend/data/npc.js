const NPC_DATA = {
    names: [
        "Бран", "Варг", "Торин", "Гаррет", "Ролан", "Эрик", "Дарк", "Кай",
        "Люк", "Орин", "Свен", "Таллис", "Фенрис", "Хальвор", "Ярл", "Морган",
        "Астрид", "Фрейя", "Хельга", "Ингрид", "Сигрид", "Лира", "Вера", "Мира"
    ],
    ranks: [
        { id: 'D', chance: 35, mult: 1.0, color: '#8c8c8c' },
        { id: 'C', chance: 32, mult: 1.25, color: '#2e7d32' },
        { id: 'B', chance: 20, mult: 1.5, color: '#2b7fff' },
        { id: 'A', chance: 10, mult: 2.0, color: '#9c27b0' },
        { id: 'S', chance: 3, mult: 3.0, color: '#ff6b00' }
    ],
    affinities: [
        { id: 'hunt', name: 'Тяга к охоте', task: 'hunt', desc: '+40% добычи на охоте' },
        { id: 'ore', name: 'Тяга к руде', task: 'ore', desc: '+40% добычи в шахте' },
        { id: 'gather', name: 'Тяга к травам', task: 'gather', desc: '+40% сбора трав и дерева' },
        { id: 'all', name: 'Универсал', task: 'any', desc: '+20% ко всем задачам' }
    ],
    tasks: [
        { id: 'idle', name: 'Отдых', drops: [] },
        { id: 'gather', name: 'Собирательство', drops: ['item_wood', 'item_mint', 'item_sage'] },
        { id: 'ore', name: 'Добыча руды', drops: ['item_ore', 'item_coal'] },
        { id: 'hunt', name: 'Охота', drops: ['item_meat', 'item_pelt'] }
    ]
};

function generateRandomNpc() {
    const name = NPC_DATA.names[Math.floor(Math.random() * NPC_DATA.names.length)];
    const roll = Math.random() * 100;
    let acc = 0, rankObj = NPC_DATA.ranks[0];
    for (const r of NPC_DATA.ranks) {
        acc += r.chance;
        if (roll <= acc) { rankObj = r; break; }
    }
    const aff = NPC_DATA.affinities[Math.floor(Math.random() * NPC_DATA.affinities.length)];
    return {
        id: 'npc_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        name, rank: rankObj.id, level: 1, xp: 0, xpNext: 50,
        affinity: aff.id, hunger: 100, task: 'idle', gatheredTotal: 0
    };
}
