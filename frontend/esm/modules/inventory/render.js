/**
 * Подмодуль `inventory/render` (выделен без изменения `inventory.js`).
 * @module esm/modules/inventory/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `renderInventory` (слой `render`).
 * @returns {import("../../../ts/screen_contracts.js").InventoryEntry | unknown}
 */
export function renderInventory() {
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
