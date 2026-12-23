/**
 * HTML-шаблон блока `screen-map` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_map
 */

/** @type {string} Разметка блока `screen-map`. */
export const screen_mapTemplate = `<section id="screen-map" class="screen game-screen">
            <div class="main-content">
                <div style="display:flex;align-items:center;gap:12px;width:100%;margin-bottom:16px;">
                    <div class="back-btn" onclick="goToMain()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg></div>
                    <h2 style="font-size:22px;">Карта локаций</h2>
                </div>
                <div id="map-locations-list" style="width:100%;"></div>
            </div>
        </section>`;
