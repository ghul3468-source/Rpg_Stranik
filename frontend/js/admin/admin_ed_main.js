/**
 * Функция `mountModularEditorTabs`.
 * @returns {any}
 */
function mountModularEditorTabs() {
    const root = document.getElementById('adm-tab-edit');
    if (!root || document.getElementById('adm-edit-maintabs')) return;

    const cItems = document.getElementById('adm-card-items');
    const cLocs = document.getElementById('adm-card-locs');
    const cRecs = document.getElementById('adm-card-recs');
    const oldBuilds = document.getElementById('adm-gen-box-builds');
    const oldAchs = document.getElementById('adm-gen-box-achs');
    if (oldBuilds) oldBuilds.remove();
    if (oldAchs) oldAchs.remove();

    const wrapper = document.createElement('div');
    wrapper.style.width = '100%';
    wrapper.innerHTML =
        '<div id="adm-edit-maintabs" class="tabs" style="margin-bottom:10px;width:100%;">' +
            '<div class="tab ' + (admEditMainTab === 'general' ? 'active' : '') + '" onclick="switchAdmEditMainTab(\'general\', this)">Общий</div>' +
            '<div class="tab ' + (admEditMainTab === 'lab' ? 'active' : '') + '" onclick="switchAdmEditMainTab(\'lab\', this)">Лаборатория</div>' +
        '</div>' +
        '<div id="adm-mainbox-lab" style="width:100%;display:' + (admEditMainTab === 'lab' ? 'block' : 'none') + ';">' +
            (typeof renderLabEditorTabHtml === 'function' ? renderLabEditorTabHtml() : '') +
        '</div>' +
        '<div id="adm-mainbox-general" style="width:100%;display:' + (admEditMainTab === 'general' ? 'block' : 'none') + ';">' +
            '<div id="adm-gen-subtabs" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:10px;width:100%;">' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'items' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'items\', this)">Ресурсы</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'locs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'locs\', this)">Локации</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'recs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'recs\', this)">Рецепты</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'builds' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'builds\', this)">Постройки</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'achs' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'achs\', this)">Ачивки</button>' +
                '<button type="button" class="task-btn ' + (admGenSubTab === 'ench' ? 'active' : '') + '" onclick="switchAdmGenSubTab(\'ench\', this)">Зачарования</button>' +
            '</div>' +
            '<div id="adm-gen-box-items" style="width:100%;display:' + (admGenSubTab === 'items' ? 'block' : 'none') + ';">' +
                (typeof renderQuickItemsMatrixHtml === 'function' ? renderQuickItemsMatrixHtml() : '') +
            '</div>' +
            '<div id="adm-gen-box-locs" style="width:100%;display:' + (admGenSubTab === 'locs' ? 'block' : 'none') + ';"></div>' +
            '<div id="adm-gen-box-recs" style="width:100%;display:' + (admGenSubTab === 'recs' ? 'block' : 'none') + ';"></div>' +
            '<div id="adm-gen-box-builds" style="width:100%;display:' + (admGenSubTab === 'builds' ? 'block' : 'none') + ';">' +
                (typeof renderBuildingsEditorCardHtml === 'function' ? renderBuildingsEditorCardHtml() : '') +
            '</div>' +
            '<div id="adm-gen-box-achs" style="width:100%;display:' + (admGenSubTab === 'achs' ? 'block' : 'none') + ';">' +
                (typeof renderAchievementsEditorCardHtml === 'function' ? renderAchievementsEditorCardHtml() : '') +
            '</div>' +
            '<div id="adm-gen-box-ench" style="width:100%;display:' + (admGenSubTab === 'ench' ? 'block' : 'none') + ';">' +
                (typeof renderEnchantmentsEditorCardHtml === 'function' ? renderEnchantmentsEditorCardHtml() : '') +
            '</div>' +
        '</div>';

    root.prepend(wrapper);
    if (cItems) document.getElementById('adm-gen-box-items').appendChild(cItems);
    if (cLocs) document.getElementById('adm-gen-box-locs').appendChild(cLocs);
    if (cRecs) document.getElementById('adm-gen-box-recs').appendChild(cRecs);
}
