/**
 * HTML-шаблон блока `screen-profile` (извлечён чтением из `frontend/index.html`).
 * @module esm/templates/screen_profile
 */

/** @type {string} Разметка блока `screen-profile`. */
export const screen_profileTemplate = `<section id="screen-profile" x-data="profileComponent" class="screen game-screen">
    <div class="main-content">
        <div class="sl-status-window">
            <div class="sl-sys-top">
                <span class="sl-sys-tag">[ СИСТЕМА · ОКНО СТАТУСА ]</span>
                <span class="sl-rank-pill" id="prof-rank-pill">РАНГ E</span>
            </div>
            <div class="sl-hero-row">
                <div class="sl-rank-emblem" id="prof-rank-emblem">E</div>
                <div class="sl-hero-info">
                    <div class="sl-hunter-name" id="prof-hunter-name">Охотник</div>
                    <div class="sl-hunter-title" id="prof-hunter-title">Титул: Пробуждённый</div>
                </div>
            </div>
            <div class="sl-xp-wrap">
                <div class="sl-xp-meta">
                    <span id="prof-level">Уровень 1 · 0 / 150 XP</span>
                    <span id="prof-xp-pct">0%</span>
                </div>
                <div class="sl-xp-bar"><div class="sl-xp-fill" id="prof-xp-fill"></div></div>
            </div>
        </div>

        <div class="sl-tabs">
            <button type="button" class="sl-tab-btn active" id="sl-tab-skills" onclick="switchProfileTab('skills')">Параметры</button>
            <button type="button" class="sl-tab-btn" id="sl-tab-stats" onclick="switchProfileTab('stats')">Статистика</button>
            <button type="button" class="sl-tab-btn" id="sl-tab-ach" onclick="switchProfileTab('ach')">Ачивки</button>
        </div>

        <div id="sl-panel-skills" class="sl-subpanel">
            <div class="sl-points-banner" id="sl-points-banner">
                <div>
                    <div style="font-size:10px;font-weight:800;letter-spacing:1px;color:var(--accent);text-transform:uppercase;">Распределение</div>
                    <div style="font-size:14px;font-weight:700;margin-top:2px;">Свободные очки характеристик</div>
                </div>
                <span id="prof-free-points" style="font-size:22px;font-weight:900;color:var(--accent);">0</span>
            </div>

            <div class="sl-skills-grid">
                <div class="sl-skill-card" onclick="allocateSkill('gathering')">
                    <div>
                        <div class="sl-skill-code">[ СБОР · LCK-I ]</div>
                        <div class="sl-skill-name">Собирательство</div>
                        <div class="sl-skill-desc">Шанс x2 добычи ресурсов</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-gathering" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('mastery')">
                    <div>
                        <div class="sl-skill-code">[ РЕМЕСЛО · INT ]</div>
                        <div class="sl-skill-name">Мастерство</div>
                        <div class="sl-skill-desc">Бонус в крафте и ковке</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-mastery" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('luck')">
                    <div>
                        <div class="sl-skill-code">[ УДАЧА · CRT ]</div>
                        <div class="sl-skill-name">Удача</div>
                        <div class="sl-skill-desc">Монеты и критический импульс</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-luck" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('corePower')">
                    <div>
                        <div class="sl-skill-code">[ ЯДРО · STR ]</div>
                        <div class="sl-skill-name">Резонанс Ядра</div>
                        <div class="sl-skill-desc" id="desc-corePower">+1 XP за 1 клик</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-corePower" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('efficiency')">
                    <div>
                        <div class="sl-skill-code">[ КОНТРОЛЬ · AGI ]</div>
                        <div class="sl-skill-name">Экономия импульса</div>
                        <div class="sl-skill-desc" id="desc-efficiency">Снижает трату энергии за клик</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-efficiency" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('stamina')">
                    <div>
                        <div class="sl-skill-code">[ РЕЗЕРВ · VIT ]</div>
                        <div class="sl-skill-name">Резерв энергии</div>
                        <div class="sl-skill-desc" id="desc-stamina">+5 к максимуму энергии</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-stamina" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
                <div class="sl-skill-card" onclick="allocateSkill('regen')">
                    <div>
                        <div class="sl-skill-code">[ ПОТОК · MP ]</div>
                        <div class="sl-skill-name">Скорость восстановления</div>
                        <div class="sl-skill-desc" id="desc-regen">-1 сек до +1 энергии</div>
                    </div>
                    <div class="sl-skill-right"><span id="skill-regen" class="sl-skill-val">0</span><span class="sl-plus-btn">+</span></div>
                </div>
            </div>
        </div>

        <div id="sl-panel-stats" class="sl-subpanel" style="display:none;">
            <div class="sl-stat-list">
                <div class="sl-stat-row"><span>Добыто руды в экспедициях</span><b id="stat-ore">0</b></div>
                <div class="sl-stat-row"><span>Собрано трав и реагентов</span><b id="stat-plants">0</b></div>
                <div class="sl-stat-row"><span>Выковано и создано предметов</span><b id="stat-forged">0</b></div>
                <div class="sl-stat-row"><span>Совершено импульсов Ядра</span><b id="stat-clicks">0</b></div>
            </div>
        </div>

        <div id="sl-panel-ach" class="sl-subpanel" style="display:none;"></div>
    </div>
</section>`;
