/**
 * Изолированный ES-модуль справочника `world`.
 * @module esm/data/world
 */
import * as source from "../../data/world.js";

/** @type {unknown} Справочная структура `GAME_CONFIG`. */
export const GAME_CONFIG = source.GAME_CONFIG ?? globalThis.GAME_CONFIG;
/** @type {unknown} Справочная структура `ITEMS`. */
export const ITEMS = source.ITEMS ?? globalThis.ITEMS;
/** @type {unknown} Справочная структура `LOCATIONS`. */
export const LOCATIONS = source.LOCATIONS ?? globalThis.LOCATIONS;
/** @type {unknown} Справочная структура `RECIPES`. */
export const RECIPES = source.RECIPES ?? globalThis.RECIPES;
