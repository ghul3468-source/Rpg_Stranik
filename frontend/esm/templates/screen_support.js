/**
 * HTML-шаблон блока `screen-support` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_support
 */

/** @type {string} Разметка блока `screen-support`. */
export const screen_supportTemplate = `<section id="screen-support" class="screen game-screen">
            <div class="main-content">
                <div id="support-list-view">
                    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;width:100%;">
                        <h2 style="font-size:22px;">Поддержка</h2>
                        
                    </div>
                    <div id="support-tickets-list" style="width:100%;display:flex;flex-direction:column;gap:10px;"></div>
                </div>
                <div id="support-chat-view" style="display:none; flex-direction:column; height:100%; width:100%;">
                    <div style="display:flex;align-items:center;gap:10px;padding:10px 20px;border-bottom:1px solid var(--border);background:var(--bg-main);">
                        <button class="back-btn" style="width:32px;height:32px;" onclick="closeChatView()">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 18l-6-6 6-6"/></svg>
                        </button>
                        <div style="flex:1;">
                            <h3 id="chat-header-title" style="font-size:16px;">Чат</h3>
                        </div>
                        <button class="sheet-close" id="chat-main-action-btn" onclick="closeCurrentTicket()">Закрыть</button>
                    </div>
                    <div class="chat-box" id="chat-messages-container" style="flex:1; margin:0; border-radius:0; padding:14px 20px;"></div>
                    <div class="chat-input-row" style="padding:14px 20px; background:var(--bg-main); border-top:1px solid var(--border); width:100%; box-sizing:border-box; margin:0;">
                        <input type="text" id="chat-input" ontouchstart="event.stopPropagation(); this.focus();" onclick="event.stopPropagation(); this.focus();" class="adm-input" style="margin-bottom:0; flex:1; border-radius:20px; padding:12px 16px;" placeholder="Напишите сообщение... (**жирный**, *курсив*, \`код\`)" onkeydown="if(event.key==='Enter') sendChatMessage()">
                        <button class="btn-main" style="width:auto; margin:0; padding:0 18px; height:46px; border-radius:20px;" onclick="sendChatMessage()">></button>
                    </div>
        </section>`;
