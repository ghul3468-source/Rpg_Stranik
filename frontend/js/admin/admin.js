window.ITEM_TAG_PRESETS = [
    { tag: 'РЕС',      label: 'РЕС — Обычный ресурс / материал',           shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'РУДА',     label: 'РУДА — Руда и сплавы (Кузня)',              shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ТРАВА',    label: 'ТРАВА — Растение / ингредиент',             shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'СЕМЯ',     label: 'СЕМЯ — Семена для огорода',                 shop: false, seed: true,  lab: false, garden: 'seed' },
    { tag: 'ЕДА',      label: 'ЕДА — Провизия (восстанавливает энергию)',   shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ЗЕЛЬЕ',    label: 'ЗЕЛЬЕ — Алхимия / зелье',                   shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'МЕД',      label: 'МЕД — Медицина / стимулятор',               shop: true,  seed: false, lab: true,  garden: '' },
    { tag: 'ШЛЕМ',     label: 'ШЛЕМ — Головной убор (Профиль)',            shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'БРОНЯ',    label: 'БРОНЯ — Нагрудник (Профиль)',               shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ШТАНЫ',    label: 'ШТАНЫ — Поножи/Штаны (Профиль)',            shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ОБУВЬ',    label: 'ОБУВЬ — Сапоги/Ботинки (Профиль)',          shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ОРУЖ',     label: 'ОРУЖ — Оружие / инструмент (Рука)',         shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ЩИТ',      label: 'ЩИТ — Вторая рука (Профиль)',               shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ИНСТР',    label: 'ИНСТР — Рабочий инструмент',                shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'АРТЕФАКТ', label: 'АРТЕФАКТ — Редкий артефакт',                shop: false, seed: false, lab: false, garden: '' },
    { tag: 'ЧЕРТЁЖ',   label: 'ЧЕРТЁЖ — Чертёж / рецепт',                  shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'СУНДУК',   label: 'СУНДУК — Контейнер с лутом',                shop: false, seed: false, lab: false, garden: '' },
    { tag: 'КЛЮЧ',     label: 'КЛЮЧ — Ключ от сундука',                    shop: false, seed: false, lab: false, garden: '' }
];

function admApplyMySelfStats() {
    const u = State.user;
    if (!u) return;
    const vCoins = document.getElementById('my-ed-coins')?.value.trim();
    const vGems  = document.getElementById('my-ed-gems')?.value.trim();
    const vLvl   = document.getElementById('my-ed-lvl')?.value.trim();
    const vEng   = document.getElementById('my-ed-eng')?.value.trim();
    const vMaxE  = document.getElementById('my-ed-maxeng')?.value.trim();
    const vPts   = document.getElementById('my-ed-pts')?.value.trim();

    if (vCoins !== '') u.coins = Math.max(0, parseInt(vCoins, 10) || 0);
    if (vGems  !== '') u.gems  = Math.max(0, parseInt(vGems, 10) || 0);
    if (vLvl   !== '') {
        u.level = Math.max(1, parseInt(vLvl, 10) || 1);
        u.xpThreshold = Math.floor(150 * Math.pow(1.65, u.level - 1));
    }
    if (vEng   !== '') u.energy = Math.max(0, parseInt(vEng, 10) || 0);
    if (vMaxE  !== '') u.maxEnergy = Math.max(10, parseInt(vMaxE, 10) || 100);
    if (vPts   !== '') u.freePoints = Math.max(0, parseInt(vPts, 10) || 0);

    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (State.labCrew) {
        const vLabPts = document.getElementById('my-ed-labpts')?.value.trim();
        const vLabRep = document.getElementById('my-ed-labrep')?.value.trim();
        const vLabDna = document.getElementById('my-ed-labdna')?.value.trim();
        const vLabRisk = document.getElementById('my-ed-labrisk')?.value.trim();
        const vLabCap = document.getElementById('my-ed-labcap')?.value.trim();
        if (vLabPts !== '') State.labCrew.labPoints = Math.max(0, parseInt(vLabPts, 10) || 0);
        if (vLabRep !== '') State.labCrew.rep = Math.max(0, parseInt(vLabRep, 10) || 0);
        if (vLabDna !== '') State.labCrew.dnaPoints = Math.max(0, parseInt(vLabDna, 10) || 0);
        if (vLabRisk !== '') State.labCrew.outdoorRisk = Math.max(0, Math.min(100, parseInt(vLabRisk, 10) || 0));
        if (vLabCap !== '') {
            if (!State.labCrew.skills) State.labCrew.skills = { stealth: 0, speed: 0, capacity: 0 };
            State.labCrew.skills.capacity = Math.max(0, parseInt(vLabCap, 10) || 0);
        }
    }

    if (typeof saveState === 'function') saveState();
    if (typeof updateAllUI === 'function') updateAllUI();
    showToast('Ваши личные данные обновлены!');
}

function admResetAllLabCooldowns() {
    if (!State.labCrew) return;
    State.labCrew.pendingApp = null;
    (State.labCrew.members || []).forEach(m => {
        m.breedCooldownUntil = 0;
        m.nextDnaSampleAt = 0;
        m.nextBioAt = 0;
    });
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Все таймеры родов, образцов ДНК и био-даров сброшены!');
}

function admHealAllLabCrew() {
    if (!State.labCrew) return;
    (State.labCrew.members || []).forEach(m => {
        m.hunger = 100;
        m.mind = 100;
        m.instinct = 10;
        m.disease = null;
        m.diseaseTicks = 0;
    });
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    if (typeof renderAdmin === 'function') renderAdmin();
    showToast('Весь отсек полностью накормлен и вылечен!');
}

function admDeleteCrewMember() {
    const memId = document.getElementById('my-mem-sel')?.value;
    if (!memId || !State.labCrew || !Array.isArray(State.labCrew.members)) return showToast('Выберите подопечного');
    const idx = State.labCrew.members.findIndex(x => x.id === memId);
    if (idx === -1) return;
    const m = State.labCrew.members[idx];
    if (m.equippedTool && typeof addItem === 'function') addItem(m.equippedTool, 1);
    State.labCrew.members.splice(idx, 1);
    if (typeof selectedLabMemberId !== 'undefined' && selectedLabMemberId === memId) selectedLabMemberId = null;
    saveState();
    updateAllUI();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    renderAdmin();
    showToast('Подопечный «' + m.name + '» удалён из отсека');
}

function loadMyCrewMemberToEdit(memId) {
    const m = (State.labCrew?.members || []).find(x => x.id === memId);
    if (!m) return;
    document.getElementById('my-mem-name').value = m.name || '';
    document.getElementById('my-mem-gender').value = m.gender || 'm';
    document.getElementById('my-mem-age').value = typeof m.age === 'number' ? m.age : 22;
    document.getElementById('my-mem-job').value = m.affinityJob || m.tendency || 'gatherer';
    document.getElementById('my-mem-hobby').value = m.hobby || 'reading';
    document.getElementById('my-mem-int').value = m.stats?.int ?? 2;
    document.getElementById('my-mem-str').value = m.stats?.str ?? 2;
    document.getElementById('my-mem-will').value = m.stats?.will ?? 2;
    document.getElementById('my-mem-loyal').value = m.stats?.loyal ?? 3;
    if (document.getElementById('my-mem-lvl')) document.getElementById('my-mem-lvl').value = m.level || 1;
    if (document.getElementById('my-mem-hunger')) document.getElementById('my-mem-hunger').value = typeof m.hunger === 'number' ? m.hunger : 100;
    if (document.getElementById('my-mem-disease')) document.getElementById('my-mem-disease').value = m.disease || '';
    if (document.getElementById('my-mem-mut')) document.getElementById('my-mem-mut').value = m.mutId || '';
}

function saveMyCrewMemberEdit() {
    const memId = document.getElementById('my-mem-sel')?.value;
    const m = (State.labCrew?.members || []).find(x => x.id === memId);
    if (!m) return showToast('Выберите подопечного');

    const nm = document.getElementById('my-mem-name')?.value.trim();
    if (nm) m.name = nm;
    m.gender = document.getElementById('my-mem-gender')?.value === 'f' ? 'f' : 'm';
    const rawAge = document.getElementById('my-mem-age')?.value.trim();
    if (rawAge !== '') m.age = Math.max(0, parseInt(rawAge, 10) || 0);

    m.affinityJob = document.getElementById('my-mem-job')?.value || 'gatherer';
    m.tendency = m.affinityJob;
    m.hobby = document.getElementById('my-mem-hobby')?.value || 'reading';

    if (!m.stats) m.stats = { int: 2, str: 2, will: 2, loyal: 3 };
    const rInt = document.getElementById('my-mem-int')?.value.trim();
    const rStr = document.getElementById('my-mem-str')?.value.trim();
    const rWill = document.getElementById('my-mem-will')?.value.trim();
    const rLoy = document.getElementById('my-mem-loyal')?.value.trim();
    if (rInt !== '') m.stats.int = Math.max(1, parseInt(rInt, 10) || 1);
    if (rStr !== '') m.stats.str = Math.max(1, parseInt(rStr, 10) || 1);
    if (rWill !== '') m.stats.will = Math.max(1, parseInt(rWill, 10) || 1);
    if (rLoy !== '') m.stats.loyal = Math.max(1, parseInt(rLoy, 10) || 1);

    const rLvl = document.getElementById('my-mem-lvl')?.value.trim();
    if (rLvl !== '') m.level = Math.max(1, parseInt(rLvl, 10) || 1);
    const rHun = document.getElementById('my-mem-hunger')?.value.trim();
    m.hunger = rHun !== '' ? Math.max(0, Math.min(100, parseInt(rHun, 10) || 100)) : 100;

    const disVal = document.getElementById('my-mem-disease')?.value || '';
    m.disease = disVal || null;
    m.diseaseTicks = disVal ? Math.max(1, m.diseaseTicks || 1) : 0;

    const mutVal = document.getElementById('my-mem-mut')?.value || '';
    if (mutVal && typeof MUTAGEN_RECIPES !== 'undefined') {
        const mutObj = MUTAGEN_RECIPES.find(x => x.id === mutVal);
        if (mutObj) {
            m.mutated = true;
            m.mutId = mutObj.id;
            m.form = mutObj.formTitle || mutObj.name;
            m.formTag = mutObj.formTag || 'МУТАНТ';
            m.serumTier = Math.max(1, m.serumTier || 1);
        }
    } else if (mutVal === 'clear') {
        m.mutated = false;
        m.mutId = null;
        const lowR = typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F';
        m.form = 'Человек [' + (m.rank || lowR) + ']';
        m.formTag = 'РАНГ ' + (m.rank || lowR);
        m.serumTier = 0;
    }

    if (typeof saveState === 'function') saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    renderAdmin();
    showToast('Подопечный обновлён!');
}


/**
 * Универсальный фильтр выпадающих списков с предметами.
 * Привязывает строку поиска к любому <select>, содержащему ITEMS.
 */
function filterSelectOptionsByQuery(selectEl, query) {
    if (!selectEl) return;
    const q = (query || '').trim().toLowerCase();
    if (!selectEl._allOptionsBackup) {
        selectEl._allOptionsBackup = Array.from(selectEl.options).map(opt => ({
            value: opt.value,
            text: opt.text,
            group: opt.parentElement && opt.parentElement.tagName === 'OPTGROUP' ? opt.parentElement.label : ''
        }));
    }
    const prevVal = selectEl.value;
    const filtered = selectEl._allOptionsBackup.filter(o =>
        !o.value || !q || o.text.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
    selectEl.innerHTML = filtered.map(o =>
        '<option value="' + esc(o.value) + '">' + esc(o.text) + '</option>'
    ).join('');
    if (filtered.some(o => o.value === prevVal)) selectEl.value = prevVal;
}

function attachSearchToAllItemSelects() {
    document.querySelectorAll('select.adm-item-searchable').forEach(sel => {
        if (sel.dataset.searchAttached) return;
        sel.dataset.searchAttached = '1';
        const inp = document.createElement('input');
        inp.type = 'text';
        inp.className = 'adm-input';
        inp.style.cssText = 'margin-bottom:4px;padding:6px 10px;font-size:11px;';
        inp.placeholder = 'Поиск предмета...';
        inp.oninput = () => filterSelectOptionsByQuery(sel, inp.value);
        sel.parentElement.insertBefore(inp, sel);
    });
}

function onAdminItemTagChange(tagVal) {
    const preset = (typeof ITEM_TAG_PRESETS !== 'undefined' ? ITEM_TAG_PRESETS : []).find(p => p.tag === tagVal);
    if (!preset) return;
    const sh = document.getElementById('ed-it-inshop');
    const sd = document.getElementById('ed-it-inseed');
    const lb = document.getElementById('ed-it-inlab');
    if (sh) sh.checked = !!preset.shop;
    if (sd) sd.checked = !!preset.seed;
    if (lb) lb.checked = !!preset.lab;
}

function addMailItemRow(defaultId = '', defaultCount = '') {
    const list = document.getElementById('mail-items-rows') || document.getElementById('mail-items-list');
    if (!list) return;
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === defaultId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    const row = document.createElement('div');
    row.className = 'mail-item-row';
    row.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:8px;flex-wrap:wrap;padding:8px;border:1px solid var(--border);border-radius:10px;background:rgba(255,255,255,0.02);';
    row.innerHTML =
        '<input type="text" class="adm-input no-draft" style="margin-bottom:4px;width:100%;padding:6px 10px;font-size:11px;" placeholder="Поиск предмета для этой строки..." oninput="filterSelectOptionsByQuery(this.parentElement.querySelector(\'.mail-row-iid\'), this.value)">' +
        '<select class="adm-input mail-row-iid" style="margin-bottom:0;flex:1.5;min-width:0;">' +
            '<option value="">-- Без предмета --</option>' + iOpts +
        '</select>' +
        '<input class="adm-input mail-row-cnt" type="number" style="margin-bottom:0;width:85px;" value="' + defaultCount + '" placeholder="Кол-во">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>';
    list.appendChild(row);
}

let admQuestPeriod = 'story';

function getNpcQuestsMap() {
    if (!window.NPC_QUESTS_DATA) window.NPC_QUESTS_DATA = {};
    return window.NPC_QUESTS_DATA;
}

function updateQuestDestValue() {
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

function switchAdmQuestSubTab(sub, el) {
    admQuestPeriod = sub;
    document.querySelectorAll('#adm-q-subtabs .tab').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');

    const stdBox = document.getElementById('adm-q-standard-box');
    const npcBox = document.getElementById('adm-q-npc-box');
    if (sub === 'npc') {
        if (stdBox) stdBox.style.display = 'none';
        if (npcBox) npcBox.style.display = 'block';
        return;
    }
    if (stdBox) stdBox.style.display = 'block';
    if (npcBox) npcBox.style.display = 'none';

    const sStory = document.getElementById('q-sel-story');
    const sDaily = document.getElementById('q-sel-daily');
    const sWeekly = document.getElementById('q-sel-weekly');
    if (sStory) sStory.style.display = sub === 'story' ? 'block' : 'none';
    if (sDaily) sDaily.style.display = sub === '24h' ? 'block' : 'none';
    if (sWeekly) sWeekly.style.display = sub === '7d' ? 'block' : 'none';
    updateQuestDestValue();
}

function loadNpcQuestToEditor(nqId) {
    const map = getNpcQuestsMap();
    const q = map[nqId];
    if (!q) return;
    document.getElementById('ed-nq-id').value = q.id || nqId;
    document.getElementById('ed-nq-giver').value = q.giver || 'none';
    document.getElementById('ed-nq-title').value = q.title || '';
    document.getElementById('ed-nq-dialog-give').value = q.dialogGive || '';
    document.getElementById('ed-nq-dialog-done').value = q.dialogDone || '';
    document.getElementById('ed-nq-desc').value = q.desc || '';
    document.getElementById('ed-nq-type').value = q.type || 'deliver';
    document.getElementById('ed-nq-target').value = q.target || '';
    document.getElementById('ed-nq-cnt').value = q.count || 1;
    document.getElementById('ed-nq-lvl').value = q.minLevel || 1;
    document.getElementById('ed-nq-coins').value = (q.reward && q.reward.coins) || 0;
    document.getElementById('ed-nq-xp').value = (q.reward && q.reward.xp) || 0;
    const rit = q.reward && q.reward.items ? Object.keys(q.reward.items)[0] || '' : '';
    const rcnt = rit ? q.reward.items[rit] : 0;
    document.getElementById('ed-nq-ritem').value = rit;
    document.getElementById('ed-nq-rcnt').value = rcnt;
}

function admSaveNpcQuest() {
    const id = (document.getElementById('ed-nq-id')?.value || '').trim();
    if (!id) return showToast('Укажите ID NPC-квеста');
    const giver = document.getElementById('ed-nq-giver')?.value || 'none';
    const rit = document.getElementById('ed-nq-ritem')?.value || '';
    const rcnt = parseInt(document.getElementById('ed-nq-rcnt')?.value || '0', 10) || 0;
    const data = {
        id,
        giver,
        title: (document.getElementById('ed-nq-title')?.value || '').trim() || id,
        dialogGive: (document.getElementById('ed-nq-dialog-give')?.value || '').trim() || 'У меня есть для тебя поручение.',
        dialogDone: (document.getElementById('ed-nq-dialog-done')?.value || '').trim() || 'Отличная работа, вот твоя награда!',
        desc: (document.getElementById('ed-nq-desc')?.value || '').trim() || 'Поручение от местного жителя.',
        type: document.getElementById('ed-nq-type')?.value || 'deliver',
        target: (document.getElementById('ed-nq-target')?.value || '').trim() || 'item_ore',
        count: Math.max(1, parseInt(document.getElementById('ed-nq-cnt')?.value || '1', 10) || 1),
        minLevel: Math.max(1, parseInt(document.getElementById('ed-nq-lvl')?.value || '1', 10) || 1),
        reward: {
            coins: Math.max(0, parseInt(document.getElementById('ed-nq-coins')?.value || '0', 10) || 0),
            xp: Math.max(0, parseInt(document.getElementById('ed-nq-xp')?.value || '0', 10) || 0),
            items: {}
        }
    };
    if (rit && rcnt > 0) data.reward.items[rit] = rcnt;
    getNpcQuestsMap()[id] = data;
    admPost({ action: 'save_override', kind: 'npc_quests', key: id, data });
}

function renderRecReqRow(itemId = '', qty = 1) {
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === itemId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    return '<div class="rec-req-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center;">' +
        '<select class="adm-input rec-req-iid" style="margin-bottom:0;flex:1.5;">' + iOpts + '</select>' +
        '<input class="adm-input rec-req-qty" type="number" style="margin-bottom:0;width:80px;" value="' + qty + '">' +
        '<button type="button" class="task-btn" style="padding:0 10px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
    '</div>';
}

function addRecReqRow(itemId = '', qty = 1) {
    const box = document.getElementById('ed-rec-req-list');
    if (box) box.insertAdjacentHTML('beforeend', renderRecReqRow(itemId, qty));
}

function renderLocDropRow(itemId = '', minQ = 1, maxQ = 2) {
    const iOpts = Object.values(ITEMS).map(i => '<option value="' + esc(i.id) + '" ' + (i.id === itemId ? 'selected' : '') + '>[' + esc(i.id) + '] ' + esc(i.name) + '</option>').join('');
    return '<div class="loc-drop-row" style="display:flex;gap:5px;margin-bottom:6px;align-items:center;">' +
        '<select class="adm-input loc-drop-iid" style="margin-bottom:0;flex:1.6;">' + iOpts + '</select>' +
        '<input class="adm-input loc-drop-min" type="number" style="margin-bottom:0;width:58px;" value="' + minQ + '">' +
        '<input class="adm-input loc-drop-max" type="number" style="margin-bottom:0;width:58px;" value="' + maxQ + '">' +
        '<button type="button" class="task-btn" style="padding:0 9px;height:38px;color:#ff4d4f;" onclick="this.parentElement.remove()">×</button>' +
    '</div>';
}

function addLocDropRow(itemId = '', minQ = 1, maxQ = 2) {
    const box = document.getElementById('ed-loc-drops-list');
    if (box) box.insertAdjacentHTML('beforeend', renderLocDropRow(itemId, minQ, maxQ));
}

function renderItemEffectRow(type = 'energy', value = 10) {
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

function addItemEffectRow(type = 'energy', value = 10) {
    const box = document.getElementById('ed-it-effects-list');
    if (box) box.insertAdjacentHTML('beforeend', renderItemEffectRow(type, value));
}

function checkDuplicateItemId() {
    const id = (document.getElementById('ed-it-id')?.value || '').trim();
    const st = document.getElementById('ed-it-id-status');
    if (!st) return;
    st.innerHTML = (id && ITEMS[id]) ? '<span style="font-size:11px;color:#f59e0b;">Предмет с таким ID уже существует (будет обновлён)</span>' : '';
}

function clearItemEditor() {
    ['ed-it-id', 'ed-it-name', 'ed-it-price', 'ed-it-satiety', 'ed-it-foodgenepct', 'ed-it-key', 'ed-it-desc'].forEach(id => {
        const el = document.getElementById(id); if (el) el.value = '';
    });
    const eff = document.getElementById('ed-it-effects-list'); if (eff) eff.innerHTML = '';
    const ch = document.getElementById('ed-it-chest-list'); if (ch) ch.innerHTML = '';
    checkDuplicateItemId();
}

function loadItemToEditor(id) {
    const it = ITEMS[id]; if (!it) return;
    document.getElementById('ed-it-id').value = it.id || id;
    document.getElementById('ed-it-name').value = it.name || '';
    if (document.getElementById('ed-it-tag')) document.getElementById('ed-it-tag').value = it.tag || 'РЕС';
    if (document.getElementById('ed-it-rank')) document.getElementById('ed-it-rank').value = it.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    if (document.getElementById('ed-it-price')) document.getElementById('ed-it-price').value = it.price || '';
    if (document.getElementById('ed-it-curr')) document.getElementById('ed-it-curr').value = it.currency || 'coins';
    if (document.getElementById('ed-it-inshop')) document.getElementById('ed-it-inshop').checked = it.inShop !== false;
    if (document.getElementById('ed-it-twohanded')) document.getElementById('ed-it-twohanded').checked = !!it.twoHanded;
    if (document.getElementById('ed-it-desc')) document.getElementById('ed-it-desc').value = it.desc || '';
    const eff = document.getElementById('ed-it-effects-list');
    if (eff) {
        eff.innerHTML = '';
        (it.effects || []).forEach(e => addItemEffectRow(e.type, e.value));
    }
    checkDuplicateItemId();
}

function loadLocToEditor(id) {
    const loc = LOCATIONS.find(l => l.id === id); if (!loc) return;
    document.getElementById('ed-loc-id').value = loc.id || '';
    document.getElementById('ed-loc-name').value = loc.name || '';
    document.getElementById('ed-loc-tag').value = loc.tag || '';
    if (document.getElementById('ed-loc-rank')) document.getElementById('ed-loc-rank').value = loc.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    document.getElementById('ed-loc-cost').value = loc.cost || 1;
    document.getElementById('ed-loc-lvl').value = loc.minLvl || 1;
    if (document.getElementById('ed-loc-desc')) document.getElementById('ed-loc-desc').value = loc.desc || '';
    const box = document.getElementById('ed-loc-drops-list');
    if (box) {
        box.innerHTML = '';
        (loc.drops || []).forEach(d => addLocDropRow(d.id, d.min, d.max));
    }
}

function loadRecToEditor(id) {
    const rec = RECIPES.find(r => r.id === id); if (!rec) return;
    document.getElementById('ed-rec-id').value = rec.id || '';
    document.getElementById('ed-rec-name').value = rec.name || '';
    document.getElementById('ed-rec-tag').value = rec.tag || '';
    if (document.getElementById('ed-rec-tab')) document.getElementById('ed-rec-tab').value = rec.tab || 'craft';
    if (document.getElementById('ed-rec-out')) document.getElementById('ed-rec-out').value = rec.outId || rec.id || '';
    document.getElementById('ed-rec-eng').value = rec.energy || 3;
    document.getElementById('ed-rec-xp').value = rec.xp || 5;
    const box = document.getElementById('ed-rec-req-list');
    if (box) {
        box.innerHTML = '';
        Object.entries(rec.req || {}).forEach(([k, v]) => addRecReqRow(k, v));
    }
}

function loadQuestToEditor(id) {
    const allQ = [...(typeof QUESTS_DATA !== 'undefined' ? QUESTS_DATA : []), ...(typeof DAILY_QUESTS_POOL !== 'undefined' ? DAILY_QUESTS_POOL : []), ...(typeof WEEKLY_QUESTS_POOL !== 'undefined' ? WEEKLY_QUESTS_POOL : [])];
    const q = allQ.find(x => x.id === id); if (!q) return;
    if (document.getElementById('ed-q-id')) document.getElementById('ed-q-id').value = q.id || '';
    if (document.getElementById('ed-q-title')) document.getElementById('ed-q-title').value = q.title || '';
    if (document.getElementById('ed-q-desc')) document.getElementById('ed-q-desc').value = q.desc || '';
    if (document.getElementById('ed-q-type')) document.getElementById('ed-q-type').value = q.type || 'craft';
    if (document.getElementById('ed-q-target')) document.getElementById('ed-q-target').value = q.target || '';
    if (document.getElementById('ed-q-cnt')) document.getElementById('ed-q-cnt').value = q.count || q.need || 1;
    if (document.getElementById('ed-q-lvl')) document.getElementById('ed-q-lvl').value = q.minLevel || 1;
    if (document.getElementById('ed-q-rank')) document.getElementById('ed-q-rank').value = q.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const coins = (q.reward && typeof q.reward.coins === 'number') ? q.reward.coins : (q.coins || 0);
    if (document.getElementById('ed-q-coins')) document.getElementById('ed-q-coins').value = coins;
    const rit = (q.reward && q.reward.items) ? (Object.keys(q.reward.items)[0] || '') : '';
    const rcnt = rit ? q.reward.items[rit] : 0;
    if (document.getElementById('ed-q-ritem')) document.getElementById('ed-q-ritem').value = rit;
    if (document.getElementById('ed-q-rcnt')) document.getElementById('ed-q-rcnt').value = rcnt;
}

function appendDropId(val) { addLocDropRow(val, 1, 2); }
function renderLocDropChips() {}
function appendReqId(val) { addRecReqRow(val, 1); }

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
    const canMod = roles.includes('mod') || isStaff;
    const canEcon = roles.includes('economist') || canMod;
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
    const roleRu = { staff: 'Владелец', mod: 'Модератор', economist: 'Экономист', designer: 'Дизайнер', questmaker: 'Квест-мастер', support: 'Поддержка', player: 'Игрок' };

    document.getElementById('adm-tab-users').innerHTML =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab active" onclick="switchUsersSubTab(\'players\', this)">Игроки (' + data.users.length + ')</div>' +
            
            '<div class="tab" onclick="switchScreen(\'screen-support\');">Чаты</div>' +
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

async function admPost(payload) {
    const d = await Api.post('/api/admin/action', payload);
    showToast(d.msg || 'Выполнено');
    const _scr = document.getElementById('screen-admin');
    const _prevScroll = _scr ? _scr.scrollTop : 0;
    await syncFromServer(); updateAllUI(); await renderAdmin();
    if (_scr) _scr.scrollTop = _prevScroll;
}

function admSendMail() {
    const mode = document.getElementById('mail-mode')?.value || 'all';
    const selected = Array.from(document.querySelectorAll('.mail-u-chk:checked')).map(x => x.value);
    const items = {};
    document.querySelectorAll('#mail-items-rows .mail-item-row').forEach(row => {
        const iid = row.querySelector('.mail-row-iid')?.value || '';
        const cnt = parseInt(row.querySelector('.mail-row-cnt')?.value || '0', 10);
        if (iid && cnt > 0) {
            items[iid] = (items[iid] || 0) + cnt;
        }
    });
    admPost({
        action: 'give_item',
        target_mode: mode,
        user_ids: selected,
        items,
        coins: parseInt(document.getElementById('mail-coins')?.value || '0', 10) || 0,
        gems: parseInt(document.getElementById('mail-gems')?.value || '0', 10) || 0,
        levels: parseInt(document.getElementById('mail-lvls')?.value || '0', 10) || 0,
        points: parseInt(document.getElementById('mail-pts')?.value || '0', 10) || 0,
        title: (document.getElementById('mail-title')?.value || '').trim() || 'Уведомление',
        body: (document.getElementById('mail-body')?.value || '').trim()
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
        rank: (document.getElementById('ed-q-rank')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase(),
        dest: document.getElementById('ed-q-dest')?.value || 'main',
        reward: { coins: parseInt(document.getElementById('ed-q-coins').value || '0', 10), items: {} }
    };
    if (rit && rcnt > 0) data.reward.items[rit] = rcnt;
    admPost({ action: 'save_override', kind: 'quests', key: id, data });
}

function admSaveItem() {
    const idEl = document.getElementById('ed-it-id');
    const id = (idEl ? idEl.value : '').trim();
    if (!id) return showToast('Укажите ID предмета');

    const name = (document.getElementById('ed-it-name')?.value || '').trim() || id;
    const tag = (document.getElementById('ed-it-tag')?.value || 'РЕС').trim();
    const rank = (document.getElementById('ed-it-rank')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')).toUpperCase();
    const rawPrice = (document.getElementById('ed-it-price')?.value || '').trim();
    const price = rawPrice !== '' ? Math.max(0, parseInt(rawPrice, 10) || 0) : 0;
    const currency = document.getElementById('ed-it-curr')?.value === 'gems' ? 'gems' : 'coins';

    const inShop = !!document.getElementById('ed-it-inshop')?.checked;
    const isSeed = !!document.getElementById('ed-it-inseed')?.checked;
    const inLab = !!document.getElementById('ed-it-inlab')?.checked;
    const edible = !!document.getElementById('ed-it-edible')?.checked;
    const rawSat = (document.getElementById('ed-it-satiety')?.value || '').trim();
    const satiety = rawSat !== '' ? Math.max(0, parseInt(rawSat, 10) || 0) : 0;

    const fgId = document.getElementById('ed-it-foodgene')?.value || '';
    const rawFgPct = (document.getElementById('ed-it-foodgenepct')?.value || '').trim();
    const fgPct = rawFgPct !== '' ? Math.max(1, Math.min(100, parseInt(rawFgPct, 10) || 10)) : 10;
    const foodGenes = fgId ? [{ locusId: fgId, pct: fgPct }] : [];

    const chestKey = (document.getElementById('ed-it-key')?.value || '').trim();
    const chestLoot = typeof readLootRows === 'function' ? readLootRows('ed-it-chest-list') : [];
    const effects = typeof readItemEffectRows === 'function' ? readItemEffectRows() : [];
    const desc = (document.getElementById('ed-it-desc')?.value || '').trim();

    const data = {
        id,
        name,
        tag,
        rank,
        price,
        currency,
        inShop,
        inLab,
        gardenType: isSeed ? 'seed' : (tag === 'УРОЖАЙ' ? 'crop' : ''),
        gardenRole: isSeed ? 'seed' : (tag === 'УРОЖАЙ' ? 'crop' : ''),
        edible,
        satiety,
        foodGenes,
        chestKey,
        chestLoot,
        effects,
        desc
    };

    ITEMS[id] = Object.assign(ITEMS[id] || {}, data);
    if (typeof clearAdminDrafts === 'function') clearAdminDrafts();
    admPost({ action: 'save_override', kind: 'items', key: id, data });
}

function admSaveLoc() {
    const id = document.getElementById('ed-loc-id').value.trim(); if (!id) return showToast('ID');
    const drops = []; document.querySelectorAll('#ed-loc-drops-list .adm-drop-row').forEach(r => { const id = r.querySelector('.adm-drop-id').value; const mn = Math.max(1, parseInt(r.querySelector('.adm-drop-min').value || '1', 10)); const mx = Math.max(mn, parseInt(r.querySelector('.adm-drop-max').value || String(mn), 10)); if (id) drops.push(mn === 1 && mx === 1 ? id : { id, min: mn, max: mx }); });
    const data = { id, name: document.getElementById('ed-loc-name').value.trim() || id, tag: document.getElementById('ed-loc-tag').value.trim() || 'ЛОК',
        rank: ((document.getElementById('ed-loc-rank') || {}).value || 'E').toUpperCase(), energyCost: parseInt(document.getElementById('ed-loc-cost').value || '5', 10), minLevel: parseInt(document.getElementById('ed-loc-lvl').value || '1', 10), desc: ((document.getElementById('ed-loc-desc') || {}).value || '').trim(), drops: drops.length ? drops : ['item_wood'] };
    admPost({ action: 'save_override', kind: 'locs', key: id, data });
}

function admSaveRec() {
    const id = document.getElementById('ed-rec-id').value.trim(); if (!id) return showToast('ID');
    const cost = {}; document.querySelectorAll('#ed-rec-req-list .adm-req-row').forEach(r => { const k = r.querySelector('.adm-req-id').value; const v = parseInt(r.querySelector('.adm-req-qty').value || '1', 10); if (k && v > 0) cost[k] = (cost[k] || 0) + v; });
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


(function initAdminTouchGuard() {
    let startY = 0;
    let startX = 0;
    let moved = false;

    document.addEventListener('touchstart', e => {
        if (!e.touches || !e.touches[0]) return;
        startY = e.touches[0].clientY;
        startX = e.touches[0].clientX;
        moved = false;
    }, { passive: true });

    document.addEventListener('touchmove', e => {
        if (!e.touches || !e.touches[0]) return;
        if (Math.abs(e.touches[0].clientY - startY) > 8 || Math.abs(e.touches[0].clientX - startX) > 8) {
            moved = true;
        }
    }, { passive: true });

    document.addEventListener('touchend', e => {
        const el = e.target;
        if (moved && el && el.classList && el.classList.contains('adm-input')) {
            e.preventDefault();
            el.blur();
        }
    }, { passive: false });
})();

const ADM_DRAFT_KEY = 'sl_admin_drafts_v1';

function saveAdminDrafts() {
    const tab = document.getElementById('adm-tab-edit');
    const qTab = document.getElementById('adm-tab-quests');
    if (!tab && !qTab) return;
    const fields = {};
    document.querySelectorAll('#screen-admin input[id], #screen-admin select[id], #screen-admin textarea[id]').forEach(el => {
        fields[el.id] = el.value;
    });
    const effects = [];
    document.querySelectorAll('#ed-it-effects-list .adm-eff-row').forEach(row => {
        effects.push({
            type: row.querySelector('.adm-eff-type').value,
            val: row.querySelector('.adm-eff-val').value
        });
    });
    try {
        const drops = []; document.querySelectorAll('#ed-loc-drops-list .adm-drop-row').forEach(r => drops.push({ id: r.querySelector('.adm-drop-id').value, min: r.querySelector('.adm-drop-min').value, max: r.querySelector('.adm-drop-max').value })); localStorage.setItem(ADM_DRAFT_KEY, JSON.stringify({ fields, effects, drops }));
    } catch (e) {}
}

function restoreAdminDrafts() {
    try {
        const raw = localStorage.getItem(ADM_DRAFT_KEY);
        if (!raw) return;
        const data = JSON.parse(raw);
        if (data.fields) {
            Object.entries(data.fields).forEach(([id, val]) => {
                const el = document.getElementById(id);
                if (el && id !== 'ed-it-select') el.value = val;
            });
        }
        const box = document.getElementById('ed-it-effects-list');
        if (box && Array.isArray(data.effects) && data.effects.length > 0) {
            box.innerHTML = '';
            data.effects.forEach(ef => addItemEffectRow(ef.type, ef.val));
        }
        const dBox = document.getElementById('ed-loc-drops-list'); if (dBox && Array.isArray(data.drops) && data.drops.length) { dBox.innerHTML = ''; data.drops.forEach(d => addLocDropRow(d.id, d.min, d.max)); }
        if (typeof checkDuplicateItemId === 'function') checkDuplicateItemId();
    } catch (e) {}
}

function clearAdminDrafts() {
    try { localStorage.removeItem(ADM_DRAFT_KEY); } catch (e) {}
}

document.addEventListener('input', e => {
    if (e.target && e.target.closest && e.target.closest('#screen-admin')) saveAdminDrafts();
});
document.addEventListener('change', e => {
    if (e.target && e.target.closest && e.target.closest('#screen-admin')) saveAdminDrafts();
});


function admApplySelfRank() {
    ensureRankState();
    const rk = document.getElementById('self-rank-sel')?.value || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    const rp = Math.max(0, parseInt(document.getElementById('self-rp-inp')?.value || '0', 10));
    State.user.rank = rk;
    State.user.rankPoints = rp;
    saveState();
    updateAllUI();
    if (typeof renderProfile === 'function') renderProfile();
    if (typeof renderStatusScreen === 'function') renderStatusScreen();
    showToast('Установлен ранг ' + rk + ' (' + rp + ' RP)');
}

function loadRankToEditor(id) {
    const rk = RANKS_LIST.find(x => x.id === id);
    if (!rk) return;
    document.getElementById('ed-rk-id').value = rk.id;
    document.getElementById('ed-rk-order').value = rk.order;
    document.getElementById('ed-rk-name').value = rk.name || '';
    document.getElementById('ed-rk-color').value = rk.color || '#2b7fff';
    document.getElementById('ed-rk-rp').value = rk.rp || 0;
    document.getElementById('ed-rk-coins').value = rk.coins || 0;
}

function admSaveRank() {
    const id = (document.getElementById('ed-rk-id').value || '').trim().toUpperCase();
    if (!id) return showToast('Укажи код ранга (например G или SS)');
    const order = parseInt(document.getElementById('ed-rk-order').value || '15', 10);
    const old = RANKS_LIST.find(x => x.id === id);
    const data = {
        id,
        order,
        name: (document.getElementById('ed-rk-name').value || '').trim() || id,
        color: document.getElementById('ed-rk-color').value || '#2b7fff',
        rp: Math.max(0, parseInt(document.getElementById('ed-rk-rp').value || '50', 10)),
        coins: Math.max(0, parseInt(document.getElementById('ed-rk-coins').value || '100', 10)),
        items: (old && old.items) || {}
    };
    admPost({ action: 'save_override', kind: 'ranks', key: id, data });
}

function admDelRank() {
    const id = (document.getElementById('ed-rk-id').value || '').trim().toUpperCase();
    if (!id) return showToast('Выбери или введи код ранга');
    if (RANKS_LIST.length <= 1) return showToast('Нельзя удалить последний ранг');
    if (confirm('Удалить ранг ' + id + '?')) {
        admPost({ action: 'delete_override', kind: 'ranks', key: id });
    }
}

function addLabRoleDropRow(itemId = 'item_ore', chance = 50, minV = 1, maxV = 3) {
    const box = document.getElementById('ed-lr-drops-list');
    if (!box) return;
    const opts = Object.values(ITEMS).map(it => '<option value="' + esc(it.id) + '"' + (it.id === itemId ? ' selected' : '') + '>' + esc(it.name) + '</option>').join('');
    box.insertAdjacentHTML('beforeend',
        '<div class="lr-drop-row" style="display:flex;gap:4px;align-items:center;margin-bottom:6px;">' +
            '<select class="adm-input lr-id" style="margin-bottom:0;flex:1.6;padding:8px;">' + opts + '</select>' +
            '<input class="adm-input lr-ch" type="number" min="1" max="100" value="' + chance + '" placeholder="%" style="margin-bottom:0;flex:0.5;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input lr-min" type="number" min="1" value="' + minV + '" placeholder="Мин" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input lr-max" type="number" min="1" value="' + maxV + '" placeholder="Макс" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<button type="button" class="adm-btn danger" style="padding:8px;" onclick="this.parentElement.remove()">×</button>' +
        '</div>'
    );
}

function loadLabRoleToEditor(roleId) {
    const map = typeof LAB_TENDENCIES !== 'undefined' ? LAB_TENDENCIES : {};
    const r = map[roleId];
    if (!r) return;
    if (document.getElementById('ed-lr-id')) document.getElementById('ed-lr-id').value = roleId;
    if (document.getElementById('ed-lr-name')) document.getElementById('ed-lr-name').value = r.name || '';
    if (document.getElementById('ed-lr-desc')) document.getElementById('ed-lr-desc').value = r.desc || '';
    if (document.getElementById('ed-lr-reqgene')) document.getElementById('ed-lr-reqgene').value = r.reqGene || '';
    if (document.getElementById('ed-lr-outdoor')) document.getElementById('ed-lr-outdoor').checked = !!r.outdoor;
    const box = document.getElementById('ed-lr-drops-list');
    if (box) {
        box.innerHTML = '';
        (r.drops || []).forEach(d => addLabRoleDropRow(d.id, d.chance, d.min, d.max));
    }
}

function admSaveLabRole() {
    const id = (document.getElementById('ed-lr-id')?.value || '').trim();
    if (!id) return showToast('Введите ID роли');
    const name = (document.getElementById('ed-lr-name')?.value || '').trim() || id;
    const desc = (document.getElementById('ed-lr-desc')?.value || '').trim();
    const reqGene = document.getElementById('ed-lr-reqgene')?.value || '';
    const outdoor = !!document.getElementById('ed-lr-outdoor')?.checked;
    const drops = Array.from(document.querySelectorAll('#ed-lr-drops-list .lr-drop-row')).map(row => ({
        id: row.querySelector('.lr-id')?.value || 'item_ore',
        chance: Math.max(1, Math.min(100, parseInt(row.querySelector('.lr-ch')?.value || '50', 10) || 50)),
        min: Math.max(1, parseInt(row.querySelector('.lr-min')?.value || '1', 10) || 1),
        max: Math.max(1, parseInt(row.querySelector('.lr-max')?.value || '2', 10) || 2)
    }));
    const data = { id, name, desc, reqGene, outdoor, drops };
    if (typeof LAB_TENDENCIES !== 'undefined') LAB_TENDENCIES[id] = data;
    admPost({ action: 'save_override', kind: 'lab_roles', key: id, data });
}

function loadGemOfferToEditor(gId) {
    const list = typeof GEM_OFFERS !== 'undefined' ? GEM_OFFERS : [];
    const g = list.find(x => x.id === gId);
    if (!g) return;
    if (document.getElementById('ed-gm-id')) document.getElementById('ed-gm-id').value = g.id || '';
    if (document.getElementById('ed-gm-price')) document.getElementById('ed-gm-price').value = g.price || 10;
    if (document.getElementById('ed-gm-name')) document.getElementById('ed-gm-name').value = g.name || '';
    if (document.getElementById('ed-gm-desc')) document.getElementById('ed-gm-desc').value = g.desc || '';
    if (document.getElementById('ed-gm-eff')) document.getElementById('ed-gm-eff').value = g.effect || 'max_energy';
    if (document.getElementById('ed-gm-val')) document.getElementById('ed-gm-val').value = g.val || 1;
}

function admSaveGemOffer() {
    const id = (document.getElementById('ed-gm-id')?.value || '').trim();
    if (!id) return showToast('Введите ID гем-товара');
    const price = Math.max(1, parseInt(document.getElementById('ed-gm-price')?.value || '10', 10) || 10);
    const name = (document.getElementById('ed-gm-name')?.value || '').trim() || id;
    const desc = (document.getElementById('ed-gm-desc')?.value || '').trim();
    const effect = document.getElementById('ed-gm-eff')?.value || 'max_energy';
    const val = Math.max(1, parseInt(document.getElementById('ed-gm-val')?.value || '1', 10) || 1);
    const data = { id, tag: 'ГЕМ', name, desc, price, effect, val };
    admPost({ action: 'save_override', kind: 'gem_offers', key: id, data });
}

function admInstantVolunteer() {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (!State.labCrew) State.labCrew = { members: [], labPoints: 0, rep: 0, labQuests: [], skills: { stealth: 0, speed: 0, capacity: 0 } };
    if (typeof getMaxLabMembers === 'function' && State.labCrew.members.length >= getMaxLabMembers()) {
        if (!State.labCrew.skills) State.labCrew.skills = { stealth: 0, speed: 0, capacity: 0 };
        State.labCrew.skills.capacity = (State.labCrew.skills.capacity || 0) + 1;
    }
    State.labCrew.pendingApp = { readyAt: Date.now() - 1000, fast: true };
    if (typeof acceptArrivedVolunteer === 'function') {
        acceptArrivedVolunteer();
    }
    if (typeof labTab !== 'undefined') labTab = 'people';
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    if (typeof renderAdmin === 'function') renderAdmin();
    showToast('Доброволец сразу зачислен в Био-отсек (вкладка «Люди»)!');
}

function admAddLabBonus(pts = 5, rep = 15) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (!State.labCrew) return;
    const addP = Number(pts) || 5;
    const addR = Number(rep) || 15;
    State.labCrew.labPoints = (State.labCrew.labPoints || 0) + addP;
    State.labCrew.rep = (State.labCrew.rep || 0) + addR;
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + 10;
    saveState();
    if (typeof renderLabScreen === 'function') renderLabScreen();
    showToast('Начислено: +' + addP + ' очк. лаб., +' + addR + ' rep и +10 Очков ДНК');
}

function addLootRow(containerId, itemId = 'item_ore', chance = 50, minV = 1, maxV = 2) {
    const box = document.getElementById(containerId);
    if (!box) return;
    const opts = Object.values(ITEMS).map(it => '<option value="' + esc(it.id) + '"' + (it.id === itemId ? ' selected' : '') + '>' + esc(it.name) + '</option>').join('');
    box.insertAdjacentHTML('beforeend',
        '<div class="loot-row" style="display:flex;gap:4px;align-items:center;margin-bottom:6px;">' +
            '<select class="adm-input loot-id" style="margin-bottom:0;flex:1.6;padding:8px;">' + opts + '</select>' +
            '<input class="adm-input loot-ch" type="number" min="1" max="100" value="' + chance + '" placeholder="%" style="margin-bottom:0;flex:0.5;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input loot-min" type="number" min="1" value="' + minV + '" placeholder="Мин" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<input class="adm-input loot-max" type="number" min="1" value="' + maxV + '" placeholder="Макс" style="margin-bottom:0;flex:0.45;padding:8px 4px;text-align:center;">' +
            '<button type="button" class="adm-btn danger" style="padding:8px;" onclick="this.parentElement.remove()">×</button>' +
        '</div>'
    );
}

function readLootRows(containerId) {
    return Array.from(document.querySelectorAll('#' + containerId + ' .loot-row')).map(row => ({
        id: row.querySelector('.loot-id')?.value || 'item_ore',
        chance: Math.max(1, Math.min(100, parseInt(row.querySelector('.loot-ch')?.value || '50', 10) || 50)),
        min: Math.max(1, parseInt(row.querySelector('.loot-min')?.value || '1', 10) || 1),
        max: Math.max(1, parseInt(row.querySelector('.loot-max')?.value || '2', 10) || 2)
    }));
}
