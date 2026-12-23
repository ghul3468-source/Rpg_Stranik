/**
 * Типизированный реестр обработчиков интерфейса без привязки к `window`.
 * @module ts/dom_bindings
 */

export type UiActionHandler = (...args: unknown[]) => unknown;

const handlers = new Map<string, UiActionHandler>();

export function registerAction(name: string, handler: UiActionHandler): void {
    handlers.set(name, handler);
}

export function invokeAction(name: string, ...args: unknown[]): unknown {
    const fn = handlers.get(name);
    return fn ? fn(...args) : undefined;
}
