function switchCraftTab(tab, el) {
    document.querySelectorAll('#screen-craft .tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('#screen-craft .tab-content').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    document.getElementById('tab-' + tab)?.classList.add('active');
    renderCraftTab(tab);
}

function renderCraftTab(tab) {
    const c = document.getElementById('tab-' + tab); if (!c) return; c.innerHTML = '';
    RECIPES.filter(r => r.tab === tab).forEach(r => {
        let can = State.user.energy >= r.energy, mats = [];
        for (let k in r.cost) {
            const h = countItem(k);
            mats.push((ITEMS[k] ? ITEMS[k].name : k) + ' ' + h + ' / ' + r.cost[k]);
            if (h < r.cost[k]) can = false;
        }
        const card = document.createElement('div'); card.className = 'craft-card';
        card.innerHTML = '<div class="craft-header"><div class="craft-title"><div class="craft-icon">' + esc(r.tag) + '</div><div><h3>' + esc(r.name) + '</h3><p>+' + r.xp + ' XP</p></div></div></div><div class="craft-mats">' + mats.join(' · ') + '</div><button class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="doCraft(\'' + esc(r.id) + '\')"' : 'disabled') + '>' + (can ? 'Создать (-' + r.energy + ' эн.)' : 'Недостаточно ресурсов') + '</button>';
        c.appendChild(card);
    });
}

function doCraft(id) {
    const r = RECIPES.find(x => x.id === id); if (!r) return;
    for (let k in r.cost) if (countItem(k) < r.cost[k]) return showToast('Мало ресурсов');
    if (State.user.energy < r.energy) return showToast('Мало энергии');
    State.user.energy -= r.energy;
    for (let k in r.cost) removeItem(k, r.cost[k]);
    const bonus = Math.random() < (State.user.skills.mastery * 0.05) ? 2 : 1;
    addItem(r.result, bonus);
    addXp(r.xp);
    if (r.tab === 'forge') State.user.stats.forged += bonus;
    updateQuestProgress('craft', r.result);
    saveState(); renderCraftTab(r.tab); updateAllUI();
    showToast('Создано: ' + r.name + ' x' + bonus);
}

const GATE_RANKS = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
const GATE_RANK_COLORS = {
    F: '#6e7681',
    E: '#8c8c8c',
    D: '#2e7d32',
    C: '#2b7fff',
    B: '#8e24aa',
    A: '#ff6b00',
    S: '#d9363e'
};

function getPlayerRank(level) {
    if (level >= 17) return 'S';
    if (level >= 13) return 'A';
    if (level >= 9)  return 'B';
    if (level >= 6)  return 'C';
    if (level >= 4)  return 'D';
    if (level >= 2)  return 'E';
    return 'F';
}

function getDefaultGateRank(minLevel) {
    if (minLevel >= 17) return 'S';
    if (minLevel >= 13) return 'A';
    if (minLevel >= 9)  return 'B';
    if (minLevel >= 6)  return 'C';
    if (minLevel >= 4)  return 'D';
    if (minLevel >= 2)  return 'E';
    return 'F';
}

function renderMap() {
    const list = document.getElementById('map-locations-list');
    if (!list) return;
    list.innerHTML = '';

    const pRank = getPlayerRank(State.user.level);
    const pRankIdx = GATE_RANKS.indexOf(pRank);

    const banner = document.createElement('div');
    banner.style.cssText = 'width:100%;background:var(--bg-card);border:1px solid var(--border);border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;font-size:12px;';
    banner.innerHTML = '<span style="color:var(--text-muted);">Текущий ранг охотника</span>' +
        '<b style="color:' + (GATE_RANK_COLORS[pRank] || 'var(--accent)') + ';letter-spacing:0.6px;">РАНГ ' + pRank + ' (Ур. ' + State.user.level + ')</b>';
    list.appendChild(banner);

    LOCATIONS.forEach(loc => {
        const gRank = (loc.rank || getDefaultGateRank(loc.minLevel || 1)).toUpperCase();
        const gRankIdx = Math.max(0, GATE_RANKS.indexOf(gRank));
        const rColor = GATE_RANK_COLORS[gRank] || 'var(--accent)';

        const unlockedByLevel = State.user.level >= (loc.minLevel || 1);
        const unlockedByRank = pRankIdx >= gRankIdx;
        const isUnlocked = unlockedByLevel || unlockedByRank;
        const lowEnergy = State.user.energy < loc.energyCost;
        const canGo = isUnlocked && !lowEnergy;

        const reqText = 'Для уровня ' + (loc.minLevel || 1) + ' или ранга ' + gRank;
        const btnText = !isUnlocked
            ? reqText
            : (lowEnergy ? ('Нужно ' + loc.energyCost + ' эн.') : 'Войти во врата');

        const card = document.createElement('div');
        card.className = 'location-card';
        card.style.borderLeft = '3px solid ' + rColor;
        card.innerHTML =
            '<div class="loc-header">' +
                '<div class="loc-title">' +
                    '<div class="loc-icon" style="color:' + rColor + ';font-weight:800;font-size:15px;">' + esc(gRank) + '</div>' +
                    '<div>' +
                        '<h3>' + esc(loc.name) + '</h3>' +
                        '<p style="color:' + (isUnlocked ? 'var(--text-muted)' : '#d9363e') + ';">' +
                            (isUnlocked ? ('Доступно · ' + reqText) : ('Закрыто · ' + reqText)) +
                        '</p>' +
                    '</div>' +
                '</div>' +
                '<div style="text-align:right;">' +
                    '<div style="font-size:11px;font-weight:800;color:' + rColor + ';">РАНГ ' + esc(gRank) + '</div>' +
                    '<div style="font-size:12px;color:var(--accent);font-weight:600;margin-top:2px;">' +
                        (loc.energyCost > 0 ? '-' + loc.energyCost + ' эн.' : 'Бесплатно') +
                    '</div>' +
                '</div>' +
            '</div>' +
            '<button type="button" class="btn-go ' + (canGo ? 'active' : '') + '" ' +
                (canGo ? 'onclick="goToLocation(\'' + esc(loc.id) + '\')"' : 'disabled') + '>' +
                btnText +
            '</button>';
        list.appendChild(card);
    });
}

function goToLocation(id) {
    const loc = LOCATIONS.find(l => l.id === id); if (!loc) return;
    if (State.user.level < loc.minLevel) return showToast('Уровень низкий');
    if (State.user.energy < loc.energyCost) return showToast('Мало энергии');
    State.user.energy -= loc.energyCost;
    const dropId = loc.drops[Math.floor(Math.random() * loc.drops.length)];
    const bonus = Math.random() < (State.user.skills.gathering * 0.08) ? 2 : 1;
    addItem(dropId, bonus);
    if (dropId === 'item_ore' || dropId === 'item_coal') State.user.stats.ore += bonus;
    if (dropId === 'item_mint' || dropId === 'item_sage') State.user.stats.plants += bonus;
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
        extraMsg = ' + по пути найдено: ' + ((ITEMS[extraId] && ITEMS[extraId].name) || extraId) + ' x1';
    }
    saveState(); renderMap(); updateAllUI();
    showToast('Найдено: ' + ((ITEMS[dropId] && ITEMS[dropId].name) || dropId) + ' x' + bonus + extraMsg);
}

function renderInventory() {
    const g = document.getElementById('inventory-slots'), e = document.getElementById('inventory-empty');
    if (!g) return; g.innerHTML = '';
    if (typeof pendingGardenSlot !== 'undefined' && pendingGardenSlot !== null) {
        const bar = document.createElement('div');
        bar.style.cssText = 'width:100%;background:var(--bg-card);border:1px dashed var(--accent);border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;';
        bar.innerHTML = '<span>Выберите семена для <b>Грядки #' + (pendingGardenSlot + 1) + '</b></span>' +
            '<button type="button" class="sheet-close" onclick="cancelPendingPlanting()">Отмена</button>';
        g.appendChild(bar);
    }
    
    if (State.inventory.length === 0) { 
        if (e) e.style.display = 'block'; 
        return; 
    }
    if (e) e.style.display = 'none';

    const categories = {};
    State.inventory.forEach(s => {
        const it = ITEMS[s.item_id] || { name: s.item_id, tag: 'ПРЕДМ' };
        let tag = it.tag || 'ПРЕДМ';
        
        if (['РЕС', 'РУДА', 'ТРАВА', 'БИО'].includes(tag)) tag = 'РЕСУРСЫ';
        else if (['ЕДА', 'ЗЕЛЬЕ', 'АЛХИМ'].includes(tag)) tag = 'ЗЕЛЬЯ И ЕДА';
        else if (['КРАФТ', 'КОВКА', 'ИНСТР'].includes(tag)) tag = 'СНАРЯЖЕНИЕ';
        else if (['СЕМЯ', 'ГИБРИД', 'ТРАВА', 'БИО'].includes(tag)) tag = 'СЕМЕНА И КУЛЬТУРЫ';
        else if (['МЕД', 'БИОМЕД', 'ФАРМА'].includes(tag)) tag = 'МЕДИЦИНА';
        else if (['ХИМ 8кл', 'ХИМ 9кл', 'ХИМ 10кл', 'ЩЁЛОЧЬ'].includes(tag)) tag = 'ХИМИЯ';
        else tag = 'ПРОЧЕЕ';

        if (!categories[tag]) categories[tag] = [];
        categories[tag].push({ ...s, it });
    });

    const order = ['РЕСУРСЫ', 'ЗЕЛЬЯ И ЕДА', 'СНАРЯЖЕНИЕ', 'СЕМЕНА И КУЛЬТУРЫ', 'МЕДИЦИНА', 'ХИМИЯ', 'ПРОЧЕЕ'];

    order.forEach(catName => {
        if (!categories[catName] || categories[catName].length === 0) return;

        const section = document.createElement('div');
        section.className = 'inv-carousel-wrapper'; section.dataset.cat = catName;

        const titleWrap = document.createElement('div');
        titleWrap.style.cssText = 'display:flex; align-items:center; gap:10px; margin-bottom:12px;';
        
        const title = document.createElement('h3');
        title.textContent = catName;
        title.style.cssText = 'font-size: 12px; color: var(--text-muted); font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin: 0; white-space: nowrap;';
        
        const line = document.createElement('div');
        line.style.cssText = 'flex:1; height:1px; background: var(--border);';
        
        titleWrap.appendChild(title);
        titleWrap.appendChild(line);
        section.appendChild(titleWrap);

        const carousel = document.createElement('div');
        carousel.className = 'inv-carousel';
        
        categories[catName].forEach(s => {
            const el = document.createElement('div'); 
            el.className = 'inv-slot'; el.dataset.itemId = s.item_id;
            
            // Клик открывает панель описания (а не использует сразу)
            const isPlantableSeed = (typeof pendingGardenSlot !== 'undefined' && pendingGardenSlot !== null) && Array.isArray(GARDEN_PLANTS) && GARDEN_PLANTS.some(gp => gp.seed === s.item_id);
            if (isPlantableSeed) el.classList.add('seed-highlight');
            el.onclick = () => {
                if (typeof plantSeedFromInventory === 'function' && plantSeedFromInventory(s.item_id)) return;
                openItemDetails(s.item_id);
            };
            
            const firstLetter = s.it.name.charAt(0).toUpperCase();
            
            el.innerHTML = `
                <div style="width: 44px; height: 44px; background: var(--accent-light); color: var(--accent); border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 20px; font-weight: 800; margin-bottom: 8px;">${firstLetter}</div>
                <span class="name" style="font-size:12px; line-height:1.2; font-weight:600; text-align:center; min-height:30px;">${esc(s.it.name)}</span>
                <span class="count" style="background:var(--bg-main); border:1px solid var(--border); color:var(--text-main); padding:2px 10px; border-radius:8px; font-weight:700; font-size:11px; margin-top:8px;">x${s.count}</span>
            `;
            carousel.appendChild(el);
        });

        section.appendChild(carousel);
        g.appendChild(section);
    });
}

let selectedInvItemId = null;

function closeItemDetails() {
    selectedInvItemId = null;
    document.querySelectorAll('.rpg-sys-panel').forEach(el => el.remove());
    document.querySelectorAll('.inv-slot.selected').forEach(el => el.classList.remove('selected'));
}

function openItemDetails(itemId) {
    const it = ITEMS[itemId];
    if (!it) return;

    const wasSame = (selectedInvItemId === itemId);
    closeItemDetails();
    if (wasSame) return;

    selectedInvItemId = itemId;

    const invItem = State.inventory.find(x => x.item_id === itemId);
    const count = invItem ? invItem.count : 0;

    const slotEl = document.querySelector('.inv-slot[data-item-id="' + itemId + '"]');
    if (!slotEl) return;
    slotEl.classList.add('selected');

    const wrapper = slotEl.closest('.inv-carousel-wrapper') || slotEl.parentElement;

    const autoRank = {
        'РЕДК': 'A', 'ГИБРИД': 'A',
        'ФАРМА': 'B', 'БИОМЕД': 'B',
        'АЛХИМ': 'C', 'КОВКА': 'C', 'ИНСТР': 'C',
        'ЗЕЛЬЕ': 'D', 'МЕД': 'D', 'ЕДА': 'D'
    };
    const rankLetter = (it.rank || autoRank[it.tag] || 'F').toUpperCase();
    const rankLabel = 'РАНГ ' + rankLetter + ' · ' + (it.tag || 'ПРЕДМЕТ');

    const actionLabels = {
        energy: '+' + it.value + ' энергии',
        xp: '+' + it.value + ' XP',
        coins: '+' + it.value + ' монет',
        max_energy: '+' + it.value + ' к макс. энергии'
    };

    let statsHtml = '<div class="rpg-stat-line"><span>Категория</span><b>' + esc(it.tag || 'ПРЕДМЕТ') + '</b></div>' +
                    '<div class="rpg-stat-line"><span>Ранг объекта</span><b style="color:var(--accent);">' + esc(rankLetter) + '</b></div>' +
                    '<div class="rpg-stat-line"><span>В наличии</span><b>' + count + ' шт.</b></div>';

    if (it.price) {
        statsHtml += '<div class="rpg-stat-line"><span>Оценочная стоимость</span><b>' + it.price + ' мон.</b></div>';
    }
    if (it.action && it.value && actionLabels[it.action]) {
        statsHtml += '<div class="rpg-stat-line"><span>Активный эффект</span><b style="color:var(--accent);">' + esc(actionLabels[it.action]) + '</b></div>';
    }

    const descText = (it.desc && it.desc.trim()) ? it.desc.trim() : 'Системное описание не заполнено.';

    const panel = document.createElement('div');
    panel.className = 'rpg-sys-panel';
    panel.innerHTML =
        '<div class="rpg-sys-header">' +
            '<span class="rpg-sys-label">[ СИСТЕМА · АНАЛИЗ ОБЪЕКТА ]</span>' +
            '<button type="button" class="rpg-close-btn" onclick="closeItemDetails()">Закрыть ×</button>' +
        '</div>' +
        '<div class="rpg-item-hero">' +
            '<div class="rpg-item-icon">' + esc(it.name.charAt(0).toUpperCase()) + '</div>' +
            '<div>' +
                '<div class="rpg-item-name">' + esc(it.name) + '</div>' +
                '<div class="rpg-badges"><span class="rpg-badge">' + esc(rankLabel) + '</span></div>' +
            '</div>' +
        '</div>' +
        '<div class="rpg-stats-box">' + statsHtml + '</div>' +
        '<div class="rpg-desc">' + esc(descText) + '</div>' +
        ((it.action && it.value)
            ? '<button type="button" class="btn-craft active" onclick="useItem(\'' + esc(itemId) + '\'); closeItemDetails();">Активировать предмет</button>'
            : '');

    wrapper.appendChild(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

let mailCurrentTab = 'inbox';

function switchMailTab(tab) {
    mailCurrentTab = tab;
    renderMail();
}

function formatMailBody(text) {
    if (!text) return '';
    let h = esc(text);
    h = h.replace(/^### (.+)$/gm, '<b style="font-size:14px;">$1</b>');
    h = h.replace(/^## (.+)$/gm, '<b style="font-size:15px;">$1</b>');
    h = h.replace(/^# (.+)$/gm, '<b style="font-size:16px;">$1</b>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    h = h.replace(/\*(.+?)\*/g, '<i>$1</i>');
    h = h.replace(/^- (.+)$/gm, '• $1');
    return h.replace(/\n/g, '<br>');
}

function renderMail() {
    const box = document.getElementById('mail-list');
    if (!box) return;

    const allMails = State.mails || [];
    const inbox = allMails.filter(m => !m.claimed);
    const archive = allMails.filter(m => m.claimed);

    const tabsHtml =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab ' + (mailCurrentTab === 'inbox' ? 'active' : '') + '" onclick="switchMailTab(\'inbox\')">Входящие (' + inbox.length + ')</div>' +
            '<div class="tab ' + (mailCurrentTab === 'archive' ? 'active' : '') + '" onclick="switchMailTab(\'archive\')">Архив (' + archive.length + ')</div>' +
        '</div>';

    const bulkBtnHtml = (mailCurrentTab === 'inbox' && inbox.length > 0)
        ? '<button type="button" class="btn-main" style="margin:0 0 14px 0;padding:11px;" onclick="claimAllMails()">Забрать всё (' + inbox.length + ')</button>'
        : ((mailCurrentTab === 'archive' && archive.length > 0)
            ? '<button type="button" class="btn-main" style="margin:0 0 14px 0;padding:11px;background:#d9363e;box-shadow:none;" onclick="clearMailArchive()">Очистить архив (' + archive.length + ')</button>'
            : '');

    const list = mailCurrentTab === 'archive' ? archive : inbox;
    if (list.length === 0) {
        box.innerHTML = tabsHtml + '<p class="hint-text">' + (mailCurrentTab === 'archive' ? 'Архив пуст' : 'Новых писем нет') + '</p>';
        return;
    }

    const cardsHtml = list.map(m => {
        const p = m.items || {};
        let desc = [];
        if (m.coins) desc.push('Монеты: +' + m.coins);
        if (m.gems) desc.push('Гемы: +' + m.gems);
        if (m.levels) desc.push('Уровни: +' + m.levels);
        if (m.points) desc.push('Очки: +' + m.points);
        for (const [iid, cnt] of Object.entries(p)) {
            if (cnt > 0) desc.push(((ITEMS[iid] && ITEMS[iid].name) || iid) + ' x' + cnt);
        }
        const bodyHtml = m.body
            ? '<div style="font-size:13px;line-height:1.45;margin:8px 0 10px;color:var(--text-main);">' + formatMailBody(m.body) + '</div>'
            : '';
        const actionHtml = m.claimed
            ? '<span style="font-size:11px;color:var(--text-muted);font-weight:600;">Получено · В архиве</span>'
            : '<button type="button" class="btn-craft active" style="width:auto;padding:8px 16px;" onclick="claimMail(' + m.id + ')">Забрать</button>';

        return '<div class="mail-card" style="' + (m.claimed ? 'opacity:0.82;' : '') + '">' +
            '<h4>' + esc(m.title) + '</h4>' +
            '<div class="meta">От: ' + esc(m.sender) + '</div>' +
            bodyHtml +
            '<div class="payload">' + (desc.length ? desc.join(' · ') : 'Без вложений') + '</div>' +
            actionHtml +
            '</div>';
    }).join('');

    box.innerHTML = tabsHtml + bulkBtnHtml + cardsHtml;
}

function applyMailPayload(p) {
    if (!p) return;
    if (p.coins) State.user.coins += p.coins;
    if (p.gems) State.user.gems = (State.user.gems || 0) + p.gems;
    if (p.levels) {
        State.user.level += p.levels;
        State.user.xpThreshold = Math.floor(150 * Math.pow(1.65, State.user.level - 1));
        State.user.freePoints += p.levels * 3;
        if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
    }
    if (p.points) State.user.freePoints += p.points;
    if (p.items) {
        for (const [iid, cnt] of Object.entries(p.items)) {
            if (cnt > 0) addItem(iid, cnt);
        }
    }
}

async function claimMail(mid) {
    const res = await fetch('/api/mail/claim/' + mid, { method: 'POST' });
    const d = await res.json();
    const target = (State.mails || []).find(x => x.id === mid);

    if (!d.ok) {
        if (target) target.claimed = true;
        updateAllUI();
        renderMail();
        return showToast(d.msg || 'Письмо уже в архиве');
    }

    applyMailPayload(d.payload);
    if (target) target.claimed = true;
    saveState();
    updateAllUI();
    renderMail();
    showToast('Награда получена и перенесена в архив');
}

async function claimAllMails() {
    const inbox = (State.mails || []).filter(m => !m.claimed);
    if (!inbox.length) return;
    let claimedCount = 0;
    for (const m of inbox) {
        const res = await fetch('/api/mail/claim/' + m.id, { method: 'POST' });
        const d = await res.json();
        if (d.ok) {
            applyMailPayload(d.payload);
            claimedCount += 1;
        }
        m.claimed = true;
    }
    saveState();
    updateAllUI();
    renderMail();
    showToast('Забрано писем: ' + claimedCount);
}

async function clearMailArchive() {
    if (!confirm('Удалить все прочитанные письма из архива?')) return;
    const res = await fetch('/api/mail/clear_archive', { method: 'POST' });
    const d = await res.json();
    if (d.ok) {
        State.mails = (State.mails || []).filter(m => !m.claimed);
        updateAllUI();
        renderMail();
        showToast('Архив очищен');
    }
}
