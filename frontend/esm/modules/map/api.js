/**
 * Подмодуль `map/api` (выделен без изменения исходного `map.js`).
 * @module esm/modules/map/api
 */

/**
 * Функция `syncRestLockOverlay` (слой `api`).
 * @returns {import("../../../ts/game_types.js").MapLocation | unknown}
 */
export function syncRestLockOverlay() {
    const active = typeof isPlayerResting === 'function' && isPlayerResting();
    document.body.classList.toggle('player-resting-lock', active);
    let badge = document.getElementById('rest-active-banner');
    if (active) {
        if (!badge) {
            badge = document.createElement('div');
            badge.id = 'rest-active-banner';
            badge.setAttribute('data-rest-control', '1');
            badge.style.cssText = 'position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:9999;background:#065f46;color:#ecfdf5;border:1.5px solid #10b981;border-radius:12px;padding:8px 14px;font-size:12px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,0.45);cursor:pointer;display:flex;align-items:center;gap:8px;white-space:nowrap;';
            badge.innerHTML = '<span>🔥 Отдых у очага активен · Всё заблокировано</span><span style="background:#10b981;color:#052e16;padding:2px 8px;border-radius:8px;font-size:11px;">Встать</span>';
            badge.onclick = () => { if (typeof toggleHutRest === 'function') toggleHutRest(); };
            document.body.appendChild(badge);
        }
        badge.style.display = 'flex';
    } else if (badge) {
        badge.style.display = 'none';
    }
}
