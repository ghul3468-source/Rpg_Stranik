/**
 * Строгие TypeScript-контракты игровых экранов (`craft`, `inventory`, `profile`, `quests`, `shop`).
 * @module ts/screen_contracts
 */
import type { HunterRank, ItemTag } from "./game_types.js";

/** Рецепт крафта или перековки. */
export interface CraftRecipe {
    id: string;
    title: string;
    resultItemId: string;
    resultQty: number;
    energyCost: number;
    ingredients: Record<string, number>;
}

/** Позиция предмета в инвентаре игрока. */
export interface InventoryEntry {
    itemId: string;
    qty: number;
    tag: ItemTag;
    equipped?: boolean;
}

/** Сводка профиля и прогресса достижений. */
export interface ProfileSummary {
    username: string;
    level: number;
    rank: HunterRank;
    achievementsCount: number;
}

/** Контракт Гильдии или поручение NPC. */
export interface QuestContract {
    id: string;
    title: string;
    scope: "story" | "daily" | "weekly" | "npc";
    completed: boolean;
}

/** Товар на витрине магазина. */
export interface ShopOffer {
    itemId: string;
    priceCoins?: number;
    priceGems?: number;
    stock?: number;
}
