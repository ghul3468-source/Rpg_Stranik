let admLabMainTab = 'mutagens';

/**
 * Функция `switchAdmLabMainTab`.
 * @param {any} tab
 * @param {any} el
 * @returns {any}
 */
function switchAdmLabMainTab(tab, el) {
    admLabMainTab = tab;
    document.querySelectorAll('#adm-lab-maintabs .task-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    ['mutagens', 'roles', 'breed'].forEach(k => {
        const box = document.getElementById('adm-lab-main-' + k);
        if (box) box.style.display = (k === tab) ? 'block' : 'none';
    });
}

/**
 * Функция `renderLabEditorTabHtml`.
 * @returns {any}
 */
function renderLabEditorTabHtml() {
    const muts = typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : [];
    const genes = typeof COSMETIC_GENES !== 'undefined' ? COSMETIC_GENES : [];
    const roles = typeof LAB_TENDENCIES !== 'undefined' ? LAB_TENDENCIES : {};
    const names = typeof RANDOM_VOLUNTEER_NAMES !== 'undefined' ? RANDOM_VOLUNTEER_NAMES : [];
    const surnames = typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined' ? RANDOM_VOLUNTEER_SURNAMES : [];
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '">' + esc(i.name) + '</option>').join('');

    const mainNav =
        '<div id="adm-lab-maintabs" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">' +
            '<button type="button" class="task-btn ' + (admLabMainTab === 'mutagens' ? 'active' : '') + '" onclick="switchAdmLabMainTab(\'mutagens\', this)">Сыворотки</button>' +
            '<button type="button" class="task-btn ' + (admLabMainTab === 'roles' ? 'active' : '') + '" onclick="switchAdmLabMainTab(\'roles\', this)">Имена и Роли</button>' +
            '<button type="button" class="task-btn ' + (admLabMainTab === 'breed' ? 'active' : '') + '" onclick="switchAdmLabMainTab(\'breed\', this)">Размножение</button>' +
        '</div>';

    const mutagensBox =
        '<div id="adm-lab-main-mutagens" style="display:' + (admLabMainTab === 'mutagens' ? 'block' : 'none') + ';">' +
            '<div class="craft-card" style="border:1px solid #a855f7;margin-bottom:10px;">' +
                '<h3 style="margin-bottom:8px;">Сыворотки (Мутагены)</h3>' +
                '<select class="adm-input" onchange="loadMutagenToEditor(this.value)"><option value="">-- Выбрать или создать новую --</option>' +
                    muts.map(m => '<option value="' + esc(m.id) + '">' + esc(m.name) + ' -> ' + esc(m.formTitle) + '</option>').join('') +
                '</select>' +
                '<div style="display:flex;gap:8px;"><input id="ed-mt-id" class="adm-input" style="flex:1;" placeholder="ID (mut_wolf)"><input id="ed-mt-tag" class="adm-input" style="flex:0.8;" placeholder="Тег (ВОЛК)"></div>' +
                '<input id="ed-mt-name" class="adm-input" placeholder="Название сыворотки">' +
                '<input id="ed-mt-form" class="adm-input" placeholder="Итоговая форма">' +
                '<div style="display:flex;gap:8px;"><select id="ed-mt-c1" class="adm-input" style="flex:1.4;"><option value="">-- Компонент 1 --</option>' + iOpts + '</select><input id="ed-mt-q1" class="adm-input" type="number" style="flex:0.5;" placeholder="Шт."></div>' +
                '<div style="display:flex;gap:8px;"><select id="ed-mt-c2" class="adm-input" style="flex:1.4;"><option value="">-- Компонент 2 --</option>' + iOpts + '</select><input id="ed-mt-q2" class="adm-input" type="number" style="flex:0.5;" placeholder="Шт."></div>' +
                '<textarea id="ed-mt-lore" class="adm-input" rows="2" placeholder="Описание эффекта..."></textarea>' +
                '<div style="display:flex;gap:8px;"><button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveMutagen()">Сохранить</button><button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'mutagens\', document.getElementById(\'ed-mt-id\').value)">Удалить</button></div>' +
            '</div>' +
            (typeof renderNpcAndGenesAdminHtml === 'function' ? renderNpcAndGenesAdminHtml() : '') +
        '</div>';

    const rolesAndNpcBox =
        '<div id="adm-lab-main-roles" style="display:' + (admLabMainTab === 'roles' ? 'block' : 'none') + ';">' +
            '<div class="craft-card" style="margin-bottom:10px;">' +
                '<h3 style="margin-bottom:6px;">Пул имён для NPC</h3>' +
                '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">' +
                    names.map(item => {
                        const nm = typeof item === 'string' ? item : item.name;
                        const gd = typeof item === 'string' ? 'u' : (item.gender || 'u');
                        const badgeColor = gd === 'f' ? '#ec4899' : (gd === 'm' ? '#3b82f6' : '#10b981');
                        const icon = gd === 'f' ? '♀' : (gd === 'm' ? '♂' : '⚥');
                        return '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,0.06);border:1px solid ' + badgeColor + '55;border-radius:8px;padding:3px 8px;font-size:11px;"><b style="color:' + badgeColor + ';">' + icon + '</b> ' + esc(nm) + '<b style="color:#ff4d4f;cursor:pointer;padding-left:3px;" onclick="admDelNpcName(\'' + esc(nm) + '\')">×</b></span>';
                    }).join('') +
                '</div>' +
                '<div style="display:flex;gap:6px;">' +
                    '<input id="ed-npc-name" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="Новое имя">' +
                    '<select id="ed-npc-gender" class="adm-input" style="margin-bottom:0;width:78px;padding:0 6px;"><option value="m">♂ М</option><option value="f">♀ Ж</option><option value="u">⚥ М/Ж</option></select>' +
                    '<button type="button" class="task-btn active" style="padding:0 14px;" onclick="admAddNpcName()">+ Имя</button>' +
                '</div>' +
            '</div>' +
            '<div class="craft-card" style="margin-bottom:10px;">' +
                '<h3 style="margin-bottom:6px;">Пул фамилий для NPC</h3>' +
                '<div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:10px;">' +
                    surnames.map(s => '<span style="display:inline-flex;align-items:center;gap:4px;background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:8px;padding:3px 8px;font-size:11px;">' + esc(s) + '<b style="color:#ff4d4f;cursor:pointer;padding-left:3px;" onclick="admDelNpcSurname(\'' + esc(s) + '\')">×</b></span>').join('') +
                '</div>' +
                '<div style="display:flex;gap:6px;">' +
                    '<input id="ed-npc-surname" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="Новая фамилия">' +
                    '<button type="button" class="task-btn active" style="padding:0 14px;" onclick="admAddNpcSurname()">+ Фамилия</button>' +
                '</div>' +
            '</div>' +
            '<div id="adm-card-roles" class="craft-card" style="border:1px solid var(--accent);">' +
                '<h3 style="margin-bottom:8px;">Роли в отсеке</h3>' +
                '<select class="adm-input" onchange="loadLabRoleToEditor(this.value)"><option value="">-- Выбрать роль или создать новую --</option>' +
                    Object.entries(roles).map(([k, v]) => '<option value="' + esc(k) + '">' + esc(v.name) + ' [' + esc(k) + ']</option>').join('') +
                '</select>' +
                '<div style="display:flex;gap:8px;"><input id="ed-lr-id" class="adm-input" style="flex:1;" placeholder="ID роли"><input id="ed-lr-name" class="adm-input" style="flex:1.4;" placeholder="Название роли"></div>' +
                '<input id="ed-lr-desc" class="adm-input" placeholder="Описание работы">' +
                '<div style="margin:6px 0 9px;padding:10px;border:1px dashed var(--border);border-radius:12px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:11px;font-weight:700;color:var(--text-muted);">Добыча</span><button type="button" class="adm-btn primary" style="padding:5px 10px;font-size:11px;" onclick="addLabRoleDropRow()">+ Добыча</button></div><div id="ed-lr-drops-list"></div></div>' +
                '<div style="display:flex;gap:8px;"><button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveLabRole()">Сохранить роль</button><button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'lab_roles\', document.getElementById(\'ed-lr-id\').value)">Удалить</button></div>' +
            '</div>' +
        '</div>';

    const dPool = typeof DISEASES_POOL !== 'undefined' ? DISEASES_POOL : [];
    const disOpts = dPool.map(d => '<option value="' + esc(d.id) + '">' + esc(d.name) + ' [' + esc(d.id) + ']</option>').join('');
    const cfg = typeof NICHE_BREED_CONFIG !== 'undefined' ? NICHE_BREED_CONFIG : {};

    const breedBox =
        '<div id="adm-lab-main-breed" style="display:' + (admLabMainTab === 'breed' ? 'block' : 'none') + ';">' +
            '<div class="craft-card" style="border:1px solid var(--accent);margin-bottom:10px;">' +
                '<h3 style="margin-bottom:6px;">Правила размножения и ДНК</h3>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-bottom:10px;">Настройка камеры скрещивания и награды за потомство.</p>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-niche-minage" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Мин. возраст (' + (cfg.minBreedAge ?? 18) + ')">' +
                    '<input id="ed-niche-maxf" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Лимит родов Ж (' + (cfg.maxFemaleLitters ?? 3) + ')">' +
                '</div>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-niche-maxm" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Лимит М (' + (cfg.maxMaleLitters ?? 8) + ')">' +
                    '<input id="ed-niche-cd" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Отдых Ж мин (' + (cfg.breedCooldownMin ?? 15) + ')">' +
                '</div>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-niche-twins" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Шанс двойни % (' + (cfg.twinsChance ?? 15) + ')">' +
                    '<input id="ed-niche-lpts" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Цена очк. лаб (' + (cfg.labPointsCost ?? 2) + ')">' +
                '</div>' +
                '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
                    '<input id="ed-niche-eng" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Цена энергии (' + (cfg.energyCost ?? 10) + ')">' +
                    '<input id="ed-niche-dnagain" class="adm-input" type="number" style="margin-bottom:0;flex:1;" placeholder="Награда ДНК (' + (cfg.dnaGain ?? 2) + ')">' +
                '</div>' +
                '<button type="button" class="btn-main" style="margin-top:0;" onclick="admSaveNicheConfig()">Сохранить правила</button>' +
            '</div>' +
            '<div class="craft-card" style="border:1px solid #ef4444;">' +
                '<h3 style="margin-bottom:6px;">Редактор болезней отсека</h3>' +
                '<select class="adm-input" onchange="loadLabDiseaseToEditor(this.value)"><option value="">-- Выбрать болезнь или создать новую --</option>' + disOpts + '</select>' +
                '<input id="ed-dis-id" class="adm-input" placeholder="ID болезни (напр. dis_fever)">' +
                '<input id="ed-dis-name" class="adm-input" placeholder="Название болезни">' +
                '<input id="ed-dis-desc" class="adm-input" placeholder="Описание штрафа болезни">' +
                '<select id="ed-dis-cure" class="adm-input"><option value="">-- Предмет-лекарство --</option>' + iOpts + '</select>' +
                '<div style="display:flex;gap:8px;">' +
                    '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveLabDisease()">Сохранить болезнь</button>' +
                    '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'lab_diseases\', document.getElementById(\'ed-dis-id\').value)">Удалить</button>' +
                '</div>' +
            '</div>' +
            '<div class="craft-card" style="border:1px solid #38bdf8;margin-top:10px;">' +
                '<h3 style="margin-bottom:6px;">Редактор типов генов</h3>' +
                '<select class="adm-input" onchange="loadGeneTypeToEditor(this.value)"><option value="">-- Выбрать тип или создать новый --</option>' +
                    (typeof GENE_TYPES_POOL !== 'undefined' ? GENE_TYPES_POOL : []).map(t => '<option value="' + esc(t.id) + '">' + esc(t.name) + ' [' + esc(t.id) + ']</option>').join('') +
                '</select>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-gt-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID типа (напр. ore_master)">' +
                    '<input id="ed-gt-name" class="adm-input" style="margin-bottom:0;flex:1.3;" placeholder="Название (напр. Рудокоп-мутант)">' +
                '</div>' +
                '<select id="ed-gt-eff" class="adm-input">' +
                    '<option value="drop_mult">Эффект: Больше добычи ресурсов (+%)</option>' +
                    '<option value="chance_bonus">Эффект: Выше шанс выпадения дропа (+%)</option>' +
                    '<option value="hunger_save">Эффект: Меньше расход сытости (-%)</option>' +
                    '<option value="double_tick">Эффект: Шанс двойного цикла работы</option>' +
                    '<option value="xp_bonus">Эффект: Больше опыта, монет и добычи</option>' +
                '</select>' +
                '<div style="display:flex;gap:8px;">' +
                    '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveGeneType()">Сохранить тип гена</button>' +
                    '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'gene_types\', document.getElementById(\'ed-gt-id\').value)">Удалить</button>' +
                '</div>' +
            '</div>' +
            '<div class="craft-card" style="border:1px solid #10b981;margin-top:10px;">' +
                '<h3 style="margin-bottom:6px;">Редактор генов (улучшения и признаки)</h3>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">Новый ген автоматически добавится всем людям со значением [Нет / Нет] и усилит выбранную работу.</p>' +
                '<select class="adm-input" onchange="loadGeneLocusToEditor(this.value)"><option value="">-- Выбрать ген или создать новый --</option>' +
                    (typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : []).map(g => '<option value="' + esc(g.id) + '">' + esc(g.name) + ' (' + esc(g.stat) + ') [' + esc(g.id) + ']</option>').join('') +
                '</select>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-gl-id" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="ID гена (напр. rich_vein)">' +
                    '<select id="ed-gl-type" class="adm-input" style="margin-bottom:0;flex:1.1;">' +
                        (typeof GENE_TYPES_POOL !== 'undefined' ? GENE_TYPES_POOL : []).map(t => '<option value="' + esc(t.id) + '">Тип: ' + esc(t.name) + '</option>').join('') +
                    '</select>' +
                '</div>' +
                '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                    '<input id="ed-gl-name" class="adm-input" style="margin-bottom:0;flex:1.2;" placeholder="Название (напр. Жила самородков)">' +
                    '<input id="ed-gl-stat" class="adm-input" style="margin-bottom:0;flex:1;" placeholder="Подпись (напр. +Добыча руды)">' +
                '</div>' +
                '<select id="ed-gl-job" class="adm-input" style="margin-bottom:6px;">' +
                    '<option value="all">Работа: Все работы в отсеке</option>' +
                    Object.entries(roles).map(([rk, rv]) => '<option value="' + esc(rk) + '">Работа: ' + esc(rv.name) + '</option>').join('') +
                '</select>' +
                '<div style="display:flex;gap:6px;margin-bottom:8px;">' +
                    '<input id="ed-gl-pct" class="adm-input" type="number" step="0.5" style="margin-bottom:0;flex:1;" value="10" placeholder="База % (ранг ' + (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F') + ')">' +
                    '<input id="ed-gl-mult" class="adm-input" type="number" step="0.05" style="margin-bottom:0;flex:1;" value="1.35" placeholder="Множитель за ранг (1.35)">' +
                '</div>' +
                '<div style="display:flex;gap:8px;">' +
                    '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveGeneLocus()">Сохранить и применить всем</button>' +
                    '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelGeneLocus()">Удалить</button>' +
                '</div>' +
            '</div>' +
        '</div>';

    return mainNav + mutagensBox + rolesAndNpcBox + breedBox;
}

/**
 * Функция `admSaveNicheConfig`.
 * @returns {any}
 */
function admSaveNicheConfig() {
    const cfg = typeof NICHE_BREED_CONFIG !== 'undefined' ? NICHE_BREED_CONFIG : {};
    const vMinA = document.getElementById('ed-niche-minage')?.value.trim();
    const vMaxF = document.getElementById('ed-niche-maxf')?.value.trim();
    const vMaxM = document.getElementById('ed-niche-maxm')?.value.trim();
    const vCd   = document.getElementById('ed-niche-cd')?.value.trim();
    const vTw   = document.getElementById('ed-niche-twins')?.value.trim();
    const vLpts = document.getElementById('ed-niche-lpts')?.value.trim();
    const vEng  = document.getElementById('ed-niche-eng')?.value.trim();
    const vDna  = document.getElementById('ed-niche-dnagain')?.value.trim();

    const patch = {
        minBreedAge: vMinA !== '' ? Math.max(0, parseInt(vMinA, 10) || 18) : (cfg.minBreedAge ?? 18),
        maxFemaleLitters: vMaxF !== '' ? Math.max(1, parseInt(vMaxF, 10) || 3) : (cfg.maxFemaleLitters ?? 3),
        maxMaleLitters: vMaxM !== '' ? Math.max(1, parseInt(vMaxM, 10) || 8) : (cfg.maxMaleLitters ?? 8),
        breedCooldownMin: vCd !== '' ? Math.max(0, parseInt(vCd, 10) || 15) : (cfg.breedCooldownMin ?? 15),
        twinsChance: vTw !== '' ? Math.max(0, Math.min(100, parseInt(vTw, 10) || 15)) : (cfg.twinsChance ?? 15),
        labPointsCost: vLpts !== '' ? Math.max(0, parseInt(vLpts, 10) || 2) : (cfg.labPointsCost ?? 2),
        energyCost: vEng !== '' ? Math.max(0, parseInt(vEng, 10) || 10) : (cfg.energyCost ?? 10),
        dnaGain: vDna !== '' ? Math.max(0, parseInt(vDna, 10) || 2) : (cfg.dnaGain ?? 2)
    };
    if (typeof NICHE_BREED_CONFIG !== 'undefined') Object.assign(NICHE_BREED_CONFIG, patch);
    admPost({ action: 'save_override', kind: 'niche_cfg', key: 'main', data: patch });
}

/**
 * Функция `loadLabDiseaseToEditor`.
 * @param {any} disId
 * @returns {any}
 */
function loadLabDiseaseToEditor(disId) {
    const list = typeof DISEASES_POOL !== 'undefined' ? DISEASES_POOL : [];
    const d = list.find(x => x.id === disId);
    if (!d) return;
    document.getElementById('ed-dis-id').value = d.id || '';
    document.getElementById('ed-dis-name').value = d.name || '';
    document.getElementById('ed-dis-desc').value = d.penaltyDesc || '';
    document.getElementById('ed-dis-cure').value = d.cureItemId || '';
}

/**
 * Функция `admSaveLabDisease`.
 * @returns {any}
 */
function admSaveLabDisease() {
    const id = (document.getElementById('ed-dis-id')?.value || '').trim();
    if (!id) return showToast('Введите ID болезни');
    const data = {
        id,
        name: (document.getElementById('ed-dis-name')?.value || '').trim() || id,
        penaltyDesc: (document.getElementById('ed-dis-desc')?.value || '').trim() || 'Ослабление организма',
        cureItemId: document.getElementById('ed-dis-cure')?.value || 'item_herb'
    };
    if (typeof DISEASES_POOL !== 'undefined') {
        const idx = DISEASES_POOL.findIndex(x => x.id === id);
        if (idx >= 0) DISEASES_POOL[idx] = data;
        else DISEASES_POOL.push(data);
    }
    admPost({ action: 'save_override', kind: 'lab_diseases', key: id, data });
}

/**
 * Функция `loadMutagenToEditor`.
 * @param {any} id
 * @returns {any}
 */
function loadMutagenToEditor(id) {
    const m = (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).find(x => x.id === id);
    if (!m) return;
    document.getElementById('ed-mt-id').value = m.id;
    document.getElementById('ed-mt-tag').value = m.formTag || '';
    document.getElementById('ed-mt-name').value = m.name || '';
    document.getElementById('ed-mt-form').value = m.formTitle || '';
    document.getElementById('ed-mt-lore').value = m.loreResult || '';
    const entries = Object.entries(m.cost || {});
    if (entries[0]) { document.getElementById('ed-mt-c1').value = entries[0][0]; document.getElementById('ed-mt-q1').value = entries[0][1]; }
    if (entries[1]) { document.getElementById('ed-mt-c2').value = entries[1][0]; document.getElementById('ed-mt-q2').value = entries[1][1]; }
}

/**
 * Функция `admSaveMutagen`.
 * @returns {any}
 */
function admSaveMutagen() {
    const id = (document.getElementById('ed-mt-id').value || '').trim();
    if (!id) return showToast('Укажи ID сыворотки');
    const cost = {};
    const c1 = document.getElementById('ed-mt-c1').value, q1 = parseInt(document.getElementById('ed-mt-q1').value || '1', 10);
    const c2 = document.getElementById('ed-mt-c2').value, q2 = parseInt(document.getElementById('ed-mt-q2').value || '1', 10);
    if (c1 && q1 > 0) cost[c1] = q1;
    if (c2 && q2 > 0) cost[c2] = q2;
    const serumId = 'serum_' + id.replace(/^mut_/, '');
    const name = (document.getElementById('ed-mt-name').value || '').trim() || id;
    const formTitle = (document.getElementById('ed-mt-form').value || '').trim() || 'Мутант';
    const formTag = (document.getElementById('ed-mt-tag').value || '').trim() || 'МУТАНТ';
    const loreResult = (document.getElementById('ed-mt-lore').value || '').trim() || 'Трансформация прошла успешно.';

    admPost({ action: 'save_override', kind: 'items', key: serumId, data: { id: serumId, name, tag: 'МУТАГЕН', rank: 'B', price: 0, inShop: false, desc: loreResult } });
    admPost({ action: 'save_override', kind: 'mutagens', key: id, data: { id, name, serumId, formTitle, formTag, cost, energy: 6, xp: 25, rp: 15, loreResult } });
}

/**
 * Функция `loadGeneTypeToEditor`.
 * @param {any} tId
 * @returns {any}
 */
function loadGeneTypeToEditor(tId) {
    const list = typeof GENE_TYPES_POOL !== 'undefined' ? GENE_TYPES_POOL : [];
    const t = list.find(x => x.id === tId);
    if (!t) return;
    document.getElementById('ed-gt-id').value = t.id || '';
    document.getElementById('ed-gt-name').value = t.name || '';
    document.getElementById('ed-gt-eff').value = t.effect || 'drop_mult';
}

/**
 * Функция `admSaveGeneType`.
 * @returns {any}
 */
function admSaveGeneType() {
    const id = (document.getElementById('ed-gt-id')?.value || '').trim();
    if (!id) return showToast('Введите ID типа гена');
    const data = {
        id,
        name: (document.getElementById('ed-gt-name')?.value || '').trim() || id,
        effect: document.getElementById('ed-gt-eff')?.value || 'drop_mult',
        desc: 'Пользовательский тип гена'
    };
    if (typeof GENE_TYPES_POOL !== 'undefined') {
        const idx = GENE_TYPES_POOL.findIndex(x => x.id === id);
        if (idx >= 0) GENE_TYPES_POOL[idx] = data;
        else GENE_TYPES_POOL.push(data);
    }
    admPost({ action: 'save_override', kind: 'gene_types', key: id, data });
}

/**
 * Функция `loadGeneLocusToEditor`.
 * @param {any} gId
 * @returns {any}
 */
function loadGeneLocusToEditor(gId) {
    const list = typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : [];
    const g = list.find(x => x.id === gId);
    if (!g) return;
    document.getElementById('ed-gl-id').value = g.id || '';
    document.getElementById('ed-gl-type').value = g.type || 'instinct';
    document.getElementById('ed-gl-name').value = g.name || '';
    document.getElementById('ed-gl-stat').value = g.stat || '';
    if (document.getElementById('ed-gl-job')) document.getElementById('ed-gl-job').value = g.targetJob || 'all';
    if (document.getElementById('ed-gl-pct')) document.getElementById('ed-gl-pct').value = g.bonusPct || 10;
    if (document.getElementById('ed-gl-mult')) document.getElementById('ed-gl-mult').value = g.rankStepMult || 1.35;
}

/**
 * Функция `admSaveGeneLocus`.
 * @returns {any}
 */
function admSaveGeneLocus() {
    const id = (document.getElementById('ed-gl-id')?.value || '').trim();
    if (!id) return showToast('Введите ID гена');
    const data = {
        id,
        name: (document.getElementById('ed-gl-name')?.value || '').trim() || id,
        type: document.getElementById('ed-gl-type')?.value || 'instinct',
        stat: (document.getElementById('ed-gl-stat')?.value || '').trim() || 'Добыча',
        targetJob: document.getElementById('ed-gl-job')?.value || 'all',
        bonusPct: Math.max(0.5, parseFloat(document.getElementById('ed-gl-pct')?.value || '10') || 10),
        rankStepMult: Math.max(1.0, parseFloat(document.getElementById('ed-gl-mult')?.value || '1.35') || 1.35)
    };
    if (typeof GENE_LOCI_POOL !== 'undefined') {
        const idx = GENE_LOCI_POOL.findIndex(x => x.id === id);
        if (idx >= 0) GENE_LOCI_POOL[idx] = data;
        else GENE_LOCI_POOL.push(data);
    }
    if (typeof syncAllMembersLoci === 'function') syncAllMembersLoci();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    admPost({ action: 'save_override', kind: 'gene_loci', key: id, data });
}

/**
 * Функция `admDelGeneLocus`.
 * @returns {any}
 */
function admDelGeneLocus() {
    const id = (document.getElementById('ed-gl-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID гена для удаления');
    if (typeof GENE_LOCI_POOL !== 'undefined') {
        const idx = GENE_LOCI_POOL.findIndex(x => x.id === id);
        if (idx >= 0) GENE_LOCI_POOL.splice(idx, 1);
    }
    if (State && State.labCrew && Array.isArray(State.labCrew.members)) {
        State.labCrew.members.forEach(m => {
            if (m.genome && Array.isArray(m.genome.loci)) {
                m.genome.loci = m.genome.loci.filter(l => l.id !== id);
            }
        });
        if (typeof saveState === 'function') saveState();
    }
    if (typeof renderLabScreen === 'function') renderLabScreen();
    admDelObj('gene_loci', id);
}
