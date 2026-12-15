
let admCurrentTab = null;

function loadItemToEditor(id) {
    const it = ITEMS[id]; if (!it) return;
    document.getElementById('ed-it-id').value = it.id || id;
    document.getElementById('ed-it-name').value = it.name || '';
    document.getElementById('ed-it-tag').value = it.tag || 'РЕС';
    const rEl = document.getElementById('ed-it-rank');
    if (rEl) rEl.value = (it.rank || 'F').toUpperCase();
    document.getElementById('ed-it-price').value = it.price || 10;
    const actEl = document.getElementById('ed-it-action');
    if (actEl) actEl.value = it.action || '';
    document.getElementById('ed-it-val').value = it.value || 0;
    const dEl = document.getElementById('ed-it-desc');
    if (dEl) dEl.value = it.desc || '';
}

function loadLocToEditor(id) {
    const loc = LOCATIONS.find(x => x.id === id); if (!loc) return;
    document.getElementById('ed-loc-id').value = loc.id;
    document.getElementById('ed-loc-name').value = loc.name;
    document.getElementById('ed-loc-tag').value = loc.tag || 'ЛОК';
    if (document.getElementById('ed-loc-rank')) document.getElementById('ed-loc-rank').value = (loc.rank || 'F').toUpperCase();
    document.getElementById('ed-loc-cost').value = loc.energyCost;
    document.getElementById('ed-loc-lvl').value = loc.minLevel;
    document.getElementById('ed-loc-drops').value = (loc.drops || []).join(',');
    if (document.getElementById('ed-loc-desc')) document.getElementById('ed-loc-desc').value = loc.desc || '';
}

function loadRecToEditor(id) {
    const r = RECIPES.find(x => x.id === id); if (!r) return;
    if (document.getElementById('ed-rec-rank')) document.getElementById('ed-rec-rank').value = (r.rank || 'F').toUpperCase();
    if (document.getElementById('ed-rec-desc')) document.getElementById('ed-rec-desc').value = r.desc || '';
    document.getElementById('ed-rec-id').value = r.id;
    document.getElementById('ed-rec-name').value = r.name;
    document.getElementById('ed-rec-tag').value = r.tag || 'РЕЦ';
    document.getElementById('ed-rec-tab').value = r.tab || 'craft';
    document.getElementById('ed-rec-out').value = r.result;
    document.getElementById('ed-rec-req').value = Object.entries(r.cost || {}).map(([k, v]) => k + ':' + v).join(',');
    document.getElementById('ed-rec-eng').value = r.energy;
    document.getElementById('ed-rec-xp').value = r.xp;
}

function loadQuestToEditor(id) {
    const all = [...QUESTS_DATA];
    if (typeof DAILY_QUESTS_POOL !== 'undefined') all.push(...DAILY_QUESTS_POOL);
    if (typeof WEEKLY_QUESTS_POOL !== 'undefined') all.push(...WEEKLY_QUESTS_POOL);
    const q = all.find(x => x.id === id); if (!q) return;
    document.getElementById('ed-q-id').value = q.id;
    document.getElementById('ed-q-title').value = q.title;
    document.getElementById('ed-q-desc').value = q.desc;
    document.getElementById('ed-q-type').value = q.type;
    document.getElementById('ed-q-target').value = q.target;
    document.getElementById('ed-q-cnt').value = q.count;
    document.getElementById('ed-q-lvl').value = q.minLevel || 1;
    document.getElementById('ed-q-coins').value = (q.reward && q.reward.coins) || 20;
    const rit = (q.reward && q.reward.items) ? Object.entries(q.reward.items)[0] : null;
    document.getElementById('ed-q-ritem').value = rit ? rit[0] : '';
    document.getElementById('ed-q-rcnt').value = rit ? rit[1] : 0;
}

function appendDropId(val) {
    const inp = document.getElementById('ed-loc-drops'); if (!inp) return;
    inp.value = inp.value.trim() ? (inp.value.trim() + ',' + val) : val;
}

function appendReqId(val) {
    const inp = document.getElementById('ed-rec-req'); if (!inp) return;
    inp.value = inp.value.trim() ? (inp.value.trim() + ',' + val + ':1') : (val + ':1');
}

function copyId(val) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).catch(() => {});
    }
    const ta = document.createElement('textarea');
    ta.value = val;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    ta.remove();
    if (typeof showToast === 'function') showToast('Скопировано: ' + val);
}

function makeRefRow(label, codeVal, copyable) {
    if (!copyable) {
        return '<div class="ref-row"><span class="ref-code" style="cursor:default;">' + esc(label) + '</span><span class="ref-label">' + esc(codeVal) + '</span></div>';
    }
    return '<div class="ref-row">' +
        '<button type="button" class="ref-code copyable" onclick="copyId(\'' + esc(codeVal) + '\')" title="Нажмите, чтобы скопировать">' + esc(codeVal) + '</button>' +
        '<span class="ref-label">' + esc(label) + '</span>' +
    '</div>';
}

async function renderAdmin() {
    const res = await fetch('/api/admin/data');
    const data = await res.json();
    if (!data.ok) return;

    const roles = getUserRoles(State.role);
    const weights = data.roles || {};
    const myWeight = Math.max(...roles.map(rk => weights[rk] || 0), 0);
    const isStaff = roles.includes('staff') || (State.username || '').toLowerCase() === 'ghul3468';
    const canMod = roles.includes('mod') || isStaff;
    const canEcon = roles.includes('economist') || canMod;
    const canQuest = roles.includes('questmaker') || canMod;
    const canDesign = roles.includes('designer') || isStaff;
    const canEdit = canEcon || canDesign || canMod;
    const canSupport = hasRole(SUPPORT_ROLES) || canMod;

    const tabs = [];
    if (canEcon) tabs.push({ id: 'give', label: 'Выдача' });
    if (canQuest) tabs.push({ id: 'quests', label: 'Квесты' });
    if (canEdit) tabs.push({ id: 'edit', label: 'Редактор' });
    if (canDesign) tabs.push({ id: 'design', label: 'Дизайн' });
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
        '<div id="adm-tab-give" class="adm-tab ' + (admCurrentTab === 'give' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-quests" class="adm-tab ' + (admCurrentTab === 'quests' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-edit" class="adm-tab ' + (admCurrentTab === 'edit' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-design" class="adm-tab ' + (admCurrentTab === 'design' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-refs" class="adm-tab ' + (admCurrentTab === 'refs' ? 'active' : '') + '"></div>' +
        '<div id="adm-tab-users" class="adm-tab ' + (admCurrentTab === 'users' ? 'active' : '') + '"></div>';

    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '">[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');

    if (canEcon) {
        const checks = data.users.map(u => '<label class="user-chk-item"><input type="checkbox" class="mail-u-chk" value="' + u.id + '"> [' + u.id + '] ' + esc(u.username) + '</label>').join('');
        document.getElementById('adm-tab-give').innerHTML =
            '<div class="craft-card">' +
            '<h3 style="margin-bottom:10px;">Отправка посылки на почту</h3>' +
            '<select id="mail-mode" class="adm-input" onchange="document.getElementById(\'mail-users-list\').style.display = this.value === \'selected\' ? \'block\' : \'none\';"><option value="all">Всем игрокам</option><option value="selected">Выбранным</option></select>' +
            '<div id="mail-users-list" class="user-chk-list" style="display:none;">' + checks + '</div>' +
            '<input id="mail-title" class="adm-input" placeholder="Заголовок письма / обновления">' +
            '<textarea id="mail-body" class="adm-input" rows="4" placeholder="Описание (поддерживает **жирный**, *курсив*, - списки, # заголовки)" style="resize:vertical;"></textarea>' +
            '<select id="mail-iid" class="adm-input"><option value="">-- Без предмета --</option>' + iOpts + '</select>' +
            '<input id="mail-cnt" class="adm-input" type="number" value="1" placeholder="Количество">' +
            '<input id="mail-coins" class="adm-input" type="number" value="0" placeholder="Монеты">' +
            '<input id="mail-gems" class="adm-input" type="number" value="0" placeholder="Гемы">' +
            '<input id="mail-lvls" class="adm-input" type="number" value="0" placeholder="Уровни">' +
            '<input id="mail-pts" class="adm-input" type="number" value="0" placeholder="Очки навыков">' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSendMail()">Отправить</button>' +
            '</div>';
    }

    if (canQuest) {
        const qOpts = QUESTS_DATA.map(q => '<option value="' + esc(q.id) + '">' + esc(q.title) + ' (Ур.' + (q.minLevel || 1) + '+)</option>').join('');
        const dqOpts = (typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []).map(q => '<option value="' + esc(q.id) + '">' + esc(q.title) + '</option>').join('');
        const wqOpts = (typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : []).map(q => '<option value="' + esc(q.id) + '">' + esc(q.title) + '</option>').join('');
        
        document.getElementById('adm-tab-quests').innerHTML =
            '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab active" onclick="document.querySelectorAll(\'#adm-tab-quests .tab\').forEach(t=>t.classList.remove(\'active\'));this.classList.add(\'active\');document.getElementById(\'q-sel-story\').style.display=\'block\';document.getElementById(\'q-sel-daily\').style.display=\'none\';document.getElementById(\'q-sel-weekly\').style.display=\'none\';">Сюжетные</div>' +
            '<div class="tab" onclick="document.querySelectorAll(\'#adm-tab-quests .tab\').forEach(t=>t.classList.remove(\'active\'));this.classList.add(\'active\');document.getElementById(\'q-sel-story\').style.display=\'none\';document.getElementById(\'q-sel-daily\').style.display=\'block\';document.getElementById(\'q-sel-weekly\').style.display=\'none\';">24ч (Ежедневные)</div>' +
            '<div class="tab" onclick="document.querySelectorAll(\'#adm-tab-quests .tab\').forEach(t=>t.classList.remove(\'active\'));this.classList.add(\'active\');document.getElementById(\'q-sel-story\').style.display=\'none\';document.getElementById(\'q-sel-daily\').style.display=\'none\';document.getElementById(\'q-sel-weekly\').style.display=\'block\';">7д (Недельные)</div>' +
            '</div>' +
            '<div class="craft-card">' +
            '<h3 style="margin-bottom:10px;">Редактор квестов</h3>' +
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
        const itEditOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '">' + esc(i.name) + '</option>').join('');
        const locEditOpts = LOCATIONS.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + '</option>').join('');
        const recEditOpts = RECIPES.map(rc => '<option value="' + esc(rc.id) + '">' + esc(rc.name) + '</option>').join('');
        document.getElementById('adm-tab-edit').innerHTML =
            '<div class="craft-card">' +
            '<h3 style="margin-bottom:8px;">Предметы</h3>' +
            '<select class="adm-input" onchange="loadItemToEditor(this.value)"><option value="">-- Правка --</option>' + itEditOpts + '</select>' +
            '<input id="ed-it-id" class="adm-input" placeholder="ID">' +
            '<input id="ed-it-name" class="adm-input" placeholder="Название">' +
            '<input id="ed-it-tag" class="adm-input" placeholder="Тег (РЕС, РУДА, ТРАВА, ЗЕЛЬЕ...)">' +
            '<select id="ed-it-rank" class="adm-input">' +
                '<option value="F">Ранг F (Базовый)</option><option value="E">Ранг E (Обычный)</option>' +
                '<option value="D">Ранг D (Необычный)</option>' +
                '<option value="C">Ранг C (Редкий)</option>' +
                '<option value="B">Ранг B (Ценный)</option>' +
                '<option value="A">Ранг A (Эпический)</option>' +
                '<option value="S">Ранг S (Легендарный)</option>' +
            '</select>' +
            '<input id="ed-it-price" class="adm-input" type="number" placeholder="Цена">' +
            '<select id="ed-it-action" class="adm-input">' +
                '<option value="">Эффект при использовании: Нет</option>' +
                '<option value="energy">Восстановление энергии</option>' +
                '<option value="xp">Добавление опыта (XP)</option>' +
                '<option value="coins">Начисление монет</option>' +
                '<option value="max_energy">Увеличение макс. энергии</option>' +
            '</select>' +
            '<input id="ed-it-val" class="adm-input" type="number" placeholder="Значение эффекта (если есть)">' +
            '<textarea id="ed-it-desc" class="adm-input" rows="3" placeholder="Системное описание объекта для RPG-окна..."></textarea>' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSaveItem()">Сохранить</button>' +
            '<button class="btn-main" style="margin-top:4px;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'items\', document.getElementById(\'ed-it-id\').value)">Удалить</button>' +
            '</div>' +
            '<div class="craft-card" style="margin-top:10px;">' +
            '<h3 style="margin-bottom:8px;">Локации</h3>' +
            '<select class="adm-input" onchange="loadLocToEditor(this.value)"><option value="">-- Правка --</option>' + locEditOpts + '</select>' +
            '<input id="ed-loc-id" class="adm-input" placeholder="ID">' +
            '<input id="ed-loc-name" class="adm-input" placeholder="Название">' +
            '<input id="ed-loc-tag" class="adm-input" placeholder="Тег">' +
            '<select id="ed-loc-rank" class="adm-input"><option value="F">Ранг врат: F</option><option value="E">Ранг врат: E</option><option value="D">Ранг врат: D</option><option value="C">Ранг врат: C</option><option value="B">Ранг врат: B</option><option value="A">Ранг врат: A</option><option value="S">Ранг врат: S</option></select>' +
            '<input id="ed-loc-cost" class="adm-input" type="number" placeholder="Энергия">' +
            '<input id="ed-loc-lvl" class="adm-input" type="number" placeholder="Мин. уровень">' +
            '<input id="ed-loc-drops" class="adm-input" placeholder="Дропы через запятую">' +
            '<textarea id="ed-loc-desc" class="adm-input" rows="2" placeholder="Описание врат / локации..."></textarea>' +
            '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">' +
            Object.values(ITEMS).map(i => '<button class="task-btn" onclick="appendDropId(\'' + esc(i.id) + '\')">+' + esc(i.id) + '</button>').join('') +
            '</div>' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSaveLoc()">Сохранить</button>' +
            '<button class="btn-main" style="margin-top:4px;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'locs\', document.getElementById(\'ed-loc-id\').value)">Удалить</button>' +
            '</div>' +
            '<div class="craft-card" style="margin-top:10px;">' +
            '<h3 style="margin-bottom:8px;">Рецепты</h3>' +
            '<select class="adm-input" onchange="loadRecToEditor(this.value)"><option value="">-- Правка --</option>' + recEditOpts + '</select>' +
            '<input id="ed-rec-id" class="adm-input" placeholder="ID">' +
            '<input id="ed-rec-name" class="adm-input" placeholder="Название">' +
            '<input id="ed-rec-tag" class="adm-input" placeholder="Тег">' +
            '<select id="ed-rec-tab" class="adm-input"><option value="craft">Крафт</option><option value="forge">Ковка</option><option value="alchemy">Алхимия</option></select>' +
            '<select id="ed-rec-out" class="adm-input">' + iOpts + '</select>' +
            '<input id="ed-rec-req" class="adm-input" placeholder="Ресурсы id:кол-во,id:кол-во">' +
            '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;">' +
            Object.values(ITEMS).map(i => '<button class="task-btn" onclick="appendReqId(\'' + esc(i.id) + '\')">+' + esc(i.id) + ':1</button>').join('') +
            '</div>' +
            '<input id="ed-rec-eng" class="adm-input" type="number" placeholder="Энергия" value="3">' +
            '<input id="ed-rec-xp" class="adm-input" type="number" placeholder="XP" value="5">' +
            '<button class="btn-main" style="margin-top:4px;" onclick="admSaveRec()">Сохранить</button>' +
            '<button class="btn-main" style="margin-top:4px;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'recipes\', document.getElementById(\'ed-rec-id\').value)">Удалить</button>' +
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


if (canSupport) {
    const assignableRoles = Object.entries(weights).filter(([, w]) => w < myWeight).map(([rk]) => rk);
    const roleRu = { staff: 'Владелец', mod: 'Модератор', economist: 'Экономист', designer: 'Дизайнер', questmaker: 'Квест-мастер', support: 'Поддержка', player: 'Игрок' };

    document.getElementById('adm-tab-users').innerHTML =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab active">Игроки (' + data.users.length + ')</div>' +
            '<div class="tab" onclick="switchScreen(\'screen-support\');">Чаты</div>' +
        '</div>' +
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
        }).join('');
}
}

async function admPost(payload) {
    const res = await fetch('/api/admin/action', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
    });
    const d = await res.json();
    showToast(d.msg || 'Выполнено');
    await syncFromServer(); updateAllUI(); renderAdmin();
}

function admSendMail() {
    const mode = document.getElementById('mail-mode').value;
    const selected = Array.from(document.querySelectorAll('.mail-u-chk:checked')).map(x => x.value);
    const iid = document.getElementById('mail-iid').value;
    const cnt = parseInt(document.getElementById('mail-cnt').value || '0', 10);
    admPost({
        action: 'give_item', target_mode: mode, user_ids: selected,
        item_id: iid, count: cnt,
        coins: parseInt(document.getElementById('mail-coins').value || '0', 10),
        gems: parseInt(document.getElementById('mail-gems').value || '0', 10),
        levels: parseInt(document.getElementById('mail-lvls').value || '0', 10),
        points: parseInt(document.getElementById('mail-pts').value || '0', 10),
        title: document.getElementById('mail-title').value.trim() || 'Уведомление',
        body: (document.getElementById('mail-body') || {}).value ? document.getElementById('mail-body').value.trim() : ''
    });
}

function admSaveQuest() {
    const id = document.getElementById('ed-q-id').value.trim();
    if (!id) return showToast('Укажи ID');
    const rit = document.getElementById('ed-q-ritem').value;
    const rcnt = parseInt(document.getElementById('ed-q-rcnt').value || '0', 10);
    const data = {
        id,
        title: document.getElementById('ed-q-title').value.trim() || id,
        desc: document.getElementById('ed-q-desc').value.trim() || '...',
        type: document.getElementById('ed-q-type').value,
        target: document.getElementById('ed-q-target').value.trim() || 'core',
        count: Math.max(1, parseInt(document.getElementById('ed-q-cnt').value || '1', 10)),
        minLevel: Math.max(1, parseInt(document.getElementById('ed-q-lvl').value || '1', 10)),
        reward: { coins: parseInt(document.getElementById('ed-q-coins').value || '0', 10), items: {} }
    };
    if (rit && rcnt > 0) data.reward.items[rit] = rcnt;
    admPost({ action: 'save_override', kind: 'quests', key: id, data });
}

function admSaveItem() {
    const id = document.getElementById('ed-it-id').value.trim(); if (!id) return showToast('Укажи ID');
    const val = parseInt(document.getElementById('ed-it-val').value || '0', 10);
    const act = (document.getElementById('ed-it-action') || {}).value || '';
    const data = {
        id,
        name: document.getElementById('ed-it-name').value.trim() || id,
        tag: document.getElementById('ed-it-tag').value.trim() || 'РЕС',
        rank: ((document.getElementById('ed-it-rank') || {}).value || 'E').toUpperCase(),
        price: parseInt(document.getElementById('ed-it-price').value || '10', 10),
        desc: ((document.getElementById('ed-it-desc') || {}).value || '').trim()
    };
    if (act && val > 0) {
        data.action = act;
        data.value = val;
    }
    admPost({ action: 'save_override', kind: 'items', key: id, data });
}

function admSaveLoc() {
    const id = document.getElementById('ed-loc-id').value.trim(); if (!id) return showToast('ID');
    const drops = document.getElementById('ed-loc-drops').value.split(',').map(x => x.trim()).filter(Boolean);
    const data = { id, name: document.getElementById('ed-loc-name').value.trim() || id, tag: document.getElementById('ed-loc-tag').value.trim() || 'ЛОК',
        rank: ((document.getElementById('ed-loc-rank') || {}).value || 'E').toUpperCase(), energyCost: parseInt(document.getElementById('ed-loc-cost').value || '5', 10), minLevel: parseInt(document.getElementById('ed-loc-lvl').value || '1', 10), desc: ((document.getElementById('ed-loc-desc') || {}).value || '').trim(), drops: drops.length ? drops : ['item_wood'] };
    admPost({ action: 'save_override', kind: 'locs', key: id, data });
}

function admSaveRec() {
    const id = document.getElementById('ed-rec-id').value.trim(); if (!id) return showToast('ID');
    const cost = {};
    document.getElementById('ed-rec-req').value.split(',').forEach(p => {
        if (p.includes(':')) { const [k, v] = p.split(':'); cost[k.trim()] = parseInt(v.trim() || '1', 10); }
    });
    const data = { id, name: document.getElementById('ed-rec-name').value.trim() || id, tag: document.getElementById('ed-rec-tag').value.trim() || 'РЕЦ', tab: document.getElementById('ed-rec-tab').value, result: document.getElementById('ed-rec-out').value, cost, energy: parseInt(document.getElementById('ed-rec-eng').value || '3', 10), xp: parseInt(document.getElementById('ed-rec-xp').value || '5', 10) };
    admPost({ action: 'save_override', kind: 'recipes', key: id, data });
}

function admDelObj(kind, key) {
    if (!key) return showToast('ID');
    if (confirm('Удалить ' + key + '?')) admPost({ action: 'delete_override', kind, key });
}

function admSaveDesign() {
    admPost({ action: 'save_theme', theme: {
        accent: document.getElementById('des-accent').value.trim(),
        accentLight: document.getElementById('des-light').value.trim(),
        accentGlow: document.getElementById('des-glow').value.trim(),
        radius: document.getElementById('des-rad').value.trim()
    }});
}

function admResetDesign() { admPost({ action: 'save_theme', theme: {} }); setTimeout(() => location.reload(), 350); }
function admBan(uid, b) { admPost({ action: 'ban', user_id: uid, banned: b }); }
function admDel(uid) { if (confirm('Удалить?')) admPost({ action: 'delete', user_id: uid }); }
function admSaveRoles(uid) {
    const list = Array.from(document.querySelectorAll('.role-chk-' + uid + ':checked')).map(x => x.value);
    admPost({ action: 'role', user_id: uid, roles: list });
}
