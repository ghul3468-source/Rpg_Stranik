/**
 * Утилиты безопасного экранирования строк перед вставкой в HTML-шаблоны.
 * @module esm/sanitize
 */

const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

/**
 * Экранирует спецсимволы HTML в произвольной строке.
 * @param {unknown} value Исходное значение.
 * @returns {string} Безопасная строка для вставки в разметку.
 */
export function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}
