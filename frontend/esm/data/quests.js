/**
 * Изолированный ES-модуль справочника `quests`.
 * @module esm/data/quests
 */
import * as source from "../../data/quests.js";

/** @type {unknown} Справочная структура `QUESTS_DATA`. */
export const QUESTS_DATA = source.QUESTS_DATA ?? globalThis.QUESTS_DATA;
/** @type {unknown} Справочная структура `DAILY_QUESTS_POOL`. */
export const DAILY_QUESTS_POOL = source.DAILY_QUESTS_POOL ?? globalThis.DAILY_QUESTS_POOL;
/** @type {unknown} Справочная структура `WEEKLY_QUESTS_POOL`. */
export const WEEKLY_QUESTS_POOL = source.WEEKLY_QUESTS_POOL ?? globalThis.WEEKLY_QUESTS_POOL;
