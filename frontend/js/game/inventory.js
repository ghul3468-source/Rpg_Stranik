/**
 * Функция `getItemEffectsList`.
 * @param {any} it
 * @returns {any}
 */
function getItemEffectsList(it) {
    if (!it) return [];
    if (Array.isArray(it.effects) && it.effects.length > 0) {
        return it.effects.filter(ef => ef && ef.type && Number(ef.value) > 0).map(ef => ({
            type: ef.type,
            value: Number(ef.value)
        }));
    }
    if (it.action && Number(it.value) > 0) {
        return [{ type: it.action, value: Number(it.value) }];
    }
    return [];
}

/**
 * Функция `formatEffectLabel`.
 * @param {any} ef
 * @returns {any}
 */
function formatEffectLabel(ef) {
    const map = {
        energy: '+' + ef.value + ' энергии',
        xp: '+' + ef.value + ' XP',
        coins: '+' + ef.value + ' монет',
        gems: '+' + ef.value + ' гемов',
        max_energy: '+' + ef.value + ' к макс. энергии',
        points: '+' + ef.value + ' очк. навыков'
    };
    return map[ef.type] || ('+' + ef.value + ' ' + ef.type);
}

/**
 * Функция `renderInventory`.
 * @returns {any}
 */
function renderInventory() {
    const g = document.getElementById('inventory-slots'), e = document.getElementById('inventory-empty');
    if (!g) return; g.innerHTML = '';
    if (typeof pendingFeedMemberId !== 'undefined' && pendingFeedMemberId !== null) {
        const bar = document.createElement('div');
        bar.style.cssText = 'width:100%;background:var(--bg-card);border:1.5px dashed #f59e0b;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;';
        bar.innerHTML = '<span>Выберите еду для кормления подопечного</span><button type="button" class="sheet-close" onclick="cancelPendingFeeding()">Отмена</button>';
        g.appendChild(bar);
    }
            if (typeof pendingSerumMemberId !== 'undefined' && pendingSerumMemberId !== null) {
    const memObj = (State.labCrew?.members || []).find(m => m.id === pendingSerumMemberId);
    const bar = document.createElement('div');
    bar.style.cssText = 'width:100%;background:var(--bg-card);border:1.5px dashed #a855f7;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;';
    const _mutList = typeof getMutagenRecipes === 'function' ? getMutagenRecipes() : (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []);
    const _hasAnySerum = (State.inventory || []).some(s => s.count > 0 && _mutList.some(m => m.serumId === s.item_id));
    bar.innerHTML = '<span>Выберите сыворотку для: <b>' + esc(memObj ? memObj.name : 'подопечного') + '</b>' + (!_hasAnySerum ? ' <b style="color:#ef4444;">(в сумке нет сывороток)</b>' : '') + '</span>' +
        '<button type="button" class="sheet-close" onclick="cancelPendingSerum()">Отмена</button>';
    g.appendChild(bar);
}
        if (typeof pendingToolMemberId !== 'undefined' && pendingToolMemberId !== null) {
        const memObj = (State.labCrew?.members || []).find(m => m.id === pendingToolMemberId);
        const bar = document.createElement('div');
        bar.style.cssText = 'width:100%;background:var(--bg-card);border:1.5px dashed #10b981;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;';
        bar.innerHTML = '<span>Выберите инструмент для: <b>' + esc(memObj ? memObj.name : 'подопечного') + '</b></span>' +
            '<button type="button" class="sheet-close" onclick="cancelPendingTool()">Отмена</button>';
        g.appendChild(bar);
    }

    if (typeof pendingEquipSlot !== 'undefined' && pendingEquipSlot !== null) {
        const slotObj = (typeof PLAYER_EQUIP_SLOTS !== 'undefined' ? PLAYER_EQUIP_SLOTS : []).find(x => x.key === pendingEquipSlot);
        const bar = document.createElement('div');
        bar.style.cssText = 'width:100%;background:var(--bg-card);border:1.5px dashed #3b82f6;border-radius:12px;padding:10px 14px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;';
        bar.innerHTML = '<span>Выберите предмет для слота: <b>' + esc(slotObj ? slotObj.label : pendingEquipSlot) + '</b></span>' +
            '<button type="button" class="sheet-close" onclick="cancelPendingEquip()">Отмена</button>';
        g.appendChild(bar);
    }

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
        
        if (it.edible || tag === 'ЕДА' || ['item_ration', 'item_meat'].includes(s.item_id)) tag = 'ЕДА';
        else if (['РЕС', 'РУДА', 'ТРАВА', 'БИО'].includes(tag)) tag = 'РЕСУРСЫ';
        else if (['ЗЕЛЬЕ', 'АЛХИМ'].includes(tag)) tag = 'ЗЕЛЬЯ';
        else if (tag === 'ЧЕРТЁЖ' || s.item_id.startsWith('bp_')) tag = 'ЧЕРТЕЖИ';
        else if (['КРАФТ', 'КОВКА', 'ИНСТР', 'ШЛЕМ', 'БРОНЯ', 'АРТЕФАКТ'].includes(tag)) tag = 'СНАРЯЖЕНИЕ';
        else if (['СЕМЯ', 'ГИБРИД', 'ТРАВА', 'БИО'].includes(tag)) tag = 'СЕМЕНА И КУЛЬТУРЫ';
        else if (['МЕД', 'БИОМЕД', 'ФАРМА'].includes(tag)) tag = 'МЕДИЦИНА';
        else if (['ХИМ 8кл', 'ХИМ 9кл', 'ХИМ 10кл', 'ЩЁЛОЧЬ'].includes(tag)) tag = 'ХИМИЯ';
        else tag = 'ПРОЧЕЕ';

        if (!categories[tag]) categories[tag] = [];
        categories[tag].push({ ...s, it });
    });

    const order = ['ЕДА', 'РЕСУРСЫ', 'ЗЕЛЬЯ', 'СНАРЯЖЕНИЕ', 'ЧЕРТЕЖИ', 'СЕМЕНА И КУЛЬТУРЫ', 'МЕДИЦИНА', 'ХИМИЯ', 'ПРОЧЕЕ'];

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
            
            const isSeedItem = Array.isArray(GARDEN_PLANTS) && GARDEN_PLANTS.some(gp => gp.seed === s.item_id);
            const isPlantingNow = (typeof pendingGardenSlot !== 'undefined' && pendingGardenSlot !== null);

            // Определяем ранг предмета и его цвет из конструктора рангов
            const autoRank = {
                'РЕДК': 'A', 'ГИБРИД': 'A',
                'ФАРМА': 'B', 'БИОМЕД': 'B',
                'АЛХИМ': 'C', 'КОВКА': 'C', 'ИНСТР': 'C',
                'ЗЕЛЬЕ': 'D', 'МЕД': 'D', 'ЕДА': 'D'
            };
            const itemRank = (s.it.rank || autoRank[s.it.tag] || (HUNTER_RANKS[0] || 'F')).toUpperCase();
            const rankColor = (typeof HUNTER_RANK_COLORS !== 'undefined' && HUNTER_RANK_COLORS[itemRank]) || '#6e7681';

            // Подсветка под цвет ранга
            el.style.border = '1.5px solid ' + rankColor;
            el.style.boxShadow = '0 0 10px ' + rankColor + '33';

            // Подсветка посадки — ТОЛЬКО когда выбран слот грядки
            if (isSeedItem && isPlantingNow) {
                el.classList.add('seed-planting-active');
            }

            const isFeedingNow = (typeof pendingFeedMemberId !== 'undefined' && pendingFeedMemberId !== null);
            const isFoodItem = (typeof getFoodSatiety === 'function' && getFoodSatiety(s.item_id) > 0);
            if (isFeedingNow && isFoodItem) {
                el.style.border = '2px solid #f59e0b';
                el.style.boxShadow = '0 0 14px rgba(245, 158, 11, 0.45)';
            }
            const isEquippingNow = (typeof pendingEquipSlot !== 'undefined' && pendingEquipSlot !== null);
            const curEquipSlotObj = isEquippingNow && typeof PLAYER_EQUIP_SLOTS !== 'undefined'
                ? PLAYER_EQUIP_SLOTS.find(x => x.key === pendingEquipSlot)
                : null;
            const isMatchEquip = !!(curEquipSlotObj && curEquipSlotObj.tags.includes((s.it.tag || '').toUpperCase()));
            if (isMatchEquip) {
                el.style.border = '2px solid #3b82f6';
                el.style.boxShadow = '0 0 14px rgba(59, 130, 246, 0.55)';
            }

            const isGivingToolNow = (typeof pendingToolMemberId !== 'undefined' && pendingToolMemberId !== null);
            const isToolItem = ['ИНСТР', 'КРАФТ', 'ОРУЖ'].includes((s.it.tag || '').toUpperCase());
            if (isGivingToolNow && isToolItem) {
                el.style.border = '2px solid #10b981';
                el.style.boxShadow = '0 0 14px rgba(16, 185, 129, 0.5)';
            }

            el.onclick = () => {
                if (isGivingToolNow && isToolItem && typeof giveToolFromInventory === 'function') {
                    if (giveToolFromInventory(s.item_id)) return;
                }
                if (isEquippingNow && isMatchEquip && typeof equipItemFromInventory === 'function') {
                    if (equipItemFromInventory(s.item_id)) return;
                }
                if (isFeedingNow && isFoodItem && typeof feedMemberWithItem === 'function') {
                    if (feedMemberWithItem(s.item_id)) return;
                }
                if (isPlantingNow && isSeedItem && typeof plantSeedFromInventory === 'function') {
                    if (plantSeedFromInventory(s.item_id)) return;
                }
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

/**
 * Функция `closeItemDetails`.
 * @returns {any}
 */
function closeItemDetails() {
    selectedInvItemId = null;
    document.querySelectorAll('.rpg-sys-panel').forEach(el => el.remove());
    document.querySelectorAll('.inv-slot.selected').forEach(el => el.classList.remove('selected'));
}

/**
 * Функция `openItemDetails`.
 * @param {any} itemId
 * @returns {any}
 */
function openItemDetails(itemId) {
    if (typeof pendingSerumMemberId !== 'undefined' && pendingSerumMemberId !== null) {
    const mutList = typeof getMutagenRecipes === 'function' ? getMutagenRecipes() : (typeof MUTAGEN_RECIPES !== 'undefined' ? MUTAGEN_RECIPES : []);
    const matchedMut = mutList.find(m => m.serumId === itemId);
    if (!matchedMut) {
        return showToast('Этот предмет не является сывороткой');
    }
    const targetMemId = pendingSerumMemberId;
    pendingSerumMemberId = null;
    if (typeof applySerumToMember === 'function') {
        applySerumToMember(targetMemId, matchedMut.id);
    }
    switchScreen('screen-lab');
    if (typeof renderLabScreen === 'function') renderLabScreen();
    return;
}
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
    const rankLetter = (it.rank || autoRank[it.tag] || (HUNTER_RANKS[0] || 'F')).toUpperCase();
    const rankLabel = 'РАНГ ' + rankLetter + ' · ' + (it.tag || 'ПРЕДМЕТ');

    const effectsList = getItemEffectsList(it);

    let statsHtml = '<div class="rpg-stat-line"><span>Категория</span><b>' + esc(it.tag || 'ПРЕДМЕТ') + '</b></div>' +
                    '<div class="rpg-stat-line"><span>Ранг объекта</span><b style="color:var(--accent);">' + esc(rankLetter) + '</b></div>' +
                    '<div class="rpg-stat-line"><span>В наличии</span><b>' + count + ' шт.</b></div>';

    if (it.price) {
        statsHtml += '<div class="rpg-stat-line"><span>Оценочная стоимость</span><b>' + it.price + ' мон.</b></div>';
    }
    if (effectsList.length > 0) {
        const effTitle = effectsList.length > 1 ? 'Гибридный эффект' : 'Активный эффект';
        const effText = effectsList.map(formatEffectLabel).join(' · ');
        statsHtml += '<div class="rpg-stat-line"><span>' + effTitle + '</span><b style="color:var(--accent);text-align:right;">' + esc(effText) + '</b></div>';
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
            '<div class="rpg-item-icon">' + (typeof getItemIconHtml === 'function' ? getItemIconHtml(it) : esc(it.name.charAt(0).toUpperCase())) + '</div>' +
            '<div>' +
                '<div class="rpg-item-name">' + esc(it.name) + '</div>' +
                '<div class="rpg-badges"><span class="rpg-badge">' + esc(rankLabel) + '</span></div>' +
            '</div>' +
        '</div>' +
        '<div class="rpg-stats-box">' + statsHtml + '</div>' +
        '<div class="rpg-desc">' + esc(descText) + '</div>' +
        (function() {
    const upTag = (it.tag || '').toUpperCase();
    let slotKey = '';
    if (upTag === 'ШЛЕМ') slotKey = 'helmet';
    else if (upTag === 'БРОНЯ') slotKey = 'armor';
    else if (upTag === 'ИНСТР' || upTag === 'КРАФТ' || upTag === 'ОРУЖ') slotKey = 'tool';
    else if (upTag === 'АРТЕФАКТ') slotKey = 'artifact';

    let extraBtn = '';
    if (slotKey && typeof equipPlayerItem === 'function') {
        extraBtn += '<button type="button" class="btn-craft active" style="margin-bottom:6px;" onclick="equipPlayerItem(\'' + slotKey + '\', \'' + esc(itemId) + '\'); closeItemDetails();">Надеть на себя (Профиль)</button>';
    }
    if ((upTag === 'ЧЕРТЁЖ' || itemId.startsWith('bp_')) && typeof RECIPES !== 'undefined') {
        const targetRec = RECIPES.find(r => r.blueprintId === itemId);
        if (targetRec && typeof learnRecipeBlueprint === 'function') {
            extraBtn += '<button type="button" class="btn-craft active" style="margin-bottom:6px;" onclick="learnRecipeBlueprint(\'' + esc(targetRec.id) + '\'); closeItemDetails();">Изучить чертёж (' + esc(targetRec.name) + ')</button>';
        }
    }
    return extraBtn;
})() +
                ((itemId.startsWith('serum_') || (it.tag || '').toUpperCase() === 'МУТАГЕН')
            ? '<button type="button" class="btn-craft active" onclick="startSerumInjectionFromInv(\'' + esc(itemId) + '\'); closeItemDetails();">Ввести добровольцу (Био-отсек)</button>'
            : '') +
        ((Array.isArray(it.chestLoot) && it.chestLoot.length > 0)
            ? '<button type="button" class="btn-craft active" onclick="openChestItem(\'' + esc(itemId) + '\'); closeItemDetails();">Открыть сундук' + (it.chestKey ? (' (нужен ' + esc((ITEMS[it.chestKey] && ITEMS[it.chestKey].name) || it.chestKey) + ')') : ' (без ключа)') + '</button>'
            : '') +
        ((typeof pendingGardenSlot !== 'undefined' && pendingGardenSlot !== null && Array.isArray(GARDEN_PLANTS) && GARDEN_PLANTS.some(gp => gp.seed === itemId))
            ? '<button type="button" class="btn-craft active" onclick="plantSeedFromInventory(\'' + esc(itemId) + '\'); closeItemDetails();">Посадить в грядку #' + (pendingGardenSlot + 1) + '</button>'
            : (effectsList.length > 0
                ? '<button type="button" class="btn-craft active" onclick="useItem(\'' + esc(itemId) + '\'); closeItemDetails();">Активировать предмет</button>'
                : ''));

    wrapper.appendChild(panel);
    panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Функция `useItem`.
 * @param {any} id
 * @returns {any}
 */
function useItem(id) {
    const it = ITEMS[id];
    const effects = getItemEffectsList(it);
    if (!it || effects.length === 0) return;
    if (countItem(id) < 1) return showToast('Предмет отсутствует');

    if (effects.length === 1 && effects[0].type === 'energy' && State.user.energy >= State.user.maxEnergy) {
        return showToast('Энергия уже полная');
    }

    const gainedMsgs = [];
    effects.forEach(ef => {
        const val = Number(ef.value) || 0;
        if (val <= 0) return;
        if (ef.type === 'energy') {
            State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + val);
        } else if (ef.type === 'xp') {
            addXp(val);
        } else if (ef.type === 'coins') {
            State.user.coins += val;
        } else if (ef.type === 'gems') {
            State.user.gems = (State.user.gems || 0) + val;
        } else if (ef.type === 'max_energy') {
            State.user.maxEnergy += val;
            State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + val);
        } else if (ef.type === 'points') {
            State.user.freePoints = (State.user.freePoints || 0) + val;
        }
        gainedMsgs.push(formatEffectLabel(ef));
    });

    removeItem(id, 1);
    saveState();
    updateAllUI();
    showToast(gainedMsgs.join(', '));
}


/**
 * Функция `openChestItem`.
 * @param {any} itemId
 * @returns {any}
 */
function openChestItem(itemId) {
    const it = ITEMS[itemId];
    if (!it || !Array.isArray(it.chestLoot) || it.chestLoot.length === 0) return;
    if (countItem(itemId) < 1) return showToast('Сундук отсутствует');
    if (it.chestKey) {
        if (countItem(it.chestKey) < 1) {
            const kName = (ITEMS[it.chestKey] && ITEMS[it.chestKey].name) || it.chestKey;
            return showToast('Требуется ключ: ' + kName);
        }
        removeItem(it.chestKey, 1);
    }
    removeItem(itemId, 1);
    const got = [];
    it.chestLoot.forEach(d => {
        if (Math.random() * 100 < (d.chance || 100)) {
            const qty = typeof rollWeightedQuantity === 'function' ? rollWeightedQuantity(d.min, d.max, d.chance) : (d.min || 1);
            addItem(d.id, qty);
            got.push(((ITEMS[d.id] && ITEMS[d.id].name) || d.id) + ' x' + qty);
        }
    });
    saveState(); updateAllUI();
    showToast(got.length ? ('Из сундука получено: ' + got.join(', ')) : 'Сундук оказался пуст...');
}


let pendingSerumItemId = null;
/**
 * Функция `startSerumInjectionFromInv`.
 * @param {any} serumItemId
 * @returns {any}
 */
function startSerumInjectionFromInv(serumItemId) {
    pendingSerumItemId = serumItemId;
    if (typeof switchLabTab === 'function') labTab = 'people';
    switchScreen('screen-lab');
    if (typeof renderLabScreen === 'function') renderLabScreen();
}
