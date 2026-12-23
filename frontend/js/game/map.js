import { constructBuilding, ensurePlayerLocation, getAllMapLocations, getBuildingsMap, getBuiltGardenBedsCount, getDefaultLocRank, getHearthRestBonus, getHomeEnchanterLevel, getHomeWorkbenchLevel, getLocalNpcQuestStatus, goToLocation, handleForgeMasterContract, hasBuilt, hasHomeForgeBuilt, hasHomeWorkbenchBuilt, isPlayerResting, renderArchitectMenuHtml, renderCurrentLocationPanel, renderMap, restAtCurrentHub, setMapCategoryFilter, startHutRestLoop, stopHutRest, switchArchitectSubTab, syncRestLockOverlay, talkToLocalNpc, toggleHutRest, travelToLocation, updateMainScreenContext } from "./map_modules/index.js";
Object.assign(globalThis, { constructBuilding, ensurePlayerLocation, getAllMapLocations, getBuildingsMap, getBuiltGardenBedsCount, getDefaultLocRank, getHearthRestBonus, getHomeEnchanterLevel, getHomeWorkbenchLevel, getLocalNpcQuestStatus, goToLocation, handleForgeMasterContract, hasBuilt, hasHomeForgeBuilt, hasHomeWorkbenchBuilt, isPlayerResting, renderArchitectMenuHtml, renderCurrentLocationPanel, renderMap, restAtCurrentHub, setMapCategoryFilter, startHutRestLoop, stopHutRest, switchArchitectSubTab, syncRestLockOverlay, talkToLocalNpc, toggleHutRest, travelToLocation, updateMainScreenContext });

let hutRestTimerId = null;

let architectSubTab = 'house';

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

// === ПОЛНАЯ БЛОКИРОВКА ДЕЙСТВИЙ ВО ВРЕМЯ ОТДЫХА ===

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

/* GLOBAL_BINDINGS_BRIDGE_START */
if (!Object.prototype.hasOwnProperty.call(globalThis, "hutRestTimerId")) { Object.defineProperty(globalThis, "hutRestTimerId", { configurable: true, get() { return hutRestTimerId; }, set(v) { try { hutRestTimerId = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "architectSubTab")) { Object.defineProperty(globalThis, "architectSubTab", { configurable: true, get() { return architectSubTab; }, set(v) { try { architectSubTab = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "DEFAULT_BUILDINGS")) { Object.defineProperty(globalThis, "DEFAULT_BUILDINGS", { configurable: true, get() { return DEFAULT_BUILDINGS; }, set(v) { try { DEFAULT_BUILDINGS = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "WORLD_HUBS")) { Object.defineProperty(globalThis, "WORLD_HUBS", { configurable: true, get() { return WORLD_HUBS; }, set(v) { try { WORLD_HUBS = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "mapFilterCat")) { Object.defineProperty(globalThis, "mapFilterCat", { configurable: true, get() { return mapFilterCat; }, set(v) { try { mapFilterCat = v; } catch (_) {} } }); }
/* GLOBAL_BINDINGS_BRIDGE_END */
