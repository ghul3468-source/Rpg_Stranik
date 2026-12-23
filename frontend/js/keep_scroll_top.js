(() => {
    const BOTTOM_THRESHOLD = 80;
    const saved = new WeakMap();
    const desc = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop");
    if (!desc || !desc.set || !desc.get) return;

    /**
     * Функция `isChatFeed`.
     * @param {any} el
     * @returns {any}
     */
    function isChatFeed(el) {
        if (!el || el.nodeType !== 1) return false;
        const id = (el.id || "").toLowerCase();
        const cls = typeof el.className === "string" ? el.className.toLowerCase() : "";
        return (
            id === "chat-messages-container" ||
            id.includes("messages") ||
            cls.includes("chat-messages") ||
            cls.includes("messages-list")
        );
    }

    document.addEventListener(
        "scroll",
        (e) => {
            const el = e.target;
            if (!isChatFeed(el)) return;
            const cur = desc.get.call(el);
            const distFromBottom = el.scrollHeight - cur - el.clientHeight;
            saved.set(el, {
                atBottom: distFromBottom <= BOTTOM_THRESHOLD,
                fromBottom: el.scrollHeight - cur,
                until: Date.now() + 800,
            });
        },
        true
    );

    Object.defineProperty(Element.prototype, "scrollTop", {
        configurable: true,
        get() {
            return desc.get.call(this);
        },
        set(val) {
            if (isChatFeed(this)) {
                const st = saved.get(this);
                const tryingJumpBottom = val >= this.scrollHeight - this.clientHeight - 20;
                if (st && !st.atBottom && tryingJumpBottom) {
                    const target = Math.max(0, this.scrollHeight - st.fromBottom);
                    desc.set.call(this, target);
                    return;
                }
            }
            desc.set.call(this, val);
        },
    });
})();
