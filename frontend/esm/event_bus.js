/**
 * Лёгкая шина событий для обмена обновлениями между изолированными ES-модулями.
 * @module esm/event_bus
 */

/** @typedef {(payload?: unknown) => void} EventListener */

/** @type {Map<string, Set<EventListener>>} */
const listeners = new Map();

/**
 * Подписывает обработчик на событие и возвращает функцию отписки.
 * @param {string} eventName Имя события (например, `state:updated` или `mail:claimed`).
 * @param {EventListener} handler Функция-обработчик.
 * @returns {() => void} Функция отписки.
 */
export function onEvent(eventName, handler) {
    let group = listeners.get(eventName);
    if (!group) {
        group = new Set();
        listeners.set(eventName, group);
    }
    group.add(handler);
    return () => {
        group?.delete(handler);
    };
}

/**
 * Рассылает событие всем текущим подписчикам.
 * @param {string} eventName Имя события.
 * @param {unknown} [payload] Данные события.
 * @returns {number} Количество вызванных обработчиков.
 */
export function emitEvent(eventName, payload) {
    const group = listeners.get(eventName);
    if (!group || group.size === 0) {
        return 0;
    }
    for (const handler of group) {
        handler(payload);
    }
    return group.size;
}
