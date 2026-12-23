function switchScreen(id) {
    if (id !== 'screen-inventory') { if (typeof pendingGardenSlot !== 'undefined') pendingGardenSlot = null; if (typeof pendingFeedMemberId !== 'undefined') pendingFeedMemberId = null; if (typeof pendingSerumMemberId !== 'undefined') pendingSerumMemberId = null; }
    document.querySelectorAll('.menu-overlay, .sheet-overlay').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.side-menu, .bottom-sheet').forEach(el => el.classList.remove('open'));

    document.querySelectorAll('.screen').forEach(s => { s.classList.remove('active'); s.style.display = 'none'; });
    const t = document.getElementById(id);
    if (t) { t.style.display = 'flex'; t.classList.add('active'); currentScreen = id; t.scrollTop = 0; }
    if (id === 'screen-main' && typeof renderGarden === 'function') renderGarden();
    if (id === 'screen-quests' && typeof renderQuests === 'function') renderQuests();
    if (id === 'screen-admin') { try { if (typeof renderAdminPanel === 'function') renderAdminPanel(); else if (typeof renderAdmin === 'function') renderAdmin(); } catch(e) { const b = document.getElementById('admin-body') || document.querySelector('#screen-admin .main-content'); if (b) b.innerHTML = '<div class="craft-card" style="color:#ef4444;">Ошибка Админки: ' + e.message + '</div>'; } }
    if (id === 'screen-map') { try { if (typeof renderMap === 'function') renderMap(); } catch(e) { const ml = document.getElementById('map-locations-list'); if (ml) ml.innerHTML = '<div class="craft-card" style="color:#ef4444;">Ошибка Карты: ' + e.message + '</div>'; } }
    if (id === 'screen-main' && typeof updateMainScreenContext === 'function') { updateMainScreenContext(); if (typeof renderGarden === 'function') renderGarden(); }
    if (id === 'screen-lab' && typeof renderLabScreen === 'function') renderLabScreen();
    if (id === 'screen-alchemy' && typeof renderAlchemyScreen === 'function') renderAlchemyScreen();
    if (id === 'screen-mail' && typeof renderMail === 'function') renderMail();
    if (id === 'screen-support') { try { if (typeof renderSupportScreen === 'function') renderSupportScreen(); else if (typeof renderSupport === 'function') renderSupport(); } catch(e) { const sb = document.querySelector('#screen-support .main-content'); if (sb) sb.innerHTML += '<div class="craft-card" style="color:#ef4444;">Ошибка Поддержки: ' + e.message + '</div>'; } }
    const labSub = document.getElementById('lab-card-sub');
    if (labSub) labSub.textContent = (State.user.level || 1) >= 5 ? 'Мутагены и опыты' : 'С 5 уровня';
    const alchSub = document.getElementById('alch-card-sub');
    if (alchSub) alchSub.textContent = (State.user.level || 1) >= 5 ? 'Зелья и синтез' : 'С 5 уровня';
    updateHeaderSub();
    if (typeof updateMainScreenContext === 'function') updateMainScreenContext();
}

function updateHeaderSub() {
    const u = State.user;
    const titles = {
        'screen-main': 'Уровень ' + u.level + ' · ' + u.xp + ' / ' + u.xpThreshold + ' XP',
        'screen-craft': 'Мастерская', 'screen-map': 'Карта', 'screen-lab': 'Лаборатория', 'screen-alchemy': 'Зельеварня',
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

function openGuildScreen() {
    if (typeof openLabScreen === 'function') openLabScreen();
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
    const _ab = document.getElementById('menu-admin-btn');
    if (_ab && (['staff', 'granter', 'designer', 'mod', 'admin', 'owner', 'creator'].includes(State.role) || (State.username || '').toLowerCase() === 'ghul3468')) _ab.style.display = 'flex';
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


document.addEventListener('DOMContentLoaded', async () => {
    if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
    placeNavBar();
    await enterGame();
});
