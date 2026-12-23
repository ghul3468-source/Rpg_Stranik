/**
 * Изолированный ES-модуль справочника `biochem`.
 * @module esm/data/biochem
 */
import * as source from "../../data/biochem.js";

/** @type {unknown} Справочная структура `GARDEN_PLANTS`. */
export const GARDEN_PLANTS = source.GARDEN_PLANTS ?? globalThis.GARDEN_PLANTS;
/** @type {unknown} Справочная структура `LAB_REACTIONS`. */
export const LAB_REACTIONS = source.LAB_REACTIONS ?? globalThis.LAB_REACTIONS;
/** @type {unknown} Справочная структура `MUTAGEN_RECIPES`. */
export const MUTAGEN_RECIPES = source.MUTAGEN_RECIPES ?? globalThis.MUTAGEN_RECIPES;
/** @type {unknown} Справочная структура `VOLUNTEER_PROFILES`. */
export const VOLUNTEER_PROFILES = source.VOLUNTEER_PROFILES ?? globalThis.VOLUNTEER_PROFILES;
/** @type {unknown} Справочная структура `RANDOM_VOLUNTEER_NAMES`. */
export const RANDOM_VOLUNTEER_NAMES = source.RANDOM_VOLUNTEER_NAMES ?? globalThis.RANDOM_VOLUNTEER_NAMES;
/** @type {unknown} Справочная структура `LAB_QUESTS_LIST`. */
export const LAB_QUESTS_LIST = source.LAB_QUESTS_LIST ?? globalThis.LAB_QUESTS_LIST;
/** @type {unknown} Справочная структура `COSMETIC_GENES`. */
export const COSMETIC_GENES = source.COSMETIC_GENES ?? globalThis.COSMETIC_GENES;
/** @type {unknown} Справочная структура `RANDOM_VOLUNTEER_SURNAMES`. */
export const RANDOM_VOLUNTEER_SURNAMES = source.RANDOM_VOLUNTEER_SURNAMES ?? globalThis.RANDOM_VOLUNTEER_SURNAMES;
