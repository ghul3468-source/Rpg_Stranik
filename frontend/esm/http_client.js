/**
 * Общий HTTP-клиент для ES-подмодулей `api.js` с таймаутом и токеном сессии.
 * @module esm/http_client
 */

/**
 * Выполняет JSON-запрос к backend API с ограничением времени ожидания.
 * @param {string} endpoint Относительный URL (например, `/api/me`).
 * @param {{ method?: string, body?: unknown, timeoutMs?: number }} [options] Параметры запроса.
 * @returns {Promise<import("../ts/game_types.js").ApiResponse>}
 */
export async function requestJson(endpoint, options = {}) {
    const { method = "GET", body, timeoutMs = 10000 } = options;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const token = localStorage.getItem("rpg_auth_token") || "";

    try {
        const res = await fetch(endpoint, {
            method,
            headers: {
                ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
                ...(token ? { "X-Auth-Token": token } : {}),
            },
            ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
            signal: controller.signal,
        });
        const payload = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(payload.error || `HTTP ${res.status}`);
        }
        return payload;
    } finally {
        clearTimeout(timer);
    }
}
