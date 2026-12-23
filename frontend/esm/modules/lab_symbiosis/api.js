/**
 * Подмодуль `lab_symbiosis/api`.
 * @module esm/modules/lab_symbiosis/api
 */

/**
 * Функция `submitVolunteerRequest` (слой `api`).
 * @param {unknown} fastMode
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function submitVolunteerRequest(fastMode = false) {
    ensureLabCrewState();
    if (State.labCrew.pendingApp) return showToast('Поиск уже запущен');
    if (State.labCrew.members.length >= getMaxLabMembers()) return showToast('Нет свободных мест');
    const cost = fastMode ? 80 : 40;
    if ((State.user.coins || 0) < cost) return showToast('Нужно ' + cost + ' монет');
    State.user.coins -= cost;

    const risk = fastMode ? 50 : getDetectionRiskPct();
    if (Math.random() * 100 < risk) {
        const loss = Math.min(State.labCrew.rep, fastMode ? 6 : 4);
        State.labCrew.rep = Math.max(0, State.labCrew.rep - loss);
        saveState(); updateAllUI(); renderLabScreen();
        return showToast('Провал! Нас заметили дозорные: -' + loss + ' rep');
    }
    const dur = fastMode ? 1800 : getSearchDurationSec();
    State.labCrew.rep += 2;
    State.labCrew.pendingApp = { readyAt: Date.now() + dur * 1000, fast: fastMode };
    saveState(); updateAllUI(); renderLabScreen();
    showToast('Скрытый поиск запущен (' + formatDurationHMS(dur) + ')');
}
