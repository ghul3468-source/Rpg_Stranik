/**
 * HTML-шаблон блока `screen-login` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_login
 */

/** @type {string} Разметка блока `screen-login`. */
export const screen_loginTemplate = `<section id="screen-login" class="screen">
            <div class="auth-inner">
                <div class="logo-container">
                    <div class="logo-placeholder"><div class="core-sphere"></div></div>
                    <h1>ЯДРО</h1><p>Твоя сила начинается внутри</p>
                </div>
                <div class="auth-title">С Возвращением</div>
                <div class="input-group">
                    <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    <input type="text" id="login-user" placeholder="Логин">
                </div>
                <div class="input-group">
                    <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    <input type="password" id="login-pass" placeholder="Пароль">
                </div>
                <div id="login-error" class="err-msg"></div>
                <button class="btn-main" onclick="doLogin()">Войти</button>
                <div class="bottom-link" style="margin-top:15px;">Впервые? <span class="text-link" onclick="switchScreen('screen-register')">Создать аккаунт</span></div>
            </div>
        </section>`;
