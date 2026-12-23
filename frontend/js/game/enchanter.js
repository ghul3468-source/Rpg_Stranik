/**
 * Функция `isEnchanterCatalyst`.
 * @param {any} it
 * @returns {any}
 */
function isEnchanterCatalyst(it) {
    if (!it) return false;
    const tag = (it.tag || '').toUpperCase();
    const id = (it.id || '').toLowerCase();
    const name = (it.name || '').toLowerCase();
    if (['РУДА', 'КРИСТАЛЛ', 'МЕТАЛЛ', 'СПЛАВ'].includes(tag)) return true;
    return id.includes('ore') || id.includes('crystal') || id.includes('alloy') ||
           name.includes('руда') || name.includes('кристалл') || name.includes('сплав');
}

/**
 * Функция `isEnchanterTargetGear`.
 * @param {any} it
 * @returns {any}
 */
function isEnchanterTargetGear(it) {
    if (!it) return false;
    if (typeof ReforgeLogic !== 'undefined' && typeof ReforgeLogic.isEquippableItem === 'function') {
        return ReforgeLogic.isEquippableItem(it);
    }
    const tag = (it.tag || '').toUpperCase();
    return ['ШЛЕМ', 'БРОНЯ', 'НАГРУДНИК', 'ШТАНЫ', 'ОБУВЬ', 'БОТИНКИ', 'ОРУЖ', 'ЩИТ', 'ИНСТР', 'АРТЕФАКТ'].includes(tag);
}

/**
 * Функция `startHomeEnchantment`.
 * @returns {any}
 */
function startHomeEnchantment() {
    const lvl = typeof getHomeEnchanterLevel === 'function' ? getHomeEnchanterLevel() : 0;
    if (lvl <= 0) return showToast('Сначала постройте Домашнюю чаровальню у Зодчего');
    if (State.user.homeEnchant && State.user.homeEnchant.gearId) {
        return showToast('В чаровальне уже идёт процесс');
    }

    const catId = document.getElementById('home-ench-cat')?.value || '';
    const gearId = document.getElementById('home-ench-gear')?.value || '';
    if (!catId || !gearId) return showToast('Выберите 2 предмета: катализатор и снаряжение');
    if (countItem(catId) < 1) return showToast('Не хватает руды, кристалла или сплава');
    if (countItem(gearId) < 1) return showToast('Нет выбранного снаряжения в инвентаре');

    removeItem(catId, 1);
    removeItem(gearId, 1);

    const durSec = lvl >= 2 ? 300 : 600;
    const now = Date.now();
    State.user.homeEnchant = {
        catId,
        gearId,
        level: lvl,
        startedAt: now,
        readyAt: now + durSec * 1000
    };

    saveState();
    updateAllUI();
    if (typeof renderGarden === 'function') renderGarden();
    showToast('Предметы помещены в чаровальню!');
}

/**
 * Функция `claimHomeEnchantment`.
 * @returns {any}
 */
function claimHomeEnchantment() {
    const slot = State.user.homeEnchant;
    if (!slot || !slot.gearId) return;
    if (Date.now() < (slot.readyAt || 0)) return showToast('Чары ещё не завершены');

    addItem(slot.gearId, 1);
    let modName = 'Обычное качество';
    if (typeof ReforgeLogic !== 'undefined') {
        const lvl = slot.level || 1;
        const mMap = ReforgeLogic.getModifiersMap();
        const pool = Object.values(mMap).filter(m => lvl >= 2 ? m.tier !== 'bad' : true);
        if (pool.length) {
            const totalW = pool.reduce((s, m) => s + (m.weight || 1), 0);
            let roll = Math.random() * totalW;
            let chosen = pool[0];
            for (const m of pool) {
                roll -= (m.weight || 1);
                if (roll <= 0) { chosen = m; break; }
            }
            ReforgeLogic.setItemModifier(slot.gearId, chosen.id);
            modName = chosen.name;
        }
    }

    const gearName = (ITEMS[slot.gearId] && ITEMS[slot.gearId].name) || slot.gearId;
    State.user.homeEnchant = null;
    addXp(18);
    saveState();
    updateAllUI();
    if (typeof renderGarden === 'function') renderGarden();
    showToast('Забрано из чаровальни: ' + gearName + ' [' + modName + ']!');
}

/**
 * Функция `renderHomeEnchanterCardHtml`.
 * @returns {any}
 */
function renderHomeEnchanterCardHtml() {
    const lvl = typeof getHomeEnchanterLevel === 'function' ? getHomeEnchanterLevel() : 0;
    if (lvl <= 0) return '';

    const slot = State.user.homeEnchant;
    const now = Date.now();

    if (slot && slot.gearId) {
        const gearIt = ITEMS[slot.gearId] || { name: slot.gearId };
        const catIt = ITEMS[slot.catId] || { name: slot.catId };
        const isReady = now >= (slot.readyAt || 0);
        const leftSec = Math.max(0, Math.ceil(((slot.readyAt || 0) - now) / 1000));
        const mins = Math.floor(leftSec / 60);
        const secs = leftSec % 60;
        const timeStr = mins > 0 ? (mins + ' мин. ' + secs + ' сек.') : (secs + ' сек.');
        const totalMs = Math.max(1000, (slot.readyAt || 0) - (slot.startedAt || 0));
        const pct = isReady ? 100 : Math.min(99, Math.max(5, Math.round(((now - (slot.startedAt || 0)) / totalMs) * 100)));

        return '<div class="craft-card" style="margin-top:10px;border:1px solid ' + (isReady ? '#10b981' : '#a855f7') + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
                '<div>' +
                    '<h3 style="margin:0;">Домашняя чаровальня (Ур. ' + lvl + ')</h3>' +
                    '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">' + esc(gearIt.name) + ' + ' + esc(catIt.name) + '</p>' +
                '</div>' +
                (isReady
                    ? '<button type="button" class="btn-craft active" style="width:auto;padding:8px 14px;margin-top:0;background:#10b981;" onclick="claimHomeEnchantment()">Забрать предмет</button>'
                    : '<span style="font-size:11px;font-weight:700;color:#a855f7;">' + pct + '%</span>') +
            '</div>' +
            '<p style="font-size:11px;color:' + (isReady ? '#10b981' : 'var(--text-muted)') + ';margin-bottom:6px;">' +
                (isReady ? 'Наложение чар завершено — заберите предмет!' : ('Осталось: ' + timeStr)) +
            '</p>' +
            '<div class="progress-bg" style="height:5px;"><div class="progress-fill" style="width:' + pct + '%;background:' + (isReady ? '#10b981' : '#a855f7') + ';"></div></div>' +
        '</div>';
    }

    const inv = Array.isArray(State.inventory) ? State.inventory : [];
    const cats = inv.filter(s => s.count > 0 && isEnchanterCatalyst(ITEMS[s.item_id])).map(s => ITEMS[s.item_id]);
    const gears = inv.filter(s => s.count > 0 && isEnchanterTargetGear(ITEMS[s.item_id])).map(s => ITEMS[s.item_id]);

    const catOpts = cats.map(it => '<option value="' + esc(it.id) + '">' + esc(it.name) + ' (x' + countItem(it.id) + ')</option>').join('');
    const gearOpts = gears.map(it => {
        const curMod = (typeof ReforgeLogic !== 'undefined') ? ReforgeLogic.getItemModifier(it.id) : null;
        return '<option value="' + esc(it.id) + '">' + esc(it.name) + (curMod ? ' [' + esc(curMod.name) + ']' : '') + '</option>';
    }).join('');

    const canStart = cats.length > 0 && gears.length > 0;
    const waitMin = lvl >= 2 ? 5 : 10;

    return '<div class="craft-card" style="margin-top:10px;border:1px solid #a855f7;">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<div>' +
                '<h3 style="margin:0;">Домашняя чаровальня (Ур. ' + lvl + ')</h3>' +
                '<p style="font-size:11px;color:var(--text-muted);margin-top:2px;">Положите 2 предмета (время: ' + waitMin + ' мин.)</p>' +
            '</div>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">' +
            '<select id="home-ench-cat" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' +
                '<option value="">-- Руда / Кристалл / Сплав --</option>' + catOpts +
            '</select>' +
            '<select id="home-ench-gear" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' +
                '<option value="">-- Инструмент / Броня --</option>' + gearOpts +
            '</select>' +
        '</div>' +
        '<button type="button" class="btn-craft ' + (canStart ? 'active' : '') + '" style="width:100%;margin-top:0;" ' +
            (canStart ? 'onclick="startHomeEnchantment()"' : 'disabled') + '>' +
            (canStart ? 'Заложить в чаровальню (' + waitMin + ' мин.)' : 'Нужны руда/кристалл/сплав и снаряжение') +
        '</button>' +
    '</div>';
}

setInterval(() => {
    if (typeof currentScreen !== 'undefined' && currentScreen === 'screen-main' &&
        State.user && (State.user.currentLocId || 'home_hut') === 'home_hut' &&
        State.user.homeEnchant && State.user.homeEnchant.gearId) {
        if (typeof renderGarden === 'function') renderGarden();
    }
}, 1000);
