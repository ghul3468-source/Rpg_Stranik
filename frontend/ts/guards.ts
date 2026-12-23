/**
 * Runtime type guards для проверки ответов backend API и игровых структур.
 * @module ts/guards
 */
import type { ApiResponse, UserState } from "./game_types.js";
import type { QuestContract } from "./screen_contracts.js";

export function isApiResponse(value: unknown): value is ApiResponse {
    return typeof value === "object" && value !== null;
}

export function isUserState(value: unknown): value is UserState {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value as Record<string, unknown>;
    return typeof rec.id === "number" && typeof rec.username === "string";
}

export function isQuestContract(value: unknown): value is QuestContract {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const rec = value as Record<string, unknown>;
    return (
        typeof rec.id === "string"
        && typeof rec.title === "string"
        && typeof rec.completed === "boolean"
    );
}
