/**
 * Фильтрация вкладок «Центра управления» по ролям оператора.
 * @module js/admin/role_tab_guard
 */
(function initAdminRoleTabGuard() {
    const ALL_ADMIN_ROLES = ["staff", "mod", "economist", "designer", "granter", "support"];
    const TAB_RULES = [
        { match: "мой профиль", roles: ["staff", "granter"] },
        { match: "почта", roles: ["staff", "mod", "economist", "support"] },
        { match: "квесты", roles: ["staff", "mod", "support"] },
        { match: "редактор", roles: ["staff", "economist"] },
        { match: "id", roles: ["staff", "economist"] },
        { match: "люди", roles: ALL_ADMIN_ROLES },
        { match: "чат", roles: ALL_ADMIN_ROLES },
        { match: "чаты", roles: ALL_ADMIN_ROLES },
    ];
    const BADGE_MAP = [
        ["дизайнер", "designer"],
        ["granter", "granter"],
        ["выдача себе", "granter"],
        ["экономист", "economist"],
        ["модератор", "mod"],
        ["поддержка", "support"],
        ["staff", "staff"],
        ["владелец", "staff"],
    ];

    /**
     * Функция `getCurrentRoles`.
     * @param {any} adminRoot
     * @returns {any}
     */
    function getCurrentRoles(adminRoot) {
        const found = new Set();
        const raw =
            (globalThis.State && globalThis.State.role) ||
            (globalThis.ME && globalThis.ME.role) ||
            "";
        String(raw)
            .split(",")
            .map((r) => r.trim().toLowerCase())
            .filter(Boolean)
            .forEach((r) => found.add(r));

        if (found.size === 0 && adminRoot) {
            const headerText = (adminRoot.innerText || "").slice(0, 400).toLowerCase();
            for (const [needle, code] of BADGE_MAP) {
                if (headerText.includes(needle)) {
                    found.add(code);
                }
            }
        }
        return Array.from(found);
    }

    /**
     * Функция `applyTabVisibility`.
     * @returns {any}
     */
    function applyTabVisibility() {
        const adminRoot = document.getElementById("screen-admin");
        if (!adminRoot) {
            return;
        }
        const roles = getCurrentRoles(adminRoot);
        if (!roles.length) {
            return;
        }

        const items = Array.from(
            adminRoot.querySelectorAll("button, [role='tab'], a, li, span, div")
        ).filter((el) => {
            if (el.children.length > 0 || el.closest("#staff-messenger-panel")) {
                return false;
            }
            const t = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            return TAB_RULES.some((r) => t === r.match);
        });

        let activeHidden = false;
        let firstVisible = null;

        for (const el of items) {
            const label = (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
            const rule = TAB_RULES.find((r) => label === r.match);
            if (!rule) {
                continue;
            }
            const allowed = roles.some((r) => rule.roles.includes(r));
            const target = el.closest("button, [role='tab']") || el;
            target.style.setProperty("display", allowed ? "" : "none", "important");

            if (allowed && !firstVisible) {
                firstVisible = target;
            }
            if (
                !allowed &&
                (target.classList.contains("active") ||
                    target.getAttribute("aria-selected") === "true")
            ) {
                activeHidden = true;
            }
        }

        if (activeHidden && firstVisible) {
            firstVisible.click();
        }
    }

    const observer = new MutationObserver(applyTabVisibility);

    /**
     * Функция `start`.
     * @returns {any}
     */
    function start() {
        applyTabVisibility();
        setInterval(applyTabVisibility, 250);
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();

(function ensureAdminMenuButton() {
    const STAFF = ["staff", "mod", "economist", "designer", "granter", "support"];
    /**
     * Функция `tick`.
     * @returns {any}
     */
    function tick() {
        const raw =
            (globalThis.State && globalThis.State.role) ||
            (globalThis.ME && globalThis.ME.role) ||
            "";
        const roles = String(raw)
            .split(",")
            .map((r) => r.trim().toLowerCase())
            .filter(Boolean);
        if (!roles.some((r) => STAFF.includes(r))) {
            return;
        }
        document.querySelectorAll("[onclick*='openAdmin'], #btn-admin, .btn-admin").forEach((el) => {
            el.style.removeProperty("display");
            el.hidden = false;
        });
    }
    setInterval(tick, 300);
    tick();
})();
