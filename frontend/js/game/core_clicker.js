/**
 * Алгоритм расчета наград за клик по ядру (clickCore):
 *   1. Расход энергии: списывается GAME_CONFIG.clickEnergyCost.
 *   2. Опыт (XP): базовый clickXp + бонусный +1 XP с шансом (skills.luck * 2.5%).
 *   3. Монеты: шанс выпадения = 12% + (skills.luck * 3%).
 *   4. Гемы: фиксированный базовый шанс выпадения = 1.5%.
 */

function getClickEnergyCost() {
    const eff = (State.user.skills && State.user.skills.efficiency) || 0;
    return Math.max(0.5, +(GAME_CONFIG.clickEnergyCost - eff * 0.25).toFixed(2));
}
/**
 * Функция `getClickXpGain`.
 * @returns {any}
 */
function getClickXpGain() {
    const pwr = (State.user.skills && State.user.skills.corePower) || 0;
    return GAME_CONFIG.clickXp + pwr;
}
/**
 * Функция `getRegenIntervalSec`.
 * @returns {any}
 */
function getRegenIntervalSec() {
    const reg = (State.user.skills && State.user.skills.regen) || 0;
    return Math.max(4, 15 - reg);
}

/**
 * Функция `clickCore`.
 * @param {any} e
 * @returns {any}
 */
function clickCore(e) {
    if (typeof isPlayerResting === 'function' && isPlayerResting()) return showToast('Вы отдыхаете у очага — сначала встаньте');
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
    if (!u.stats) u.stats = {};
    u.stats.coreClicks = (Number(u.stats.coreClicks) || 0) + 1;
    u.stats.clicks = u.stats.coreClicks;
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
