/**
 * Единый мессенджер администрации внутри подвкладки «Чаты»:
 * - Общий форматтер `**жирный**`, `*курсив*`, `код` (с экранированием HTML)
 * - Меню `⋯` на сообщении: Ответить / Закрепить / Удалить (чужие — только Ghul3468)
 * - Плашка закреплённого сообщения под шапкой комнаты
 * @module js/admin/staff_chat
 */
(function initStaffMessenger() {
    let activeRoomId = null;
    let activeRoomTitle = "";
    let activeRoomKind = "general";
    let inRoomView = false;
    let chatsOpen = false;
    let myName = "";
    let openMenuMsgId = null;
    let replyDraft = null;
    let lastMessages = [];
    const selectedGroupIds = new Set();
    let pollTimer = null;

    /**
     * Функция `esc`.
     * @param {any} value
     * @returns {any}
     */
    function esc(value) {
        const map = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };
        return String(value ?? "").replace(/[&<>"']/g, (ch) => map[ch]);
    }

    /**
     * Функция `formatRichText`.
     * @param {any} value
     * @returns {any}
     */
    function formatRichText(value) {
        const safe = esc(value);
        return safe
            .replace(/`([^`\n]+)`/g, '<code style="background:rgba(0,0,0,.28);padding:1px 5px;border-radius:4px;">$1</code>')
            .replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>")
            .replace(/\*([^*\n]+)\*/g, "<i>$1</i>");
    }

    globalThis.formatChatRichText = formatRichText;

    /**
     * Функция `isOwner`.
     * @returns {any}
     */
    function isOwner() {
        return String(myName || "").trim().toLowerCase() === "ghul3468";
    }

    /**
     * Функция `api`.
     * @param {any} url
     * @param {any} opts
     * @returns {any}
     */
    async function api(url, opts = {}) {
        const token =
            localStorage.getItem("rpg_auth_token") ||
            localStorage.getItem("token") ||
            (globalThis.Api && globalThis.Api.token) ||
            "";
        const sep = url.includes("?") ? "&" : "?";
        const finalUrl = token ? `${url}${sep}_tok=${encodeURIComponent(token)}` : url;
        const res = await fetch(finalUrl, {
            credentials: "same-origin",
            method: opts.method || "GET",
            headers: {
                ...(opts.body ? { "Content-Type": "application/json" } : {}),
                ...(token ? { "X-Auth-Token": token } : {}),
            },
            ...(opts.body ? { body: JSON.stringify(opts.body) } : {}),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
            throw new Error(data.error || `HTTP ${res.status}`);
        }
        return data;
    }

    /**
     * Функция `setPlayerCardsHidden`.
     * @param {any} hidden
     * @returns {any}
     */
    function setPlayerCardsHidden(hidden) {
        const panel = document.getElementById("staff-messenger-panel");
        if (!panel || !panel.parentElement) {
            return;
        }
        let sib = panel.nextElementSibling;
        while (sib) {
            if (hidden) {
                if (sib.dataset.scPrevDisplay === undefined) {
                    sib.dataset.scPrevDisplay = sib.style.display || "";
                }
                sib.style.display = "none";
            } else if (sib.dataset.scPrevDisplay !== undefined) {
                sib.style.display = sib.dataset.scPrevDisplay;
                delete sib.dataset.scPrevDisplay;
            }
            sib = sib.nextElementSibling;
        }
    }

    /**
     * Функция `findChatsTab`.
     * @returns {any}
     */
    function findChatsTab() {
        const adminRoot = document.getElementById("screen-admin");
        if (!adminRoot) {
            return null;
        }
        return (
            document.getElementById("adm-subtab-chats") ||
            Array.from(adminRoot.querySelectorAll(".tab, button")).find((el) => {
                if (el.closest("#staff-messenger-panel")) {
                    return false;
                }
                return (el.textContent || "").replace(/\s+/g, " ").trim().toLowerCase() === "чаты";
            })
        );
    }

    /**
     * Функция `ensurePanel`.
     * @returns {any}
     */
    function ensurePanel() {
        const adminRoot = document.getElementById("screen-admin");
        if (!adminRoot) {
            return null;
        }
        let panel = document.getElementById("staff-messenger-panel");
        const tabEl = findChatsTab();
        if (!tabEl || !chatsOpen || adminRoot.offsetParent === null) {
            if (panel) {
                panel.style.display = "none";
            }
            return null;
        }

        const tabBar = tabEl.parentElement;
        if (!panel) {
            panel = document.createElement("div");
            panel.id = "staff-messenger-panel";
            panel.style.cssText = "margin:14px 0;color:#e2e8f0;";
            panel.innerHTML =
                '<div id="sc-list-view" style="display:flex;flex-direction:column;gap:10px;">' +
                '<div id="sc-rooms" style="display:flex;flex-direction:column;gap:8px;"></div>' +
                '<div style="padding:12px;border-radius:14px;border:1px solid rgba(51,65,85,.7);background:rgba(11,18,32,.88);display:flex;flex-direction:column;gap:8px;">' +
                '<div style="display:flex;gap:8px;align-items:center;">' +
                '<select id="sc-dm-select" style="flex:1;background:#070d1a;color:#e2e8f0;border:1px solid rgba(51,65,85,.9);border-radius:10px;padding:7px 10px;"></select>' +
                '<button type="button" id="sc-dm-btn" style="padding:7px 14px;border-radius:10px;border:1px solid rgba(59,130,246,.55);background:rgba(29,78,216,.28);color:#93c5fd;cursor:pointer;">Личка 1-на-1</button>' +
                "</div>" +
                '<div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">' +
                '<input id="sc-group-title" type="text" placeholder="Новая группа..." style="flex:1;min-width:140px;background:#070d1a;color:#e2e8f0;border:1px solid rgba(51,65,85,.9);border-radius:10px;padding:7px 10px;">' +
                '<div id="sc-group-pills" style="display:flex;flex-wrap:wrap;gap:4px;"></div>' +
                '<button type="button" id="sc-group-btn" style="padding:7px 14px;border-radius:10px;border:1px solid rgba(59,130,246,.55);background:rgba(29,78,216,.28);color:#93c5fd;cursor:pointer;">Создать группу</button>' +
                "</div></div></div>" +
                '<div id="sc-room-view" style="display:none;position:fixed;inset:0;z-index:1200;background:#09101f;flex-direction:column;">' +
                '<div style="display:flex;align-items:center;gap:10px;padding:12px 18px;border-bottom:1px solid rgba(51,65,85,.7);background:#0c1528;">' +
                '<button type="button" id="sc-back-btn" style="width:34px;height:34px;border-radius:10px;border:1px solid rgba(51,65,85,.9);background:#070d1a;color:#e2e8f0;font-size:16px;cursor:pointer;">←</button>' +
                '<strong id="sc-room-header" style="flex:1;font-size:15px;">Чат</strong>' +
                '<button type="button" id="sc-leave-btn" style="display:none;padding:6px 12px;border-radius:10px;border:1px solid rgba(239,68,68,.55);background:rgba(127,29,29,.45);color:#fca5a5;cursor:pointer;">Выйти</button>' +
                "</div>" +
                '<div id="sc-pin-bar" style="display:none;align-items:center;justify-content:space-between;gap:8px;padding:7px 18px;border-bottom:1px solid rgba(59,130,246,.35);background:#0f1b33;font-size:12px;color:#bfdbfe;">' +
                '<span id="sc-pin-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
                '<button type="button" id="sc-unpin-btn" style="background:transparent;border:none;color:#93c5fd;cursor:pointer;font-size:14px;">×</button>' +
                "</div>" +
                '<div id="sc-messages" style="flex:1;overflow-y:auto;padding:16px 20px;display:flex;flex-direction:column;gap:10px;"></div>' +
                '<div id="sc-reply-bar" style="display:none;align-items:center;justify-content:space-between;gap:8px;padding:6px 18px;border-top:1px solid rgba(59,130,246,.4);background:#0f1b33;font-size:12px;color:#bfdbfe;">' +
                '<span id="sc-reply-text" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
                '<button type="button" id="sc-reply-cancel" style="background:transparent;border:none;color:#93c5fd;cursor:pointer;font-size:14px;">×</button>' +
                "</div>" +
                '<div style="display:flex;gap:10px;padding:12px 18px;border-top:1px solid rgba(51,65,85,.7);background:#0c1528;">' +
                '<input id="sc-input" type="text" placeholder="Сообщение (**жирный**, *курсив*, `код`)..." style="flex:1;background:#070d1a;color:#e2e8f0;border:1px solid rgba(51,65,85,.9);border-radius:20px;padding:11px 16px;outline:none;">' +
                '<button type="button" id="sc-send" style="padding:0 20px;height:44px;border-radius:20px;border:none;background:#3b82f6;color:#fff;font-weight:700;cursor:pointer;">&gt;</button>' +
                "</div></div>";

            panel.querySelector("#sc-back-btn").addEventListener("click", () => {
                inRoomView = false;
                openMenuMsgId = null;
                replyDraft = null;
                panel.querySelector("#sc-reply-bar").style.display = "none";
                refresh();
            });
            panel.querySelector("#sc-reply-cancel").addEventListener("click", () => {
                replyDraft = null;
                panel.querySelector("#sc-reply-bar").style.display = "none";
            });
            panel.querySelector("#sc-unpin-btn").addEventListener("click", async () => {
                if (!activeRoomId) {
                    return;
                }
                await api(`/api/support/staff-chat/rooms/${activeRoomId}/pin`, {
                    method: "POST",
                    body: { msg_id: null },
                });
                await loadMessages();
            });
            panel.querySelector("#sc-dm-btn").addEventListener("click", async () => {
                const targetId = Number(panel.querySelector("#sc-dm-select").value || 0);
                if (!targetId) {
                    return;
                }
                const res = await api("/api/support/staff-chat/dm", {
                    method: "POST",
                    body: { target_id: targetId },
                });
                activeRoomId = res.room_id;
                inRoomView = true;
                await refresh();
            });
            panel.querySelector("#sc-group-btn").addEventListener("click", async () => {
                const title = panel.querySelector("#sc-group-title").value.trim();
                const memberIds = Array.from(selectedGroupIds);
                if (!title || !memberIds.length) {
                    return;
                }
                const res = await api("/api/support/staff-chat/group", {
                    method: "POST",
                    body: { title, member_ids: memberIds },
                });
                panel.querySelector("#sc-group-title").value = "";
                selectedGroupIds.clear();
                activeRoomId = res.room_id;
                inRoomView = true;
                await refresh();
            });
            panel.querySelector("#sc-leave-btn").addEventListener("click", async () => {
                if (!activeRoomId || activeRoomKind !== "group") {
                    return;
                }
                await api(`/api/support/staff-chat/rooms/${activeRoomId}/leave`, { method: "POST" });
                activeRoomId = null;
                inRoomView = false;
                await refresh();
            });

            /**
             * Функция `sendCurrent`.
             * @returns {any}
             */
            async function sendCurrent() {
                const input = panel.querySelector("#sc-input");
                const body = input.value.trim();
                if (!body || !activeRoomId) {
                    return;
                }
                await api(`/api/support/staff-chat/rooms/${activeRoomId}/messages`, {
                    method: "POST",
                    body: replyDraft ? { body, reply: replyDraft } : { body },
                });
                input.value = "";
                replyDraft = null;
                panel.querySelector("#sc-reply-bar").style.display = "none";
                await loadMessages();
            }

            panel.querySelector("#sc-send").addEventListener("click", sendCurrent);
            panel.querySelector("#sc-input").addEventListener("keydown", (ev) => {
                if (ev.key === "Enter") {
                    sendCurrent();
                }
            });

            panel.querySelector("#sc-messages").addEventListener("click", async (ev) => {
                const moreBtn = ev.target.closest("[data-sc-more]");
                if (moreBtn) {
                    ev.stopPropagation();
                    const id = Number(moreBtn.dataset.scMore);
                    openMenuMsgId = openMenuMsgId === id ? null : id;
                    await loadMessages();
                    return;
                }
                const actBtn = ev.target.closest("[data-sc-act]");
                if (!actBtn) {
                    if (openMenuMsgId !== null) {
                        openMenuMsgId = null;
                        await loadMessages();
                    }
                    return;
                }
                const act = actBtn.dataset.scAct;
                const msgId = Number(actBtn.dataset.scId);
                openMenuMsgId = null;
                if (act === "reply") {
                    const found = lastMessages.find((x) => x.id === msgId);
                    if (found) {
                        replyDraft = { id: found.id, sender_name: found.sender_name, body: found.body.slice(0, 140) };
                        panel.querySelector("#sc-reply-text").textContent = `Ответ ${found.sender_name}: ${replyDraft.body}`;
                        panel.querySelector("#sc-reply-bar").style.display = "flex";
                        panel.querySelector("#sc-input").focus();
                    }
                    await loadMessages();
                } else if (act === "pin" && activeRoomId) {
                    await api(`/api/support/staff-chat/rooms/${activeRoomId}/pin`, {
                        method: "POST",
                        body: { msg_id: msgId },
                    });
                    await loadMessages();
                } else if (act === "del" && activeRoomId) {
                    await api(`/api/support/staff-chat/rooms/${activeRoomId}/messages/${msgId}`, {
                        method: "DELETE",
                    });
                    await loadMessages();
                }
            });
        }

        if (tabBar && tabBar.parentNode && panel.previousElementSibling !== tabBar) {
            tabBar.parentNode.insertBefore(panel, tabBar.nextSibling);
        }
        panel.style.display = "block";
        return panel;
    }

    /**
     * Функция `loadMessages`.
     * @returns {any}
     */
    async function loadMessages() {
        const panel = document.getElementById("staff-messenger-panel");
        if (!panel || !inRoomView || !activeRoomId) {
            return;
        }
        const data = await api(`/api/support/staff-chat/rooms/${activeRoomId}/messages`);
        const pinBar = panel.querySelector("#sc-pin-bar");
        if (data.pinned) {
            panel.querySelector("#sc-pin-text").textContent =
                `Закреплено (${data.pinned.sender_name}): ${data.pinned.body}`;
            pinBar.style.display = "flex";
        } else {
            pinBar.style.display = "none";
        }

        const box = panel.querySelector("#sc-messages");
        const msgs = data.messages || [];
        lastMessages = msgs;
        if (!msgs.length) {
            box.innerHTML = '<div style="opacity:.55;text-align:center;margin-top:24px;">Сообщений пока нет</div>';
            return;
        }
        box.innerHTML = msgs
            .map((m) => {
                const isMine = myName && m.sender_name === myName;
                const canDel = isMine || isOwner();
                const bubbleStyle = isMine
                    ? "align-self:flex-end;background:#3b82f6;color:#fff;border-radius:16px 16px 4px 16px;"
                    : "align-self:flex-start;background:#111c33;color:#e2e8f0;border:1px solid rgba(51,65,85,.75);border-radius:16px 16px 16px 4px;";
                const quoteHtml = m.reply
                    ? `<div style="font-size:11px;padding:4px 8px;margin-bottom:5px;border-left:2px solid ${isMine ? "rgba(255,255,255,.7)" : "#3b82f6"};background:rgba(0,0,0,.22);border-radius:6px;"><b>${esc(m.reply.sender_name)}:</b> ${formatRichText(m.reply.body)}</div>`
                    : "";
                const menuHtml =
                    openMenuMsgId === m.id
                        ? `<div style="position:absolute;top:24px;${isMine ? "right:0;" : "left:0;"}z-index:20;min-width:128px;background:#0c1528;border:1px solid rgba(59,130,246,.45);border-radius:10px;padding:4px;display:flex;flex-direction:column;gap:2px;box-shadow:0 8px 20px rgba(0,0,0,.45);">` +
                          `<button type="button" data-sc-act="reply" data-sc-id="${m.id}" style="text-align:left;padding:6px 9px;border:none;border-radius:7px;background:transparent;color:#e2e8f0;cursor:pointer;font-size:12px;">Ответить</button>` +
                          `` +
                          (canDel
                              ? `<button type="button" data-sc-act="del" data-sc-id="${m.id}" style="text-align:left;padding:6px 9px;border:none;border-radius:7px;background:transparent;color:#fca5a5;cursor:pointer;font-size:12px;">Удалить</button>`
                              : "") +
                          `</div>`
                        : "";
                return (
                    `<div style="position:relative;max-width:76%;padding:9px 13px;font-size:13px;line-height:1.35;${bubbleStyle}">` +
                    `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11px;font-weight:700;opacity:.9;margin-bottom:2px;">` +
                    `<span>${esc(m.sender_name)}</span>` +
                    `<button type="button" data-sc-more="${m.id}" style="background:transparent;border:none;color:inherit;cursor:pointer;font-size:14px;line-height:1;padding:0 2px;">⋯</button>` +
                    `</div>${menuHtml}${quoteHtml}<div>${formatRichText(m.body)}</div></div>`
                );
            })
            .join("");
        box.scrollTop = box.scrollHeight;
    }

    /**
     * Функция `refresh`.
     * @returns {any}
     */
    async function refresh() {
        const panel = ensurePanel();
        if (!panel) {
            return;
        }
        const listView = panel.querySelector("#sc-list-view");
        const roomView = panel.querySelector("#sc-room-view");
        listView.style.display = inRoomView ? "none" : "flex";
        roomView.style.display = inRoomView ? "flex" : "none";

        try {
            const data = await api("/api/support/staff-chat/rooms");
            const rooms = data.rooms || [];
            const allStaff = data.staff || [];
            const me = allStaff.find((s) => s.id === data.me_id);
            myName = me ? me.username : (globalThis.State && globalThis.State.username) || "";

            const others = allStaff.filter((s) => s.id !== data.me_id);
            const currentRoom = rooms.find((r) => r.id === activeRoomId);
            if (!currentRoom && inRoomView) {
                inRoomView = false;
                listView.style.display = "flex";
                roomView.style.display = "none";
            }
            activeRoomKind = currentRoom ? currentRoom.kind : "general";
            activeRoomTitle = currentRoom ? currentRoom.title : "Чат";

            panel.querySelector("#sc-room-header").textContent = activeRoomTitle;
            panel.querySelector("#sc-leave-btn").style.display =
                activeRoomKind === "group" ? "inline-block" : "none";

            const dmSel = panel.querySelector("#sc-dm-select");
            const optsHtml = others
                .map((s) => `<option value="${s.id}">${esc(s.username)}</option>`)
                .join("");
            if (dmSel.dataset.sig !== optsHtml) {
                dmSel.innerHTML = optsHtml;
                dmSel.dataset.sig = optsHtml;
            }

            const pillsBox = panel.querySelector("#sc-group-pills");
            pillsBox.innerHTML = "";
            for (const s of others) {
                const active = selectedGroupIds.has(s.id);
                const pill = document.createElement("button");
                pill.type = "button";
                pill.textContent = s.username;
                pill.style.cssText =
                    `padding:3px 9px;border-radius:999px;font-size:12px;cursor:pointer;` +
                    `border:1px solid ${active ? "#3b82f6" : "rgba(51,65,85,.9)"};` +
                    `background:${active ? "rgba(37,99,235,.35)" : "#070d1a"};color:#e2e8f0;`;
                pill.addEventListener("click", () => {
                    if (selectedGroupIds.has(s.id)) {
                        selectedGroupIds.delete(s.id);
                    } else {
                        selectedGroupIds.add(s.id);
                    }
                    refresh();
                });
                pillsBox.appendChild(pill);
            }

            const roomsEl = panel.querySelector("#sc-rooms");
            roomsEl.innerHTML = "";
            for (const r of rooms) {
                const card = document.createElement("button");
                card.type = "button";
                card.style.cssText =
                    "width:100%;text-align:left;padding:12px 14px;border-radius:14px;cursor:pointer;" +
                    "border:1px solid rgba(59,130,246,.38);background:rgba(11,18,32,.9);" +
                    "color:#f8fafc;display:flex;align-items:center;justify-content:space-between;";
                const badge =
                    r.kind === "general" ? "Общий" : r.kind === "dm" ? "1-на-1" : "Группа";
                const delDmHtml =
                    r.kind === "dm"
                        ? `<span data-sc-del-dm="${r.id}" title="Удалить личку" style="margin-left:8px;padding:1px 7px;border-radius:999px;border:1px solid rgba(239,68,68,.45);color:#fca5a5;font-size:12px;">×</span>`
                        : "";
                card.innerHTML =
                    `<span style="font-weight:600;font-size:14px;">${esc(r.title)}</span>` +
                    `<span style="display:flex;align-items:center;">` +
                    `<span style="font-size:11px;color:#93c5fd;border:1px solid rgba(59,130,246,.45);padding:2px 8px;border-radius:999px;">${badge}</span>` +
                    `${delDmHtml}</span>`;
                card.addEventListener("click", async (ev) => {
                    const delDm = ev.target.closest("[data-sc-del-dm]");
                    if (delDm) {
                        ev.stopPropagation();
                        await api(`/api/support/staff-chat/rooms/${r.id}`, { method: "DELETE" });
                        if (activeRoomId === r.id) {
                            activeRoomId = null;
                            inRoomView = false;
                        }
                        await refresh();
                        return;
                    }
                    activeRoomId = r.id;
                    activeRoomTitle = r.title;
                    activeRoomKind = r.kind;
                    inRoomView = true;
                    await refresh();
                });
                roomsEl.appendChild(card);
            }

            if (inRoomView && openMenuMsgId === null) {
                await loadMessages();
            }
        } catch (err) {
            const roomsEl = panel.querySelector("#sc-rooms");
            if (roomsEl) {
                roomsEl.innerHTML = `<div style="color:#fca5a5;">Ошибка загрузки чатов: ${esc(err.message || err)}</div>`;
            }
        }
    }

    globalThis.openAdminChatsTab = function openAdminChatsTab(el) {
        chatsOpen = true;
        inRoomView = false;
        const bar = el && el.parentElement;
        if (bar) {
            bar.querySelectorAll(".tab, button").forEach((sib) => sib.classList.remove("active"));
        }
        if (el) {
            el.classList.add("active");
        }
        refresh().then(() => setPlayerCardsHidden(true));
    };

    document.addEventListener("click", (ev) => {
        const tab = ev.target.closest(".tab");
        if (!tab) {
            return;
        }
        const label = (tab.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        if (label.startsWith("игроки")) {
            chatsOpen = false;
            inRoomView = false;
            setPlayerCardsHidden(false);
            const panel = document.getElementById("staff-messenger-panel");
            if (panel) {
                panel.style.display = "none";
            }
        }
    });

    if (!pollTimer) {
        pollTimer = setInterval(refresh, 3500);
    }
})();
