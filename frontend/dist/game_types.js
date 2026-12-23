/**
 * ============================================================================
 * ТИПИЗАЦИЯ ИГРОВОГО СОСТОЯНИЯ И API НА TYPESCRIPT (frontend/ts/game_types.ts)
 * ============================================================================
 * Описывает строгие контракты данных игрока, снаряжения, формул наград
 * и ответов сервера для защиты от ошибок типов (например, undefined + 1 = NaN).
 * ============================================================================
 */
export class TypedApiClient {
    constructor(baseUrl = '') {
        this.baseUrl = baseUrl;
    }
    async post(endpoint, body) {
        const token = localStorage.getItem('rpg_auth_token') || '';
        const res = await fetch(this.baseUrl + endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { 'X-Auth-Token': token } : {})
            },
            body: JSON.stringify(body)
        });
        const json = (await res.json());
        if (!res.ok) {
            throw new Error(json.error || `HTTP Error ${res.status}`);
        }
        return json;
    }
}
//# sourceMappingURL=game_types.js.map