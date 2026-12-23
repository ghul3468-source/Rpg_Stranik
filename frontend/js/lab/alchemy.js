let alchemyTab = 'potions';

/**
 * Функция `openAlchemyScreen`.
 * @returns {any}
 */
function openAlchemyScreen() {
    if ((State.user.level || 1) < 5) return showToast('Зельеварня откроется на 5 уровне');
    switchScreen('screen-alchemy');
    clearNavActive();
}

/**
 * Функция `switchAlchemyTab`.
 * @param {any} tab
 * @returns {any}
 */
function switchAlchemyTab(tab) {
    alchemyTab = tab;
    renderAlchemyScreen();
}

/**
 * Функция `renderAlchemyScreen`.
 * @returns {any}
 */
function renderAlchemyScreen() {
    const box = document.getElementById('alchemy-screen-body');
    if (!box) return;
    if ((State.user.level || 1) < 5) {
        box.innerHTML = '<div class="craft-card"><p class="hint-text">Зельеварня откроется на 5 уровне.</p></div>';
        return;
    }
    const head =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:14px;">' +
            '<div class="tabs" style="margin-bottom:0;flex:1;">' +
                '<div class="tab ' + (alchemyTab === 'potions' ? 'active' : '') + '" data-atab="potions" onclick="switchAlchemyTab(this.dataset.atab)">Зелья</div>' +
                '<div class="tab ' + (alchemyTab === 'synth' ? 'active' : '') + '" data-atab="synth" onclick="switchAlchemyTab(this.dataset.atab)">Синтез</div>' +
            '</div>' +
            '<button type="button" class="task-btn active" style="padding:8px 12px;white-space:nowrap;" onclick="openChemShopSheet()">+ Реактивы</button>' +
        '</div>';

    if (alchemyTab === 'synth') {
        const rxList = typeof LAB_REACTIONS !== 'undefined' ? LAB_REACTIONS : [];
        box.innerHTML = head + rxList.map(rx => {
            let can = (State.user.energy || 0) >= 4;
            const reqs = rx.inputs.map(inp => { const h = countItem(inp); if (h < 1) can = false; return ((ITEMS[inp] && ITEMS[inp].name) || inp) + ' ' + h + '/1'; });
            const out = ITEMS[rx.result] || { name: rx.result, tag: 'СИНТ' };
            return '<div class="craft-card"><div class="craft-header"><div class="craft-title"><div class="craft-icon">' + esc(out.tag) + '</div><div><h3>' + esc(out.name) + '</h3><p>+' + rx.xp + ' XP</p></div></div></div><div style="font-size:11px;color:var(--accent);font-weight:600;margin-bottom:4px;">' + esc(rx.formula) + '</div><p style="font-size:11px;color:var(--text-muted);margin-bottom:8px;">' + esc(rx.desc) + '</p><div class="craft-mats">' + reqs.join(' · ') + '</div><button type="button" data-rx="' + esc(rx.id) + '" class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="doLabReaction(this.dataset.rx)"' : 'disabled') + '>' + (can ? 'Синтезировать (-4 эн.)' : 'Мало компонентов') + '</button></div>';
        }).join('');
        return;
    }

    const potions = (typeof RECIPES !== 'undefined' ? RECIPES : []).filter(r => r.tab === 'alchemy');
    box.innerHTML = head + potions.map(r => {
        let can = (State.user.energy || 0) >= r.energy, mats = [];
        for (let k in r.cost) { const h = countItem(k); mats.push((ITEMS[k] ? ITEMS[k].name : k) + ' ' + h + ' / ' + r.cost[k]); if (h < r.cost[k]) can = false; }
        return '<div class="craft-card"><div class="craft-header"><div class="craft-title"><div class="craft-icon">' + esc(r.tag || 'ЗЕЛЬЕ') + '</div><div><h3>' + esc(r.name) + '</h3><p>+' + r.xp + ' XP</p></div></div></div><div class="craft-mats">' + mats.join(' · ') + '</div><button type="button" data-pot="' + esc(r.id) + '" class="btn-craft ' + (can ? 'active' : '') + '" ' + (can ? 'onclick="doBrewPotion(this.dataset.pot)"' : 'disabled') + '>' + (can ? 'Сварить (-' + r.energy + ' эн.)' : 'Мало ингредиентов') + '</button></div>';
    }).join('');
}
