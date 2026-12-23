/**
 * Функция `switchUsersSubTab`.
 * @param {any} mode
 * @param {any} el
 * @returns {any}
 */
function switchUsersSubTab(mode, el) {
    document.querySelectorAll('#adm-tab-users .tabs .tab').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    const pBox = document.getElementById('adm-users-sub-players');
    const nBox = document.getElementById('adm-users-sub-npc');
    if (pBox) pBox.style.display = (mode === 'players') ? 'block' : 'none';
    if (nBox) nBox.style.display = (mode === 'npc') ? 'block' : 'none';
}

/**
 * Функция `openRolesEditorFromNpc`.
 * @returns {any}
 */
function openRolesEditorFromNpc() {
    admCurrentTab = 'edit';
    renderAdmin();
    setTimeout(() => {
        const el = document.getElementById('adm-card-roles');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 120);
}

/**
 * Функция `renderNpcAndGenesAdminHtml`.
 * @returns {any}
 */
function renderNpcAndGenesAdminHtml() {
    const genes = typeof COSMETIC_GENES !== 'undefined' ? COSMETIC_GENES : [];
    const names = typeof RANDOM_VOLUNTEER_NAMES !== 'undefined' ? RANDOM_VOLUNTEER_NAMES : [];
    return '<div class="craft-card" style="border:1px solid var(--accent);margin-bottom:10px;">' +
        '<h3 style="margin-bottom:8px;">Конструктор Генов (Мутаций)</h3>' +
        '<select class="adm-input" onchange="loadGeneToEditor(this.value)"><option value="">-- Выбрать ген или создать новый --</option>' +
            genes.map(g => '<option value="' + esc(g.id) + '">[' + g.chance + '%] ' + esc(g.name) + '</option>').join('') +
        '</select>' +
        '<div style="display:flex;gap:8px;">' +
            '<input id="ed-gn-id" class="adm-input" style="flex:1;" placeholder="ID гена (напр. neon)">' +
            '<input id="ed-gn-ch" class="adm-input" type="number" style="flex:0.6;" placeholder="Шанс %" value="10">' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
            '<input id="ed-gn-name" class="adm-input" style="flex:1.4;" placeholder="Название (Неоновый [A])">' +
            '<input id="ed-gn-color" class="adm-input" type="color" style="flex:0.6;height:42px;padding:4px;" value="#00f0ff">' +
        '</div>' +
        '<input id="ed-gn-bonus" class="adm-input" placeholder="Плюс / Бонус (напр. +50% к добыче)">' +
        '<input id="ed-gn-pen" class="adm-input" placeholder="Минус / Особенность (напр. Быстрее голодает)">' +
        '<div style="display:flex;gap:8px;align-items:center;margin-bottom:8px;">' +
            '<input id="ed-gn-mult" class="adm-input" type="number" step="0.1" style="margin-bottom:0;flex:0.7;" value="1.2" placeholder="Множ. добычи">' +
            '<label style="font-size:12px;display:flex;align-items:center;gap:6px;flex:1;"><input id="ed-gn-gem" type="checkbox"> Даёт Гемы (S-ранг)</label>' +
        '</div>' +
        '<div style="display:flex;gap:8px;">' +
            '<button type="button" class="btn-main" style="margin-top:0;flex:1;" onclick="admSaveGene()">Сохранить ген</button>' +
            '<button type="button" class="btn-main" style="margin-top:0;background:#d9363e;box-shadow:none;width:auto;padding:0 16px;" onclick="admDelObj(\'genes\', document.getElementById(\'ed-gn-id\').value)">Удалить</button>' +
        '</div>' +
    '</div>';
}

/**
 * Функция `loadGeneToEditor`.
 * @param {any} id
 * @returns {any}
 */
function loadGeneToEditor(id) {
    const g = (typeof COSMETIC_GENES !== 'undefined' ? COSMETIC_GENES : []).find(x => x.id === id);
    if (!g) return;
    document.getElementById('ed-gn-id').value = g.id;
    document.getElementById('ed-gn-ch').value = g.chance || 10;
    document.getElementById('ed-gn-name').value = g.name || '';
    document.getElementById('ed-gn-color').value = g.color || '#00f0ff';
    document.getElementById('ed-gn-bonus').value = g.bonus || '';
    document.getElementById('ed-gn-pen').value = g.penalty || '';
    document.getElementById('ed-gn-mult').value = g.dropMult || 1;
    document.getElementById('ed-gn-gem').checked = !!g.gemGene;
}

/**
 * Функция `admSaveGene`.
 * @returns {any}
 */
function admSaveGene() {
    const id = (document.getElementById('ed-gn-id').value || '').trim();
    if (!id) return showToast('Укажи ID гена');
    const data = {
        id, rarity: 'Особый',
        chance: Math.max(1, Math.min(100, parseInt(document.getElementById('ed-gn-ch').value || '10', 10))),
        name: (document.getElementById('ed-gn-name').value || '').trim() || id,
        color: document.getElementById('ed-gn-color').value || '#00f0ff',
        bonus: (document.getElementById('ed-gn-bonus').value || '').trim() || 'Усиление способностей',
        penalty: (document.getElementById('ed-gn-pen').value || '').trim() || 'Без штрафов',
        dropMult: parseFloat(document.getElementById('ed-gn-mult').value || '1') || 1,
        hungerMult: 1.1, bioMult: 1,
        gemGene: !!document.getElementById('ed-gn-gem')?.checked
    };
    admPost({ action: 'save_override', kind: 'genes', key: id, data });
}

/**
 * Функция `admAddNpcName`.
 * @returns {any}
 */
function admAddNpcName() {
    const name = (document.getElementById('ed-npc-name').value || '').trim();
    const gender = (document.getElementById('ed-npc-gender')?.value || 'm');
    if (!name) return showToast('Введите имя NPC');
    const entry = { name, gender };
    const exists = RANDOM_VOLUNTEER_NAMES.some(x => (typeof x === 'string' ? x : x.name) === name);
    if (!exists) RANDOM_VOLUNTEER_NAMES.push(entry);
    admPost({ action: 'save_override', kind: 'npc_names', key: 'name_' + name, data: entry });
}

/**
 * Функция `admDelNpcName`.
 * @param {any} name
 * @returns {any}
 */
function admDelNpcName(name) {
    if (!confirm('Удалить имя «' + name + '» из пула?')) return;
    const idx = RANDOM_VOLUNTEER_NAMES.findIndex(x => (typeof x === 'string' ? x : x.name) === name);
    if (idx !== -1) RANDOM_VOLUNTEER_NAMES.splice(idx, 1);
    admPost({ action: 'delete_override', kind: 'npc_names', key: 'name_' + name });
}


/**
 * Функция `admAddNpcSurname`.
 * @returns {any}
 */
function admAddNpcSurname() {
    const inp = document.getElementById('ed-npc-surname');
    const name = (inp ? inp.value : '').trim();
    if (!name) return showToast('Введите фамилию');
    if (typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined' && !RANDOM_VOLUNTEER_SURNAMES.includes(name)) {
        RANDOM_VOLUNTEER_SURNAMES.push(name);
    }
    admPost({ action: 'save_override', kind: 'npc_surnames', key: 'surname_' + name, data: { name } });
}

/**
 * Функция `admDelNpcSurname`.
 * @param {any} name
 * @returns {any}
 */
function admDelNpcSurname(name) {
    if (!confirm('Удалить фамилию «' + name + '» из пула?')) return;
    if (typeof RANDOM_VOLUNTEER_SURNAMES !== 'undefined') {
        const idx = RANDOM_VOLUNTEER_SURNAMES.indexOf(name);
        if (idx !== -1) RANDOM_VOLUNTEER_SURNAMES.splice(idx, 1);
    }
    admPost({ action: 'delete_override', kind: 'npc_surnames', key: 'surname_' + name });
}
