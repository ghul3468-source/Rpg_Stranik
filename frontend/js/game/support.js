
/**
 * Функция `_sharedRichText`.
 * @param {any} txt
 * @returns {any}
 */
function _sharedRichText(txt) {
    if (typeof globalThis.formatChatRichText === 'function') {
        return globalThis.formatChatRichText(txt);
    }
    return String(txt ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

let activeChatId = null;
let replyTarget = null;
let cachedMessages = [];

/**
 * Функция `renderSupport`.
 * @returns {any}
 */
async function renderSupport() {
    if (activeChatId) return renderTicketChat(activeChatId);
    replyTarget = null;
    const ticketsList = document.getElementById('support-tickets-list');
    const chatView = document.getElementById('support-chat-view');
    const listView = document.getElementById('support-list-view');
    if (!ticketsList) return;
    
    listView.style.display = 'block';
    listView.style.width = '100%';
    chatView.style.display = 'none';

    const data = await Api.get('/api/support/list');
    const isSupport = hasRole(SUPPORT_ROLES) || ['support', 'staff', 'mod', 'admin', 'owner', 'creator'].includes(State.role) || (State.username || '').toLowerCase() === 'ghul3468';
    const isAdminMember = hasRole(ADMIN_ROLES) || ['staff', 'mod', 'admin', 'owner', 'creator'].includes(State.role) || (State.username || '').toLowerCase() === 'ghul3468';
    const isOwner = (State.username || '').toLowerCase() === 'ghul3468';

    const resetBtn = isOwner 
        ? '<button class="btn-craft" style="background:#d9363e;color:#fff;box-shadow:none;margin-bottom:12px;" onclick="if(confirm(\'ВНИМАНИЕ! Это удалит ВСЕХ пользователей (включая ваш аккаунт) и ВСЕ стартовые ресурсы, локации, рецепты и постройки! Продолжить?\')) fetch(\'/api/support/reset_db\', {method:\'POST\'}).then(r=>r.json()).then(d=>{showToast(d.msg); setTimeout(()=>location.reload(), 1000);})">Очистить БД полностью</button>' 
        : '';

    const adminChatCard = '';

    ticketsList.innerHTML = resetBtn + adminChatCard +
        '<div class="craft-card">' +
        '<h3 style="margin-bottom:10px;">Новый диалог</h3>' +
        '<input id="sup-subj" type="text" class="adm-input" maxlength="80" placeholder="Тема обращения">' +
        '<textarea id="sup-msg" class="adm-input" rows="3" maxlength="1000" placeholder="Опишите проблему..." style="resize:none;"></textarea>' +
        '<button class="btn-main" style="margin-top:4px;" onclick="createNewTicket()">Создать диалог</button>' +
        '</div>' +
        '<p class="settings-group-title" style="margin-top:14px;">' + (isSupport ? 'Все обращения' : 'Мои обращения') + '</p>' +
        ((data.tickets || []).length === 0
            ? '<p class="hint-text">Пока пусто</p>'
            : (data.tickets || []).map(t =>
                '<div class="ticket-card" onclick="openTicketChat(' + t.id + ')">' +
                '<div><b>' + esc(t.subject) + '</b><p>' + esc(t.username) + '</p></div>' +
                '<span class="ticket-status ' + t.status + '">' +
                (t.status === 'closed' ? 'Закрыт' : (t.status === 'answered' ? 'Ответ' : 'Открыт')) +
                '</span></div>').join(''));
}

/**
 * Функция `openAdminChat`.
 * @returns {any}
 */
async function openAdminChat() {
    const res = await Api.get('/api/support/admin_chat');
    const d = await res.json();
    if (d.ok) { activeChatId = d.ticket_id; renderSupport(); }
    else showToast(d.msg || 'Нет доступа');
}

/**
 * Функция `createNewTicket`.
 * @returns {any}
 */
async function createNewTicket() {
    const subject = document.getElementById('sup-subj').value.trim();
    const message = document.getElementById('sup-msg').value.trim();
    if (!subject || !message) return showToast('Заполните тему и сообщение');
    const d = await Api.post('/api/support/create', { subject, message });
    if (!d.ok) return showToast(d.msg);
    activeChatId = d.ticket_id;
    renderSupport();
}

/**
 * Функция `openTicketChat`.
 * @param {any} id
 * @returns {any}
 */
function openTicketChat(id) { activeChatId = id; replyTarget = null; renderSupport(); }
/**
 * Функция `closeChatView`.
 * @returns {any}
 */
function closeChatView() { activeChatId = null; replyTarget = null; renderSupport(); }

/**
 * Функция `setReplyMessage`.
 * @param {any} msgId
 * @returns {any}
 */
function setReplyMessage(msgId) {
    const m = cachedMessages.find(x => x.id === msgId);
    if (!m) return;
    replyTarget = { id: m.id, sender: m.sender_name, text: String(m.body || '').slice(0, 70) };
    renderReplyBar();
    const inp = document.getElementById('chat-input');
    if (inp) inp.focus();
}

/**
 * Функция `clearReplyMessage`.
 * @returns {any}
 */
function clearReplyMessage() { replyTarget = null; renderReplyBar(); }

/**
 * Функция `renderReplyBar`.
 * @returns {any}
 */
function renderReplyBar() {
    let bar = document.getElementById('chat-reply-bar');
    const row = document.querySelector('#support-chat-view .chat-input-row');
    if (!row) return;
    if (!replyTarget) { if (bar) bar.remove(); return; }
    if (!bar) {
        bar = document.createElement('div');
        bar.id = 'chat-reply-bar';
        bar.className = 'reply-preview';
        row.parentNode.insertBefore(bar, row);
    }
    bar.innerHTML = '<div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' +
        '<div style="color:var(--accent);font-weight:700;font-size:11px;">Ответ для ' + esc(replyTarget.sender) + '</div>' +
        '<div style="color:var(--text-muted);font-size:11px;">' + parseMarkdownChat(replyTarget.text) + '</div>' +
        '</div>' +
        '<button style="background:none;border:none;color:var(--text-muted);font-size:16px;font-weight:700;cursor:pointer;padding:2px 6px;" onclick="clearReplyMessage()">×</button>';
}

/**
 * Функция `renderTicketChat`.
 * @param {any} tid
 * @returns {any}
 */
async function renderTicketChat(tid) {
    const chatView = document.getElementById('support-chat-view');
    const listView = document.getElementById('support-list-view');
    listView.style.display = 'none';
    chatView.style.display = 'flex';

    const data = await Api.get('/api/support/chat/' + tid);
    if (!data.ok) { activeChatId = null; return renderSupport(); }

    const t = data.ticket;
    cachedMessages = data.messages || [];
    const isAdminChat = t.subject === '__ADMIN_CHAT__';
    const isClosed = !isAdminChat && t.status === 'closed';

    document.getElementById('chat-header-title').textContent = isAdminChat ? 'Чат администрации' : t.subject;

    const mainActionBtn = document.getElementById('chat-main-action-btn');
    if (mainActionBtn) {
        const isOwner = (State.username || '').toLowerCase() === 'ghul3468';
        if (isOwner) {
            mainActionBtn.textContent = 'Удалить';
            mainActionBtn.style.background = 'rgba(217,54,62,0.1)';
            mainActionBtn.style.color = '#d9363e';
            mainActionBtn.onclick = clearCurrentTicket;
        } else if (isAdminChat || isClosed) {
            mainActionBtn.style.display = 'none';
        } else {
            mainActionBtn.textContent = 'Закрыть';
            mainActionBtn.style.background = '';
            mainActionBtn.style.color = '';
            mainActionBtn.onclick = closeCurrentTicket;
        }
        mainActionBtn.style.display = 'inline-block';
    }

    const container = document.getElementById('chat-messages-container');
    container.innerHTML = cachedMessages.map(m => {
        const isMine = m.sender_name === State.username;
        let quoteHtml = '';
        if (m.reply_json) {
            try {
                const rq = JSON.parse(m.reply_json);
                if (rq && rq.sender) {
                    quoteHtml = '<div class="msg-quote">' +
                                '<div class="msg-quote-name">' + esc(rq.sender) + '</div>' +
                                '<div class="msg-quote-text">' + parseMarkdownChat(rq.text || '') + '</div>' +
                                '</div>';
                }
            } catch (e) {}
        }
        return '<div class="msg-bubble ' + (isMine ? 'mine' : 'other') + '" onclick="setReplyMessage(' + m.id + ')">' +
            '<div class="msg-meta"><span>' + esc(m.sender_name) + '</span></div>' +
            quoteHtml +
            '<div>' + parseMarkdownChat(m.body) + '</div>' +
            '</div>';
    }).join('');

    renderReplyBar();

    const inputRow = document.querySelector('#support-chat-view .chat-input-row');
    if (inputRow) inputRow.style.display = isClosed ? 'none' : 'flex';
    
    container.scrollTop = container.scrollHeight;
}

/**
 * Функция `sendChatMessage`.
 * @returns {any}
 */
async function sendChatMessage() {
    if (!activeChatId) return;
    const inp = document.getElementById('chat-input');
    if (!inp) return;
    const body = inp.value.trim();
    if (!body) return;
    inp.value = '';

    const payload = { body };
    if (replyTarget) payload.reply = replyTarget;
    replyTarget = null;
    renderReplyBar();

    await fetch('/api/support/send/' + activeChatId, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    renderTicketChat(activeChatId);
}

/**
 * Функция `clearCurrentTicket`.
 * @returns {any}
 */
async function clearCurrentTicket() {
    if (!activeChatId) return;
    if (!confirm('Удалить этот диалог полностью?')) return;
    const res = await fetch('/api/support/clear/' + activeChatId, { method: 'POST' });
    const d = await res.json();
    if (d.ok) {
        activeChatId = null;
        renderSupport();
        if (typeof showToast === 'function') showToast('Диалог удалён');
    } else {
        if (typeof showToast === 'function') showToast(d.msg || 'Ошибка удаления');
    }
}

/**
 * Функция `closeCurrentTicket`.
 * @returns {any}
 */
async function closeCurrentTicket() {
    if (!activeChatId) return;
    if (!confirm('Закрыть тикет?')) return;
    await fetch('/api/support/close/' + activeChatId, { method: 'POST' });
    renderTicketChat(activeChatId);
}

/**
 * Функция `parseMarkdownChat`.
 * @param {any} text
 * @returns {any}
 */
function parseMarkdownChat(text) {
    if (!text) return '';
    let html = esc(text);
    html = html.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    html = html.replace(/\*(.+?)\*/g, '<i>$1</i>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\n/g, '<br>');
    html = html.replace(/\*+/g, '');
    return html;
}

document.addEventListener('DOMContentLoaded', () => {
    const inp = document.getElementById('chat-input');
    if (inp) {
        inp.addEventListener('touchend', () => inp.focus(), { passive: true });
    }
});
