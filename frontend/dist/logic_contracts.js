/**
 * Возвращает глобально инициализированный модуль логики по имени.
 * @param name Ключ модуля в `GameLogicRegistry`.
 */
export function getLogicModule(name) {
    return globalThis[name];
}
//# sourceMappingURL=logic_contracts.js.map