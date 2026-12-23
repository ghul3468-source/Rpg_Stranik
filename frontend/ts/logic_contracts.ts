/** Базовый контракт модуля игровой логики с произвольными методами расчёта. */
export type LogicModule = Record<string, (...args: any[]) => any>;

/** Типизированный реестр ключевых модулей, доступных в приложении. */
export interface GameLogicRegistry {
    EquipmentLogic: LogicModule;
    GameMath: LogicModule;
    ProgressionLogic: LogicModule;
    ReforgeLogic: LogicModule;
    WorldLogic: LogicModule;
}

/**
 * Возвращает глобально инициализированный модуль логики по имени.
 * @param name Ключ модуля в `GameLogicRegistry`.
 */
export function getLogicModule<K extends keyof GameLogicRegistry>(
    name: K
): GameLogicRegistry[K] | undefined {
    return (globalThis as unknown as Partial<GameLogicRegistry>)[name];
}
