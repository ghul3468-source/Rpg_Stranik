/**
 * Корневая точка входа изолированных ES-модулей `Rpg_Stranik`.
 * @module esm
 */
export { registerUiAction, dispatchUiAction } from "./dom_actions.js";
export { escapeHtml } from "./sanitize.js";
export { requestJson } from "./http_client.js";
export { onEvent, emitEvent } from "./event_bus.js";
export * as dataCatalog from "./data/index.js";
export * as adminModule from "./modules/admin/index.js";
export * as mapModule from "./modules/map/index.js";
export * as labModule from "./modules/lab/index.js";
export * as labSymbiosisModule from "./modules/lab_symbiosis/index.js";
export * as craftModule from "./modules/craft/index.js";
export * as inventoryModule from "./modules/inventory/index.js";
export * as profileModule from "./modules/profile/index.js";
export * as questsModule from "./modules/quests/index.js";
export * as shopModule from "./modules/shop/index.js";
export * as screenTemplates from "./templates/index.js";
