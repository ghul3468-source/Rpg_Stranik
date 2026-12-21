/**
 * ============================================================================
 * ЕДИНЫЙ СЕТЕВОЙ КЛИЕНТ API (frontend/core/api_client.js)
 * ============================================================================
 * Централизует все HTTP-запросы к бэкенду (GET/POST), подставляет токен
 * авторизации и единообразно обрабатывает JSON-ответы и сетевые ошибки (DRY).
 * ============================================================================
 */
class ApiClient {
    constructor(baseUrl = '') {
        this.baseUrl = baseUrl;
    }

    getAuthHeaders() {
        const token = localStorage.getItem('rpg_auth_token') || '';
        const headers = { 'Content-Type': 'application/json' };
        if (token) headers['X-Auth-Token'] = token;
        return headers;
    }

    /**
     * Выполняет универсальный запрос к API.
     * @param {string} endpoint - Путь эндпоинта (например, '/api/save')
     * @param {object} options - Параметры fetch (method, body и т.д.)
     * @returns {Promise<object>} Распарсенный JSON-ответ сервера
     */
    async request(endpoint, options = {}) {
        const config = {
            method: options.method || 'GET',
            credentials: 'same-origin',
            headers: { ...this.getAuthHeaders(), ...(options.headers || {}) }
        };
        if (options.body !== undefined) {
            config.body = typeof options.body === 'string'
                ? options.body
                : JSON.stringify(options.body);
        }

        const response = await fetch(this.baseUrl + endpoint, config);
        const data = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(data.error || ('Ошибка сервера: ' + response.status));
        }
        return data;
    }

    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    }

    post(endpoint, payload = {}) {
        return this.request(endpoint, { method: 'POST', body: payload });
    }
}

window.apiClient = new ApiClient();
