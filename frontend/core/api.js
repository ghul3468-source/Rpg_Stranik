/**
 * Обёртки совместимости поверх единого сетевого клиента window.apiClient (core/api_client.js).
 * Устраняет дублирование заголовков авторизации и разбора JSON (принцип DRY).
 */
/**
 * Единый HTTP-клиент для всех сетевых запросов фронтенда (принцип DRY).
 * Унифицирует заголовки Content-Type, токен сессии, сериализацию JSON и обработку ошибок.
 */
const Api = {
    async request(url, options = {}) {
        const tok = localStorage.getItem('rpg_auth_token') || '';
        const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
        if (tok) headers['X-Auth-Token'] = tok;
        const cfg = {
            credentials: 'same-origin',
            ...options,
            headers
        };
        if (cfg.body && typeof cfg.body === 'object') {
            cfg.body = JSON.stringify(cfg.body);
        }
        try {
            const res = await fetch(url, cfg);
            return await res.json();
        } catch (e) {
            console.error('[API Error]', url, e);
            if (typeof showToast === 'function') showToast('Ошибка сети');
            return { ok: false, msg: 'Ошибка сети' };
        }
    },
    get(url) { return this.request(url, { method: 'GET' }); },
    post(url, body = {}) { return this.request(url, { method: 'POST', body }); }
};

(function() {
    const _origFetch = window.fetch.bind(window);
    window.fetch = function(input, init = {}) {
        const url = typeof input === 'string' ? input : (input && input.url) || '';
        if (url.startsWith('/api/')) {
            const tok = localStorage.getItem('rpg_auth_token') || '';
            const headers = new Headers(init.headers || (input && input.headers) || {});
            if (tok && !headers.has('X-Auth-Token')) headers.set('X-Auth-Token', tok);
            init = { credentials: 'same-origin', ...init, headers };
        }
        return _origFetch(input, init);
    };
})();
