/**
 * Подмодуль `quests/api` (выделен без изменения `quests.js`).
 * @module esm/modules/quests/api
 */

/**
 * Функция `syncQuestsWithLevel` (слой `api`).
 * @returns {import("../../../ts/screen_contracts.js").QuestContract | unknown}
 */
export function syncQuestsWithLevel() {
    ensureRankState();
    checkTimedQuests();
    const pIdx = getRankIndex(State.user.rank || (typeof getLowestGameRank === 'function' ? getLowestGameRank() : 'F'));
    QUESTS_DATA.forEach(qd => {
        const qIdx = getRankIndex(getQuestRank(qd));
        if (pIdx >= qIdx && !State.quests.find(x => x.id === qd.id)) {
            State.quests.push({ id: qd.id, status: 'active', progress: 0 });
        }
    });
}
