/**
 * HTML-шаблон блока `screen-inventory` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_inventory
 */

/** @type {string} Разметка блока `screen-inventory`. */
export const screen_inventoryTemplate = `<section id="screen-inventory" class="screen game-screen">
            <div class="main-content">
                <div style="display:flex;justify-content:space-between;width:100%;align-items:center;margin-bottom:15px;">
                    <h2 style="font-size:22px;">Инвентарь</h2>
                    
                </div>
                <div id="inventory-slots" style="display:flex; flex-direction:column; gap:10px;"></div>
                <p class="hint-text" id="inventory-empty">Материалы появятся после прогулки или покупки</p>
            </div>
        </section>`;
