/** Единая точка входа подмодулей lab. */
export { openLabScreen, openChemShopSheet, renderChemShopBody, renderLabScreen } from "./lab_render.js";
export { extractMemberDnaSample, evolveMemberTrait, awakenLocusGene, removeLabMember, stabilizeLabMember, processLabDiseasesTick, startSerumFromInventory, cancelPendingSerum, switchLabMemberSubTab, toggleLabReportBox, collectBioDrop, switchLabTab, closeChemShopSheet, buyChemItem, doLabReaction, doBrewPotion, toggleSelectLabMember } from "./lab_actions.js";
