import { addItemEffectRow, addLabRoleDropRow, addLocDropRow, addLootRow, addMailItemRow, addRecReqRow, admAddLabBonus, admApplyMySelfStats, admApplySelfRank, admBan, admDel, admDelObj, admDelRank, admDeleteCrewMember, admHealAllLabCrew, admInstantVolunteer, admPost, admResetAllLabCooldowns, admResetDesign, admSaveDesign, admSaveGemOffer, admSaveItem, admSaveLabRole, admSaveLoc, admSaveNpcQuest, admSaveQuest, admSaveRank, admSaveRec, admSaveRoles, admSendMail, appendDropId, appendReqId, attachSearchToAllItemSelects, checkDuplicateItemId, clearAdminDrafts, clearItemEditor, filterSelectOptionsByQuery, getNpcQuestsMap, loadGemOfferToEditor, loadItemToEditor, loadLabRoleToEditor, loadLocToEditor, loadMyCrewMemberToEdit, loadNpcQuestToEditor, loadQuestToEditor, loadRankToEditor, loadRecToEditor, makeRefRow, onAdminItemTagChange, readLootRows, renderAdmin, renderItemEffectRow, renderLocDropChips, renderLocDropRow, renderRecReqRow, restoreAdminDrafts, saveAdminDrafts, saveMyCrewMemberEdit, switchAdmQuestSubTab, updateQuestDestValue } from "./modules/index.js";
Object.assign(globalThis, { addItemEffectRow, addLabRoleDropRow, addLocDropRow, addLootRow, addMailItemRow, addRecReqRow, admAddLabBonus, admApplyMySelfStats, admApplySelfRank, admBan, admDel, admDelObj, admDelRank, admDeleteCrewMember, admHealAllLabCrew, admInstantVolunteer, admPost, admResetAllLabCooldowns, admResetDesign, admSaveDesign, admSaveGemOffer, admSaveItem, admSaveLabRole, admSaveLoc, admSaveNpcQuest, admSaveQuest, admSaveRank, admSaveRec, admSaveRoles, admSendMail, appendDropId, appendReqId, attachSearchToAllItemSelects, checkDuplicateItemId, clearAdminDrafts, clearItemEditor, filterSelectOptionsByQuery, getNpcQuestsMap, loadGemOfferToEditor, loadItemToEditor, loadLabRoleToEditor, loadLocToEditor, loadMyCrewMemberToEdit, loadNpcQuestToEditor, loadQuestToEditor, loadRankToEditor, loadRecToEditor, makeRefRow, onAdminItemTagChange, readLootRows, renderAdmin, renderItemEffectRow, renderLocDropChips, renderLocDropRow, renderRecReqRow, restoreAdminDrafts, saveAdminDrafts, saveMyCrewMemberEdit, switchAdmQuestSubTab, updateQuestDestValue });

window.ITEM_TAG_PRESETS = [
    { tag: 'РЕС',      label: 'РЕС — Обычный ресурс / материал',           shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'РУДА',     label: 'РУДА — Руда и сплавы (Кузня)',              shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ТРАВА',    label: 'ТРАВА — Растение / ингредиент',             shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'СЕМЯ',     label: 'СЕМЯ — Семена для огорода',                 shop: false, seed: true,  lab: false, garden: 'seed' },
    { tag: 'ЕДА',      label: 'ЕДА — Провизия (восстанавливает энергию)',   shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ЗЕЛЬЕ',    label: 'ЗЕЛЬЕ — Алхимия / зелье',                   shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'МЕД',      label: 'МЕД — Медицина / стимулятор',               shop: true,  seed: false, lab: true,  garden: '' },
    { tag: 'ШЛЕМ',     label: 'ШЛЕМ — Головной убор (Профиль)',            shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'БРОНЯ',    label: 'БРОНЯ — Нагрудник (Профиль)',               shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ШТАНЫ',    label: 'ШТАНЫ — Поножи/Штаны (Профиль)',            shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ОБУВЬ',    label: 'ОБУВЬ — Сапоги/Ботинки (Профиль)',          shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ОРУЖ',     label: 'ОРУЖ — Оружие / инструмент (Рука)',         shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ЩИТ',      label: 'ЩИТ — Вторая рука (Профиль)',               shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'ИНСТР',    label: 'ИНСТР — Рабочий инструмент',                shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'АРТЕФАКТ', label: 'АРТЕФАКТ — Редкий артефакт',                shop: false, seed: false, lab: false, garden: '' },
    { tag: 'ЧЕРТЁЖ',   label: 'ЧЕРТЁЖ — Чертёж / рецепт',                  shop: true,  seed: false, lab: false, garden: '' },
    { tag: 'СУНДУК',   label: 'СУНДУК — Контейнер с лутом',                shop: false, seed: false, lab: false, garden: '' },
    { tag: 'КЛЮЧ',     label: 'КЛЮЧ — Ключ от сундука',                    shop: false, seed: false, lab: false, garden: '' }
];

let admQuestPeriod = 'story';

(function initAdminTouchGuard() {
    let startY = 0;
    let startX = 0;
    let moved = false;

    document.addEventListener('touchstart', e => {
        if (!e.touches || !e.touches[0]) return;
        startY = e.touches[0].clientY;
        startX = e.touches[0].clientX;
        moved = false;
    }, { passive: true });

    document.addEventListener('touchmove', e => {
        if (!e.touches || !e.touches[0]) return;
        if (Math.abs(e.touches[0].clientY - startY) > 8 || Math.abs(e.touches[0].clientX - startX) > 8) {
            moved = true;
        }
    }, { passive: true });

    document.addEventListener('touchend', e => {
        const el = e.target;
        if (moved && el && el.classList && el.classList.contains('adm-input')) {
            e.preventDefault();
            el.blur();
        }
    }, { passive: false });
})();

const ADM_DRAFT_KEY = 'sl_admin_drafts_v1';

document.addEventListener('input', e => {
    if (e.target && e.target.closest && e.target.closest('#screen-admin')) saveAdminDrafts();
});
document.addEventListener('change', e => {
    if (e.target && e.target.closest && e.target.closest('#screen-admin')) saveAdminDrafts();
});

/* GLOBAL_BINDINGS_BRIDGE_START */
if (!Object.prototype.hasOwnProperty.call(globalThis, "admQuestPeriod")) { Object.defineProperty(globalThis, "admQuestPeriod", { configurable: true, get() { return admQuestPeriod; }, set(v) { try { admQuestPeriod = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "ADM_DRAFT_KEY")) { Object.defineProperty(globalThis, "ADM_DRAFT_KEY", { configurable: true, get() { return ADM_DRAFT_KEY; }, set(v) { try { ADM_DRAFT_KEY = v; } catch (_) {} } }); }
/* GLOBAL_BINDINGS_BRIDGE_END */
