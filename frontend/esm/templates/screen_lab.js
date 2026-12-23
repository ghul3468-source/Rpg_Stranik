/**
 * HTML-шаблон блока `screen-lab` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_lab
 */

/** @type {string} Разметка блока `screen-lab`. */
export const screen_labTemplate = `<section id="screen-lab" class="screen game-screen"><div class="main-content"><div style="display:flex;align-items:center;gap:12px;width:100%;margin-bottom:14px;"><div class="back-btn" onclick="goToMain()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg></div><h2 style="font-size:22px;">Лаборатория</h2></div><div id="lab-screen-body" style="width:100%;" style="width:100%;"></div></div></section>`;
