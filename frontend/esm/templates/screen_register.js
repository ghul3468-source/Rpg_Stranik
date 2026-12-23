/**
 * HTML-шаблон блока `screen-register` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_register
 */

/** @type {string} Разметка блока `screen-register`. */
export const screen_registerTemplate = `<section id="screen-register" class="screen active">
            <div class="auth-inner">
                <div class="logo-container">
                    <div class="logo-placeholder"><div class="core-sphere"></div></div>
                    <h1>ЯДРО</h1><p>Твоя сила начинается внутри</p>
                </div>
                <div class="auth-title">Добро Пожаловать</div>
                <div class="input-group">
                    <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
                    <input type="text" id="reg-login" placeholder="Логин (2-24)">
                </div>
                <div class="input-group">
                    <svg class="input-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    <input type="password" id="reg-pass" placeholder="Пароль (от 4)">
                </div>
                <div class="checkbox-group"><input type="checkbox" id="agree1"><label for="agree1">Согласие на обработку данных</label></div>
                <div class="checkbox-group"><input type="checkbox" id="agree2"><label for="agree2">Согласие на передачу данных</label></div>
                <div id="reg-error" class="err-msg"></div>
                <button class="btn-main" id="btn-register" onclick="doRegister()" disabled>Зарегистрировать</button>
                <div class="bottom-link" style="margin-top:15px;">Уже есть? <span class="text-link" onclick="switchScreen('screen-login')">Войти</span></div>
            </div>
        </section>`;
