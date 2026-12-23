// Автовынос функций рендера из admin.js

/**
 * Модульная функция `updateQuestDestValue` (вынесена из admin.js).
 * @returns {any}
 */
export function updateQuestDestValue() {
    const destInp = document.getElementById('ed-q-dest');
    const areaSel = document.getElementById('ed-q-area');
    const areaWrap = document.getElementById('ed-q-area-wrap');
    if (!destInp) return;
    if (admQuestPeriod === 'story') {
        if (areaWrap) areaWrap.style.display = 'none';
        destInp.value = 'main';
    } else if (admQuestPeriod === '24h' || admQuestPeriod === '7d') {
        if (areaWrap) areaWrap.style.display = 'block';
        const isLab = areaSel && areaSel.value === 'lab';
        destInp.value = (admQuestPeriod === '24h') ? (isLab ? 'lab_daily' : 'daily') : (isLab ? 'lab_weekly' : 'weekly');
    }
}

/**
 * Модульная функция `renderRecReqRow` (вынесена из admin.js).
 * @param {any} itemId
 * @param {any} qty
 * @returns {any}
 */
export function renderRecReqRow(itemId = '', qty = 1) {
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === itemId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    return '<div class="rec-req-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">' +
        '<select class="adm-input rec-req-iid" style="margin-bottom:0;flex:1.5;">' + iOpts + '</select>' +
        '<input class="adm-input rec-req-qty" type="number" style="margin-bottom:0;width:80px;" value="' + qty + '">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
    '</div>';
}

/**
 * Модульная функция `renderLocDropRow` (вынесена из admin.js).
 * @param {any} itemId
 * @param {any} minQ
 * @param {any} maxQ
 * @returns {any}
 */
export function renderLocDropRow(itemId = '', minQ = 1, maxQ = 2) {
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === itemId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    return '<div class="loc-drop-row" style="display:flex;gap:5px;margin-bottom:6px;align-items:center;">' +
        '<select class="adm-input loc-drop-iid" style="margin-bottom:0;flex:1.6;">' + iOpts + '</select>' +
        '<input class="adm-input loc-drop-min" type="number" style="margin-bottom:0;width:58px;" value="' + minQ + '">' +
        '<input class="adm-input loc-drop-max" type="number" style="margin-bottom:0;width:58px;" value="' + maxQ + '">' +
        '<button type="button" class="task-btn" style="padding:0 9px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
    '</div>';
}

/**
 * Модульная функция `renderItemEffectRow` (вынесена из admin.js).
 * @param {any} type
 * @param {any} value
 * @returns {any}
 */
export function renderItemEffectRow(type = 'energy', value = 10) {
    return '<div class="it-eff-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">' +
        '<select class="adm-input it-eff-type" style="margin-bottom:0;flex:1.4;">' +
            '<option value="energy" ' + (type === 'energy' ? 'selected' : '') + '>+ Энергия</option>' +
            '<option value="xp" ' + (type === 'xp' ? 'selected' : '') + '>+ Опыт (XP)</option>' +
            '<option value="coins" ' + (type === 'coins' ? 'selected' : '') + '>+ Монеты</option>' +
            '<option value="gems" ' + (type === 'gems' ? 'selected' : '') + '>+ Гемы</option>' +
            '<option value="max_energy" ' + (type === 'max_energy' ? 'selected' : '') + '>+ Макс. энергия</option>' +
            '<option value="points" ' + (type === 'points' ? 'selected' : '') + '>+ Очки навыков</option>' +
        '</select>' +
        '<input class="adm-input it-eff-val" type="number" style="margin-bottom:0;width:85px;" value="' + value + '">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
    '</div>';
}

/**
 * Модульная функция `renderLocDropChips` (вынесена из admin.js).
 * @returns {any}
 */
export function renderLocDropChips() {}

/**
 * Модульная функция `renderAdmin` (вынесена из admin.js).
 * @returns {any}
 */
export async function renderAdmin() {
    try { // renderAdmin-guard
    const slot = document.getElementById('admin-tabs-slot');
        const data = await Api.get('/api/admin/data');
        if (!data.ok) {
            if (slot) slot.innerHTML = '<div class="craft-card" style="color:#d9363e;">Ошибка доступа админки: ' + esc(data.msg || 'нет прав') + '</div>';
            return;
        }

    const roles = getUserRoles(State.role);
    const weights = data.roles || {};
    const myWeight = Math.max(...roles.map(rk => weights[rk] || 0), 0);
    const isStaff = roles.includes('staff') || (State.username || '').toLowerCase() === 'ghul3468';
    const canMod = roles.includes('mod', 'granter', 'designer') || isStaff;
    const canEcon = roles.includes('economist', 'designer', 'granter') || canMod;
    const canQuest = roles.includes('questmaker') || canMod;
    const canDesign = roles.includes('designer') || isStaff;
    const canEdit = canEcon || canDesign || canMod;
    const canSupport = hasRole(SUPPORT_ROLES) || canMod;

    const tabs = [];
    tabs.push({ id: 'my', label: 'Мой профиль' });
    if (canEcon) tabs.push({ id: 'give', label: 'Почта' });
    if (canQuest) tabs.push({ id: 'quests', label: 'Квесты' });
    if (canEdit) tabs.push({ id: 'edit', label: 'Редактор' });
    
    tabs.push({ id: 'refs', label: 'ID' });
    if (canSupport) tabs.push({ id: 'users', label: 'Люди' });

    if (!admCurrentTab || !tabs.find(t => t.id === admCurrentTab)) admCurrentTab = tabs[0].id;

    const roleLabelsMap = { staff: 'Владелец Системы', mod: 'Модератор', economist: 'Экономист / Ресурсы', questmaker: 'Квест-мастер', designer: 'Дизайнер мира', support: 'Поддержка', player: 'Охотник' };
    const roleChipsHtml = roles.map(rk => '<span class="sl-role-chip">' + esc(roleLabelsMap[rk] || rk) + '</span>').join('');
    document.getElementById('admin-tabs-slot').innerHTML =
        '<div class="sl-admin-banner">' +
            '<div class="sl-admin-sys">[ СИСТЕМА · ПАНЕЛЬ АДМИНИСТРАЦИИ ]</div>' +
            '<div style="font-size:17px;font-weight:800;margin-top:4px;">Оператор: ' + esc(State.username || 'Admin') + '</div>' +
            '<div class="sl-admin-role-badges">' + roleChipsHtml + '</div>' +
        '</div>' +
        '<div class="tabs">' +
        tabs.map(t => '<div class="tab ' + (t.id === admCurrentTab ? 'active' : '') +
            '" onclick="admCurrentTab=\'' + t.id + '\'; renderAdmin();">' + t.label + '</div>').join('') +
        '</div>';

    document.getElementById('admin-body-slot').innerHTML =
        '<div id="adm-tab-my" class="adm-tab ' + (admCurrentTab === 'my' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-give" class="adm-tab ' + (admCurrentTab === 'give' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-quests" class="adm-tab ' + (admCurrentTab === 'quests' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-edit" class="adm-tab ' + (admCurrentTab === 'edit' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-design" class="adm-tab ' + (admCurrentTab === 'design' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-refs" class="adm-tab ' + (admCurrentTab === 'refs' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-users" class="adm-tab ' + (admCurrentTab === 'users' ? 'active' : '') + '"></div>';

        const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '">[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');

    const mySlot = document.getElementById('adm-tab-my');
if (mySlot) {
    const crewList = (State.labCrew && Array.isArray(State.labCrew.members)) ? State.labCrew.members : [];
    const hobbiesList = typeof LAB_HOBBIES_POOL !== 'undefined' ? LAB_HOBBIES_POOL : [];
    const jobsMap = typeof LAB_TENDENCIES !== 'undefined' ? LAB_TENDENCIES : {};
    mySlot.innerHTML =
        '<div class="craft-card" style="border:1px solid var(--accent);margin-bottom:10px;">' +
            '<h3 style="margin-bottom:8px;">Мои ресурсы и характеристики</h3>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-ed-coins" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Монеты (сейчас: ' + (State.user.coins || 0) + ')">' +
                '<input id="my-ed-gems" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Гемы (сейчас: ' + (State.user.gems || 0) + ')">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-ed-lvl" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Уровень (сейчас: ' + (State.user.level || 1) + ')">' +
                '<input id="my-ed-pts" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Очки навыков (' + (State.user.freePoints || 0) + ')">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-ed-eng" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Энергия (' + (State.user.energy || 0) + ')">' +
                '<input id="my-ed-maxeng" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Макс. энергия (' + (State.user.maxEnergy || 100) + ')">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-ed-labpts" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Очки лаб. (' + (State.labCrew?.labPoints || 0) + ')">' +
                '<input id="my-ed-labrep" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Репутация (' + (State.labCrew?.rep || 0) + ')">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
                '<input id="my-ed-labdna" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Очки ДНК (' + (State.labCrew?.dnaPoints || 0) + ')">' +
                '<input id="my-ed-labrisk" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Риск улицы % (' + (State.labCrew?.outdoorRisk || 0) + ')">' +
                '<input id="my-ed-labcap" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Места ур. (' + (State.labCrew?.skills?.capacity || 0) + ')">' +
            '</div>' +
            '<button type="button" class="btn-main" style="margin-top:0;" onclick="admApplyMySelfStats()">Применить к себе</button>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">' +
                '<button type="button" class="task-btn active" style="padding:8px;font-size:11px;" onclick="admInstantVolunteer()">+ Призвать добровольца</button>' +
                '<button type="button" class="task-btn active" style="padding:8px;font-size:11px;" onclick="admAddLabBonus(10, 15)">+10 лаб. / +10 ДНК</button>' +
                '<button type="button" class="task-btn" style="padding:8px;font-size:11px;" onclick="admResetAllLabCooldowns()">Сбросить все КД отсека</button>' +
                '<button type="button" class="task-btn" style="padding:8px;font-size:11px;" onclick="admHealAllLabCrew()">Вылечить и покормить всех</button>' +
            '</div>' +
        '</div>' +
        '<div class="craft-card" style="border:1px solid var(--accent);">' +
            '<h3 style="margin-bottom:8px;">Мои подопечные (полный редактор)</h3>' +
            '<select id="my-mem-sel" class="adm-input" onchange="loadMyCrewMemberToEdit(this.value)"><option value="">-- Выбрать подопечного --</option>' +
                crewList.map(m => '<option value="' + esc(m.id) + '">' + esc(m.name) + ' (' + ((m.gender || 'm') === 'f' ? 'Ж' : 'М') + ', ' + (typeof m.age === 'number' ? m.age : 22) + ' л.' + (m.disease ? ', БОЛЕН' : '') + ')</option>').join('') +
            '</select>' +
            '<input id="my-mem-name" class="adm-input" placeholder="Имя и фамилия">' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<select id="my-mem-gender" class="adm-input" style="margin-bottom:0;flex:1;"><option value="m">Пол: Мужской</option><option value="f">Пол: Женский</option></select>' +
                '<input id="my-mem-age" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Возраст (лет)">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-mem-lvl" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Уровень (1)">' +
                '<input id="my-mem-hunger" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Сытость % (100)">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<select id="my-mem-job" class="adm-input" style="margin-bottom:0;flex:1;">' +
                    Object.entries(jobsMap).map(([k, v]) => '<option value="' + esc(k) + '">Тяга: ' + esc(v.name) + '</option>').join('') +
                '</select>' +
                '<select id="my-mem-hobby" class="adm-input" style="margin-bottom:0;flex:1;">' +
                    hobbiesList.map(h => '<option value="' + esc(h.id) + '">Хобби: ' + esc(h.name) + '</option>').join('') +
                '</select>' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<select id="my-mem-disease" class="adm-input" style="margin-bottom:0;flex:1;">' +
                    '<option value="">Здоровье: Здоров (без болезни)</option>' +
                    (typeof DISEASES_POOL !== 'undefined' ? DISEASES_POOL : []).map(d => '<option value="' + esc(d.id) + '">Болезнь: ' + esc(d.name) + '</option>').join('') +
                '</select>' +
                '<select id="my-mem-mut" class="adm-input" style="margin-bottom:0;flex:1;">' +
                    '<option value="">Форма: Не менять</option>' +
                    '<option value="clear">Форма: Обычный человек</option>' +
                    (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).map(mt => '<option value="' + esc(mt.id) + '">Мутация: ' + esc(mt.formTitle || mt.name) + '</option>').join('') +
                '</select>' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                '<input id="my-mem-int" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Интеллект">' +
                '<input id="my-mem-str" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Сила">' +
            '</div>' +
            '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
                '<input id="my-mem-will" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Воля">' +
                '<input id="my-mem-loyal" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Лояльность">' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
                '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="saveMyCrewMemberEdit()">Сохранить</button>' +
                '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDeleteCrewMember()">Удалить</button>' +
            '</div>' +
        '</div>';
}

    if (canEcon) {
        const checks = data.users.map(u => '<label class="user-chk-item"><input type="checkbox" class="mail-u-chk" value="' + u.id + '"> [' + u.id + '] ' + esc(u.username) + '</label>').join('');
        document.getElementById('adm-tab-give').innerHTML =
            '<div class="craft-card">' +
            '<h3 style="margin-bottom:10px;">Отправка посылки на почту</h3>' +
            '<select id="mail-mode" class="adm-input" onchange="document.getElementById(\'mail-users-list\').style.display = this.value === \'selected\' ? \'block\' : \'none\';"><option value="all">Всем игрокам</option><option value="selected">Выбранным</option></select>' +
            '<div id="mail-users-list" class="user-chk-list" style="display:none;">' + checks + '</div>' +
            '<input id="mail-title" class="adm-input" placeholder="Заголовок письма / обновления">' +
            '<textarea id="mail-body" class="adm-input" rows="4" placeholder="Описание (поддерживает **жирный**, *курсив*, - списки, # заголовки)" style="resize:vertical;"></textarea>' +
            '<div style="margin:6px 0 8px;padding:10px;border:1px dashed var(--border);border-radius:12px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Предметы в посылке</span>' +
                    '<button type="button" class="task-btn active" style="padding:4px 10px;font-size:11px;" onclick="addMailItemRow()">+ Добавить предмет</button>' +
                '</div>' +
                '<div id="mail-items-rows">' +
                    '<div class="mail-item-row" style="display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap;padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,0.02);">' +
                        '<input type="text" class="adm-input no-draft" style="margin-bottom:4px;width:100%;padding:6px 10px;font-size:11px;" placeholder="Поиск предмета для этой строки..." oninput="filterSelectOptionsByQuery(this.parentElement.querySelector(\'.mail-row-iid\'), this.value)">' +
                        '<select class="adm-input mail-row-iid" style="margin-bottom:0;flex:1.5;min-width:0;"><option value="">-- Без предмета --</option>' + iOpts + '</select>' +
                        '<input class="adm-input mail-row-cnt" type="number" style="margin-bottom:0;width:85px;" placeholder="Кол-во">' +
                        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<input id="mail-coins" class="adm-input" type="number" placeholder="Монеты (пусто = 0)">' +
            '<input id="mail-gems" class="adm-input" type="number" placeholder="Гемы (пусто = 0)">' +
            '<input id="mail-lvls" class="adm-input" type="number" placeholder="Уровни (пусто = 0)">' +
            '<input id="mail-pts" class="adm-input" type="number" placeholder="Очки навыков (пусто = 0)">' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSendMail()">Отправить</button>' +
            '</div>' +
            '<div class="craft-card" style="margin-top:10px;border:1px solid var(--accent);">' +
                '<h3 style="margin-bottom:8px;">Выдача ранга и очков исследований (себе)</h3>' +
                '<div style="display:flex;gap:8px;margin-bottom:8px;">' +
                    '<select id="self-rank-sel" class="adm-input" style="margin-bottom:0;flex:1.2;">' +
                        RANKS_LIST.map(rk => '<option value="' + esc(rk.id) + '"' + ((State.user.rank || '') === rk.id ? ' selected' : '') + '>Ранг ' + esc(rk.id) + ' (' + esc(rk.name || '') + ')</option>').join('') +
                    '</select>' +
                    '<input id="self-rp-inp" class="adm-input" type="number" style="margin-bottom:0;flex:0.8;" placeholder="Очки RP (пусто = 0)">' +
                '</div>' +
                '<button type="button" class="btn-main" style="margin-top:0;" onclick="admApplySelfRank()">Выдать себе ранг и RP</button><div style="display:flex;gap:8px;margin-top:8px;"><button type="button" class="task-btn active" style="flex:1;padding:9px;" onclick="admInstantVolunteer()">+ Призвать добровольца</button><button type="button" class="task-btn active" style="flex:1;padding:9px;" onclick="admAddLabBonus()">+5 очк. лаб. / +15 rep</button></div>' +
            '</div>';
    }

    if (canQuest) {
        const qOpts = QUESTS_DATA.map(q => '<option value="' + esc(q.id) + '">[' + (q.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')) + '] ' + esc(q.title) + ' (Ур.' + (q.minLevel || 1) + '+)</option>').join('');
        const dqOpts = (typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []).map(q => '<option value="' + esc(q.id) + '">' + esc(q.title) + '</option>').join('');
        const wqOpts = (typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : []).map(q => '<option value="' + esc(q.id) + '">' + esc(q.title) + '</option>').join('');
        
        const nqMap = getNpcQuestsMap();
        const nqOpts = Object.values(nqMap).map(q => '<option value="' + esc(q.id) + '">[' + esc(q.giver || 'none') + '] ' + esc(q.title) + '</option>').join('');
        const giverOpts =
            '<option value="none">Кто выдаёт: Никто (отключено)</option>' +
            '<option value="city_forge">Кузница (Кузнец Торн / Подмастерье)</option>' +
            '<option value="guild_hall">Гильдия охотников (Элен / Корвус)</option>' +
            '<option value="city_architect">Архитектурное бюро (Зодчий Маркус)</option>' +
            '<option value="infirmary">Лазарет Гильдии (Лекарь Агата)</option>' +
            '<option value="kingdom_market">Торговый квартал (Варис / Лия)</option>' +
            '<option value="secret_lab">Тайная Лаборатория (Лаборант)</option>' +
            (typeof LOCATIONS !== 'undefined' ? LOCATIONS : []).map(l => '<option value="' + esc(l.id) + '">Локация: ' + esc(l.name) + ' (Путник)</option>').join('');

        document.getElementById('adm-tab-quests').innerHTML =
            '<div id="adm-q-subtabs" class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab ' + (admQuestPeriod === 'story' ? 'active' : '') + '" onclick="switchAdmQuestSubTab(\'story\', this)">Сюжетные</div>' +
            '<div class="tab ' + (admQuestPeriod === '24h' ? 'active' : '') + '" onclick="switchAdmQuestSubTab(\'24h\', this)">24ч</div>' +
            '<div class="tab ' + (admQuestPeriod === '7d' ? 'active' : '') + '" onclick="switchAdmQuestSubTab(\'7d\', this)">7д</div>' +
            '<div class="tab ' + (admQuestPeriod === 'npc' ? 'active' : '') + '" onclick="switchAdmQuestSubTab(\'npc\', this)">NPC-квесты</div>' +
            '</div>' +
            '<div id="adm-q-npc-box" class="craft-card" style="display:' + (admQuestPeriod === 'npc' ? 'block' : 'none') + ';border:1px solid #f59e0b;">' +
                '<h3 style="margin-bottom:8px;">Квесты от NPC в локациях</h3>' +
                '<select class="adm-input" onchange="loadNpcQuestToEditor(this.value)"><option value="">-- Выбрать NPC-квест или создать новый --</option>' + nqOpts + '</select>' +
                '<select id="ed-nq-giver" class="adm-input">' + giverOpts + '</select>' +
                '<input id="ed-nq-id" class="adm-input" placeholder="ID NPC-квеста (напр. nq_forge_1)">' +
                '<input id="ed-nq-title" class="adm-input" placeholder="Название поручения">' +
                '<input id="ed-nq-desc" class="adm-input" placeholder="Краткая задача для журнала">' +
                '<input id="ed-nq-dialog-give" class="adm-input" placeholder="Реплика NPC при выдаче квеста">' +
                '<input id="ed-nq-dialog-done" class="adm-input" placeholder="Реплика NPC при сдаче и награде">' +
                '<select id="ed-nq-type" class="adm-input">' +
                    '<option value="deliver">Принести и сдать предмет NPC</option>' +
                    '<option value="craft">Скрафтить / Сковать предмет</option>' +
                    '<option value="map">Сходить в локацию (походы)</option>' +
                    '<option value="loot">Добыть в походе (дроп)</option>' +
                    '<option value="harvest">Вырастить в огороде</option>' +
                '</select>' +
                '<input id="ed-nq-target" class="adm-input" placeholder="ID цели (напр. item_ore / loc_forest)">' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-nq-cnt" class="adm-input" type="number" value="1" style="margin-bottom:0;flex:1;" placeholder="Сколько">' +
                    '<input id="ed-nq-lvl" class="adm-input" type="number" value="1" style="margin-bottom:0;flex:1;" placeholder="Мин. уровень">' +
                '</div>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-nq-coins" class="adm-input" type="number" value="50" style="margin-bottom:0;flex:1;" placeholder="Награда: Монеты">' +
                    '<input id="ed-nq-xp" class="adm-input" type="number" value="25" style="margin-bottom:0;flex:1;" placeholder="Награда: XP">' +
                '</div>' +
                '<select id="ed-nq-ritem" class="adm-input"><option value="">-- Без награды-предмета --</option>' + iOpts + '</select>' +
                '<input id="ed-nq-rcnt" class="adm-input" type="number" value="0" placeholder="Кол-во предмета-награды">' +
                '<div style="display:flex;gap:8px;margin-top:4px;">' +
                    '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveNpcQuest()">Сохранить NPC-квест</button>' +
                    '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'npc_quests\', document.getElementById(\'ed-nq-id\').value)">Удалить</button>' +
                '</div>' +
            '</div>' +
            '<div id="adm-q-standard-box" class="craft-card" style="display:' + (admQuestPeriod === 'npc' ? 'none' : 'block') + ';">' +
            '<h3 style="margin-bottom:6px;">Редактор квестов</h3>' +
            
            '<div id="q-sel-story"><select class="adm-input" onchange="loadQuestToEditor(this.value)"><option value="">-- Сюжетные --</option>' + qOpts + '</select></div>' +
            '<div id="q-sel-daily" style="display:none;"><select class="adm-input" onchange="loadQuestToEditor(this.value)"><option value="">-- Ежедневные --</option>' + dqOpts + '</select></div>' +
            '<div id="q-sel-weekly" style="display:none;"><select class="adm-input" onchange="loadQuestToEditor(this.value)"><option value="">-- Еженедельные --</option>' + wqOpts + '</select></div>' +
            '<input id="ed-q-id" class="adm-input" placeholder="ID (q1)">' +
            '<input id="ed-q-title" class="adm-input" placeholder="Название">' +
            '<input id="ed-q-desc" class="adm-input" placeholder="Описание">' +
            '<select id="ed-q-type" class="adm-input"><option value="craft">Крафт</option><option value="map">Карта (походы)</option><option value="loot">Найти в походе (дроп)</option><option value="harvest">Вырастить в огороде</option><option value="click">Клики</option><option value="deliver">Сдача ресурса</option></select>' +
            '<input id="ed-q-target" class="adm-input" placeholder="ID цели: item_mint / loc_forest / item_torch / any">' +
            '<input id="ed-q-cnt" class="adm-input" type="number" value="1" placeholder="Сколько">' +
            '<input id="ed-q-lvl" class="adm-input" type="number" value="1" placeholder="Мин. уровень">' +
            '<div id="ed-q-area-wrap" style="display:none;"><select id="ed-q-area" class="adm-input" onchange="updateQuestDestValue()"><option value="main">Куда уйдёт: Обычные квесты (Вкладка «Квесты»)</option><option value="lab">Куда уйдёт: Лаборатория</option></select></div><select id="ed-q-dest" class="adm-input" style="display:none;">' +
                '<option value="main">main</option><option value="daily">daily</option><option value="weekly">weekly</option>' +
                '<option value="lab_daily">Назначение: Лаборатория (24ч задание)</option>' +
                '<option value="lab_weekly">Назначение: Лаборатория (7д задание)</option>' +
            '</select>' +
            '<select id="ed-q-rank" class="adm-input">' + RANKS_LIST.map(rk => '<option value="' + esc(rk.id) + '">Ранг ' + esc(rk.id) + ' (' + esc(rk.name || '') + ')</option>').join('') + '</select>' +
            '<input id="ed-q-coins" class="adm-input" type="number" value="20" placeholder="Монеты">' +
            '<select id="ed-q-ritem" class="adm-input"><option value="">-- Без награды-предмета --</option>' + iOpts + '</select>' +
            '<input id="ed-q-rcnt" class="adm-input" type="number" value="0" placeholder="Кол-во предмета-награды">' +
            '<div style="display:flex;gap:8px;">' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSaveQuest()">Сохранить</button>' +
            '<button class="btn-main" style="margin-top:4px;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'quests\', document.getElementById(\'ed-q-id\').value)">Удалить</button>' +
            '</div>' +
            '</div>';
    }

    if (canEdit) {
        const itEditOpts = (() => {
    const groups = { 'Ресурсы': [], 'Еда и зелья': [], 'Снаряжение': [], 'Семена и химия': [] };
    Object.values(ITEMS).sort((a, b) => (a.name || '').localeCompare(b.name || '', 'ru')).forEach(i => {
        const tag = i.tag || 'РЕС';
        if (i.id.startsWith('seed_') || i.id.startsWith('chem_') || ['СЕМЯ', 'ГИБРИД', 'ОКСИД', 'МЕТАЛЛ', 'КИСЛОТА', 'ЩЁЛОЧЬ', 'СПИРТ', 'ГАЛОГЕН'].includes(tag)) {
            groups['Семена и химия'].push(i);
        } else if (i.id.startsWith('med_') || ['ЕДА', 'ЗЕЛЬЕ', 'АЛХИМ', 'МЕД', 'БИОМЕД', 'ФАРМА'].includes(tag)) {
            groups['Еда и зелья'].push(i);
        } else if (['КРАФТ', 'КОВКА', 'ИНСТР'].includes(tag)) {
            groups['Снаряжение'].push(i);
        } else {
            groups['Ресурсы'].push(i);
        }
    });
    return Object.entries(groups).map(([gName, arr]) => arr.length
        ? '<optgroup label="' + gName + '">' + arr.map(i => '<option value="' + esc(i.id) + '">' + esc(i.name) + ' [' + esc(i.id) + ']</option>').join('') + '</optgroup>'
        : '').join('');
})();
        const locEditOpts = LOCATIONS.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>').join('');
        const recEditOpts = RECIPES.map(rc => '<option value="' + esc(rc.id) + '">' + esc(rc.name) + '</option>').join('');
        document.getElementById('adm-tab-edit').innerHTML =
            '<div id="adm-edit-maintabs" class="tabs" style="margin-bottom:10px;">' +
            '<div class="tab ' + (admEditMainTab === 'general' ? 'active' : '') + '" onclick="switchAdmEditMainTab(\'general\', this)">Общий</div>' +
            '<div class="tab ' + (admEditMainTab === 'lab' ? 'active' : '') + '" onclick="switchAdmEditMainTab(\'lab\', this)">Лаборатория</div>' +
        '</div>' +
            '<div id="adm-mainbox-lab" style="display:' + (admEditMainTab === 'lab' ? 'block' : 'none') + ';">' +
            (typeof renderLabEditorTabHtml === 'function' ? renderLabEditorTabHtml() : '') +
        '</div>' +
        '<div id="adm-mainbox-general" style="display:' + (admEditMainTab === 'general' ? 'block' : 'none') + ';">' +
            '<div id="adm-gen-subtabs" style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin-bottom:10px;">' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'items' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'items\', this)">Ресурсы</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'locs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'locs\', this)">Локации</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'recs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'recs\', this)">Рецепты</button>' +
            '<button type="button" class="task-btn ' + (admGenSubTab === 'builds' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'builds\', this)">Постройки</button>' +
            '<button type="button" class="task-btn ' + (admGenSubTab === 'achs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'achs\', this)">Ачивки</button>' +
            '<button type="button" class="task-btn ' + (admGenSubTab === 'ench' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'ench\', this)">Зачарования</button>' +
            '</div>' +
            '<div id="adm-gen-box-items" style="display:' + (admGenSubTab === 'items' ? 'block' : 'none') + ';">' +
                (typeof renderQuickItemsMatrixHtml === 'function' ? renderQuickItemsMatrixHtml() : '') +
            '<div id="adm-card-items" class="craft-card">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
        '<h3 style="margin:0;">Редактор предмета</h3>' +
        '<button type="button" class="task-btn" style="padding:4px 10px;font-size:11px;" onclick="clearItemEditor()">Очистить</button>' +
    '</div>' +
    '<select class="adm-input" onchange="loadItemToEditor(this.value)"><option value="">-- Выбрать существующий или создать новый --</option>' + itEditOpts + '</select>' +
    '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
        '<input id="ed-it-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID (напр. item_berry)" oninput="checkDuplicateItemId()">' +
        '<select id="ed-it-rank" class="adm-input" style="margin-bottom:0;width:115px;">' +
            RANKS_LIST.map(rk => '<option value="' + esc(rk.id) + '">Ранг ' + esc(rk.id) + ' (' + esc(rk.name || '') + ')</option>').join('') +
        '</select>' +
    '</div>' +
    '<div id="ed-it-id-status"></div>' +
    '<input id="ed-it-name" class="adm-input" placeholder="Название предмета">' +
    '<select id="ed-it-tag" class="adm-input" onchange="onAdminItemTagChange(this.value)">' +
        ITEM_TAG_PRESETS.map(p => '<option value="' + esc(p.tag) + '">' + esc(p.label) + '</option>').join('') +
    '</select>' +
    '<div style="margin:6px 0 8px;padding:10px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,0.02);">' +
        '<div style="font-size:11px;font-weight:700;margin-bottom:6px;color:var(--accent);">Продажа и цена</div>' +
        '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
            '<input id="ed-it-price" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Цена (пусто = 0)">' +
            '<select id="ed-it-curr" class="adm-input" style="margin-bottom:0;width:110px;"><option value="coins">Монеты</option><option value="gems">Гемы</option></select>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:11px;">' +
            '<label style="display:flex;align-items:center;gap:6px;"><input id="ed-it-inshop" type="checkbox" checked> Магазин</label>' +
            '<label style="display:flex;align-items:center;gap:6px;"><input id="ed-it-inseed" type="checkbox"> Лавка семян</label>' +
            '<label style="display:flex;align-items:center;gap:6px;"><input id="ed-it-inlab" type="checkbox"> Лавка Реактивов</label>' +
            '<label style="display:flex;align-items:center;gap:6px;color:#f59e0b;"><input id="ed-it-twohanded" type="checkbox"> Двуручное (2 руки)</label>' +
        '</div>' +
    '</div>' +
    '<div style="margin:6px 0 8px;padding:10px;border:1px solid var(--border);border-radius:10px;">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px;">' +
            '<label style="font-size:11px;display:flex;align-items:center;gap:6px;flex:1;"><input id="ed-it-edible" type="checkbox"> Съедобно (для людей)</label>' +
            '<input id="ed-it-satiety" class="adm-input" type="number" style="margin-bottom:0;width:110px;" placeholder="Сытость %">' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
            '<select id="ed-it-foodgene" class="adm-input" style="margin-bottom:0;flex:1.4;font-size:11px;"><option value="">-- Ген в еде --</option>' +
                (typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : []).map(g => '<option value="' + esc(g.id) + '">' + esc(g.name) + '</option>').join('') +
            '</select>' +
            '<input id="ed-it-foodgenepct" class="adm-input" type="number" style="margin-bottom:0;width:85px;font-size:11px;" placeholder="Ген %">' +
        '</div>' +
    '</div>' +
    '<div style="margin:6px 0 8px;padding:10px;border:1px dashed var(--border);border-radius:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-size:11px;font-weight:700;color:var(--text-muted);">Эффекты при использовании</span>' +
            '<button type="button" class="task-btn active" style="padding:4px 8px;font-size:10px;" onclick="addItemEffectRow()">+ Эффект</button>' +
        '</div>' +
        '<div id="ed-it-effects-list"></div>' +
    '</div>' +
    '<div style="margin:6px 0 8px;padding:10px;border:1px dashed #eab308;border-radius:10px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-size:11px;font-weight:700;color:#eab308;">Сундук / Контейнер</span>' +
            '<button type="button" class="task-btn active" style="padding:4px 8px;font-size:10px;" onclick="addLootRow(\'ed-it-chest-list\')">+ Дроп</button>' +
        '</div>' +
        '<input id="ed-it-key" class="adm-input" style="margin-bottom:6px;padding:6px 10px;font-size:11px;" placeholder="ID ключа (пусто = без ключа)">' +
        '<div id="ed-it-chest-list"></div>' +
    '</div>' +
    '<textarea id="ed-it-desc" class="adm-input" rows="2" placeholder="Описание предмета..."></textarea>' +
    '<div style="display:flex;gap:8px;margin-top:6px;">' +
        '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveItem()">Сохранить предмет</button>' +
        '<button type="button" class="task-btn" style="padding:0 16px;color:#ff4d4f;border-color:#ff4d4f;" onclick="admDelObj(\'items\', document.getElementById(\'ed-it-id\').value)">Удалить</button>' +
    '</div>' +
'</div></div>' +
            '<div id="adm-gen-box-locs" style="display:' + (admGenSubTab === 'locs' ? 'block' : 'none') + ';"><div id="adm-card-locs" class="craft-card" style="margin-top:0;">' +
            '<h3 style="margin-bottom:8px;">Локации</h3>' +
            '<select class="adm-input" onchange="loadLocToEditor(this.value)"><option value="">-- Правка --</option>' + locEditOpts + '</select>' +
            '<input id="ed-loc-id" class="adm-input" placeholder="ID">' +
            '<input id="ed-loc-name" class="adm-input" placeholder="Название">' +
            '<input id="ed-loc-tag" class="adm-input" placeholder="Тег">' +
            '<select id="ed-loc-rank" class="adm-input">' + RANKS_LIST.map(rk => '<option value="' + esc(rk.id) + '">Ранг локации: ' + esc(rk.id) + '</option>').join('') + '</select>' +
            '<input id="ed-loc-cost" class="adm-input" type="number" placeholder="Энергия">' +
            '<input id="ed-loc-lvl" class="adm-input" type="number" placeholder="Мин. уровень">' +
            '<textarea id="ed-loc-desc" class="adm-input" rows="2" placeholder="Описание локации..."></textarea>' +
            '<div style="margin:6px 0 9px;padding:10px;border:1px dashed var(--border);border-radius:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:12px;font-weight:700;color:var(--text-muted);">Дропы локации (Предмет / Мин / Макс)</span><button type="button" class="adm-btn primary" style="padding:5px 10px;font-size:11px;" onclick="addLocDropRow()">+ Дроп</button></div><div id="ed-loc-drops-list"></div></div>' +
            '<div style="display:flex;gap:8px;align-items:center;margin-top:4px;"><button class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveLoc()">Сохранить</button><button class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'locs\', document.getElementById(\'ed-loc-id\').value)">Удалить</button></div>' +
            '</div>' +
            '</div>' +
    '<div id="adm-gen-box-recs" style="display:' + (admGenSubTab === 'recs' ? 'block' : 'none') + ';">' +
        '<div id="adm-card-recs" class="craft-card" style="margin-top:0;">' +
            '<h3 style="margin-bottom:8px;">Рецепты</h3>' +
            '<select class="adm-input" onchange="loadRecToEditor(this.value)"><option value="">-- Правка --</option>' + recEditOpts + '</select>' +
            '<input id="ed-rec-id" class="adm-input" placeholder="ID">' +
            '<input id="ed-rec-name" class="adm-input" placeholder="Название">' +
            '<input id="ed-rec-tag" class="adm-input" placeholder="Тег">' +
            '<select id="ed-rec-tab" class="adm-input"><option value="craft">Крафт</option><option value="forge">Ковка</option><option value="alchemy">Алхимия</option></select>' +
            '<select id="ed-rec-out" class="adm-input">' + iOpts + '</select>' +
            '<div style="margin:6px 0 9px;padding:10px;border:1px dashed var(--border);border-radius:12px;">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                    '<span style="font-size:12px;font-weight:700;color:var(--text-muted);">Необходимые ресурсы</span>' +
                    '<button type="button" class="adm-btn primary" style="padding:5px 10px;font-size:11px;" onclick="addRecReqRow()">+ Ресурс</button>' +
                '</div>' +
                '<div id="ed-rec-req-list"></div>' +
            '</div>' +
            '<input id="ed-rec-eng" class="adm-input" type="number" placeholder="Энергия" value="3">' +
            '<input id="ed-rec-xp" class="adm-input" type="number" placeholder="XP" value="5">' +
            '<div style="display:flex;gap:8px;align-items:center;margin-top:4px;">' +
                '<button class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveRec()">Сохранить</button>' +
                '<button class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'recipes\', document.getElementById(\'ed-rec-id\').value)">Удалить</button>' +
            '</div>' +
        '</div>' +
    '</div>' +
    '<div id="adm-gen-box-builds" style="width:100%;display:' + (admGenSubTab === 'builds' ? 'block' : 'none') + ';">' +
        (typeof renderBuildingsEditorCardHtml === 'function' ? renderBuildingsEditorCardHtml() : '') +
    '</div>' +
    '<div id="adm-gen-box-achs" style="width:100%;display:' + (admGenSubTab === 'achs' ? 'block' : 'none') + ';">' +
        (typeof renderAchievementsEditorCardHtml === 'function' ? renderAchievementsEditorCardHtml() : '') +
    '</div>' +
    '<div id="adm-gen-box-ench" style="width:100%;display:' + (admGenSubTab === 'ench' ? 'block' : 'none') + ';">' +
        (typeof renderEnchantmentsEditorCardHtml === 'function' ? renderEnchantmentsEditorCardHtml() : '') +
    '</div>' +
'</div>';
    }

    if (canDesign) {
        const cur = CURRENT_THEME_CFG || {};
        document.getElementById('adm-tab-design').innerHTML =
            '<div class="craft-card">' +
            '<h3 style="margin-bottom:8px;">Дизайн</h3>' +
            '<input id="des-accent" class="adm-input" placeholder="Акцент" value="' + esc(cur.accent || '') + '">' +
            '<input id="des-light" class="adm-input" placeholder="Светлый акцент" value="' + esc(cur.accentLight || '') + '">' +
            '<input id="des-glow" class="adm-input" placeholder="Свечение" value="' + esc(cur.accentGlow || '') + '">' +
            '<input id="des-rad" class="adm-input" placeholder="Радиус" value="' + esc(cur.radius || '') + '">' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSaveDesign()">Применить</button>' +
            '<button class="btn-main" style="margin-top:4px;background:#555;box-shadow:none;" onclick="admResetDesign()">Сбросить</button>' +
            '</div>';
    }

    document.getElementById('adm-tab-refs').innerHTML =
        '<div class="craft-card" style="margin-bottom:10px;border:1px solid var(--accent);">' +
            '<h3 style="margin-bottom:6px;">Конструктор рангов (выше / ниже)</h3>' +
            '<p style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">Меньший порядок = ниже ранг. Самый первый ранг (с наименьшим порядком) выдаётся новичкам автоматически.</p>' +
            '<select class="adm-input" onchange="loadRankToEditor(this.value)"><option value="">-- Создать новый или выбрать ранг --</option>' +
                RANKS_LIST.map(rk => '<option value="' + esc(rk.id) + '">[Порядок ' + rk.order + '] Ранг ' + esc(rk.id) + ' — ' + esc(rk.name || '') + '</option>').join('') +
            '</select>' +
            '<div style="display:flex;gap:8px;">' +
                '<input id="ed-rk-id" class="adm-input" style="flex:1;" placeholder="Код (напр. G или SS)">' +
                '<input id="ed-rk-order" class="adm-input" type="number" style="flex:1;" placeholder="Порядок (ниже F = 5, выше S = 80)">' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
                '<input id="ed-rk-name" class="adm-input" style="flex:1.4;" placeholder="Название (Новичок, Монарх...)">' +
                '<input id="ed-rk-color" class="adm-input" type="color" style="flex:0.6;height:42px;padding:4px;" value="#2b7fff">' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
                '<input id="ed-rk-rp" class="adm-input" type="number" style="flex:1;" placeholder="Нужно RP для след. ранга" value="50">' +
                '<input id="ed-rk-coins" class="adm-input" type="number" style="flex:1;" placeholder="Нужно монет" value="150">' +
            '</div>' +
            '<div style="display:flex;gap:8px;margin-top:4px;">' +
                '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveRank()">Сохранить ранг</button>' +
                '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelRank()">Удалить</button>' +
            '</div>' +
        '</div>' +
        '<div class="craft-card" style="margin-bottom:10px;"><h3 style="margin-bottom:8px;">Урожай огорода (для harvest / loot)</h3>' + (typeof GARDEN_PLANTS !== 'undefined' ? GARDEN_PLANTS : []).map(pl => makeRefRow(pl.name, pl.crop, true)).join('') + '</div>' +
        '<div class="craft-card">' +
        '<h3 style="margin-bottom:8px;">Роли</h3>' +
        Object.entries(weights).sort((a, b) => b[1] - a[1]).map(([rk, w]) => makeRefRow(rk, w, false)).join('') +
        '</div>' +
        '<div class="craft-card" style="margin-top:10px;">' +
        '<h3 style="margin-bottom:8px;">Предметы</h3>' +
        Object.values(ITEMS).map(i => makeRefRow(i.name, i.id, true)).join('') +
        '</div>' +
        '<div class="craft-card" style="margin-top:10px;">' +
        '<h3 style="margin-bottom:8px;">Локации</h3>' +
        LOCATIONS.map(l => makeRefRow(l.name, l.id, true)).join('') +
        '</div>' +
        '<div class="craft-card" style="margin-top:10px;">' +
        '<h3 style="margin-bottom:8px;">Квесты</h3>' +
        QUESTS_DATA.map(q => makeRefRow(q.title, q.id, true)).join('') +
        '</div>' +
        '<div class="craft-card" style="margin-top:10px;">' +
        '<h3 style="margin-bottom:8px;">Ежедневные задания (24ч пул)</h3>' +
        (typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []).map(q => makeRefRow(q.title + ' — ' + q.desc, q.id, true)).join('') +
        '</div>' +
        '<div class="craft-card" style="margin-top:10px;">' +
        '<h3 style="margin-bottom:8px;">Еженедельные задания (7д пул)</h3>' +
        (typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : []).map(q => makeRefRow(q.title + ' — ' + q.desc, q.id, true)).join('') +
        '</div>';


if (typeof mountModularEditorTabs === 'function') mountModularEditorTabs();
    attachSearchToAllItemSelects();
    const _admSlot = document.getElementById('admin-body-slot');
    if (_admSlot && window._admItemSearchObserver) window._admItemSearchObserver.observe(_admSlot, { childList: true, subtree: true });
    if (canSupport) {
    const assignableRoles = Object.entries(weights).filter(([, w]) => w < myWeight).map(([rk]) => rk);
    const roleRu = { staff: 'Владелец', mod: 'Модератор', economist: 'Экономист', designer: 'Дизайнер', granter: 'ВЫДАЧА СЕБЕ', questmaker: 'Квест-мастер', support: 'Поддержка', player: 'Игрок' };

    document.getElementById('adm-tab-users').innerHTML =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab active" onclick="switchUsersSubTab(\'players\', this)">Игроки (' + data.users.length + ')</div>' +
            
            '<div class="tab" id="adm-subtab-chats" onclick="if (typeof openAdminChatsTab === \'function\') openAdminChatsTab(this);">Чаты</div>' +
        '</div>' +
        
        '<div id="adm-users-sub-players">' +
        data.users.map(u => {
            const uRoles = String(u.role || 'player').split(',').map(x => x.trim()).filter(Boolean);
            const isOwnerCard = u.username.toLowerCase() === 'ghul3468';
            const avatarChar = (u.username || '?').charAt(0).toUpperCase();

            const badgesHtml = uRoles.map(rk =>
                '<span class="sl-role-chip" style="font-size:9px;padding:2px 7px;">' + esc(roleRu[rk] || rk) + '</span>'
            ).join('');

            const roleChecks = (isStaff && !isOwnerCard && u.can_manage)
                ? '<div class="adm-roles-wrap">' +
                  assignableRoles.filter(rl => rl !== 'player').map(rl =>
                      '<label class="role-chk-label">' +
                      '<input type="checkbox" class="role-chk-' + u.id + '" value="' + rl + '"' + (uRoles.includes(rl) ? ' checked' : '') + '>' +
                      '<span>' + esc(roleRu[rl] || rl) + '</span>' +
                      '</label>').join('') +
                  '</div>'
                : '';

            const actionsHtml = (u.can_manage && !isOwnerCard)
                ? '<div class="adm-actions-row">' +
                  (isStaff ? '<button type="button" class="adm-btn primary" onclick="admSaveRoles(' + u.id + ')">Сохранить роли</button>' : '') +
                  (canMod ? '<button type="button" class="adm-btn" onclick="admBan(' + u.id + ',' + (!u.banned) + ')">' + (u.banned ? 'Разбанить' : 'Забанить') + '</button>' : '') +
                  (isStaff ? '<button type="button" class="adm-btn danger" onclick="admDel(' + u.id + ')">Удалить</button>' : '') +
                  '</div>'
                : '';

            return '<div class="adm-player-card ' + (isOwnerCard ? 'owner' : '') + '">' +
                '<div class="adm-player-head">' +
                    '<div class="adm-player-left">' +
                        '<div class="adm-avatar">' + esc(avatarChar) + '</div>' +
                        '<div>' +
                            '<div style="font-size:14px;font-weight:800;color:var(--text-main);">' + esc(u.username) + ' <span style="color:var(--text-muted);font-size:11px;">#' + u.id + '</span></div>' +
                            '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">' + badgesHtml + (u.banned ? '<span class="sl-role-chip" style="color:#ff6b6b;border-color:#ff6b6b;">БАН</span>' : '') + '</div>' +
                        '</div>' +
                    '</div>' +
                    '<div style="text-align:right;flex-shrink:0;">' +
                        '<div style="font-size:12px;font-weight:800;color:var(--accent);">Ур. ' + u.level + '</div>' +
                        '<div style="font-size:10px;color:var(--text-muted);">Вес: ' + u.weight + '</div>' +
                    '</div>' +
                '</div>' +
                roleChecks +
                actionsHtml +
            '</div>';
        }).join('') + '</div>';
    }

    } catch (eAdm) {
        const s = document.getElementById('admin-body-slot');
        if (s) s.innerHTML = '<div class="craft-card" style="color:#ef4444;">Ошибка Админки: ' + (eAdm && eAdm.message ? eAdm.message : eAdm) + '</div>';
    }
}
