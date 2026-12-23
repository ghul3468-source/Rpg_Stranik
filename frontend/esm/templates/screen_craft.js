/**
 * HTML-шаблон блока `screen-craft` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_craft
 */

/** @type {string} Разметка блока `screen-craft`. */
export const screen_craftTemplate = `<section id="screen-craft" class="screen game-screen">
            <div class="main-content">
                <h2 style="font-size:22px;margin-bottom:14px;width:100%;">Мастерская</h2>
                <div class="tabs">
                    <div class="tab active" onclick="switchCraftTab('craft',this)">Крафт</div>
                    <div class="tab" onclick="switchCraftTab('forge',this)">Ковка</div>
                </div>
                <div id="tab-craft" class="tab-content active"></div>
                <div id="tab-forge" class="tab-content"></div>
            </div>
        </section>`;
