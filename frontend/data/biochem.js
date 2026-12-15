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
