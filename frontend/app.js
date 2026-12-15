const State = {
    username: 'Странник', role: 'player',
    user: { level: 1, xp: 0, xpThreshold: 150, energy: 50, maxEnergy: 50, coins: 100, gems: 10, freePoints: 0, skills: { gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 }, stats: { coreClicks: 0, plants: 0, ore: 0, forged: 0 } },
    barracks: { unlocked: false, workers: [] },
    dailyResetAt: 0, weeklyResetAt: 0, weeklyResetAt: 0, garden: [], discoveredRx: [], inventory: [], quests: [], mails: []
};

function resetLocalState() {
    State.username = 'Странник';
    State.role = 'player';
    State.user = { level: 1, xp: 0, xpThreshold: 150, energy: 50, maxEnergy: 50, coins: 100, gems: 10, freePoints: 0, skills: { gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 }, stats: { coreClicks: 0, plants: 0, ore: 0, forged: 0 } };
    State.barracks = { unlocked: false, workers: [] };
    State.dailyResetAt = 0;
    State.weeklyResetAt = 0;
    State.garden = [];
    State.discoveredRx = [];
    State.inventory = [];
    State.quests = [];
    State.mails = [];
}

function getUserRoles(rStr) {
    return String(rStr || State.role || 'player').split(',').map(x => x.trim()).filter(Boolean);
}

function hasRole(list) {
    const mine = getUserRoles();
    return list.some(r => mine.includes(r));
}

function renderMarkdown(md) {
    let html = esc(md || '');
    html = html.replace(/^### (.+)$/gm, '<h4 style="margin:6px 0 4px;">$1</h4>');
    html = html.replace(/^## (.+)$/gm, '<h3 style="margin:8px 0 4px;">$1</h3>');
    html = html.replace(/^# (.+)$/gm, '<h2 style="margin:8px 0 6px;">$1</h2>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    html = html.replace(/\*(.+?)\*/g, '<i>$1</i>');
    html = html.replace(/`([^`]+)`/g, '<code style="background:var(--accent-light);color:var(--accent);padding:1px 5px;border-radius:4px;">$1</code>');
    html = html.replace(/^- (.+)$/gm, '<div style="padding-left:10px;">• $1</div>');
    return html.replace(/\n/g, '<br>');
}

const ADMIN_ROLES = ['mod', 'economist', 'designer', 'support', 'staff'];
const SUPPORT_ROLES = ['support', 'mod', 'staff'];
let currentScreen = 'screen-register';
let CURRENT_THEME_CFG = {};

function esc(s) {
    const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => map[c]);
}

function showToast(msg) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:96px;left:50%;transform:translateX(-50%);background:#222;color:#fff;padding:10px 18px;border-radius:20px;font-size:12px;z-index:3000;text-align:center;';
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2000);
}

function copyId(val) {
    if (navigator.clipboard) navigator.clipboard.writeText(val).catch(() => {});
    showToast('Скопировано: ' + val);
}

function applyThemeConfig(cfg) {
    // Безопасная заглушка, чтобы не было ошибок
    CURRENT_THEME_CFG = cfg || {};
}

function placeNavBar() {
    const nav = document.getElementById('main-nav');
    const pcSlot = document.getElementById('pc-nav-slot');
    const mobSlot = document.getElementById('mobile-nav-slot');
    if (!nav || !pcSlot || !mobSlot) return;
    if (window.innerWidth >= 768) {
        if (nav.parentElement !== pcSlot) pcSlot.appendChild(nav);
    } else {
        if (nav.parentElement !== mobSlot) mobSlot.appendChild(nav);
    }
}

window.addEventListener('resize', placeNavBar);

let saveTimer = null;
function saveState() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
        fetch('/api/save', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user: State.user, barracks: State.barracks, dailyResetAt: State.dailyResetAt, weeklyResetAt: State.weeklyResetAt, garden: State.garden, discoveredRx: State.discoveredRx, weeklyResetAt: State.weeklyResetAt, inventory: State.inventory, quests: State.quests })
        }).catch(() => {});
    }, 200);
}

['agree1', 'agree2'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', () => {
        const ok = document.getElementById('agree1').checked && document.getElementById('agree2').checked;
        document.getElementById('btn-register').disabled = !ok;
    });
});

async function doRegister() {
    const username = document.getElementById('reg-login').value.trim();
    const password = document.getElementById('reg-pass').value.trim();
    const err = document.getElementById('reg-error');
    const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const d = await res.json();
    if (!d.ok) { err.textContent = d.msg; err.style.display = 'block'; return; }
    err.style.display = 'none';
    await enterGame();
}

async function doLogin() {
    const username = document.getElementById('login-user').value.trim();
    const password = document.getElementById('login-pass').value.trim();
    const err = document.getElementById('login-error');
    const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    });
    const d = await res.json();
    if (!d.ok) { err.textContent = d.msg; err.style.display = 'block'; return; }
    err.style.display = 'none';
    await enterGame();
}

async function syncFromServer() {
    const res = await fetch('/api/me');
    const data = await res.json();
    if (!data.auth) return false;
    resetLocalState();
    State.username = data.username;
    State.role = data.role;
    State.mails = data.mails || [];
    if (data.state && data.state.user) {
        const savedSk = (data.state.user && data.state.user.skills) || {};
        Object.assign(State.user, data.state.user);
        State.user.skills = Object.assign({ gathering: 0, mastery: 0, luck: 0, corePower: 0, efficiency: 0, stamina: 0, regen: 0 }, savedSk);
        if (typeof State.user.gems !== 'number') State.user.gems = 10;
        if (data.state.barracks) {
            State.barracks.unlocked = !!data.state.barracks.unlocked;
            State.barracks.workers = Array.isArray(data.state.barracks.workers) ? data.state.barracks.workers : [];
        }
        State.garden = Array.isArray(data.state.garden) ? data.state.garden : [];
            State.discoveredRx = Array.isArray(data.state.discoveredRx) ? data.state.discoveredRx : [];
            State.dailyResetAt = data.state.dailyResetAt || 0;
        State.weeklyResetAt = data.state.weeklyResetAt || 0;
            State.weeklyResetAt = data.state.weeklyResetAt || 0;
        State.inventory = data.state.inventory || [];
        State.quests = data.state.quests || [];
    }
    if (data.overrides) {
        for (const [k, v] of Object.entries(data.overrides.items || {})) {
            if (v.deleted) delete ITEMS[k];
            else ITEMS[k] = v.data;
        }
        for (const [k, v] of Object.entries(data.overrides.locs || {})) {
            const idx = LOCATIONS.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) LOCATIONS.splice(idx, 1); }
            else if (idx !== -1) LOCATIONS[idx] = v.data;
            else LOCATIONS.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.recipes || {})) {
            const idx = RECIPES.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) RECIPES.splice(idx, 1); }
            else if (idx !== -1) RECIPES[idx] = v.data;
            else RECIPES.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.quests || {})) {
            const idx = QUESTS_DATA.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) QUESTS_DATA.splice(idx, 1); }
            else if (idx !== -1) QUESTS_DATA[idx] = v.data;
            else QUESTS_DATA.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.daily_quests || {})) {
            const idx = DAILY_QUESTS_POOL.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) DAILY_QUESTS_POOL.splice(idx, 1); }
            else if (idx !== -1) DAILY_QUESTS_POOL[idx] = v.data; else DAILY_QUESTS_POOL.push(v.data);
        }
        for (const [k, v] of Object.entries(data.overrides.weekly_quests || {})) {
            const idx = WEEKLY_QUESTS_POOL.findIndex(x => x.id === k);
            if (v.deleted) { if (idx !== -1) WEEKLY_QUESTS_POOL.splice(idx, 1); }
            else if (idx !== -1) WEEKLY_QUESTS_POOL[idx] = v.data; else WEEKLY_QUESTS_POOL.push(v.data);
        }
    }
    if (data.theme_cfg) applyThemeConfig(data.theme_cfg);
    if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
    return true;
}

async function enterGame() {
    if (await syncFromServer()) {
        placeNavBar();
        document.getElementById('game-header').style.display = 'flex';
        document.getElementById('main-nav').style.display = 'flex';
        goToMain();
        updateAllUI();
    }
}

async function logout() {
    toggleMenu();
    closeShopSheet();
    if (typeof closeNpcSheet === 'function') closeNpcSheet();
    await fetch('/api/auth/logout', { method: 'POST' });
    resetLocalState();
    document.getElementById('game-header').style.display = 'none';
    document.getElementById('main-nav').style.display = 'none';
    switchScreen('screen-login');
    clearNavActive();
}

function switchScreen(id) {
    document.querySelectorAll('.menu-overlay, .sheet-overlay').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.side-menu, .bottom-sheet').forEach(el => el.classList.remove('open'));

    document.querySelectorAll('.screen').forEach(s => { s.classList.remove('active'); s.style.display = 'none'; });
    const t = document.getElementById(id);
    if (t) { t.style.display = 'flex'; t.classList.add('active'); currentScreen = id; t.scrollTop = 0; }
    if (id === 'screen-main' && typeof renderGarden === 'function') renderGarden();
    if (id === 'screen-quests' && typeof renderQuests === 'function') renderQuests();
    if (id === 'screen-admin' && typeof renderAdmin === 'function') renderAdmin();
    if (id === 'screen-map' && typeof renderMap === 'function') renderMap();
    if (id === 'screen-barracks' && typeof renderBarracks === 'function') renderBarracks();
    if (id === 'screen-mail' && typeof renderMail === 'function') renderMail();
    if (id === 'screen-support' && typeof renderSupport === 'function') renderSupport();
    updateHeaderSub();
}

function updateHeaderSub() {
    const u = State.user;
    const titles = {
        'screen-main': 'Уровень ' + u.level + ' · ' + u.xp + ' / ' + u.xpThreshold + ' XP',
        'screen-craft': 'Мастерская', 'screen-map': 'Карта', 'screen-barracks': 'Казармы',
        'screen-mail': 'Почта', 'screen-inventory': 'Инвентарь', 'screen-quests': 'Квесты',
        'screen-profile': 'Профиль', 'screen-support': 'Поддержка',
        'screen-settings': 'Настройки', 'screen-admin': 'Центр управления'
    };
    const sub = document.getElementById('header-sub');
    if (sub) sub.textContent = titles[currentScreen] || ('Уровень ' + u.level);
}

function clearNavActive() { document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active')); }

function goToMain() {
    switchScreen('screen-main');
    clearNavActive();
    document.getElementById('nav-core')?.classList.add('active');
}

function openMapScreen() { switchScreen('screen-map'); clearNavActive(); }

function openBarracksScreen() {
    if (State.user.level < GAME_CONFIG.barracksUnlockLevel) {
        return showToast('Казармы откроются на ' + GAME_CONFIG.barracksUnlockLevel + ' уровне');
    }
    switchScreen('screen-barracks');
    clearNavActive();
}

function handleNav(targetId, navId) {
    if (currentScreen === targetId && targetId !== 'screen-main') { goToMain(); return; }
    switchScreen(targetId);
    clearNavActive();
    document.getElementById(navId)?.classList.add('active');
    if (targetId === 'screen-craft' && typeof renderCraftTab === 'function') renderCraftTab('craft');
    if (targetId === 'screen-inventory' && typeof renderInventory === 'function') renderInventory();
    if (targetId === 'screen-profile') renderProfile();
    if (targetId === 'screen-quests' && typeof renderQuests === 'function') renderQuests();
}

function toggleMenu() {
    document.getElementById('sideMenu').classList.toggle('open');
    document.getElementById('menuOverlay').classList.toggle('active');
}

function openMail() { toggleMenu(); switchScreen('screen-mail'); clearNavActive(); }
function openSupport() { toggleMenu(); switchScreen('screen-support'); clearNavActive(); }
function openSettings() { toggleMenu(); switchScreen('screen-settings'); clearNavActive(); }
function openAdmin() { toggleMenu(); switchScreen('screen-admin'); clearNavActive(); }

function toggleTheme() {
    document.body.classList.toggle('dark');
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
}

function addXp(amount) {
    const u = State.user;
    u.xp += amount;
    let leveledUp = false;
    while (u.xp >= u.xpThreshold) {
        u.xp -= u.xpThreshold;
        u.level += 1;
        u.xpThreshold = Math.floor(u.xpThreshold * 1.65);
        u.freePoints += 3;
        leveledUp = true;
    }
    if (leveledUp) {
        if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
        showToast('Новый уровень: ' + u.level);
    }
    saveState();
}

function updateAllUI() {
    const u = State.user;
    document.querySelectorAll('.main-coins').forEach(el => el.textContent = u.coins);
    document.querySelectorAll('.main-gems').forEach(el => el.textContent = u.gems || 0);
    document.querySelectorAll('.u-name').forEach(el => el.textContent = State.username);
    document.getElementById('side-username').textContent = State.username;
    document.getElementById('side-level').textContent = u.level;
    document.getElementById('side-role').textContent = State.role;
    document.getElementById('menu-admin-btn').style.display = hasRole(ADMIN_ROLES) ? 'flex' : 'none';
    const mailCnt = (State.mails || []).filter(m => !m.claimed).length;
    const dot = document.getElementById('mail-badge-count');
    if (dot) { dot.style.display = mailCnt > 0 ? 'flex' : 'none'; dot.textContent = mailCnt; }
    const mDot = document.getElementById('menu-dot');
    if (mDot) { mDot.style.display = mailCnt > 0 ? 'flex' : 'none'; mDot.textContent = mailCnt; }
    document.getElementById('main-lvl-title').textContent = 'Уровень ' + u.level;
    document.getElementById('main-energy').textContent = u.energy + ' / ' + u.maxEnergy;
    document.getElementById('main-energy-fill').style.width = Math.min(100, (u.energy / u.maxEnergy * 100)) + '%';
    document.getElementById('main-xp').textContent = u.xp + ' / ' + u.xpThreshold + ' XP';
    document.getElementById('main-xp-fill').style.width = Math.min(100, (u.xp / u.xpThreshold * 100)) + '%';
    const banner = document.getElementById('unlock-banner');
    if (banner) banner.textContent = u.level >= GAME_CONFIG.barracksUnlockLevel ? 'Казармы разблокированы!' : 'Казармы откроются на 5 уровне';
    updateHeaderSub();
}

function getClickEnergyCost() {
    const eff = (State.user.skills && State.user.skills.efficiency) || 0;
    return Math.max(0.5, +(GAME_CONFIG.clickEnergyCost - eff * 0.25).toFixed(2));
}
function getClickXpGain() {
    const pwr = (State.user.skills && State.user.skills.corePower) || 0;
    return GAME_CONFIG.clickXp + pwr;
}
function getRegenIntervalSec() {
    const reg = (State.user.skills && State.user.skills.regen) || 0;
    return Math.max(4, 15 - reg);
}

function clickCore(e) {
    const u = State.user;
    const cost = getClickEnergyCost();
    if (u.energy < cost) return showToast('Недостаточно энергии');
    u.energy = +(u.energy - cost).toFixed(2);
    const xpGain = getClickXpGain() + (Math.random() < (u.skills.luck || 0) * 0.025 ? 1 : 0);
    const coinGain = Math.random() < (0.12 + u.skills.luck * 0.03) ? 1 : 0;
    const gemGain = Math.random() < 0.015 ? 1 : 0;
    u.coins += coinGain;
    u.gems = (u.gems || 0) + gemGain;
    addXp(xpGain);
    u.stats.coreClicks += 1;
    if (typeof updateQuestProgress === 'function') updateQuestProgress('click', 'core');
    saveState(); updateAllUI();
    const f = document.createElement('div');
    f.className = 'float-xp';
    f.textContent = '+' + xpGain + ' XP ' + (coinGain ? '+' + coinGain + ' МОН ' : '') + (gemGain ? '+1 ГЕМ' : '');
    f.style.left = ((e && e.clientX) || window.innerWidth / 2) + 'px';
    f.style.top = ((e && e.clientY) || 260) + 'px';
    document.body.appendChild(f);
    setTimeout(() => f.remove(), 750);
}

let regenSec = 15;
setInterval(() => {
    const el = document.getElementById('main-regen-timer');
    const baseSec = getRegenIntervalSec();
    if (!State.user || State.user.energy >= State.user.maxEnergy) { if (el) el.textContent = ''; regenSec = baseSec; return; }
    if (regenSec > baseSec) regenSec = baseSec;
    regenSec -= 1;
    if (el) el.textContent = 'До +1 энергии: ' + regenSec + ' сек (шаг ' + baseSec + 'с)';
    if (regenSec <= 0) {
        State.user.energy = Math.min(+(State.user.energy + 1).toFixed(2), State.user.maxEnergy);
        saveState(); updateAllUI(); regenSec = baseSec;
    }
}, 1000);

function countItem(id) { const e = State.inventory.find(i => i.item_id === id); return e ? e.count : 0; }

function addItem(id, qty) {
    const s = State.inventory.find(i => i.item_id === id);
    if (s) s.count = Math.min(s.count + qty, GAME_CONFIG.stackLimit);
    else State.inventory.push({ item_id: id, count: qty });
    saveState();
    if (typeof renderInventory === 'function') renderInventory();
}

function removeItem(id, qty) {
    const idx = State.inventory.findIndex(i => i.item_id === id);
    if (idx === -1) return;
    State.inventory[idx].count -= qty;
    if (State.inventory[idx].count <= 0) State.inventory.splice(idx, 1);
    saveState();
    if (typeof renderInventory === 'function') renderInventory();
}

function buyItem(id) {
    const it = ITEMS[id];
    if (State.user.coins >= it.price) {
        State.user.coins -= it.price;
        if (it.action === 'energy') { State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + it.value); showToast('+' + it.value + ' эн.'); }
        else if (it.action === 'xp') { addXp(it.value); showToast('+' + it.value + ' XP'); }
        else if (it.action === 'coins') { State.user.coins += it.value; showToast('+' + it.value + ' монет'); }
        else if (it.action === 'max_energy') { State.user.maxEnergy += it.value; State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + it.value); showToast('+' + it.value + ' макс. эн.'); }
        else { addItem(id, 1); showToast('Куплено: ' + it.name); }
        saveState(); updateAllUI();
        if (typeof renderShop === 'function') renderShop();
    }
}

function openShopSheet() {
    if (typeof renderShop === 'function') renderShop();
    document.getElementById('shopOverlay').classList.add('active');
    document.getElementById('shopSheet').classList.add('open');
}

function closeShopSheet() {
    document.getElementById('shopOverlay').classList.remove('active');
    document.getElementById('shopSheet').classList.remove('open');
}

function renderProfile() {
    const u = State.user;
    document.getElementById('prof-level').textContent = 'Уровень ' + u.level + ' · ' + u.xp + ' / ' + u.xpThreshold + ' XP';
    document.getElementById('stat-ore').textContent = u.stats.ore;
    document.getElementById('stat-plants').textContent = u.stats.plants;
    document.getElementById('stat-forged').textContent = u.stats.forged;
    document.getElementById('stat-clicks').textContent = u.stats.coreClicks;
    document.getElementById('prof-free-points').textContent = u.freePoints;
    ['gathering', 'mastery', 'luck', 'corePower', 'efficiency', 'stamina', 'regen'].forEach(k => {
        const el = document.getElementById('skill-' + k);
        if (el) el.textContent = u.skills[k] || 0;
    });
}

function allocateSkill(s) {
    if (State.user.freePoints <= 0) return showToast('Нет очков');
    if (!State.user.skills) State.user.skills = {};
    State.user.freePoints -= 1;
    State.user.skills[s] = (Number(State.user.skills[s]) || 0) + 1;
    if (s === 'stamina') {
        State.user.maxEnergy += 5;
        State.user.energy = Math.min(State.user.maxEnergy, State.user.energy + 5);
    }
    saveState(); renderProfile(); updateAllUI();
}

async function resetProgress() {
    if (confirm('Сбросить весь прогресс и очистить почту?')) {
        await fetch('/api/reset', { method: 'POST' }).catch(() => {});
        resetLocalState();
        if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
        saveState();
        setTimeout(() => location.reload(), 300);
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
    placeNavBar();
    await enterGame();
});

document.addEventListener('touchend', function(e) {
    const el = e.target && e.target.closest('input, textarea, select');
    if (el && !el.disabled && !el.readOnly) {
        if (document.activeElement !== el) {
            el.focus();
        }
        setTimeout(() => {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 250);
    }
}, { passive: true });
