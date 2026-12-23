/**
 * HTML-шаблон блока `screen-settings` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_settings
 */

/** @type {string} Разметка блока `screen-settings`. */
export const screen_settingsTemplate = `<section id="screen-settings" class="screen game-screen">
            <div class="main-content">
                <h2 style="font-size:22px;margin-bottom:15px;width:100%;">Настройки</h2>
                <div class="settings-group-title">Оформление</div>
                <div class="settings-group">
                    <div class="settings-item" onclick="toggleTheme()">
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div class="loc-icon"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg></div>
                            <div class="settings-item-left"><p>Тема оформления</p><span>Переключить светлую / тёмную</span></div>
                        </div>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </div>
                </div>
                <div class="settings-group-title">Данные аккаунта</div>
                <div class="settings-group">
                    <div class="settings-item danger-item" onclick="resetProgress()">
                        <div style="display:flex;align-items:center;gap:12px;">
                            <div class="loc-icon" style="color:#d9363e;background:rgba(217,54,62,0.12);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg></div>
                            <div class="settings-item-left"><p style="color:#d9363e;">Сбросить прогресс</p><span>Обнулить уровень, ресурсы и казармы</span></div>
                        </div>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
                    </div>
                </div>
            </div>
        </section>`;
