/**
 * Подмодуль `map/render` (выделен без изменения исходного `map.js`).
 * @module esm/modules/map/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `getBuildingsMap` (слой `render`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function getBuildingsMap() {
    if (!window.BUILDINGS_CONFIG) {
        window.BUILDINGS_CONFIG = JSON.parse(JSON.stringify(DEFAULT_BUILDINGS));
    }
    return window.BUILDINGS_CONFIG;
}

/**
 * Функция `constructBuilding` (слой `render`).
 * @param {unknown} bId
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function constructBuilding(bId) {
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

/**
 * Функция `renderArchitectMenuHtml` (слой `render`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function renderArchitectMenuHtml() {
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

/**
 * Функция `renderCurrentLocationPanel` (слой `render`).
 * @param {unknown} curLoc
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function renderCurrentLocationPanel(curLoc) {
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

/**
 * Функция `renderMap` (слой `render`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function renderMap() {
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
