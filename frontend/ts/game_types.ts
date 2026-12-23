/**
 * ============================================================================
 * ТИПИЗАЦИЯ ИГРОВОГО СОСТОЯНИЯ И API НА TYPESCRIPT (frontend/ts/game_types.ts)
 * ============================================================================
 * Описывает строгие контракты данных игрока, снаряжения, формул наград
 * и ответов сервера для защиты от ошибок типов (например, undefined + 1 = NaN).
 * ============================================================================
 */

export type ItemTag = 'ШЛЕМ' | 'БРОНЯ' | 'ШТАНЫ' | 'ОБУВЬ' | 'ИНСТР' | 'ОРУЖ' | 'ЩИТ' | 'АРТЕФАКТ' | 'ЗЕЛЬЕ' | 'РЕСУРС';

export type HunterRank = 'F' | 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface PlayerStats {
    coreClicks: number;
    clicks: number;
    ore: number;
    plants: number;
    crafted: number;
    forged: number;
}

export interface PlayerEquipment {
    helmet: string | null;
    armor: string | null;
    pants: string | null;
    boots: string | null;
    tool: string | null;
    offhand: string | null;
}

export interface UserState {
    id: number;
    username: string;
    level: number;
    xp: number;
    xpThreshold: number;
    energy: number;
    maxEnergy: number;
    coins: number;
    gems: number;
    rank: HunterRank;
    rankPoints: number;
    stats: PlayerStats;
    equipment: PlayerEquipment;
    unlockedAchievements: string[];
}

export interface ApiResponse<T = Record<string, unknown>> {
    ok?: boolean;
    error?: string;
    data?: T;
}

export class TypedApiClient {
    constructor(private readonly baseUrl: string = '') {}

    async post<TResponse = ApiResponse, TBody = Record<string, unknown>>(
        endpoint: string,
        body: TBody
    ): Promise<TResponse> {
        const token = localStorage.getItem('rpg_auth_token') || '';
        const res = await fetch(this.baseUrl + endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'X-Auth-Token': token } : {})
            },
            body: JSON.stringify(body)
        });
        const json = (await res.json()) as TResponse & { error?: string };
        if (!res.ok) {
            throw new Error(json.error || `HTTP Error ${res.status}`);
        }
        return json;
    }
}
