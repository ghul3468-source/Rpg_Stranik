import { getLogicModule, type GameLogicRegistry } from "./logic_contracts";

/**
 * Собирает доступные модули игровой логики в единый типизированный объект.
 */
export function collectGameLogic(): Partial<GameLogicRegistry> {
    return {
        EquipmentLogic: getLogicModule("EquipmentLogic"),
        GameMath: getLogicModule("GameMath"),
        ProgressionLogic: getLogicModule("ProgressionLogic"),
        ReforgeLogic: getLogicModule("ReforgeLogic"),
        WorldLogic: getLogicModule("WorldLogic"),
    };
}
