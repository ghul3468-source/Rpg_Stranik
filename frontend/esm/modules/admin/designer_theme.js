/**
 * Панель настроек темы оформления (`theme_config`) для роли `designer`.
 * @module esm/modules/admin/designer_theme
 */
import { escapeHtml } from "../../sanitize.js";

/**
 * Рендерит компактную форму цветов темы без доступа к экономике и предметам.
 * @param {HTMLElement | null} container Целевой контейнер в админке.
 * @param {{ accent?: string, bg?: string, card?: string }} [currentTheme] Текущие цвета.
 * @returns {void}
 */
export function renderDesignerThemePanel(container, currentTheme = {}) {
    if (!container) {
        return;
    }
    const accent = escapeHtml(currentTheme.accent || "#3b82f6");
    const bg = escapeHtml(currentTheme.bg || "#0b1120");
    const card = escapeHtml(currentTheme.card || "#111827");

    container.innerHTML = `
        <div class="designer-theme-box">
            <h4>Оформление интерфейса (theme_config)</h4>
            <label>Акцентный цвет <input type="color" name="accent" value="${accent}"></label>
            <label>Фон экрана <input type="color" name="bg" value="${bg}"></label>
            <label>Фон карточек <input type="color" name="card" value="${card}"></label>
        </div>
    `;
}
