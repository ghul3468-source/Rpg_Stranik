/**
 * ============================================================================
 * РЕАКТИВНЫЙ КОМПОНЕНТ VUE.JS 3 (frontend/js/vue/vue_inventory_component.js)
 * ============================================================================
 * Демонстрирует компонентный подход на Vue 3 (Composition API):
 * реактивная фильтрация инвентаря и отрисовка слотов без ручного DOM-кода.
 * ============================================================================
 */
window.initVueInventoryWidget = function (mountSelector = '#vue-inventory-widget') {
    const el = document.querySelector(mountSelector);
    if (!el || typeof Vue === 'undefined') return null;

    const { createApp, ref, computed, onMounted } = Vue;

    const app = createApp({
        setup() {
            const searchQuery = ref('');
            const selectedTag = ref('ALL');
            const itemsSnapshot = ref([]);

            const syncInventory = () => {
                if (typeof State === 'undefined' || !Array.isArray(State.inventory)) return;
                itemsSnapshot.value = State.inventory
                    .filter(slot => (Number(slot.count) || 0) > 0)
                    .map(slot => {
                        const meta = (typeof ITEMS !== 'undefined' && ITEMS[slot.item_id]) || {};
                        return {
                            id: slot.item_id,
                            count: slot.count,
                            name: meta.name || slot.item_id,
                            tag: (meta.tag || 'ПРОЧЕЕ').toUpperCase(),
                            desc: meta.desc || ''
                        };
                    });
            };

            const filteredItems = computed(() => {
                const q = searchQuery.value.trim().toLowerCase();
                return itemsSnapshot.value.filter(it => {
                    const tagOk = selectedTag.value === 'ALL' || it.tag === selectedTag.value;
                    const nameOk = !q || it.name.toLowerCase().includes(q);
                    return tagOk && nameOk;
                });
            });

            onMounted(() => {
                syncInventory();
                setInterval(syncInventory, 800);
            });

            return { searchQuery, selectedTag, filteredItems, syncInventory };
        },
        template: `
            <div class="craft-card">
                <div style="display:flex;gap:8px;margin-bottom:10px;">
                    <input v-model="searchQuery" type="text" placeholder="Поиск предмета..." style="flex:1;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--bg-main);color:var(--text-main);" />
                    <select v-model="selectedTag" style="padding:8px;border-radius:10px;border:1px solid var(--border);background:var(--bg-main);color:var(--text-main);">
                        <option value="ALL">Все</option>
                        <option value="ОРУЖ">Оружие</option>
                        <option value="БРОНЯ">Броня</option>
                        <option value="ИНСТР">Инструменты</option>
                        <option value="ЗЕЛЬЕ">Зелья</option>
                    </select>
                </div>
                <div v-if="filteredItems.length === 0" class="hint-text">Предметы не найдены</div>
                <div v-for="item in filteredItems" :key="item.id" style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border);">
                    <div>
                        <b>{{ item.name }}</b>
                        <span style="font-size:11px;color:var(--text-muted);margin-left:6px;">[{{ item.tag }}]</span>
                    </div>
                    <span style="font-weight:700;color:var(--accent);">x{{ item.count }}</span>
                </div>
            </div>
        `
    });

    return app.mount(el);
};
