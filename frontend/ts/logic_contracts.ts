/**
 * Строгие TypeScript-контракты расчётных модулей (`js/logic/*`).
 * @module ts/logic_contracts
 */
import type { ItemTag, PlayerEquipment, PlayerStats, UserState } from "./game_types.js";

/** Результат расчёта награды за клик или действие. */
export interface ActionReward {
    xp: number;
    coins: number;
    energyCost: number;
    bonusItems?: Record<string, number>;
}

/** Параметры проверки экипировки предмета. */
export interface EquipmentCheckInput {
    itemId: string;
    tag: ItemTag;
    playerLevel: number;
    equipment: PlayerEquipment;
}

/** Результат перековки снаряжения. */
export interface ReforgeOutcome {
    success: boolean;
    itemId: string;
    deltaStats: Partial<PlayerStats>;
}

/** Контракт чистых расчётных функций прогрессии. */
export interface ProgressionCalculator {
    getXpThreshold(level: number): number;
    canLevelUp(state: Pick<UserState, "xp" | "xpThreshold">): boolean;
}
