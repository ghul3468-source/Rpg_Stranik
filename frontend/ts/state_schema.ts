/**
 * Строгие TypeScript-схемы состояния и ответов API для поэтапной миграции.
 * @module ts/state_schema
 */
import type { HunterRank, ItemTag, PlayerEquipment, PlayerStats, UserState } from "./game_types.js";

export type { HunterRank, ItemTag, PlayerEquipment, PlayerStats, UserState };

/** Описание ресурса или предмета в справочниках `data/*`. */
export interface CatalogItem {
    id: string;
    name: string;
    tag: ItemTag;
    rarity?: string;
    price?: number;
}

/** Срез состояния экрана карты мира. */
export interface MapScreenSnapshot {
    currentLocationId: string;
    unlockedLocations: string[];
    busyUntil: number | null;
}

/** Срез состояния тайной лаборатории. */
export interface LabScreenSnapshot {
    activeTab: "alchemy" | "genetics" | "symbiosis" | "recruits";
    activeSlots: number;
}

/** Проверка минимальной валидности объекта UserState в рантайме. */
export function isValidUserState(value: unknown): value is UserState {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value as Record<string, unknown>;
    return typeof rec.id === "number" && typeof rec.username === "string";
}
