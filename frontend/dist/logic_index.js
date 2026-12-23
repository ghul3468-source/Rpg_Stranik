import { getLogicModule } from "./logic_contracts";
/**
 * Собирает доступные модули игровой логики в единый типизированный объект.
 */
export function collectGameLogic() {
    return {
        EquipmentLogic: getLogicModule("EquipmentLogic"),
        GameMath: getLogicModule("GameMath"),
        ProgressionLogic: getLogicModule("ProgressionLogic"),
        ReforgeLogic: getLogicModule("ReforgeLogic"),
        WorldLogic: getLogicModule("WorldLogic"),
    };
}
//# sourceMappingURL=logic_index.js.map