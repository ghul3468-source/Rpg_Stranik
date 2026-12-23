/**
 * HTML-шаблон блока `screen-main` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_main
 */

/** @type {string} Разметка блока `screen-main`. */
export const screen_mainTemplate = `<section id="screen-main" class="screen game-screen">
            <div class="main-content">
                <div class="stats-block">
                    <div class="stat-row">
                        <div class="stat-label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"></path></svg>Энергия</div>
                        <span id="main-energy">50 / 50</span>
                    </div>
                    <div class="progress-bg"><div class="progress-fill" id="main-energy-fill"></div></div>
                    <div class="stat-row" style="margin-top:5px;">
                        <div class="stat-label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg><span id="main-lvl-title">Уровень 1</span></div>
                        <span id="main-xp">0 / 150 XP</span>
                    </div>
                    <div class="progress-bg"><div class="progress-fill" id="main-xp-fill"></div></div>
                    <div id="main-regen-timer" style="font-size:11px;color:var(--text-muted);margin-top:4px;"></div>
                </div>
                <div class="core-container" onclick="clickCore(event)"><div class="core-graphic"></div></div>
                
                <div class="action-cards-row">
                    <div class="shop-card" onclick="openMapScreen()">
                        <div class="shop-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"></polygon><line x1="8" y1="2" x2="8" y2="18"></line><line x1="16" y1="6" x2="16" y2="22"></line></svg></div>
                        <div class="shop-info"><p>Карта</p><p>Экспедиции</p></div>
                    </div>
                    <div class="shop-card" onclick="openLabScreen()"><div class="shop-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6"></path><path d="M10 3v6l-4 8a2 2 0 0 0 1.8 3h8.4a2 2 0 0 0 1.8-3l-4-8V3"></path></svg></div><div class="shop-info"><p>Лаборатория</p><p id="lab-card-sub">С 5 уровня</p></div></div>
                </div>
                <div id="garden-widget" style="width:100%;"></div>
            </div>
        </section>`;
