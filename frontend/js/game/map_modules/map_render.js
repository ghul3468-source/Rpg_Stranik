// Автовынос функций рендера из map.js

/**
 * Модульная функция `renderArchitectMenuHtml` (вынесена из map.js).
 * @returns {any}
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
 * Модульная функция `renderCurrentLocationPanel` (вынесена из map.js).
 * @param {any} curLoc
 * @returns {any}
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
 * Модульная функция `updateMainScreenContext` (вынесена из map.js).
 * @returns {any}
 */
export function updateMainScreenContext() {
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

/**
 * Модульная функция `renderMap` (вынесена из map.js).
 * @returns {any}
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
