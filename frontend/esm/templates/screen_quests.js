/**
 * HTML-шаблон блока `screen-quests` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_quests
 */

/** @type {string} Разметка блока `screen-quests`. */
export const screen_questsTemplate = `<section id="screen-quests" class="screen game-screen">
            <div class="main-content">
                <h2 style="font-size:22px;margin-bottom:6px;width:100%;">Квесты</h2>
                <p id="daily-quest-timer" style="font-size:12px;color:var(--accent);font-weight:600;margin-bottom:12px;width:100%;">Ежедневные задания обновятся через: --:--:--</p>
                <div id="quests-main-tabs" class="tabs" style="margin-bottom:12px;width:100%;">
                    <div class="tab active" id="qtab-guild" onclick="switchQuestsMainTab('guild', this)">Квесты Гильдии</div>
                    <div class="tab" id="qtab-npc" onclick="switchQuestsMainTab('npc', this)">Квесты от NPC</div>
                </div>
                <div id="quests-counters-row" style="display:flex;gap:10px;margin-bottom:15px;width:100%;">
                    <span style="font-size:12px;color:var(--text-muted);">Активных: <b id="quest-active-count" style="color:var(--accent);">0</b></span>
                    <span style="font-size:12px;color:var(--text-muted);">Готово: <b id="quest-done-count" style="color:var(--accent);">0</b></span>
                </div>
                <div id="quests-list" style="width:100%;"></div>
            </div>
        </section>`;
