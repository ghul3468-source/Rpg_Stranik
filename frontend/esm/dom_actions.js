/**
 * Изолированный реестр действий интерфейса без записи в `window`.
 * @module esm/dom_actions
 */

/** @typedef {(...args: unknown[]) => unknown} ActionCallback */

/** @type {Map<string, ActionCallback>} */
const actionRegistry = new Map();

/**
 * Регистрирует обработчик UI-действия по имени.
 * @param {string} name Уникальное имя действия.
 * @param {ActionCallback} handler Функция-обработчик.
 * @returns {void}
 */
export function registerUiAction(name, handler) {
    actionRegistry.set(name, handler);
}

/**
 * Выполняет зарегистрированное действие, если оно существует.
 * @param {string} name Имя действия.
 * @param {...unknown} args Аргументы вызова.
 * @returns {unknown}
 */
export function dispatchUiAction(name, ...args) {
    const fn = actionRegistry.get(name);
    return fn ? fn(...args) : undefined;
}
