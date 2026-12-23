(() => {
    const PREFIX = "__STAFF_GROUP__:";

    /**
     * Функция `cleanSupportList`.
     * @returns {any}
     */
    function cleanSupportList() {
        const root = document.getElementById("screen-support");
        if (!root) return;
        const cards = root.querySelectorAll(".ticket-card, .craft-card");
        for (const card of cards) {
            if (card.textContent && card.textContent.includes(PREFIX)) {
                card.style.display = "none";
            }
        }
    }

    /**
     * Функция `start`.
     * @returns {any}
     */
    function start() {
        cleanSupportList();
        const root = document.getElementById("screen-support");
        if (!root) return;
        new MutationObserver(cleanSupportList).observe(root, {
            childList: true,
            subtree: true,
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
