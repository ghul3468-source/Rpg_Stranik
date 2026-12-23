/**
 * Типизированный реестр обработчиков интерфейса без привязки к `window`.
 * @module ts/dom_bindings
 */
const handlers = new Map();
export function registerAction(name, handler) {
    handlers.set(name, handler);
}
export function invokeAction(name, ...args) {
    const fn = handlers.get(name);
    return fn ? fn(...args) : undefined;
}
//# sourceMappingURL=dom_bindings.js.map