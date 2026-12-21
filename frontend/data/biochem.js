const GARDEN_PLANTS = [
    { id: 'p_mint', name: 'Мята (Mentha)', seed: 'seed_mint', crop: 'item_mint', count: 3, sec: 25, xp: 4, note: 'Содержит ментол (C₁₀H₂₀O)' },
    { id: 'p_sage', name: 'Шалфей (Salvia)', seed: 'seed_sage', crop: 'item_sage', count: 2, sec: 45, xp: 7, note: 'Богат фитонцидами и эфирными маслами' },
    { id: 'p_willow', name: 'Карликовая ива (Salix)', seed: 'seed_willow', crop: 'item_willow', count: 2, sec: 60, xp: 10, note: 'Кора содержит салицин — основу противовоспалительных средств' },
    { id: 'p_nightshade', name: 'Белладонна (Atropa)', seed: 'seed_nightshade', crop: 'item_nightshade', count: 2, sec: 90, xp: 15, note: 'Синтезирует тропановые алкалоиды' },
    { id: 'p_hybrid_heal', name: 'Мелисса аптечная (Гибрид)', seed: 'seed_hybrid_heal', crop: 'item_gluc_leaf', count: 3, sec: 50, xp: 18, note: 'Гибрид F₁: активно накапливает глюкозу C₆H₁₂O₆' }
];

Object.assign(ITEMS, {
    seed_mint: { id: 'seed_mint', name: 'Семена мяты', tag: 'СЕМЯ', price: 8 },
    seed_sage: { id: 'seed_sage', name: 'Семена шалфея', tag: 'СЕМЯ', price: 15 },
    seed_willow: { id: 'seed_willow', name: 'Черенок ивы', tag: 'СЕМЯ', price: 24 },
    seed_nightshade: { id: 'seed_nightshade', name: 'Семена белладонны', tag: 'СЕМЯ', price: 45 },
    seed_hybrid_heal: { id: 'seed_hybrid_heal', name: 'Семена мелиссы (Гибрид)', tag: 'ГИБРИД', price: 0 },

    item_willow: { id: 'item_willow', name: 'Кора ивы', tag: 'БИО', price: 20 },
    item_gluc_leaf: { id: 'item_gluc_leaf', name: 'Лист мелиссы (C₆H₁₂O₆)', tag: 'БИО', price: 32 },

    chem_h2o: { id: 'chem_h2o', name: 'Дистиллят (H₂O)', tag: 'ОКСИД', price: 6 },
    chem_na: { id: 'chem_na', name: 'Натрий (Na)', tag: 'МЕТАЛЛ', price: 16 },
    chem_cao: { id: 'chem_cao', name: 'Оксид кальция (CaO)', tag: 'ОКСИД', price: 12 },
    chem_hcl: { id: 'chem_hcl', name: 'Соляная кислота (HCl)', tag: 'КИСЛОТА', price: 16 },
    chem_naoh: { id: 'chem_naoh', name: 'Гидроксид натрия (NaOH)', tag: 'ЩЁЛОЧЬ', price: 30 },
    chem_caoh2: { id: 'chem_caoh2', name: 'Гидроксид кальция Ca(OH)₂', tag: 'ЩЁЛОЧЬ', price: 24 },
    chem_ethanol: { id: 'chem_ethanol', name: 'Этанол (C₂H₅OH)', tag: 'СПИРТ', price: 22 },
    chem_iodine: { id: 'chem_iodine', name: 'Кристаллы йода (I₂)', tag: 'ГАЛОГЕН', price: 20 },

    med_saline: { id: 'med_saline', name: 'Физраствор NaCl (+25 эн.)', tag: 'МЕД', price: 40, action: 'energy', value: 25 },
    med_iodine: { id: 'med_iodine', name: 'Раствор йода (+30 XP)', tag: 'МЕД', price: 55, action: 'xp', value: 30 },
    med_atp: { id: 'med_atp', name: 'АТФ-бустер (+45 эн.)', tag: 'БИОМЕД', price: 85, action: 'energy', value: 45 },
    med_aspirin: { id: 'med_aspirin', name: 'Аспирин C₉H₈O₄ (+8 макс. эн.)', tag: 'ФАРМА', price: 160, action: 'max_energy', value: 8 },
    med_atropine: { id: 'med_atropine', name: 'Нейро-эликсир (+70 XP)', tag: 'ФАРМА', price: 140, action: 'xp', value: 70 }
});

const LAB_REACTIONS = [
    { id: 'rx_alkali', grade: 'Неорганическая химия · Щёлочи', inputs: ['chem_na', 'chem_h2o'], result: 'chem_naoh', count: 1, xp: 12, formula: '2Na + 2H₂O → 2NaOH + H₂↑', desc: 'Активный щелочной металл натрий вытесняет водород из воды, образуя сильную щёлочь NaOH.' },
    { id: 'rx_lime', grade: 'Неорганическая химия · Основания', inputs: ['chem_cao', 'chem_h2o'], result: 'chem_caoh2', count: 1, xp: 10, formula: 'CaO + H₂O → Ca(OH)₂', desc: 'Основный оксид кальция соединяется с водой, образуя щёлочь — гидроксид кальция.' },
    { id: 'rx_saline', grade: 'Химия растворов · Нейтрализация', inputs: ['chem_naoh', 'chem_hcl'], result: 'med_saline', count: 1, xp: 18, formula: 'NaOH + HCl → NaCl + H₂O', desc: 'Щёлочь и кислота взаимно нейтрализуются с образованием воды и соли NaCl (медицинский физраствор).' },
    { id: 'rx_cross_melissa', grade: 'Ботаника · Селекция и гибриды', inputs: ['item_mint', 'item_sage'], result: 'seed_hybrid_heal', count: 2, xp: 16, formula: 'Mentha × Salvia → Семена мелиссы (F₁)', desc: 'Межвидовое скрещивание мяты и шалфея даёт гибрид с высоким содержанием глюкозы.' },
    { id: 'rx_iodine', grade: 'Медицинская химия · Антисептики', inputs: ['chem_iodine', 'chem_ethanol'], result: 'med_iodine', count: 1, xp: 22, formula: 'I₂ + C₂H₅OH → Спиртовой раствор йода', desc: 'Кристаллический йод растворяется в этиловом спирте, образуя антисептик для обработки тканей.' },
    { id: 'rx_atp', grade: 'Биохимия · Клеточное дыхание', inputs: ['item_gluc_leaf', 'chem_h2o'], result: 'med_atp', count: 1, xp: 26, formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O + 38 АТФ', desc: 'Окисление глюкозы в митохондриях запасает энергию в молекулах АТФ.' },
    { id: 'rx_aspirin', grade: 'Органический синтез · Фармакология', inputs: ['item_willow', 'chem_naoh'], result: 'med_aspirin', count: 1, xp: 35, formula: 'Салицин + Щёлочь → C₉H₈O₄ (Аспирин)', desc: 'Щелочной гидролиз коры ивы позволяет получить салицилат для синтеза жаропонижающего аспирина.' },
    { id: 'rx_atropine', grade: 'Фитохимия · Алкалоиды', inputs: ['item_nightshade', 'chem_ethanol'], result: 'med_atropine', count: 1, xp: 40, formula: 'Atropa + C₂H₅OH → Экстракт атропина', desc: 'Спиртовая экстракция белладонны выделяет алкалоид атропин, стимулирующий нервную систему.' }
];


Object.assign(ITEMS, {
    chem_catalyst: { id: 'chem_catalyst', name: 'Мутагенный катализатор', tag: 'КАТАЛ', price: 35, rank: 'D', desc: 'Стабилизированный эфирный раствор, позволяющий безопасно проводить симбиоз без потери рассудка.' },
    gene_beast: { id: 'gene_beast', name: 'Слепок зверя', tag: 'ГЕН', price: 45, rank: 'C', desc: 'Энергетический отпечаток лесного хищника. Наделяет обострённым чутьём и ловкостью.' },
    gene_polymer: { id: 'gene_polymer', name: 'Полимерный симбионт', tag: 'ГЕН', price: 55, rank: 'C', desc: 'Пластичная живая субстанция, формирующая гибкий защитный покров вокруг носителя.' },
    gene_revenant: { id: 'gene_revenant', name: 'Теневая эссенция', tag: 'ГЕН', price: 65, rank: 'B', desc: 'Концентрированная энергия сумрака, пробуждающая стойкость нежити при сохранении ясного ума.' },

    serum_beast: { id: 'serum_beast', name: 'Сыворотка «Звериный зов»', tag: 'МУТАГЕН', price: 0, rank: 'C', desc: 'Мягко перестраивает тело добровольца, превращая его в разумного зверолюда-следопыта.' },
    serum_polymer: { id: 'serum_polymer', name: 'Сыворотка «Живой полимер»', tag: 'МУТАГЕН', price: 0, rank: 'B', desc: 'Создаёт симбиоз человека и пластичного латексного покрова с сохранением личности.' },
    serum_revenant: { id: 'serum_revenant', name: 'Сыворотка «Печать возврата»', tag: 'МУТАГЕН', price: 0, rank: 'B', desc: 'Пробуждает в добровольце силы разумного ревенанта, не боящегося усталости и ядов.' }
});

const MUTAGEN_RECIPES = [
    {
        id: 'mut_beast',
        name: 'Сыворотка «Звериный зов»',
        serumId: 'serum_beast',
        formTitle: 'Зверолюд',
        formTag: 'ЗВЕРОЛЮД',
        cost: { chem_catalyst: 1, gene_beast: 1, item_mint: 2 },
        energy: 6,
        xp: 24,
        rp: 14,
        loreResult: 'Трансформация прошла мягко: слух и обоняние обострились втрое, появился пушистый хвост и когти, но разум остался абсолютно ясным.'
    },
    {
        id: 'mut_polymer',
        name: 'Сыворотка «Живой полимер»',
        serumId: 'serum_polymer',
        formTitle: 'Латексный страж',
        formTag: 'СИМБИОНТ',
        cost: { chem_catalyst: 1, gene_polymer: 1, item_sage: 2 },
        energy: 8,
        xp: 30,
        rp: 18,
        loreResult: 'Гладкий эластичный покров слился с кожей, мгновенно затягивая царапины. Доброволец полностью контролирует форму и сохранил все воспоминания.'
    },
    {
        id: 'mut_revenant',
        name: 'Сыворотка «Печать возврата»',
        serumId: 'serum_revenant',
        formTitle: 'Ревенант',
        formTag: 'РЕВЕНАНТ',
        cost: { chem_catalyst: 1, gene_revenant: 1, item_nightshade: 1 },
        energy: 10,
        xp: 38,
        rp: 22,
        loreResult: 'Холодное пламя теней укрепило тело. Несмотря на облик нежити, сознание осталось светлым и спокойным.'
    }
];

const VOLUNTEER_PROFILES = [
    { name: 'Кайрен', role: 'Бывший картограф', story: 'Подписал контракт добровольца, чтобы выдерживать дальние экспедиции в ядовитые топи и составить полную карту мира.' },
    { name: 'Лира', role: 'Травница с окраин', story: 'Пришла в лабораторию по своей воле: хочет на себе изучить симбиоз, чтобы научиться лечить редкие недуги.' },
    { name: 'Даррен', role: 'Следопыт-одиночка', story: 'Подал заявку ради обострённых чувств и выносливости, пообещав делиться находками из заброшенных руин.' },
    { name: 'Мира', role: 'Ученица архивариуса', story: 'Мечтает исследовать древние глубины, куда обычный человек не может спуститься без защиты.' },
    { name: 'Торн', role: 'Страж караванов', story: 'Добровольно согласился на эксперимент, чтобы обрести силу защищать поселение от ночных тварей.' }
];

const RANDOM_VOLUNTEER_NAMES = [
    { name: 'Кайрен', gender: 'm' }, { name: 'Лира', gender: 'f' },
    { name: 'Даррен', gender: 'm' }, { name: 'Мира', gender: 'f' },
    { name: 'Торн', gender: 'm' },   { name: 'Элиас', gender: 'm' },
    { name: 'Селена', gender: 'f' }, { name: 'Вейн', gender: 'm' },
    { name: 'Нора', gender: 'f' },   { name: 'Рейвен', gender: 'u' },
    { name: 'Сора', gender: 'f' },   { name: 'Арен', gender: 'm' },
    { name: 'Вальтер', gender: 'm' },{ name: 'Ирис', gender: 'f' },
    { name: 'Люциан', gender: 'm' }
];
const LAB_QUESTS_LIST = [
    { id: 'lq1', title: 'Полевые пробы', desc: 'Сварить 2 зелья в Зельеварне', type: 'brew', need: 2, rewardPts: 2, rewardRep: 4 },
    { id: 'lq2', title: 'Синтез катализатора', desc: 'Создать 1 Мутагенный катализатор', type: 'item', target: 'chem_catalyst', need: 1, rewardPts: 2, rewardRep: 5 },
    { id: 'lq3', title: 'Запас провизии', desc: 'Собрать 5 Мяты для питания подопечных', type: 'item', target: 'item_mint', need: 5, rewardPts: 1, rewardRep: 3 }
];

Object.assign(ITEMS, {
    bio_fur: { id: 'bio_fur', name: 'Пушистый мех (Линька)', tag: 'БИО', price: 38, rank: 'D', desc: 'Мягкий мех, который зверолюды сбрасывают при линьке каждые 30 минут. Ценный ресурс.' },
    bio_latex: { id: 'bio_latex', name: 'Сгусток био-полимера', tag: 'БИО', price: 48, rank: 'C', desc: 'Эластичный гель, выделяемый латексными стражами.' },
    bio_ash: { id: 'bio_ash', name: 'Эфирный прах ревенанта', tag: 'БИО', price: 60, rank: 'B', desc: 'Концентрированная пыльца теней, остающаяся после медитации ревенанта.' }
});


const COSMETIC_GENES = [
    { id: 'none', name: 'Чистый геном', rarity: 'Обычный', chance: 45, color: '#8c8c8c', bonus: 'Стабильный обмен веществ', penalty: 'Без мутаций', dropMult: 1.0, hungerMult: 1.0, bioMult: 1 },
    { id: 'albino', name: 'Альбинос (Albino)', rarity: 'Редкий', chance: 18, color: '#f3f4f6', bonus: '+100% к сбору био-даров (линька)', penalty: 'Чувствительность: голод +25%', dropMult: 1.0, hungerMult: 1.25, bioMult: 2 },
    { id: 'melanism', name: 'Меланист (Melanism)', rarity: 'Редкий', chance: 15, color: '#4b5563', bonus: 'Скрытность: -5% к риску раскрытия', penalty: 'Медленнее обучение (-10%)', dropMult: 1.0, hungerMult: 0.9, bioMult: 1 },
    { id: 'gigantism', name: 'Гигантизм (Giant)', rarity: 'Эпический', chance: 10, color: '#f59e0b', bonus: '+50% к объёму добычи на работе', penalty: 'Повышенный аппетит: голод +50%', dropMult: 1.5, hungerMult: 1.5, bioMult: 1 },
    { id: 'crystal', name: 'Кристальный (Crystallized)', rarity: 'Эпический', chance: 7, color: '#38bdf8', bonus: 'Шанс добыть редкую руду и гены', penalty: 'Тяжёлый панцирь: выше расход сытости', dropMult: 1.2, hungerMult: 1.3, bioMult: 2 },
    { id: 'shadow', name: 'Теневой (Shadow)', rarity: 'Легендарный', chance: 5, color: '#a855f7', bonus: 'Двойная добыча и +15% к Разуму', penalty: 'Нестабильный инстинкт (+15%)', dropMult: 2.0, hungerMult: 1.2, bioMult: 2 },
    { id: 'prismatic', name: 'Призматический [S-Ранг]', rarity: 'Мифический (S)', chance: 1, color: '#ff2a85', bonus: 'Генерирует ГЕМЫ при работе и линьке!', penalty: 'Крайне редкий · требует много еды', dropMult: 2.5, hungerMult: 1.6, bioMult: 3, gemGene: true }
];

function rollCosmeticGene() {
    const total = COSMETIC_GENES.reduce((s, g) => s + g.chance, 0);
    let r = Math.random() * total;
    for (const g of COSMETIC_GENES) {
        if (r < g.chance) return g;
        r -= g.chance;
    }
    return COSMETIC_GENES[0];
}

// Чем меньше шанс выпадения предмета, тем ближе итоговое количество к min
function rollWeightedQuantity(minV, maxV, chancePct) {
    const mn = Math.max(1, Number(minV) || 1);
    const mx = Math.max(mn, Number(maxV) || mn);
    if (mn === mx) return mn;
    const rarityFactor = Math.max(1, (100 - Math.min(99, Number(chancePct) || 50)) / 20);
    const skewed = Math.pow(Math.random(), rarityFactor);
    return mn + Math.floor(skewed * (mx - mn + 1));
}

const RANDOM_VOLUNTEER_SURNAMES = ['Вейн', 'Сорен', 'Эшвуд', 'Кроу', 'Морган', 'Фрост', 'Блэквуд', 'Шторм', 'Дрейк', 'Стил', 'Грей', 'Рейвен', 'Торн', 'Винтер', 'Кейн'];
