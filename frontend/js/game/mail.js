let mailCurrentTab = 'inbox';

/**
 * Функция `switchMailTab`.
 * @param {any} tab
 * @returns {any}
 */
function switchMailTab(tab) {
    mailCurrentTab = tab;
    renderMail();
}

/**
 * Функция `formatMailBody`.
 * @param {any} text
 * @returns {any}
 */
function formatMailBody(text) {
    if (!text) return '';
    let h = esc(text);
    h = h.replace(/^### (.+)$/gm, '<b style="font-size:14px;">$1</b>');
    h = h.replace(/^## (.+)$/gm, '<b style="font-size:15px;">$1</b>');
    h = h.replace(/^# (.+)$/gm, '<b style="font-size:16px;">$1</b>');
    h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
    h = h.replace(/\*(.+?)\*/g, '<i>$1</i>');
    h = h.replace(/^- (.+)$/gm, '• $1');
    return h.replace(/\n/g, '<br>');
}

/**
 * Функция `renderMail`.
 * @returns {any}
 */
function renderMail() {
    const box = document.getElementById('mail-list');
    if (!box) return;

    const allMails = State.mails || [];
    const inbox = allMails.filter(m => !m.claimed);
    const archive = allMails.filter(m => m.claimed);

    const tabsHtml =
        '<div class="tabs" style="margin-bottom:12px;">' +
            '<div class="tab ' + (mailCurrentTab === 'inbox' ? 'active' : '') + '" onclick="switchMailTab(\'inbox\')">Входящие (' + inbox.length + ')</div>' +
            '<div class="tab ' + (mailCurrentTab === 'archive' ? 'active' : '') + '" onclick="switchMailTab(\'archive\')">Архив (' + archive.length + ')</div>' +
        '</div>';

    const bulkBtnHtml = (mailCurrentTab === 'inbox' && inbox.length > 0)
        ? '<button type="button" class="btn-main" style="margin:0 0 14px 0;padding:11px;" onclick="claimAllMails()">Забрать всё (' + inbox.length + ')</button>'
        : ((mailCurrentTab === 'archive' && archive.length > 0)
            ? '<button type="button" class="btn-main" style="margin:0 0 14px 0;padding:11px;background:#d9363e;box-shadow:none;" onclick="clearMailArchive()">Очистить архив (' + archive.length + ')</button>'
            : '');

    const list = mailCurrentTab === 'archive' ? archive : inbox;
    if (list.length === 0) {
        box.innerHTML = tabsHtml + '<p class="hint-text">' + (mailCurrentTab === 'archive' ? 'Архив пуст' : 'Новых писем нет') + '</p>';
        return;
    }

    const cardsHtml = list.map(m => {
        const p = m.items || {};
        let desc = [];
        if (m.coins) desc.push('Монеты: +' + m.coins);
        if (m.gems) desc.push('Гемы: +' + m.gems);
        if (m.levels) desc.push('Уровни: +' + m.levels);
        if (m.points) desc.push('Очки: +' + m.points);
        for (const [iid, cnt] of Object.entries(p)) {
            if (cnt > 0) desc.push(((ITEMS[iid] && ITEMS[iid].name) || iid) + ' x' + cnt);
        }
        const bodyHtml = m.body
            ? '<div style="font-size:13px;line-height:1.45;margin:8px 0 10px;color:var(--text-main);">' + formatMailBody(m.body) + '</div>'
            : '';
        const actionHtml = m.claimed
            ? '<span style="font-size:11px;color:var(--text-muted);font-weight:600;">Получено · В архиве</span>'
            : '<button type="button" class="btn-craft active" style="width:auto;padding:8px 16px;" onclick="claimMail(' + m.id + ')">Забрать</button>';

        return '<div class="mail-card" style="' + (m.claimed ? 'opacity:0.82;' : '') + '">' +
            '<h4>' + esc(m.title) + '</h4>' +
            '<div class="meta">От: ' + esc(m.sender) + '</div>' +
            bodyHtml +
            '<div class="payload">' + (desc.length ? desc.join(' · ') : 'Без вложений') + '</div>' +
            actionHtml +
            '</div>';
    }).join('');

    box.innerHTML = tabsHtml + bulkBtnHtml + cardsHtml;
}

/**
 * Функция `applyMailPayload`.
 * @param {any} p
 * @returns {any}
 */
function applyMailPayload(p) {
    if (!p) return;
    if (p.coins) State.user.coins += p.coins;
    if (p.gems) State.user.gems = (State.user.gems || 0) + p.gems;
    if (p.levels) {
        State.user.level += p.levels;
        State.user.xpThreshold = Math.floor(150 * Math.pow(1.65, State.user.level - 1));
        State.user.freePoints += p.levels * 3;
        if (typeof syncQuestsWithLevel === 'function') syncQuestsWithLevel();
    }
    if (p.points) State.user.freePoints += p.points;
    if (p.items) {
        for (const [iid, cnt] of Object.entries(p.items)) {
            if (cnt > 0) addItem(iid, cnt);
        }
    }
}

/**
 * Функция `claimMail`.
 * @param {any} mid
 * @returns {any}
 */
async function claimMail(mid) {
    const res = await fetch('/api/mail/claim/' + mid, { method: 'POST', credentials: 'same-origin' });
    const d = await res.json();
    const target = (State.mails || []).find(x => x.id === mid);

    if (!d.ok) {
        if (target) target.claimed = true;
        updateAllUI();
        renderMail();
        return showToast(d.msg || 'Письмо уже в архиве');
    }

    applyMailPayload(d.payload);
    if (target) target.claimed = true;
    saveState();
    updateAllUI();
    renderMail();
    showToast('Награда получена и перенесена в архив');
}

/**
 * Функция `claimAllMails`.
 * @returns {any}
 */
async function claimAllMails() {
    const inbox = (State.mails || []).filter(m => !m.claimed);
    if (!inbox.length) return;
    let claimedCount = 0;
    for (const m of inbox) {
        const res = await fetch('/api/mail/claim/' + m.id, { method: 'POST', credentials: 'same-origin' });
        const d = await res.json();
        if (d.ok) {
            applyMailPayload(d.payload);
            claimedCount += 1;
        }
        m.claimed = true;
    }
    saveState();
    updateAllUI();
    renderMail();
    showToast('Забрано писем: ' + claimedCount);
}

/**
 * Функция `clearMailArchive`.
 * @returns {any}
 */
async function clearMailArchive() {
    if (!confirm('Удалить все прочитанные письма из архива?')) return;
    const res = await fetch('/api/mail/clear_archive', { method: 'POST', credentials: 'same-origin' });
    const d = await res.json();
    if (d.ok) {
        State.mails = (State.mails || []).filter(m => !m.claimed);
        updateAllUI();
        renderMail();
        showToast('Архив очищен');
    }
}
