/**
 * Изолированный ES-модуль справочника `npc`.
 * @module esm/data/npc
 */
import * as source from "../../data/npc.js";

/** @type {unknown} Справочная структура `NPC_DATA`. */
export const NPC_DATA = source.NPC_DATA ?? globalThis.NPC_DATA;
