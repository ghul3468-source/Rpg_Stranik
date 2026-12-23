/**
 * Подмодуль `lab_symbiosis/render`.
 * @module esm/modules/lab_symbiosis/render
 */

import { escapeHtml } from "../../sanitize.js";

/**
 * Функция `renderNicheBreedingCardHtml` (слой `render`).
 * @returns {import("../../../ts/game_types.js").LabProcessSlot | unknown}
 */
export function renderNicheBreedingCardHtml() {
    ensureLabCrewState();
    const members = State.labCrew.members || [];
    const cfg = typeof NICHE_BREED_CONFIG !== 'undefined' ? NICHE_BREED_CONFIG : {};
    const maxF = cfg.maxFemaleLitters ?? 3;
    const maxM = cfg.maxMaleLitters ?? 8;
    const now = Date.now();

    const males = members.filter(m => (m.gender || 'm') === 'm');
    const females = members.filter(m => (m.gender || 'm') === 'f');
    const loci = typeof GENE_LOCI_POOL !== 'undefined' ? GENE_LOCI_POOL : [];

    const mOpts = males.map(m => '<option value="' + esc(m.id) + '">' + esc(m.name) + ' [М · ' + (typeof m.age === 'number' ? m.age : 22) + 'л · ' + (m.breedCount || 0) + '/' + maxM + ']</option>').join('');
    const fOpts = females.map(m => {
        const cdLeft = (m.breedCooldownUntil && now < m.breedCooldownUntil) ? (' · отдых ' + Math.ceil((m.breedCooldownUntil - now) / 60000) + 'м') : '';
        return '<option value="' + esc(m.id) + '">' + esc(m.name) + ' [Ж · ' + (typeof m.age === 'number' ? m.age : 22) + 'л · Роды:' + (m.breedCount || 0) + '/' + maxF + cdLeft + ']</option>';
    }).join('');

    const mutOpts = '<option value="">-- Целевой признак (от родителей) --</option>' +
        loci.map(l => '<option value="' + esc(l.id) + '">' + esc(l.name) + ' (' + esc(l.stat) + ')</option>').join('');

    return '<div class="craft-card" style="width:100%;box-sizing:border-box;border:1px solid var(--accent);margin-top:10px;">' +
        '<div class="craft-header" style="margin-bottom:6px;"><div class="craft-title"><div class="craft-icon">ДНК</div><div><h3>Камера скрещивания</h3><p>Лимит родов Ж: ' + maxF + ' · Отдых: ' + (cfg.breedCooldownMin ?? 15) + ' мин · Двойня: ' + (cfg.twinsChance ?? 15) + '%</p></div></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:6px;width:100%;">' +
            '<select id="breed-p1" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;"><option value="">-- Отец (М) --</option>' + mOpts + '</select>' +
            '<select id="breed-p2" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;"><option value="">-- Мать (Ж) --</option>' + fOpts + '</select>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;width:100%;">' +
            '<select id="breed-mut1" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' + mutOpts + '</select>' +
            '<select id="breed-mut2" class="adm-input" style="margin-bottom:0;width:100%;min-width:0;">' + mutOpts + '</select>' +
        '</div>' +
        '<button type="button" class="btn-craft active" style="width:100%;margin-top:0;" onclick="breedLabMembers()">Запустить скрещивание (-' + (cfg.labPointsCost ?? 2) + ' очк. лаб., -' + (cfg.energyCost ?? 10) + ' эн.)</button>' +
    '</div>';
}
