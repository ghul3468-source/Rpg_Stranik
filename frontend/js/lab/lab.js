import { awakenLocusGene, buyChemItem, cancelPendingSerum, closeChemShopSheet, collectBioDrop, doBrewPotion, doLabReaction, evolveMemberTrait, extractMemberDnaSample, openChemShopSheet, openLabScreen, processLabDiseasesTick, removeLabMember, renderChemShopBody, renderLabScreen, stabilizeLabMember, startSerumFromInventory, switchLabMemberSubTab, switchLabTab, toggleLabReportBox, toggleSelectLabMember } from "./lab_modules/index.js";
Object.assign(globalThis, { awakenLocusGene, buyChemItem, cancelPendingSerum, closeChemShopSheet, collectBioDrop, doBrewPotion, doLabReaction, evolveMemberTrait, extractMemberDnaSample, openChemShopSheet, openLabScreen, processLabDiseasesTick, removeLabMember, renderChemShopBody, renderLabScreen, stabilizeLabMember, startSerumFromInventory, switchLabMemberSubTab, switchLabTab, toggleLabReportBox, toggleSelectLabMember });

const EVOLUTION_TRAITS_POOL = [
    { id: 'chitin_armor', name: 'Хитиновый панцирь', cost: 3, desc: '+3 Сила · Снижает риск болезней', apply: (m) => { m.stats.str = (m.stats.str || 2) + 3; if (m.genome) m.genome.weakImmunity = false; } },
    { id: 'neuro_accel', name: 'Нейро-ускорение', cost: 3, desc: '+3 Интеллект · +10% Разум', apply: (m) => { m.stats.int = (m.stats.int || 2) + 3; m.mind = Math.min(100, (m.mind || 60) + 10); } },
    { id: 'bio_lum', name: 'Био-люминесценция', cost: 4, desc: '+2 Воля · Усиливает био-добычу', apply: (m) => { m.stats.will = (m.stats.will || 2) + 2; m.speedBoostPct = (m.speedBoostPct || 0) + 25; m.speedBoostUntil = Date.now() + 24 * 3600 * 1000; } },
    { id: 'crystal_blood', name: 'Кристаллическая кровь', cost: 6, desc: '+2 ко всем характеристикам', apply: (m) => { m.stats.int = (m.stats.int || 2) + 2; m.stats.str = (m.stats.str || 2) + 2; m.stats.will = (m.stats.will || 2) + 2; m.stats.loyal = (m.stats.loyal || 3) + 2; } }
];

var pendingSerumMemberId = null;

const labMemberSubTabs = {};

let showLabReportBox = false;

let labTab = 'potions';

let selectedLabMemberId = null;

setInterval(() => {
    if (typeof currentScreen !== 'undefined' && currentScreen === 'screen-lab' && labTab === 'search') renderLabScreen();
}, 1000);
setInterval(processLabDiseasesTick, 60000);

/* GLOBAL_BINDINGS_BRIDGE_START */
if (!Object.prototype.hasOwnProperty.call(globalThis, "EVOLUTION_TRAITS_POOL")) { Object.defineProperty(globalThis, "EVOLUTION_TRAITS_POOL", { configurable: true, get() { return EVOLUTION_TRAITS_POOL; }, set(v) { try { EVOLUTION_TRAITS_POOL = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "pendingSerumMemberId")) { Object.defineProperty(globalThis, "pendingSerumMemberId", { configurable: true, get() { return pendingSerumMemberId; }, set(v) { try { pendingSerumMemberId = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "labMemberSubTabs")) { Object.defineProperty(globalThis, "labMemberSubTabs", { configurable: true, get() { return labMemberSubTabs; }, set(v) { try { labMemberSubTabs = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "showLabReportBox")) { Object.defineProperty(globalThis, "showLabReportBox", { configurable: true, get() { return showLabReportBox; }, set(v) { try { showLabReportBox = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "labTab")) { Object.defineProperty(globalThis, "labTab", { configurable: true, get() { return labTab; }, set(v) { try { labTab = v; } catch (_) {} } }); }
if (!Object.prototype.hasOwnProperty.call(globalThis, "selectedLabMemberId")) { Object.defineProperty(globalThis, "selectedLabMemberId", { configurable: true, get() { return selectedLabMemberId; }, set(v) { try { selectedLabMemberId = v; } catch (_) {} } }); }
/* GLOBAL_BINDINGS_BRIDGE_END */
