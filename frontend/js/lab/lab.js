const EVOLUTION_TRAITS_POOL = [
    { id: 'chitin_armor', name: 'Хитиновый панцирь', cost: 3, desc: '+3 Сила · Снижает риск болезней', apply: (m) => { m.stats.str = (m.stats.str || 2) + 3; if (m.genome) m.genome.weakImmunity = false; } },
    { id: 'neuro_accel', name: 'Нейро-ускорение', cost: 3, desc: '+3 Интеллект · +10% Разум', apply: (m) => { m.stats.int = (m.stats.int || 2) + 3; m.mind = Math.min(100, (m.mind || 60) + 10); } },
    { id: 'bio_lum', name: 'Био-люминесценция', cost: 4, desc: '+2 Воля · Усиливает био-добычу', apply: (m) => { m.stats.will = (m.stats.will || 2) + 2; m.speedBoostPct = (m.speedBoostPct || 0) + 25; m.speedBoostUntil = Date.now() + 24 * 3600 * 1000; } },
    { id: 'crystal_blood', name: 'Кристаллическая кровь', cost: 6, desc: '+2 ко всем характеристикам', apply: (m) => { m.stats.int = (m.stats.int || 2) + 2; m.stats.str = (m.stats.str || 2) + 2; m.stats.will = (m.stats.will || 2) + 2; m.stats.loyal = (m.stats.loyal || 3) + 2; } }
];

function extractMemberDnaSample(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (typeof syncAllMembersLoci === 'function') syncAllMembersLoci();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem) return;
    const now = Date.now();
    if (mem.nextDnaSampleAt && now < mem.nextDnaSampleAt) {
        const sec = Math.ceil((mem.nextDnaSampleAt - now) / 1000);
        return showToast('Образец восстанавливается: подождите ' + sec + ' сек.');
    }
    if ((State.user.energy || 0) < 10) return showToast('Нужно 10 энергии для забора образца ДНК');

    State.user.energy -= 10;
    const gain = (mem.mutated || (mem.generation || 1) > 1) ? 2 : 1;
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + gain;
    mem.nextDnaSampleAt = now + 5 * 60 * 1000;
    if (typeof pushLabReport === 'function') pushLabReport('Взят образец ДНК (' + mem.name + '): +' + gain + ' ДНК');
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Анализ завершён: +' + gain + ' Очков ДНК!');
}

function evolveMemberTrait(memberId, traitId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    const tr = EVOLUTION_TRAITS_POOL.find(t => t.id === traitId);
    if (!mem || !tr) return;
    if (!Array.isArray(mem.evoTraits)) mem.evoTraits = [];
    if (mem.evoTraits.includes(tr.id)) return showToast('Этот признак уже развит');
    const dna = State.labCrew.dnaPoints || 0;
    if (dna < tr.cost) return showToast('Недостаточно Очков ДНК (нужно ' + tr.cost + ')');

    State.labCrew.dnaPoints = dna - tr.cost;
    mem.evoTraits.push(tr.id);
    if (!mem.stats) mem.stats = { int: 2, str: 2, will: 2, loyal: 3 };
    tr.apply(mem);
    if (typeof pushLabReport === 'function') pushLabReport('Эволюция (' + mem.name + '): ' + tr.name);
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Признак развит: ' + tr.name + '!');
}

function awakenLocusGene(memberId, locusId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem || !mem.genome || !Array.isArray(mem.genome.loci)) return;
    const loc = mem.genome.loci.find(l => l.id === locusId);
    if (!loc) return;
    const dna = State.labCrew.dnaPoints || 0;
    if (dna < 2) return showToast('Нужно 2 Очка ДНК для пробуждения/усиления гена');

    const rankOrder = ['Нет', ...(typeof getOrderedRanksList === 'function' ? getOrderedRanksList() : ['F', 'E', 'D', 'C', 'B', 'A', 'S'])];
    if (loc.active === 'Нет' && loc.hidden && loc.hidden !== 'Нет') {
        loc.active = loc.hidden;
        loc.hidden = 'Нет';
    } else if (loc.active === 'Нет') {
        loc.active = typeof getLowestGameRank === 'function' ? getLowestGameRank() : (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F');
    } else {
        const idx = rankOrder.indexOf(loc.active);
        if (idx >= rankOrder.length - 1) return showToast('Ген уже максимального ранга S');
        loc.active = rankOrder[Math.max(1, idx + 1)];
    }

    State.labCrew.dnaPoints = dna - 2;
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Ген «' + loc.name + '» усилен до [' + loc.active + ']!');
}

function removeLabMember(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const list = State.labCrew.members || [];
    const idx = list.findIndex(m => m.id === memberId);
    if (idx === -1) return;
    const mem = list[idx];
    if (!confirm('Убрать подопечного «' + mem.name + '» из Био-отсека? Это действие необратимо.')) return;

    if (mem.equippedTool) {
        addItem(mem.equippedTool, 1);
    }
    list.splice(idx, 1);
    if (selectedLabMemberId === memberId) selectedLabMemberId = null;
    if (typeof pushLabReport === 'function') pushLabReport('Подопечный выведен из отсека: ' + mem.name);
    saveState();
    updateAllUI();
    renderLabScreen();
    showToast('Подопечный ' + mem.name + ' удалён из отсека');
}

function stabilizeLabMember(memberId) {
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    const mem = (State.labCrew.members || []).find(m => m.id === memberId);
    if (!mem || !mem.disease) return;
    if ((State.user.energy || 0) < 15) return showToast('Нужно 15 энергии для экстренной стабилизации');
    if ((State.labCrew.labPoints || 0) < 1) return showToast('Нужно 1 очко лаборатории');

    State.user.energy -= 15;
    State.labCrew.labPoints -= 1;
    mem.diseaseTicks = Math.max(0, (mem.diseaseTicks || 1) - 2);
    if (Math.random() < 0.45) {
        mem.disease = null;
        mem.diseaseTicks = 0;
        showToast(mem.name + ': кризис миновал, болезнь отступила!');
    } else {
        showToast(mem.name + ': состояние временно стабилизировано (риск снижен)');
    }
    saveState();
    updateAllUI();
    renderLabScreen();
}

function processLabDiseasesTick() {
    if (!State || !State.labCrew || !Array.isArray(State.labCrew.members)) return;
    let changed = false;
    const survivors = [];

    for (const mem of State.labCrew.members) {
        // Шанс заболеть при сильном голоде (< 20%) или ослабленном иммунитете
        if (!mem.disease) {
            const hunger = typeof mem.hunger === 'number' ? mem.hunger : 100;
            const weak = mem.genome && mem.genome.weakImmunity;
            const sickChance = (hunger < 20 ? 0.12 : 0.015) * (weak ? 1.8 : 1.0);
            if (Math.random() < sickChance && typeof DISEASES_POOL !== 'undefined' && DISEASES_POOL.length) {
                const picked = DISEASES_POOL[Math.floor(Math.random() * DISEASES_POOL.length)];
                mem.disease = picked.id;
                mem.diseaseTicks = 1;
                changed = true;
                if (typeof pushLabReport === 'function') pushLabReport('Заболел подопечный: ' + mem.name + ' (' + picked.name + ')');
            }
            survivors.push(mem);
            continue;
        }

        // Болезнь прогрессирует
        mem.diseaseTicks = (mem.diseaseTicks || 1) + 1;
        changed = true;
        const hunger = typeof mem.hunger === 'number' ? mem.hunger : 100;
        const weak = mem.genome && mem.genome.weakImmunity;
        const baseLethal = Math.min(0.65, 0.05 * mem.diseaseTicks + (hunger < 30 ? 0.12 : 0) + (weak ? 0.08 : 0));

        if (mem.diseaseTicks >= 3 && Math.random() < baseLethal) {
            const disObj = typeof getDiseaseObj === 'function' ? getDiseaseObj(mem.disease) : null;
            const disName = disObj ? disObj.name : 'осложнение';
            if (mem.equippedTool) addItem(mem.equippedTool, 1);
            if (selectedLabMemberId === mem.id) selectedLabMemberId = null;
            if (typeof pushLabReport === 'function') pushLabReport('Летальный исход: ' + mem.name + ' (' + disName + ')');
            if (typeof showToast === 'function') showToast('Критическая потеря: ' + mem.name + ' скончался от болезни (' + disName + ')');
            continue;
        }
        survivors.push(mem);
    }

    if (survivors.length !== State.labCrew.members.length || changed) {
        State.labCrew.members = survivors;
        saveState();
        if (typeof currentScreen !== 'undefined' && currentScreen === 'screen-lab') renderLabScreen();
    }
}

var pendingSerumMemberId = null;

function startSerumFromInventory(memberId) {
    pendingSerumMemberId = memberId;
    switchScreen('screen-inventory');
    if (typeof renderInventory === 'function') renderInventory();
}

function cancelPendingSerum() {
    pendingSerumMemberId = null;
    if (typeof renderInventory === 'function') renderInventory();
}

const labMemberSubTabs = {};
function switchLabMemberSubTab(memberId, tabName) {
    labMemberSubTabs[memberId] = tabName;
    if (typeof renderLabScreen === 'function') renderLabScreen();
}

let showLabReportBox = false;
function toggleLabReportBox() {
    showLabReportBox = !showLabReportBox;
    renderLabScreen();
}

function collectBioDrop(memberId) {
    ensureLabCrewState();
    const mem = State.labCrew.members.find(m => m.id === memberId);
    if (!mem || !mem.mutated) return;
    const now = Date.now();
    if (mem.nextBioAt && now < mem.nextBioAt) return showToast('Ресурс ещё формируется');
    const dropMap = { 1: 'bio_fur', 2: 'bio_latex', 3: 'bio_ash' };
    const itemId = dropMap[mem.serumTier || 1] || 'bio_fur';
    addItem(itemId, 1);
    let gemTxt = '';
    if (mem.gene && mem.gene.gemGene) {
        const gGain = 1 + Math.floor(Math.random() * 2);
        State.user.gems = (State.user.gems || 0) + gGain;
        gemTxt = ' и +' + gGain + ' гем.';
    }
    State.labCrew.dnaPoints = (State.labCrew.dnaPoints || 0) + 1;
    mem.nextBioAt = now + 30 * 60 * 1000;
    saveState(); renderLabScreen();
    showToast('Собрано: ' + ((ITEMS[itemId] && ITEMS[itemId].name) || itemId) + gemTxt + ' · +1 Очко ДНК');
}

let labTab = 'potions';

function openLabScreen() {
    if ((State.user.level || 1) < 5) {
        return showToast('Лаборатория откроется на 5 уровне');
    }
    switchScreen('screen-lab');
    clearNavActive();
}

function switchLabTab(tab) {
    labTab = tab;
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
}

function openChemShopSheet() {
    let ov = document.getElementById('chemShopOverlay');
    let sh = document.getElementById('chemShopSheet');
    if (!ov) {
        ov = document.createElement('div');
        ov.id = 'chemShopOverlay';
        ov.className = 'sheet-overlay';
        ov.onclick = closeChemShopSheet;
        document.body.appendChild(ov);
    }
    if (!sh) {
        sh = document.createElement('div');
        sh.id = 'chemShopSheet';
        sh.className = 'bottom-sheet';
        sh.innerHTML =
            '<div class="sheet-handle" onclick="closeChemShopSheet()"></div>' +
            '<div class="sheet-head">' +
                '<div><h3>Лавка реактивов</h3><p id="chem-shop-bal">Баланс: 0 мон.</p></div>' +
                '<button type="button" class="sheet-close" onclick="closeChemShopSheet()">Закрыть</button>' +
            '</div>' +
            '<div class="sheet-body" id="chem-shop-body"></div>';
        document.body.appendChild(sh);
    }
    renderChemShopBody();
    ov.classList.add('active');
    sh.classList.add('open');
}

function closeChemShopSheet() {
    document.getElementById('chemShopOverlay')?.classList.remove('active');
    document.getElementById('chemShopSheet')?.classList.remove('open');
}

function buyChemItem(id, price) {
    if ((State.user.coins || 0) < price) return showToast('Недостаточно монет');
    State.user.coins -= price;
    addItem(id, 1);
    saveState();
    updateAllUI();
    renderChemShopBody();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    showToast('Куплено: ' + ((ITEMS[id] && ITEMS[id].name) || id));
}

function renderChemShopBody() {
    const body = document.getElementById('chem-shop-body');
    const bal = document.getElementById('chem-shop-bal');
    if (bal) bal.textContent = 'Баланс: ' + (State.user.coins || 0) + ' мон.';
    if (!body) return;
    const chems = Object.values(ITEMS).filter(it => it.id && (it.inLab || it.id.startsWith('chem_') || it.id.startsWith('gene_')) && it.price > 0);
    body.innerHTML = chems.map(it => {
        const have = countItem(it.id);
        const can = (State.user.coins || 0) >= it.price;
        return '<div class="shop-item" style="display:flex;justify-content:space-between;align-items:center;gap:10px;">' +
            '<div style="display:flex;gap:10px;align-items:center;">' +
                '<div class="loc-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.tag || 'ХИМ')) + '</div>' +
                '<div><h3 style="font-size:14px;">' + esc(it.name) + ' <span style="color:var(--text-muted);font-size:11px;">(x' + have + ')</span></h3>' +
                '<p style="font-size:11px;color:var(--text-muted);">' + it.price + ' монет</p></div>' +
            '</div>' +
            '<button type="button" class="btn-craft ' + (can ? 'active' : '') + '" style="width:auto;padding:8px 14px;" ' +
                (can ? 'onclick="buyChemItem(\'' + esc(it.id) + '\',' + it.price + ')"' : 'disabled') + '>Купить</button>' +
        '</div>';
    }).join('');
}

function doLabReaction(rxId) {
    const rx = (typeof LAB_REACTIONS !== 'undefined' ? LAB_REACTIONS : []).find(x => x.id === rxId);
    if (!rx) return;
    for (const inp of rx.inputs) if (countItem(inp) < 1) return showToast('Недостаточно компонентов');
    if (State.user.energy < 4) return showToast('Нужно 4 энергии');
    State.user.energy -= 4;
    for (const inp of rx.inputs) removeItem(inp, 1);
    const qty = rx.count || 1;
    addItem(rx.result, qty);
    addXp(rx.xp || 15);
    const rpGain = Math.max(5, Math.round((rx.xp || 15) * 0.6));
    if (typeof addRankPoints === 'function') addRankPoints(rpGain);
    if (typeof updateQuestProgress === 'function') updateQuestProgress('craft', rx.result);
    saveState();
    updateAllUI();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    showToast('Синтезировано: ' + ((ITEMS[rx.result] && ITEMS[rx.result].name) || rx.result) + ' x' + qty + ' (+' + rpGain + ' RP)');
}

function doBrewPotion(id) {
    const r = RECIPES.find(x => x.id === id);
    if (!r) return;
    for (let k in r.cost) if (countItem(k) < r.cost[k]) return showToast('Мало ингредиентов');
    if (State.user.energy < r.energy) return showToast('Мало энергии');
    State.user.energy -= r.energy;
    for (let k in r.cost) removeItem(k, r.cost[k]);
    const bonus = Math.random() < ((State.user.skills.mastery || 0) * 0.05) ? 2 : 1;
    addItem(r.result, bonus);
    addXp(r.xp);
    const rpGain = Math.max(4, Math.round((r.xp || 10) * 0.5)) * bonus;
    if (typeof addRankPoints === 'function') addRankPoints(rpGain);
    if (typeof updateQuestProgress === 'function') updateQuestProgress('craft', r.result);
    saveState();
    if (typeof renderAlchemyScreen === 'function') renderAlchemyScreen(); renderLabScreen();
    updateAllUI();
    showToast('Сварено: ' + r.name + ' x' + bonus + ' (+' + rpGain + ' RP)');
}

let selectedLabMemberId = null;

function toggleSelectLabMember(id) {
    if (typeof pendingSerumItemId !== 'undefined' && pendingSerumItemId) {
        const mem = (State.labCrew?.members || []).find(m => m.id === id);
        const mut = (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []).find(x => x.serumId === pendingSerumItemId);
        pendingSerumItemId = null;
        if (mem && !mem.mutated && mut && typeof applySerumToMember === 'function') {
            applySerumToMember(mem.id, mut.id);
            return;
        }
        showToast('Этот подопечный уже прошёл трансформацию');
    }
    selectedLabMemberId = (selectedLabMemberId === id) ? null : id;
    renderLabScreen();
}

function renderLabScreen() {
    const box = document.getElementById('lab-screen-body');
    if (!box) return;
    try {
    if ((State.user.level || 1) < 5) {
        box.innerHTML = '<div class="craft-card"><p class="hint-text">Лаборатория откроется на 5 уровне.</p></div>';
        return;
    }
    if (typeof ensureLabCrewState === 'function') ensureLabCrewState();
    if (!['mutagens', 'search', 'people'].includes(labTab)) labTab = 'mutagens';

    const rep = State.labCrew.rep || 0, pts = State.labCrew.labPoints || 0, dnaPts = State.labCrew.dnaPoints || 0, risk = getDetectionRiskPct();
    const sk = State.labCrew.skills || { stealth: 0, speed: 0, capacity: 0 };

    let topPanel =
        '<div class="craft-card" style="border:1px solid var(--accent);margin-bottom:12px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">' +
                '<b style="font-size:15px;">Био-отсек</b>' +
                '<div style="display:flex;gap:6px;align-items:center;">' +
                    '<span style="background:var(--accent-light);color:var(--accent);padding:3px 8px;border-radius:10px;font-size:11px;font-weight:700;">Лаб.: ' + pts + '</span>' +
                    '<span style="background:rgba(234,179,8,0.16);color:#eab308;padding:3px 8px;border-radius:10px;font-size:11px;font-weight:700;">ДНК: ' + dnaPts + '</span>' +
                    '<button type="button" class="task-btn" style="padding:5px 9px;font-size:11px;" onclick="toggleLabReportBox()">Отчёт</button>' +
                    '<button type="button" class="task-btn active" style="padding:5px 10px;font-size:11px;" onclick="openChemShopSheet()">+ Гены</button>' +
                '</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px;">' +
                '<div style="background:var(--bg-main);padding:7px 10px;border-radius:10px;border:1px solid var(--border);"><span style="font-size:10px;color:var(--text-muted);">Репутация (rep)</span><div style="font-size:14px;font-weight:800;">' + rep + '</div></div>' +
                '<div style="background:var(--bg-main);padding:7px 10px;border-radius:10px;border:1px solid var(--border);"><span style="font-size:10px;color:var(--text-muted);">Риск раскрытия</span><div style="font-size:14px;font-weight:800;color:' + (risk > 35 ? '#d9363e' : '#10b981') + ';">' + risk + '%</div></div>' +
            '</div>' +
            '<div style="background:var(--bg-main);border:1px solid var(--border);border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:11px;color:var(--text-muted);line-height:1.4;">' +
                '<b style="color:var(--text-main);">Памятка Био-отсека:</b><br>' +
                '• <b>Гены и катализаторы</b> покупаются по кнопке <b>«+ Гены»</b> сверху или выпадают из сундуков/экспедиций.<br>' +
                '• <b>Очки лаб.</b> даются за сыворотки (+1), трансформацию (+2) и контракты во вкладке <b>«Поиск»</b>.<br>' +
                '• <b>Очки ДНК</b> даются за выведение потомства (+2..+4), сбор био-дара (+1) и кнопку <b>«Взять образец ДНК»</b> во вкладке <b>«Гены»</b>.' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;">' +
                '<button type="button" class="task-btn" style="padding:6px 4px;font-size:10px;text-align:center;" onclick="upgradeLabSkill(\'stealth\')">Скрытность <b>' + (sk.stealth || 0) + '/5</b></button>' +
                '<button type="button" class="task-btn" style="padding:6px 4px;font-size:10px;text-align:center;" onclick="upgradeLabSkill(\'speed\')">Поиск <b>' + (sk.speed || 0) + '/5</b></button>' +
                '<button type="button" class="task-btn" style="padding:6px 4px;font-size:10px;text-align:center;" onclick="upgradeLabSkill(\'capacity\')">Места <b>' + State.labCrew.members.length + '/' + getMaxLabMembers() + '</b></button>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;">' +
                '<button type="button" class="task-btn ' + (labTab === 'mutagens' ? 'active' : '') + '" style="padding:9px 4px;text-align:center;" data-ltab="mutagens" onclick="switchLabTab(this.dataset.ltab)">Мутагены</button>' +
                '<button type="button" class="task-btn ' + (labTab === 'search' ? 'active' : '') + '" style="padding:9px 4px;text-align:center;" data-ltab="search" onclick="switchLabTab(this.dataset.ltab)">Поиск</button>' +
                '<button type="button" class="task-btn ' + (labTab === 'people' ? 'active' : '') + '" style="padding:9px 4px;text-align:center;" data-ltab="people" onclick="switchLabTab(this.dataset.ltab)">Люди (' + State.labCrew.members.length + ')</button>' +
            '</div>' +
        '</div>';

    const outRisk = State.labCrew.outdoorRisk || 0;
    const riskBar = '<div style="background:var(--bg-card);border:1px solid var(--border);border-radius:10px;padding:7px 12px;margin-bottom:10px;font-size:11px;display:flex;justify-content:space-between;align-items:center;">' +
        '<span>Внимание патрулей (улица):</span>' +
        '<b style="color:' + (outRisk >= 70 ? '#d9363e' : (outRisk >= 40 ? '#f59e0b' : '#10b981')) + ';">' + outRisk + '% / 100%</b>' +
    '</div>';

    const logList = Array.isArray(State.labCrew.workLog) ? State.labCrew.workLog : [];
    const reportPanel = showLabReportBox
        ? '<div class="craft-card" style="border:1px solid var(--accent);margin-bottom:12px;background:var(--bg-main);">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b>Отчёт Био-отсека</b><button type="button" class="rpg-close-btn" onclick="toggleLabReportBox()">Скрыть ×</button></div>' +
            (logList.length ? logList.slice(0, 10).map(l => '<div style="font-size:11px;color:var(--text-muted);padding:3px 0;border-bottom:1px solid var(--border);">' + esc(l) + '</div>').join('') : '<p class="hint-text">Пока нет записей о добыче.</p>') +
          '</div>'
        : '';

    topPanel = topPanel + riskBar + reportPanel;

    if (labTab === 'mutagens') {
        const muts = typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : [];
    const injectBanner = (typeof pendingSerumItemId !== 'undefined' && pendingSerumItemId)
        ? '<div class="craft-card" style="border:1.5px dashed #a855f7;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;"><span>Выберите человека для введения: <b>' + esc((ITEMS[pendingSerumItemId] && ITEMS[pendingSerumItemId].name) || pendingSerumItemId) + '</b></span><button type="button" class="sheet-close" onclick="pendingSerumItemId=null;renderLabScreen();">Отмена</button></div>'
        : '';
        box.innerHTML = topPanel + muts.map(m => {
            let hasMats = true;
            const mats = Object.entries(m.cost || {}).map(([k, need]) => {
                const h = countItem(k); if (h < need) hasMats = false;
                return ((ITEMS[k] && ITEMS[k].name) || k) + ' ' + h + '/' + need;
            });
            const hasEn = (State.user.energy || 0) >= m.energy, can = hasMats && hasEn;
            const btnText = !hasMats ? 'Мало компонентов' : (!hasEn ? ('Нужно ' + m.energy + ' энергии') : ('Создать (-' + m.energy + ' эн.)'));
            return '<div class="craft-card"><div class="craft-header"><div class="craft-title"><div class="craft-icon">' + esc(m.formTag) + '</div><div><h3>' + esc(m.name) + '</h3><p>Форма: ' + esc(m.formTitle) + ' · +' + m.rp + ' RP</p></div></div></div><div class="craft-mats">' + mats.join(' · ') + '</div><button type="button" data-mut="' + esc(m.id) + '" class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="craftMutagenSerum(this.dataset.mut)"' : 'disabled') + '>' + btnText + '</button></div>';
        }).join('');
        return;
    }

if (labTab === 'search') {
    const now = Date.now(), app = State.labCrew.pendingApp;
    let appHtml = !app
        ? '<div class="craft-card"><h3>Скрытый поиск добровольцев</h3><p style="font-size:11px;color:var(--text-muted);margin:6px 0 10px;line-height:1.4;">Обычный поиск занимает несколько часов (зависит от rep). Ускоренный поиск длится 30 минут, но шанс успеха 50% (при провале -rep).</p>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="button" class="btn-main" style="margin-top:0;" onclick="submitVolunteerRequest(false)">Обычный поиск (40 мон.)</button>' +
            '<button type="button" class="btn-craft active" onclick="submitVolunteerRequest(true)">Ускорить до 30 мин · риск 50% (80 мон.)</button>' +
          '</div></div>'
        : (now < app.readyAt
            ? '<div class="craft-card" style="border:1px dashed var(--accent);"><h3>Идёт скрытый поиск...</h3><p style="font-size:12px;color:var(--accent);margin-top:4px;">Кандидат прибудет через <b>' + formatDurationHMS(Math.ceil((app.readyAt - now) / 1000)) + '</b></p></div>'
            : '<div class="craft-card" style="border:1.5px solid #10b981;"><h3>Доброволец прибыл!</h3><p style="font-size:11px;color:var(--text-muted);margin:4px 0 10px;">Кандидат ожидает у входа в Био-отсек.</p><button type="button" class="btn-craft active" onclick="acceptArrivedVolunteer()">Принять в отсек</button></div>');

    const customLabQ = (typeof QUESTS_DATA !== 'undefined' ? QUESTS_DATA : []).filter(q => q.dest === 'lab_daily' || q.dest === 'lab_weekly').map(q => ({
            id: q.id, title: (q.dest === 'lab_daily' ? '[24ч] ' : '[7д] ') + q.title,
            desc: q.desc, type: q.type === 'deliver' ? 'item' : 'brew', target: q.target, need: q.count || 1,
            rewardPts: 2, rewardRep: 5
        }));
        const allLabQ = [...(typeof LAB_QUESTS_LIST !== 'undefined' ? LAB_QUESTS_LIST : []), ...customLabQ];
        const lq = allLabQ.map(q => {
        const done = State.labCrew.labQuests.includes(q.id);
        const cur = q.type === 'item' ? countItem(q.target) : 0;
        const ok = !done && (q.type === 'item' ? cur >= q.need : true);
        return '<div class="craft-card" style="margin-top:8px;"><b>' + esc(q.title) + '</b><p style="font-size:11px;color:var(--text-muted);margin:3px 0 6px;">' + esc(q.desc) + ' · Награда: +' + q.rewardPts + ' очк. лаб., +' + q.rewardRep + ' rep</p>' +
            (done ? '<span style="font-size:11px;color:#10b981;font-weight:700;">Выполнено</span>'
                  : '<button type="button" class="btn-craft ' + (ok ? 'active' : '') + '" ' + (ok ? 'onclick="claimLabQuest(\'' + esc(q.id) + '\')"' : 'disabled') + '>' + (q.type === 'item' ? ('Сдать (' + cur + '/' + q.need + ')') : 'Получить награду') + '</button>') +
        '</div>';
    }).join('');

    box.innerHTML = topPanel + appHtml + '<h3 style="font-size:13px;margin:14px 0 6px;color:var(--text-muted);">Контракты лаборатории</h3>' + lq;
    return;
}

const muts = typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : [];
    const injectBanner = (typeof pendingSerumItemId !== 'undefined' && pendingSerumItemId)
        ? '<div class="craft-card" style="border:1.5px dashed #a855f7;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;"><span>Выберите человека для введения: <b>' + esc((ITEMS[pendingSerumItemId] && ITEMS[pendingSerumItemId].name) || pendingSerumItemId) + '</b></span><button type="button" class="sheet-close" onclick="pendingSerumItemId=null;renderLabScreen();">Отмена</button></div>'
        : '';
    const listHtml = State.labCrew.members.length === 0
        ? '<div class="craft-card"><p class="hint-text">В Био-отсеке пока никого нет. Запустите поиск во вкладке «Поиск».</p></div>'
        : State.labCrew.members.map(mem => {
            const isSel = selectedLabMemberId === mem.id;
            const hunger = typeof mem.hunger === 'number' ? mem.hunger : 100;
            const tInfo = (typeof LAB_TENDENCIES !== 'undefined' && LAB_TENDENCIES[mem.tendency]) || { name: 'Тяга', desc: '' };
            const cost = getMemberTrainCost(mem);
            const costText = Object.entries(cost).map(([k, v]) => ((ITEMS[k] && ITEMS[k].name) || k) + ' ' + countItem(k) + '/' + v).join(' · ');

            let panelHtml = '';
            if (isSel) {
                const st = mem.stats || { int: 2, str: 2, will: 2, loyal: 3 };
                const preStatsHtml = '<div class="rpg-stats-box" style="margin-bottom:8px;">' +
                    '<div class="rpg-stat-line"><span>Архетип · Ранг</span><b>' + esc(mem.role || 'Доброволец') + ' · [' + esc(mem.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F')) + ']</b></div>' +
                    '<div class="rpg-stat-line"><span>Интеллект / Сила</span><b>' + st.int + ' / ' + st.str + '</b></div>' +
                    '<div class="rpg-stat-line"><span>Воля / Лояльность</span><b>' + st.will + ' / ' + st.loyal + '</b></div>' +
                '</div>';
                const actBtns = !mem.mutated
                    ? preStatsHtml + ('<button type="button" class="btn-craft active" style="margin-top:6px;" onclick="startSerumFromInventory(\'' + esc(mem.id) + '\')">Ввести сыворотку (Инвентарь)</button>')
                    : '<div class="rpg-stats-box">' +
                        '<div class="rpg-stat-line"><span>Форма</span><b>' + esc(mem.form) + ' (Ур. ' + (mem.serumTier || 1) + ')</b></div>' +
                        '<div class="rpg-stat-line"><span>Ген / Мутация</span><b style="color:' + ((mem.gene && mem.gene.color) || 'var(--accent)') + ';">' + esc((mem.gene && mem.gene.name) || 'Чистый геном') + '</b></div>' +
                        (mem.gene && mem.gene.id !== 'none' ? '<div class="rpg-stat-line"><span>Эффект гена</span><b style="font-size:10px;text-align:right;">' + esc(mem.gene.bonus) + ' / ' + esc(mem.gene.penalty) + '</b></div>' : '') +
                        '<div class="rpg-stat-line"><span>Разум / Инстинкт</span><b>' + (mem.mind || 60) + '% / ' + (mem.instinct || 40) + '%</b></div>' +
                        '<div class="rpg-stat-line"><span>Сытость</span><b style="color:' + (hunger < 25 ? '#d9363e' : '#10b981') + ';">' + hunger + '%</b></div>' +
                        '<div class="rpg-stat-line"><span>Обучение</span><b>' + esc(costText) + '</b></div>' +
                      '</div>' +
                      '<div style="margin:8px 0;">' +
                        '<select class="adm-input" style="margin-bottom:6px;padding:8px;" onchange="setMemberJob(\'' + esc(mem.id) + '\', this.value)">' +
                            Object.entries(LAB_TENDENCIES).map(([jk, jv]) => {
                                const locked = jv.reqGene && (!mem.gene || mem.gene.id !== jv.reqGene);
                                return '<option value="' + jk + '"' + (mem.tendency === jk ? ' selected' : '') + (locked ? ' disabled' : '') + '>' + (locked ? '🔒 ' : 'Работа: ') + jv.name + '</option>';
                            }).join('') +
                        '</select>' +
                        '<div style="display:flex;gap:6px;">' +
                            '<button type="button" class="task-btn" style="flex:1;" onclick="trainMemberMind(\'' + esc(mem.id) + '\')">Урок речи (+Разум)</button>' +
                            '<button type="button" class="task-btn ' + ((!mem.nextBioAt || Date.now() >= mem.nextBioAt) ? 'active' : '') + '" style="flex:1;" onclick="collectBioDrop(\'' + esc(mem.id) + '\')">' + ((!mem.nextBioAt || Date.now() >= mem.nextBioAt) ? 'Собрать био-дар' : ('Через ' + formatDurationHMS(Math.ceil((mem.nextBioAt - Date.now()) / 1000)))) + '</button>' +
                        '</div>' +
                      '</div>' +
                      '<div style="display:flex;gap:6px;margin-top:8px;">' +
                        '<button type="button" class="btn-craft active" style="flex:1;" onclick="feedLabMember(\'' + esc(mem.id) + '\')">Покормить</button>' +
                        '<button type="button" class="btn-craft active" style="flex:1;" onclick="trainMemberTendency(\'' + esc(mem.id) + '\')">Обучить</button>' +
                        '<button type="button" class="btn-craft ' + (mem.autoActive !== false ? 'active' : '') + '" style="width:auto;padding:0 10px;" onclick="toggleMemberAuto(\'' + esc(mem.id) + '\')">' + (mem.autoActive !== false ? 'Авто: ВКЛ' : 'Авто: ВЫКЛ') + '</button>' +
                      '</div>';

                const curSub = labMemberSubTabs[mem.id] || 'profile';
                const mAge = typeof mem.age === 'number' ? mem.age : 22;
                const stage = typeof getNicheLifeStage === 'function'
                    ? getNicheLifeStage(mAge)
                    : { id: 'adult', title: 'Взрослый', canWork: true, onlyLightWork: false, canBreed: true, nextAge: 56 };
                const hobbyObj = typeof getHobbyObj === 'function' ? getHobbyObj(mem.hobby) : { name: 'Чтение', bonusDesc: '+Интеллект' };
                const affKey = mem.affinityJob || mem.tendency || 'gatherer';
                const affName = (typeof LAB_TENDENCIES !== 'undefined' && LAB_TENDENCIES[affKey]) ? LAB_TENDENCIES[affKey].name : 'Собиратель';

                const subTabsNav =
                    '<div style="display:grid;grid-template-columns:1fr 1fr 1fr 1fr;gap:4px;margin:8px 0;">' +
                        '<button type="button" class="task-btn ' + (curSub === 'profile' ? 'active' : '') + '" style="padding:5px 2px;font-size:10px;" onclick="switchLabMemberSubTab(\'' + esc(mem.id) + '\', \'profile\')">Профиль</button>' +
                        '<button type="button" class="task-btn ' + (curSub === 'genes' ? 'active' : '') + '" style="padding:5px 2px;font-size:10px;" onclick="switchLabMemberSubTab(\'' + esc(mem.id) + '\', \'genes\')">Гены</button>' +
                        '<button type="button" class="task-btn ' + (curSub === 'tree' ? 'active' : '') + '" style="padding:5px 2px;font-size:10px;" onclick="switchLabMemberSubTab(\'' + esc(mem.id) + '\', \'tree\')">Древо</button>' +
                        '<button type="button" class="task-btn ' + (curSub === 'work' ? 'active' : '') + '" style="padding:5px 2px;font-size:10px;" onclick="switchLabMemberSubTab(\'' + esc(mem.id) + '\', \'work\')">Работа</button>' +
                    '</div>';

                const disObj = (mem.disease && typeof getDiseaseObj === 'function') ? getDiseaseObj(mem.disease) : null;
                const cureItemName = (disObj && typeof ITEMS !== 'undefined' && ITEMS[disObj.cureItemId]) ? ITEMS[disObj.cureItemId].name : 'Лекарство';
                const dTicks = mem.diseaseTicks || 1;
                const lethalPct = Math.min(65, Math.round((0.05 * dTicks + (hunger < 30 ? 0.12 : 0) + ((mem.genome && mem.genome.weakImmunity) ? 0.08 : 0)) * 100));
                const diseaseBannerHtml = disObj
                    ? '<div style="background:rgba(239,68,68,0.12);border:1px solid #ef4444;border-radius:10px;padding:8px 10px;margin-bottom:8px;font-size:11px;">' +
                        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
                            '<div><b style="color:#ef4444;">Болезнь: ' + esc(disObj.name) + ' (Риск гибели: ' + lethalPct + '%)</b><br><span style="color:var(--text-muted);">' + esc(disObj.penaltyDesc) + '</span></div>' +
                        '</div>' +
                        '<div style="display:flex;gap:6px;">' +
                            '<button type="button" class="task-btn active" style="flex:1;padding:5px 8px;font-size:10px;" onclick="cureLabMemberDisease(\'' + esc(mem.id) + '\')">Вылечить (' + esc(cureItemName) + ')</button>' +
                            '<button type="button" class="task-btn" style="padding:5px 8px;font-size:10px;" onclick="stabilizeLabMember(\'' + esc(mem.id) + '\')">Стабилизировать (-15 эн.)</button>' +
                        '</div>' +
                      '</div>'
                    : '';

                let subBody = '';
                if (curSub === 'profile') {
                    const nextStepTxt = stage.nextAge ? (' (след. этап в ' + stage.nextAge + ' л.)') : ' (макс. этап)';
                    const charPool = typeof CHILD_CHARACTERS_POOL !== 'undefined' ? CHILD_CHARACTERS_POOL : [];
                    const charObj = charPool.find(c => c.id === mem.characterId);
                    const charLabel = mAge < 12
                        ? ('Формируется' + (charObj ? ' (' + charObj.name + ')' : ''))
                        : (charObj ? charObj.name : 'Уравновешенный');
                    const speedActive = (mem.speedBoostUntil && Date.now() < mem.speedBoostUntil && mem.speedBoostPct)
                        ? ('+' + mem.speedBoostPct + '% (активно)')
                        : 'Нет';

                    const childNurtureHtml = (mAge < 12)
                        ? '<div style="margin-top:8px;padding:8px;border:1px dashed var(--accent);border-radius:10px;background:rgba(59,130,246,0.05);">' +
                            '<div style="font-size:11px;font-weight:700;color:var(--accent);margin-bottom:6px;">Воспитание ребёнка (направление развития)</div>' +
                            '<div style="display:flex;gap:6px;margin-bottom:6px;">' +
                                '<select id="nurture-job-' + esc(mem.id) + '" class="adm-input" style="margin-bottom:0;flex:1;padding:6px;font-size:11px;">' +
                                    Object.entries(LAB_TENDENCIES).filter(([, v]) => !v.reqGene).map(([k, v]) =>
                                        '<option value="' + esc(k) + '"' + (affKey === k ? ' selected' : '') + '>Работа: ' + esc(v.name) + '</option>'
                                    ).join('') +
                                '</select>' +
                                '<select id="nurture-char-' + esc(mem.id) + '" class="adm-input" style="margin-bottom:0;flex:1;padding:6px;font-size:11px;">' +
                                    charPool.map(c =>
                                        '<option value="' + esc(c.id) + '"' + (mem.characterId === c.id ? ' selected' : '') + '>Характер: ' + esc(c.name) + '</option>'
                                    ).join('') +
                                '</select>' +
                            '</div>' +
                            '<button type="button" class="task-btn active" style="width:100%;padding:6px;font-size:11px;" onclick="guideChildDevelopment(\'' + esc(mem.id) + '\', document.getElementById(\'nurture-job-' + esc(mem.id) + '\').value, document.getElementById(\'nurture-char-' + esc(mem.id) + '\').value)">Обучить и направить (+2 года · -3 эн.)</button>' +
                          '</div>'
                        : '';

                    subBody =
                        diseaseBannerHtml +
                        '<div class="rpg-desc" style="margin-bottom:8px;">' + esc(mem.story) + '</div>' +
                        '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:11px;display:flex;flex-direction:column;gap:5px;">' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Пол и этап жизни</span><b>' + ((mem.gender || 'm') === 'f' ? 'Женский' : 'Мужской') + ' · ' + mAge + ' л. [' + stage.title + ']</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Характер</span><b>' + esc(charLabel) + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Интеллект / Сила</span><b>' + (st.int || 2) + ' / ' + (st.str || 2) + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Воля / Лояльность</span><b>' + (st.will || 2) + ' / ' + (st.loyal || 3) + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Тяга к работе (1 осн.)</span><b style="color:var(--accent);">' + (mAge < 12 ? 'Формируется -> ' : '') + esc(affName) + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Ускорение от еды</span><b style="color:#10b981;">' + speedActive + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;gap:8px;"><span style="color:var(--text-muted);">Хобби</span><span style="text-align:right;"><b>' + esc(hobbyObj.name) + '</b></span></div>' +
                        '</div>' +
                        childNurtureHtml;
                } else if (curSub === 'genes') {
                    const lociList = (mem.genome && Array.isArray(mem.genome.loci)) ? mem.genome.loci : [];
                    const immPair = (mem.genome && Array.isArray(mem.genome.immunity)) ? mem.genome.immunity.join(' / ') : 'E / D';
                    const weakNote = (mem.genome && mem.genome.weakImmunity) ? '<span style="color:#ef4444;"> (Ослабленный)</span>' : '<span style="color:#10b981;"> (Устойчивый)</span>';
                    const floraEntries = Object.entries(mem.gutFlora || {}).filter(([, v]) => v > 0);
                    const floraHtml = floraEntries.length
                        ? floraEntries.map(([lid, pct]) => {
                            const lo = (typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : []).find(x => x.id === lid);
                            return '<div style="display:flex;justify-content:space-between;font-size:11px;padding:2px 0;"><span>' + esc(lo ? lo.name : lid) + '</span><b style="color:#eab308;">' + pct + '% / 100%</b></div>';
                        }).join('')
                        : '<p style="font-size:11px;color:var(--text-muted);">Покормите подопечного, чтобы накопить гены из еды.</p>';

                    subBody =
                        '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:11px;margin-bottom:8px;">' +
                            '<div style="font-weight:700;margin-bottom:4px;color:#eab308;">Флора желудка (Гены из еды)</div>' +
                            floraHtml +
                        '</div>' +
                        '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:8px 10px;font-size:11px;">' +
                            '<div style="display:flex;justify-content:space-between;padding-bottom:6px;margin-bottom:6px;border-bottom:1px solid var(--border);">' +
                                '<span style="color:var(--text-muted);">Иммунитет</span><b>[' + esc(immPair) + ']' + weakNote + '</b>' +
                            '</div>' +
                            (lociList.length
                                ? lociList.map(l => {
                                    const actVal = l.active || 'Нет';
                                    const hidVal = l.hidden || 'Нет';
                                    const isNone = actVal === 'Нет' && hidVal === 'Нет';
                                    const isCarrier = actVal === 'Нет' && hidVal !== 'Нет';
                                    const col = isNone ? 'var(--text-muted)' : (isCarrier ? '#eab308' : '#10b981');
                                    const stTag = isNone ? ' (нет)' : (isCarrier ? ' (скрыт)' : '');
                                    return '<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;border-bottom:1px solid rgba(255,255,255,0.04);">' +
                                        '<span>' + esc(l.name) + ' <small style="color:var(--text-muted);">(' + esc(l.stat) + ')' + stTag + '</small></span>' +
                                        '<div style="display:flex;align-items:center;gap:6px;">' +
                                            '<b style="color:' + col + ';">[' + esc(actVal) + ' / ' + esc(hidVal) + ']</b>' +
                                            (actVal !== (typeof getHighestGameRank === 'function' ? getHighestGameRank() : 'S') ? '<button type="button" class="task-btn" style="padding:2px 6px;font-size:10px;" title="Пробудить/усилить за 2 ДНК" onclick="awakenLocusGene(\'' + esc(mem.id) + '\', \'' + esc(l.id) + '\')">+ДНК</button>' : '') +
                                        '</div>' +
                                    '</div>';
                                }).join('')
                                : '<p style="color:var(--text-muted);">Геном ещё не расшифрован</p>') +
                        '</div>' +
                        '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--accent);border-radius:10px;padding:8px 10px;font-size:11px;margin-top:8px;">' +
                            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:6px;">' +
                                '<div><b style="color:var(--accent);">Эволюция признаков</b><div style="font-size:10px;color:#eab308;font-weight:700;">Баланс: ' + (State.labCrew.dnaPoints || 0) + ' Очков ДНК</div></div>' +
                                '<button type="button" class="task-btn ' + ((!mem.nextDnaSampleAt || Date.now() >= mem.nextDnaSampleAt) ? 'active' : '') + '" style="padding:4px 8px;font-size:10px;white-space:nowrap;" onclick="extractMemberDnaSample(\'' + esc(mem.id) + '\')">' +
                                    ((!mem.nextDnaSampleAt || Date.now() >= mem.nextDnaSampleAt) ? ('+ Образец ДНК (-10 эн.)') : ('Через ' + Math.ceil((mem.nextDnaSampleAt - Date.now()) / 1000) + 'с')) +
                                '</button>' +
                            '</div>' +
                            EVOLUTION_TRAITS_POOL.map(tr => {
                                const hasTr = Array.isArray(mem.evoTraits) && mem.evoTraits.includes(tr.id);
                                const canBuy = !hasTr && (State.labCrew.dnaPoints || 0) >= tr.cost;
                                return '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 0;border-top:1px solid rgba(255,255,255,0.05);">' +
                                    '<div><b>' + esc(tr.name) + '</b><div style="font-size:10px;color:var(--text-muted);">' + esc(tr.desc) + '</div></div>' +
                                    (hasTr
                                        ? '<span style="color:#10b981;font-weight:700;font-size:10px;">Развито</span>'
                                        : '<button type="button" class="task-btn ' + (canBuy ? 'active' : '') + '" style="padding:4px 8px;font-size:10px;white-space:nowrap;" ' + (canBuy ? 'onclick="evolveMemberTrait(\'' + esc(mem.id) + '\', \'' + esc(tr.id) + '\')"' : 'disabled') + '>' + tr.cost + ' ДНК</button>') +
                                '</div>';
                            }).join('') +
                        '</div>';
                } else if (curSub === 'tree') {
                    const allMembers = State.labCrew.members || [];
                    const children = allMembers.filter(c => c.fatherId === mem.id || c.motherId === mem.id);
                    const domLabel = mem.dominantParent === 'father'
                        ? 'В отца (гены отца сильнее)'
                        : (mem.dominantParent === 'mother' ? 'В мать (гены матери сильнее)' : 'Сбалансированное наследование');
                    subBody =
                        '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:10px;font-size:11px;display:flex;flex-direction:column;gap:6px;">' +
                            '<div style="font-weight:700;color:var(--accent);border-bottom:1px solid var(--border);padding-bottom:4px;">Семейное древо (Поколение ' + (mem.generation || 1) + ')</div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Отец (♂)</span><b>' + esc(mem.fatherName || 'Неизвестен (Доброволец)') + '</b></div>' +
                            '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Мать (♀)</span><b>' + esc(mem.motherName || 'Неизвестна (Доброволец)') + '</b></div>' +
                            (mem.fatherName ? '<div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted);">Склонение генов</span><b style="color:#10b981;">' + domLabel + '</b></div>' : '') +
                            '<div style="margin-top:4px;border-top:1px solid var(--border);padding-top:6px;">' +
                                '<span style="color:var(--text-muted);">Дети (' + children.length + '):</span>' +
                                (children.length
                                    ? '<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px;">' + children.map(ch =>
                                        '<span style="background:rgba(255,255,255,0.06);border:1px solid var(--border);border-radius:6px;padding:2px 7px;">' + esc(ch.name) + ' (' + ((ch.gender || 'm') === 'f' ? 'Ж' : 'М') + ', ' + (ch.age || 0) + 'л)</span>'
                                      ).join('') + '</div>'
                                    : ' <b>Пока нет потомства</b>') +
                            '</div>' +
                        '</div>';
                } else {
                    if (!stage.canWork) {
                        subBody =
                            '<div style="padding:12px;border:1px dashed var(--border);border-radius:10px;text-align:center;font-size:12px;color:var(--text-muted);">' +
                                '<b>Этап: Ребёнок (' + mAge + ' л.)</b><br>Дети не могут работать. Обучайте и направляйте ребёнка во вкладке «Профиль».' +
                            '</div>';
                    } else {
                        const invTools = (Array.isArray(State.inventory) ? State.inventory : [])
    .map(s => ITEMS[s.item_id])
    .filter(it => it && ['ИНСТР', 'КРАФТ', 'ОРУЖ'].includes((it.tag || '').toUpperCase()));
const curTool = mem.equippedTool ? ITEMS[mem.equippedTool] : null;
const toolBuff = typeof getMemberToolBuffPct === 'function' ? getMemberToolBuffPct(mem) : 0;

const toolSlotHtml =
    '<div style="background:rgba(255,255,255,0.03);border:1px solid var(--border);border-radius:10px;padding:8px;margin-bottom:8px;font-size:11px;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
            '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
                '<div class="loc-icon" style="width:28px;height:28px;flex-shrink:0;">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(curTool || 'ИНСТР') : '') + '</div>' +
                '<div style="min-width:0;"><span style="color:var(--text-muted);font-size:10px;">Инструмент' + (toolBuff > 0 ? ' (бафф +' + toolBuff + '%)' : '') + '</span><br><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block;">' + (curTool ? esc(curTool.name) : 'Не выдан') + '</b></div>' +
            '</div>' +
            (curTool
                ? '<button type="button" class="task-btn" style="padding:4px 8px;font-size:10px;color:#ff4d4f;" onclick="unequipMemberTool(\'' + esc(mem.id) + '\')">Забрать</button>'
                : '<button type="button" class="task-btn ' + (invTools.length ? 'active' : '') + '" style="padding:5px 10px;font-size:10px;" onclick="startGiveToolFromLab(\'' + esc(mem.id) + '\')">+ Выдать' + (invTools.length ? ' (' + invTools.length + ')' : '') + '</button>') +
        '</div>' +
    '</div>';

const openLocs = (typeof WORLD_LOCATIONS !== 'undefined' ? WORLD_LOCATIONS : []).filter(l => (State.user.level || 1) >= (l.minLevel || 1));
const curLocId = mem.gatherLocId || (openLocs[0] && openLocs[0].id) || '';
const gatherLocHtml = (mem.tendency === 'gatherer' && openLocs.length)
    ? '<div style="margin-bottom:8px;">' +
        '<div style="font-size:10px;color:var(--accent);margin-bottom:4px;font-weight:700;">Локация для собирательства:</div>' +
        '<select class="adm-input" style="margin-bottom:0;padding:6px 8px;font-size:11px;" onchange="setMemberGatherLocation(\'' + esc(mem.id) + '\', this.value)">' +
            openLocs.map(l => '<option value="' + esc(l.id) + '"' + (curLocId === l.id ? ' selected' : '') + '>' + esc(l.name) + ' (Ур. ' + (l.minLevel || 1) + '+)</option>').join('') +
        '</select>' +
      '</div>'
    : '';

                        const teenNotice = stage.onlyLightWork
                            ? '<div style="font-size:11px;color:#eab308;margin-bottom:6px;">Этап: Подросток — доступны только лёгкие работы (Собиратель, Садовник).</div>'
                            : '';
                        subBody = teenNotice + toolSlotHtml + gatherLocHtml + actBtns;
                    }
                }

                panelHtml =
                    '<div class="rpg-sys-panel" style="margin-top:10px;">' +
                        '<div class="rpg-sys-header"><span class="rpg-sys-label">[ ДОСЬЕ · ' + esc(stage.title.toUpperCase()) + ' ]</span><div style="display:flex;gap:6px;align-items:center;"><button type="button" class="rpg-close-btn" style="color:#ff4d4f;border-color:rgba(255,77,79,0.4);" onclick="removeLabMember(\'' + esc(mem.id) + '\')">Удалить</button><button type="button" class="rpg-close-btn" onclick="toggleSelectLabMember(\'' + esc(mem.id) + '\')">Закрыть ×</button></div></div>' +
                        subTabsNav +
                        subBody +
                    '</div>';
            }

            return '<div class="craft-card" style="margin-top:10px;">' +
                '<div class="craft-header" style="cursor:pointer;margin-bottom:0;" onclick="toggleSelectLabMember(\'' + esc(mem.id) + '\')">' +
                    '<div class="craft-title"><div class="craft-icon">' + esc(mem.formTag) + '</div><div><h3>' + esc(mem.name) + ' · Ур. ' + mem.level + '</h3><p>' + esc(mem.form) + ' · ' + ((mem.gender || 'm') === 'f' ? 'Ж' : 'М') + ', ' + (typeof mem.age === 'number' ? mem.age : 22) + ' л. · Сытость: ' + hunger + '%</p></div></div>' +
                    '<span style="font-size:12px;color:var(--accent);font-weight:700;">' + (isSel ? '▲' : '▼') + '</span>' +
                '</div>' + panelHtml +
            '</div>';
        }).join('');

    const nicheCardHtml = (typeof renderNicheBreedingCardHtml === 'function' ? renderNicheBreedingCardHtml() : '');
    box.innerHTML = topPanel + injectBanner + listHtml + nicheCardHtml;

    } catch (e) {
        box.innerHTML = '<div class="craft-card" style="color:#d9363e;">Ошибка Лаборатории: ' + esc(e.message) + '</div>';
    }
}

setInterval(() => {
    if (typeof currentScreen !== 'undefined' && currentScreen === 'screen-lab' && labTab === 'search') renderLabScreen();
}, 1000);
setInterval(processLabDiseasesTick, 60000);
