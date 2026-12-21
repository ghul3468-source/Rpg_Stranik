function handleForgeMasterContract() {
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

let hutRestTimerId = null;

function isPlayerResting() {
    return !!(State.user && State.user.isResting);
}

function stopHutRest(reasonMsg = '') {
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

function startHutRestLoop() {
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

function toggleHutRest() {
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

let architectSubTab = 'house';

function switchArchitectSubTab(tab) {
    architectSubTab = tab;
    if (typeof renderMap === 'function') renderMap();
}

const DEFAULT_BUILDINGS = {
    hut_garden: {
        id: 'hut_garden',
        cat: 'house',
        name: 'Огород у хижины (2 грядки)',
        type: 'garden_unlock',
        val: 2,
        coins: 40,
        cost: { item_wood: 4, item_rope: 1 },
        desc: 'Расчистка земли и установка первых двух грядок возле Нашей хижины.'
    },
    garden_bed_3: {
        id: 'garden_bed_3',
        cat: 'house',
        name: 'Расширение огорода: Грядка #3',
        type: 'garden_slot',
        val: 3,
        coins: 120,
        cost: { item_wood: 8, item_rope: 2 },
        desc: 'Дополнительная плодородная грядка на участке.'
    },
    garden_bed_4: {
        id: 'garden_bed_4',
        cat: 'house',
        name: 'Расширение огорода: Грядка #4',
        type: 'garden_slot',
        val: 4,
        coins: 250,
        cost: { item_wood: 12, item_ore: 4 },
        desc: 'Четвёртая грядка для массового выращивания культур и трав.'
    },
    hut_hearth_up: {
        id: 'hut_hearth_up',
        cat: 'house',
        name: 'Каменный очаг (+ускорение отдыха)',
        type: 'hearth_bonus',
        val: 20,
        coins: 90,
        cost: { item_ore: 5, item_coal: 3 },
        desc: 'Укреплённый очаг в хижине быстрее восстанавливает силы во время отдыха.'
    },
    hut_workbench: {
        id: 'hut_workbench',
        cat: 'workshop',
        name: 'Домашний верстак',
        type: 'workbench_unlock',
        val: 1,
        coins: 65,
        cost: { item_wood: 6, item_ore: 2 },
        desc: 'Позволяет собирать чертежи прямо в Нашей хижине без похода в город.'
    },
    hut_workbench_up: {
        id: 'hut_workbench_up',
        cat: 'workshop',
        minLvl: 6,
        name: 'Улучшенный стол мастера (-1 энергия крафта)',
        type: 'workbench_bonus',
        val: 1,
        coins: 450,
        cost: { item_wood: 15, item_ore: 8 },
        desc: 'Удобные тиски и разметка стола снижают затраты энергии на ремесло дома.'
    },
    hut_enchanter: {
        id: 'hut_enchanter',
        cat: 'workshop',
        minLvl: 8,
        name: 'Домашняя чаровальня (алтарь)',
        type: 'enchanter_unlock',
        val: 1,
        coins: 1200,
        cost: { item_ore: 12, item_coal: 6 },
        desc: 'Открывает в доме стол чарования: заложите руду/кристалл/сплав + снаряжение и заберите зачарованный предмет через время.'
    },
    hut_enchanter_up: {
        id: 'hut_enchanter_up',
        cat: 'workshop',
        minLvl: 14,
        name: 'Рунический стол чаровальни (x2 скорость)',
        type: 'enchanter_upgrade',
        val: 2,
        coins: 6500,
        cost: { item_ore: 25, item_coal: 15 },
        desc: 'Усиливает домашнюю чаровальню: сокращает время наложения чар вдвое и повышает шанс редких свойств.'
    },
    hut_forge: {
        id: 'hut_forge',
        cat: 'workshop',
        minLvl: 20,
        name: 'Домашняя кузница (со слабой чаровальней)',
        type: 'forge_unlock',
        val: 1,
        coins: 250000,
        cost: { item_ore: 40, item_coal: 25 },
        desc: 'Собственный горн у хижины (с 20 ур.). Позволяет ковать и перековывать вещи дома через встроенную слабую чаровальню.'
    }
};

function getBuildingsMap() {
    if (!window.BUILDINGS_CONFIG) {
        window.BUILDINGS_CONFIG = JSON.parse(JSON.stringify(DEFAULT_BUILDINGS));
    }
    return window.BUILDINGS_CONFIG;
}

function hasBuilt(bId) {
    const built = Array.isArray(State.user.builtBuildings) ? State.user.builtBuildings : [];
    return built.includes(bId);
}

function getBuiltGardenBedsCount() {
    const bMap = getBuildingsMap();
    let beds = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'garden_unlock') beds = Math.max(beds, Number(b.val) || 2);
        if (b.type === 'garden_slot') beds = Math.max(beds, Number(b.val) || 3);
    });
    return beds;
}

function hasHomeWorkbenchBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'workbench_unlock' && hasBuilt(b.id));
}

function getHomeWorkbenchLevel() {
    const bMap = getBuildingsMap();
    let lvl = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'workbench_unlock') lvl = Math.max(lvl, 1);
        if (b.type === 'workbench_bonus') lvl = Math.max(lvl, 2);
    });
    return lvl;
}

function getHomeEnchanterLevel() {
    const bMap = getBuildingsMap();
    let lvl = 0;
    Object.values(bMap).forEach(b => {
        if (!hasBuilt(b.id)) return;
        if (b.type === 'enchanter_unlock') lvl = Math.max(lvl, 1);
        if (b.type === 'enchanter_upgrade') lvl = Math.max(lvl, Number(b.val) || 2);
    });
    return lvl;
}

function hasHomeForgeBuilt() {
    const bMap = getBuildingsMap();
    return Object.values(bMap).some(b => b.type === 'forge_unlock' && hasBuilt(b.id));
}

function getHearthRestBonus() {
    const bMap = getBuildingsMap();
    let bonus = 0;
    Object.values(bMap).forEach(b => {
        if (b.type === 'hearth_bonus' && hasBuilt(b.id)) bonus += (Number(b.val) || 20);
    });
    return bonus;
}

function constructBuilding(bId) {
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

function renderArchitectMenuHtml() {
    const bMap = getBuildingsMap();
    const curCat = architectSubTab === 'workshop' ? 'workshop' : 'house';
    const subTabsHtml =
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
            '<button type="button" class="task-btn ' + (curCat === 'house' ? 'active' : '') + '" style="padding:7px;font-weight:700;" onclick="switchArchitectSubTab(\'house\')">Дом</button>' +
            '<button type="button" class="task-btn ' + (curCat === 'workshop' ? 'active' : '') + '" style="padding:7px;font-weight:700;" onclick="switchArchitectSubTab(\'workshop\')">Мастерская</button>' +
        '</div>';

    const list = Object.values(bMap).filter(b => {
        const bCat = b.cat || (['workbench_unlock', 'workbench_bonus', 'enchanter_unlock', 'enchanter_upgrade', 'forge_unlock'].includes(b.type) ? 'workshop' : 'house');
        return bCat === curCat;
    });

    const cardsHtml = list.map(b => {
        const done = hasBuilt(b.id);
        const lvlOk = !b.minLvl || (State.user.level || 1) >= b.minLvl;
        const coinsOk = (State.user.coins || 0) >= (b.coins || 0);
        let matsOk = true;
        const reqs = [];
        if (b.minLvl && b.minLvl > 1) {
            reqs.push('<span style="color:' + (lvlOk ? '#10b981' : '#ef4444') + ';">Ур. ' + b.minLvl + '+</span>');
        }
        if (b.coins > 0) {
            reqs.push('<span style="color:' + (coinsOk ? '#10b981' : '#ef4444') + ';">' + b.coins.toLocaleString('ru-RU') + ' мон.</span>');
        }
        Object.entries(b.cost || {}).forEach(([iid, need]) => {
            const have = countItem(iid);
            if (have < need) matsOk = false;
            const nm = (ITEMS[iid] && ITEMS[iid].name) || iid;
            reqs.push('<span style="color:' + (have >= need ? '#10b981' : '#ef4444') + ';">' + esc(nm) + ' ' + have + '/' + need + '</span>');
        });
        const canBuild = !done && lvlOk && coinsOk && matsOk;

        return '<div style="background:rgba(255,255,255,0.03);border:1px solid ' + (done ? '#10b981' : 'var(--border)') + ';border-radius:10px;padding:8px 10px;margin-bottom:6px;font-size:11px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px;">' +
                '<b>' + esc(b.name) + '</b>' +
                (done ? '<span style="color:#10b981;font-weight:700;">Построено</span>' : '') +
            '</div>' +
            '<p style="color:var(--text-muted);font-size:10px;margin-bottom:5px;">' + esc(b.desc || '') + '</p>' +
            (!done
                ? '<div style="margin-bottom:6px;">Материалы: ' + (reqs.join(' · ') || 'Бесплатно') + '</div>' +
                  '<button type="button" class="btn-craft ' + (canBuild ? 'active' : '') + '" style="padding:6px;font-size:11px;" ' +
                  (canBuild ? 'onclick="constructBuilding(\'' + esc(b.id) + '\')"' : 'disabled') + '>' +
                  (canBuild ? 'Заказать постройку' : 'Не хватает ресурсов') + '</button>'
                : '') +
        '</div>';
    }).join('');
    return subTabsHtml + cardsHtml;
}

const WORLD_HUBS = [
    {
        id: 'home_hut',
        category: 'home',
        name: 'Наша хижина',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Ваше уединённое жилище на окраине. Здесь ваш очаг, сундук и личный участок.',
        npcs: []
    },
    {
        id: 'infirmary',
        category: 'guild',
        name: 'Лазарет Гильдии',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Медпункт при Гильдии охотников. Сюда доставляют раненых после тяжёлых вылазок для восстановления сил.',
        npcs: [
            { name: 'Лекарь Агата', line: 'Не переутомляйся в диких землях. Отдохни, если энергия на исходе.', giftItem: 'med_salve', giftQty: 1 },
            { name: 'Ученик знахаря', line: 'Травы из Дремучего леса — основа любого целебного отвара.', giftCoins: 6 }
        ]
    },
    {
        id: 'guild_hall',
        category: 'guild',
        name: 'Гильдия охотников',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Центр контрактов и аттестации рангов. Здесь выдают задания и подтверждают ваш ранг.',
        npcs: [
            { name: 'Секретарь Гильдии Элен', line: 'Новые контракты уже на доске. Выполняй их, чтобы повысить ранг!', giftCoins: 12 },
            { name: 'Ветеран Корвус', line: 'Без хорошего снаряжения в Болото лучше не соваться. Загляни в профиль и проверь броню.', giftXp: 15 }
        ]
    },
    {
        id: 'kingdom_market',
        category: 'city',
        name: 'Город · Торговый квартал',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Главная торговая площадь города: общий магазин, рынок скупки трофеев и лавка семян.',
        npcs: [
            { name: 'Купец Варис', line: 'Приноси редкие трофеи из вылазок — на рынке за них платят звонкой монетой.', giftCoins: 15 },
            { name: 'Травница Лия', line: 'В лавке семян завезли свежие ростки для твоего огорода.', giftItem: 'seed_mint', giftQty: 1 }
        ]
    },
    {
        id: 'city_architect',
        category: 'city',
        name: 'Город · Архитектурное бюро',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Мастерская главного зодчего. Здесь можно заказать строительство огорода, грядок, домашнего верстака и расширение хижины.',
        npcs: [
            { name: 'Зодчий Маркус', line: 'Приноси дерево, руду и монеты — мы обустроим твой участок и поставим крепкий верстак.', giftItem: 'item_wood', giftQty: 2 },
            { name: 'Чертежница Вера', line: 'Каждая новая грядка позволит выращивать больше редких трав одновременно.', giftCoins: 10 }
        ]
    },
    {
        id: 'city_forge',
        category: 'city',
        name: 'Город · Кузница',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 1,
        travelCost: 0,
        desc: 'Жаркая мастерская с наковальней, горном и профессиональными инструментами для ковки снаряжения.',
        npcs: [
            { name: 'Кузнец Торн', line: 'Для крепкой брони и визора понадобится руда и изученный чертёж.', giftItem: 'item_ore', giftQty: 1 },
            { name: 'Подмастерье Кайл', line: 'Если нет верстака под рукой, в городе всегда можно поработать у нашей наковальни.', giftXp: 15 }
        ]
    },
    {
        id: 'secret_lab',
        category: 'lab',
        name: 'Тайная Лаборатория',
        rank: (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'),
        minLevel: 5,
        travelCost: 0,
        desc: 'Подземный комплекс: Био-отсек для опытов, Алхимическая мастерская и Лавка реактивов.',
        npcs: [
            { name: 'Лаборант-архивариус', line: 'В Био-отсеке можно направлять развитие подопечных и проводить опыты.', giftItem: 'chem_catalyst', giftQty: 1 },
            { name: 'Наблюдатель отсека', line: 'Следи за уровнем внимания патрулей, когда отправляешь людей на улицу.', giftXp: 25 }
        ]
    }
];

let mapFilterCat = 'home';

function ensurePlayerLocation() {
    if (State.user && State.user.isResting && !hutRestTimerId) State.user.isResting = false;
    if (!State.user.currentLocId) {
        State.user.currentLocId = (State.user.energy || 0) <= 5 ? 'infirmary' : 'home_hut';
    }
}

function getAllMapLocations() {
    const wilds = (typeof LOCATIONS !== 'undefined' ? LOCATIONS : []).map(l => ({
        ...l,
        category: 'wild',
        isWild: true,
        travelCost: l.energyCost || 5
    }));
    return [...WORLD_HUBS, ...wilds];
}

function getDefaultLocRank(loc) {
    if (loc.rank && typeof HUNTER_RANKS !== 'undefined' && HUNTER_RANKS.includes(loc.rank.toUpperCase())) return loc.rank.toUpperCase();
    const lvl = loc.minLevel || 1;
    if (lvl >= 15) return 'A';
    if (lvl >= 10) return 'B';
    if (lvl >= 5) return 'C';
    if (lvl >= 2) return 'D';
    return 'F';
}

function setMapCategoryFilter(cat) {
    mapFilterCat = cat;
    renderMap();
}

function travelToLocation(locId) {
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

function restAtCurrentHub(hubType) {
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

function getLocalNpcQuestStatus(locId) {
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

function talkToLocalNpc() {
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

function renderCurrentLocationPanel(curLoc) {
    const isWild = !!curLoc.isWild;
    let actionsHtml = '';

    if (curLoc.id === 'home_hut') {
        const homeForgeBtn = (typeof hasHomeForgeBuilt === 'function' && hasHomeForgeBuilt())
            ? '<button type="button" class="btn-craft active" style="grid-column:span 2;background:#f59e0b;color:#111;" onclick="switchScreen(\'screen-craft\'); if(typeof switchCraftTab===\'function\') switchCraftTab(\'forge\');">Домашняя кузница и перековка</button>'
            : '';
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-main\'); if(typeof renderGarden===\'function\') renderGarden();">Огород и чаровальня</button>' +
                '<button type="button" data-rest-control="1" class="btn-craft active" style="' + (isPlayerResting() ? 'background:#10b981;color:#fff;box-shadow:0 0 12px rgba(16,185,129,0.45);' : '') + '" onclick="toggleHutRest()">' + (isPlayerResting() ? 'ОТДЫХ АКТИВЕН (Встать)' : 'Отдых у очага (+0.5/2с)') + '</button>' +
                '<button type="button" class="task-btn" style="grid-column:span 2;padding:8px;" onclick="switchScreen(\'screen-craft\')">Верстак и крафт</button>' +
                homeForgeBtn +
            '</div>';
    } else if (curLoc.id === 'infirmary') {
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="restAtCurrentHub(\'infirmary\')">Лечение (+50 эн. · 15 мон.)</button>' +
                '<button type="button" class="task-btn" style="padding:8px;" onclick="talkToLocalNpc()">Поговорить со знахарем</button>' +
            '</div>';
    } else if (curLoc.id === 'guild_hall') {
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-quests\'); if(typeof renderQuests===\'function\') renderQuests();">Доска заданий (Квесты)</button>' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-profile\'); if(typeof renderProfile===\'function\') renderProfile();">Аттестация ранга</button>' +
                '<button type="button" class="task-btn" style="grid-column:span 2;padding:8px;" onclick="talkToLocalNpc()">Поговорить с регистратором</button>' +
            '</div>';
    } else if (curLoc.id === 'kingdom_market') {
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="if(typeof openSpecificShop===\'function\') openSpecificShop(\'buy\');">Магазин (Покупка)</button>' +
                '<button type="button" class="btn-craft active" onclick="if(typeof openSpecificShop===\'function\') openSpecificShop(\'sell\');">Рынок (Продажа)</button>' +
                '<button type="button" class="task-btn" style="grid-column:span 2;padding:8px;" onclick="talkToLocalNpc()">Поговорить с торговцами</button>' +
            '</div>';
    } else if (curLoc.id === 'city_architect') {
        actionsHtml =
            '<div style="margin-top:8px;">' +
                renderArchitectMenuHtml() +
                '<button type="button" class="task-btn" style="width:100%;padding:8px;margin-top:4px;" onclick="talkToLocalNpc()">Поговорить с зодчим</button>' +
            '</div>';
    } else if (curLoc.id === 'city_forge') {
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-craft\'); if(typeof switchCraftTab===\'function\') switchCraftTab(\'forge\');">Открыть Кузню</button>' +
                '<button type="button" class="btn-craft active" onclick="switchScreen(\'screen-craft\'); if(typeof switchCraftTab===\'function\') switchCraftTab(\'craft\');">Верстак мастерской</button>' +
                '<button type="button" class="task-btn" style="grid-column:span 2;padding:8px;" onclick="talkToLocalNpc()">Поговорить с кузнецом</button>' +
            '</div>';
    } else if (curLoc.id === 'secret_lab') {
        actionsHtml =
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-craft active" onclick="labTab=\'people\'; if(typeof openLabScreen===\'function\') openLabScreen();">Место опытов (Люди)</button>' +
                '<button type="button" class="btn-craft active" onclick="labTab=\'mutagens\'; if(typeof openLabScreen===\'function\') openLabScreen();">Алхимия (Мутагены)</button>' +
                '<button type="button" class="task-btn" style="padding:8px;" onclick="labTab=\'search\'; if(typeof openLabScreen===\'function\') openLabScreen();">Экспедиции отсека</button>' +
                '<button type="button" class="task-btn" style="padding:8px;" onclick="if(typeof openChemShopSheet===\'function\') openChemShopSheet();">Лавка реактивов</button>' +
            '</div>';
    } else if (isWild) {
        const lRank = getDefaultLocRank(curLoc);
        const rpGain = 3 + getRankIndex(lRank) * 3;
        const lowEn = (State.user.energy || 0) < (curLoc.energyCost || 5);
        actionsHtml =
            '<div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;">' +
                '<button type="button" class="btn-go ' + (!lowEn ? 'active' : '') + '" ' + (!lowEn ? 'onclick="goToLocation(\'' + esc(curLoc.id) + '\')"' : 'disabled') + '>' +
                    (lowEn ? ('Нужно ' + curLoc.energyCost + ' энергии для прогулки') : ('Пройтись и собрать ресурсы (-' + curLoc.energyCost + ' эн. · +' + rpGain + ' RP)')) +
                '</button>' +
                '<button type="button" class="task-btn" style="padding:7px;" onclick="talkToLocalNpc()">Осмотреться / Встретить путника</button>' +
            '</div>';
    }

    return '<div class="craft-card" style="border:1.5px solid var(--accent);margin-bottom:12px;background:color-mix(in srgb, var(--accent) 7%, var(--bg-card));">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">' +
            '<span style="font-size:10px;font-weight:800;color:var(--accent);text-transform:uppercase;letter-spacing:0.6px;">Вы находитесь здесь</span>' +
            '<span style="font-size:11px;color:var(--text-muted);">Ранг ' + esc(State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')) + ' (' + (State.user.rankPoints || 0) + ' RP)</span>' +
        '</div>' +
        '<h3 style="font-size:16px;margin-bottom:4px;">' + esc(curLoc.name) + '</h3>' +
        '<p style="font-size:11px;color:var(--text-muted);line-height:1.4;">' + esc(curLoc.desc || '') + '</p>' +
        actionsHtml +
        (() => {
            const nq = typeof getLocalNpcQuestStatus === 'function' ? getLocalNpcQuestStatus(curLoc.id) : null;
            if (!nq) return '';
            const badgeColor = nq.state === 'ready' ? '#10b981' : (nq.state === 'available' ? '#f59e0b' : 'var(--accent)');
            const stLabel = nq.state === 'ready' ? 'Готово к сдаче! Нажмите «Поговорить»'
                : (nq.state === 'available' ? 'Новое поручение! Нажмите «Поговорить»' : ('В процессе: ' + nq.cur + '/' + nq.need));
            return '<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,0.03);border:1px solid ' + badgeColor + ';font-size:11px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;">' +
                    '<b style="color:' + badgeColor + ';">Поручение NPC: ' + esc(nq.quest.title) + '</b>' +
                '</div>' +
                '<div style="color:var(--text-muted);font-size:10px;margin-top:2px;">' + esc(nq.quest.desc) + ' · <b>' + stLabel + '</b></div>' +
            '</div>';
        })() +
    '</div>';
}

function updateMainScreenContext() {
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

function renderMap() {
    ensureRankState();
    ensurePlayerLocation();
    updateMainScreenContext();
    const list = document.getElementById('map-locations-list');
    if (!list) return;
    list.innerHTML = '';

    const allLocs = getAllMapLocations();
    const curLoc = allLocs.find(l => l.id === State.user.currentLocId) || WORLD_HUBS[0];

    const curWrap = document.createElement('div');
    curWrap.innerHTML = renderCurrentLocationPanel(curLoc);
    list.appendChild(curWrap);

    const cats = [
        { id: 'home',  label: 'Наш дом' },
        { id: 'city',  label: 'Город' },
        { id: 'guild', label: 'Гильдия' },
        { id: 'lab',   label: 'Лаборатория' },
        { id: 'wild',  label: 'Дикие земли' }
    ];
    const filterBar = document.createElement('div');
    filterBar.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;';
    filterBar.innerHTML = cats.map(c =>
        '<button type="button" class="task-btn ' + (mapFilterCat === c.id ? 'active' : '') + '" style="padding:5px 9px;font-size:10px;" onclick="setMapCategoryFilter(\'' + c.id + '\')">' + c.label + '</button>'
    ).join('');
    list.appendChild(filterBar);

    const pRank = State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const pRankIdx = getRankIndex(pRank);
    const filteredLocs = allLocs.filter(l => l.category === mapFilterCat);

    filteredLocs.forEach(loc => {
        const lRank = getDefaultLocRank(loc);
        const lRankIdx = getRankIndex(lRank);
        const rColor = HUNTER_RANK_COLORS[lRank] || 'var(--accent)';
        const minLvl = loc.minLevel || 1;
        const lvlOk = (State.user.level || 1) >= minLvl;
        const rankOk = pRankIdx >= lRankIdx;
        const isUnlocked = lvlOk && rankOk;
        const isHere = curLoc.id === loc.id;

        const lockReason = !lvlOk
            ? ('Требуется ' + minLvl + ' уровень')
            : (!rankOk ? ('Требуется ранг ' + lRank) : 'Открыто');

        const catBadge = loc.category === 'home' ? 'ДОМ'
            : (loc.category === 'city' ? 'ГОРОД'
            : (loc.category === 'guild' ? 'ГИЛЬД'
            : (loc.category === 'lab' ? 'ЛАБ' : ('РАНГ ' + lRank))));

        const card = document.createElement('div');
        card.className = 'location-card';
        card.style.borderLeft = '3px solid ' + (isHere ? '#10b981' : rColor);

        let btnHtml = '';
        if (!isUnlocked) {
            btnHtml = '<button type="button" class="btn-go" disabled>' + lockReason + '</button>';
        } else if (isHere) {
            btnHtml = '<button type="button" class="task-btn active" style="width:100%;padding:8px;" disabled>Вы сейчас здесь</button>';
        } else {
            btnHtml = '<button type="button" class="btn-go active" onclick="travelToLocation(\'' + esc(loc.id) + '\')">Перейти сюда</button>';
        }

        card.innerHTML =
            '<div class="loc-header">' +
                '<div class="loc-title">' +
                    '<div class="loc-icon" style="color:' + rColor + ';background:color-mix(in srgb, ' + rColor + ' 14%, var(--bg-card));border:1px solid color-mix(in srgb, ' + rColor + ' 26%, transparent);font-weight:800;font-size:11px;">' + esc(catBadge) + '</div>' +
                    '<div>' +
                        '<h3>' + esc(loc.name) + '</h3>' +
                        '<p style="color:' + (isUnlocked ? (isHere ? '#10b981' : 'var(--text-muted)') : '#d9363e') + ';">' +
                            (isHere ? 'Текущее местоположение' : lockReason) +
                        '</p>' +
                    '</div>' +
                '</div>' +
                '<div style="text-align:right;">' +
                    '<div style="font-size:11px;font-weight:800;color:' + rColor + ';">' + (loc.isWild ? ('Сбор: -' + loc.energyCost + ' эн.') : 'Мирная зона') + '</div>' +
                '</div>' +
            '</div>' +
            (loc.desc ? '<p style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">' + esc(loc.desc) + '</p>' : '') +
            btnHtml;
        list.appendChild(card);
    });
}

function goToLocation(id) {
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


// === ПОЛНАЯ БЛОКИРОВКА ДЕЙСТВИЙ ВО ВРЕМЯ ОТДЫХА ===
function syncRestLockOverlay() {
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

document.addEventListener('click', function(e) {
    if (typeof isPlayerResting !== 'function' || !isPlayerResting()) return;
    const target = e.target;
    if (target && target.closest && target.closest('[data-rest-control="1"]')) return;
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();
    if (typeof showToast === 'function') {
        showToast('Вы отдыхаете — нажмите на кнопку отдыха снова, чтобы встать');
    }
}, true);

['switchScreen', 'handleNav', 'toggleMenu'].forEach(fnName => {
    if (typeof window[fnName] === 'function' && !window[fnName]._restWrapped) {
        const orig = window[fnName];
        const wrapped = function(...args) {
            if (typeof isPlayerResting === 'function' && isPlayerResting()) {
                if (typeof showToast === 'function') showToast('Вы отдыхаете — сначала встаньте от очага');
                return;
            }
            return orig.apply(this, args);
        };
        wrapped._restWrapped = true;
        window[fnName] = wrapped;
    }
});
