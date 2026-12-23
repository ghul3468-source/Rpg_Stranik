// Автовынос данных из admin.js

/**
 * Конфигурация `ITEM_TAG_PRESETS` (вынесена из admin.js).
 * @type {any}
 */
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
export const ITEM_TAG_PRESETS = window.ITEM_TAG_PRESETS;
