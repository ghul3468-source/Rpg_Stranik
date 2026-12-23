/**
 * Кнопка-глазик «показать / скрыть пароль» для полей ввода на экранах входа и регистрации.
 * @module js/auth_pw_toggle
 */
(function initPasswordToggles() {
    const EYE_OPEN =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>' +
        '<circle cx="12" cy="12" r="3"></circle>' +
        '</svg>';
    const EYE_CLOSED =
        '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path>' +
        '<path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path>' +
        '<line x1="1" y1="1" x2="23" y2="23"></line>' +
        '</svg>';

    /**
     * Функция `attachToInput`.
     * @param {any} input
     * @returns {any}
     */
    function attachToInput(input) {
        if (!input || input.dataset.pwToggleBound === "1") {
            return;
        }
        input.dataset.pwToggleBound = "1";

        const wrapper = document.createElement("div");
        wrapper.style.position = "relative";
        wrapper.style.display = "flex";
        wrapper.style.alignItems = "center";
        wrapper.style.width = "100%";

        input.parentNode.insertBefore(wrapper, input);
        wrapper.appendChild(input);
        input.style.paddingRight = "40px";
        input.style.width = "100%";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", "Показать пароль");
        btn.title = "Показать / скрыть пароль";
        btn.innerHTML = EYE_OPEN;
        btn.style.position = "absolute";
        btn.style.right = "8px";
        btn.style.top = "50%";
        btn.style.transform = "translateY(-50%)";
        btn.style.background = "transparent";
        btn.style.border = "none";
        btn.style.padding = "4px";
        btn.style.cursor = "pointer";
        btn.style.color = "currentColor";
        btn.style.opacity = "0.75";
        btn.style.display = "inline-flex";
        btn.style.alignItems = "center";
        btn.style.justifyContent = "center";

        btn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            const isHidden = input.type === "password";
            input.type = isHidden ? "text" : "password";
            btn.innerHTML = isHidden ? EYE_CLOSED : EYE_OPEN;
            btn.setAttribute("aria-label", isHidden ? "Скрыть пароль" : "Показать пароль");
            input.focus();
        });

        wrapper.appendChild(btn);
    }

    /**
     * Функция `scan`.
     * @returns {any}
     */
    function scan() {
        document.querySelectorAll('input[type="password"]').forEach(attachToInput);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", scan);
    } else {
        scan();
    }
})();
