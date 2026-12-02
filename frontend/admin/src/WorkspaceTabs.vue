<script setup>
import {computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch} from 'vue';
import {useRoute, useRouter} from 'vue-router';
import {Close, HomeFilled, Refresh} from '@element-plus/icons-vue';
import {resources} from './resources.js';
import {inventorySections} from './inventory-navigation.js';
import {aiSections} from './ai-navigation.js';
import {settingsItems} from './settings-navigation.js';

const emit = defineEmits(['reload']);
const route = useRoute();
const router = useRouter();
const rail = ref(null);
const menuEl = ref(null);
const pinnedStorageKey = 'popomo-admin-pinned-tabs';

function readPinnedKeys() {
  try {
    const raw = JSON.parse(localStorage.getItem(pinnedStorageKey) || '[]');
    return new Set(Array.isArray(raw) ? raw.filter(item => typeof item === 'string' && item !== '/') : []);
  } catch {
    return new Set();
  }
}

function savePinnedKeys(keys) {
  try {
    localStorage.setItem(pinnedStorageKey, JSON.stringify([...keys]));
  } catch {}
}

const pinnedKeys = reactive(readPinnedKeys());
const tabs = ref([{key: '/', label: '概览', to: '/', pinned: true}]);
const activeTab = computed(() => {
  if (route.path === '/') return {key: '/', label: '概览'};
  if (route.meta.module === 'inventory') {
    const sectionKey = route.meta.inventorySection || route.params.inventorySection;
    const section = inventorySections.find(item => item.key === sectionKey);
    return section ? {key: `/inventory/${section.key}`, label: section.label} : {key: route.path, label: resources.inventory.title};
  }
  if (route.meta.module === 'ai') {
    const section = aiSections.find(item => item.key === route.meta.aiSection);
    return section ? {key: section.path, label: section.label} : {key: route.path, label: resources.ai.title};
  }
  if (route.meta.module === 'settings') {
    if (route.path.replace(/\/$/, '') === '/settings') return {key: '/settings', label: '设置'};
    const item = settingsItems.find(entry => route.path === entry.path || route.path.startsWith(entry.path + '/'));
    return item ? {key: item.path, label: item.title} : {key: route.path, label: resources[route.meta.resource]?.title || '设置'};
  }
  const title = resources[route.meta.resource]?.title;
  return title ? {key: route.path, label: title} : null;
});
const activeKey = computed(() => activeTab.value?.key || route.path);

function sortTabs(list) {
  const home = list.filter(tab => tab.key === '/');
  const pinned = list.filter(tab => tab.key !== '/' && tab.pinned);
  const regular = list.filter(tab => tab.key !== '/' && !tab.pinned);
  return [...home, ...pinned, ...regular];
}

watch(() => route.fullPath, async to => {
  closeMenu();
  const target = activeTab.value;
  if (route.path === '/' || !target?.label) return;
  const existing = tabs.value.find(tab => tab.key === target.key);
  if (existing) {
    existing.label = target.label;
    existing.to = to;
  } else {
    tabs.value = sortTabs([
      ...tabs.value,
      {key: target.key, label: target.label, to, pinned: pinnedKeys.has(target.key)},
    ]);
  }

  await nextTick();
  const list = rail.value;
  const current = list?.querySelector('.is-current');
  if (!current) return;
  const left = current.offsetLeft;
  const right = left + current.offsetWidth;
  if (left < list.scrollLeft) list.scrollLeft = left;
  else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth;
}, {immediate: true});

const isClosable = tab => Boolean(tab && tab.key !== '/' && !tab.pinned);

async function removeTabs(keys, preferredFallback = null) {
  const removeSet = new Set(keys);
  if (!removeSet.size) return;
  if (removeSet.has(activeKey.value)) {
    const currentKey = activeKey.value;
    const currentIndex = tabs.value.findIndex(item => item.key === currentKey);
    const remaining = tabs.value.filter(item => !removeSet.has(item.key));
    const fallback =
      (preferredFallback && !removeSet.has(preferredFallback.key) ? preferredFallback : null) ||
      tabs.value.slice(0, currentIndex).reverse().find(item => !removeSet.has(item.key)) ||
      remaining[0] ||
      tabs.value[0];
    await router.replace(fallback.to);
    if (activeKey.value === currentKey) return;
  }
  tabs.value = tabs.value.filter(item => !removeSet.has(item.key));
}

function close(tab) {
  if (!isClosable(tab)) return;
  removeTabs([tab.key]);
}

function togglePin(tab) {
  if (!tab || tab.key === '/') return;
  const next = !tab.pinned;
  tab.pinned = next;
  if (next) pinnedKeys.add(tab.key);
  else pinnedKeys.delete(tab.key);
  savePinnedKeys(pinnedKeys);
  tabs.value = sortTabs(tabs.value);
}

const menu = reactive({
  open: false,
  x: 0,
  y: 0,
  targetKey: '',
});

const menuTarget = computed(() => tabs.value.find(item => item.key === menu.targetKey) || null);

const menuItems = computed(() => {
  const target = menuTarget.value;
  if (!target) return [];
  const index = tabs.value.findIndex(item => item.key === target.key);
  const leftClosable = tabs.value.slice(0, index).filter(isClosable).map(item => item.key);
  const rightClosable = tabs.value.slice(index + 1).filter(isClosable).map(item => item.key);
  const otherClosable = tabs.value.filter(item => item.key !== target.key && isClosable(item)).map(item => item.key);
  const allClosable = tabs.value.filter(isClosable).map(item => item.key);

  return [
    {
      key: 'close',
      label: '关闭',
      disabled: !isClosable(target),
      run: () => close(target),
    },
    {
      key: 'pin',
      label: target.pinned ? '取消固定' : '固定',
      disabled: target.key === '/',
      run: () => togglePin(target),
    },
    {
      key: 'reload',
      label: '重新加载',
      disabled: target.key !== activeKey.value,
      run: () => emit('reload'),
    },
    {
      key: 'closeLeft',
      label: '关闭左侧标签页',
      divided: true,
      disabled: !leftClosable.length,
      run: () => removeTabs(leftClosable, target),
    },
    {
      key: 'closeRight',
      label: '关闭右侧标签页',
      disabled: !rightClosable.length,
      run: () => removeTabs(rightClosable, target),
    },
    {
      key: 'closeOthers',
      label: '关闭其它标签页',
      divided: true,
      disabled: !otherClosable.length,
      run: () => removeTabs(otherClosable, target),
    },
    {
      key: 'closeAll',
      label: '关闭全部标签页',
      disabled: !allClosable.length,
      run: () => removeTabs(allClosable),
    },
  ];
});

async function openMenu(event, tab) {
  menu.targetKey = tab.key;
  menu.x = event.clientX;
  menu.y = event.clientY;
  menu.open = true;
  await nextTick();
  const rect = menuEl.value?.getBoundingClientRect();
  if (!rect) return;
  const pad = 8;
  menu.x = Math.max(pad, Math.min(event.clientX, window.innerWidth - rect.width - pad));
  menu.y = Math.max(pad, Math.min(event.clientY, window.innerHeight - rect.height - pad));
}

function closeMenu() {
  menu.open = false;
}

function runAction(item) {
  if (item.disabled) return;
  closeMenu();
  item.run();
}

function onPointerDown(event) {
  if (!menu.open) return;
  if (menuEl.value && menuEl.value.contains(event.target)) return;
  closeMenu();
}

function onKeyDown(event) {
  if (event.key === 'Escape' && menu.open) closeMenu();
}

onMounted(() => {
  window.addEventListener('pointerdown', onPointerDown, true);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', closeMenu);
  window.addEventListener('blur', closeMenu);
});

onBeforeUnmount(() => {
  window.removeEventListener('pointerdown', onPointerDown, true);
  window.removeEventListener('keydown', onKeyDown);
  window.removeEventListener('resize', closeMenu);
  window.removeEventListener('blur', closeMenu);
});
</script>

<template>
  <nav ref="rail" class="workspace-rail" aria-label="已打开的后台页面">
    <div
      v-for="tab in tabs"
      :key="tab.key"
      class="workspace-tab"
      :class="{ 'is-current': tab.key === activeKey, 'is-pinned': tab.pinned && tab.key !== '/' }"
      @contextmenu.prevent="openMenu($event, tab)"
    >
      <router-link :to="tab.to" :aria-current="tab.key === activeKey ? 'page' : undefined">
        <el-icon v-if="tab.key === '/'" aria-hidden="true"><HomeFilled/></el-icon>{{tab.label}}
      </router-link>
      <button
        v-if="tab.key !== '/' && tab.pinned"
        type="button"
        class="tab-pin-btn"
        :aria-label="'取消固定' + tab.label"
        title="已固定，点击取消固定"
        @click="togglePin(tab)"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M9.8 2.2 13.8 6l-1 .9-1.1-.4L9.2 9l.4 2.5-.9.9-2.2-2.2-2.9 2.9-.8-.8 2.9-2.9-2.2-2.2.9-.9 2.5.4 2.5-2.5-.4-1.1z"/></svg>
      </button>
      <button
        v-else-if="tab.key !== '/'"
        type="button"
        :aria-label="'关闭' + tab.label"
        @click="close(tab)"
      >
        <el-icon aria-hidden="true"><Close/></el-icon>
      </button>
    </div>
  </nav>

  <Teleport to="body">
    <div
      v-if="menu.open && menuItems.length"
      ref="menuEl"
      class="tab-context-menu"
      role="menu"
      aria-label="标签页操作菜单"
      :style="{ left: menu.x + 'px', top: menu.y + 'px' }"
      @contextmenu.prevent
    >
      <template v-for="item in menuItems" :key="item.key">
        <div v-if="item.divided" class="tab-context-divider" role="separator"/>
        <button
          type="button"
          role="menuitem"
          class="tab-context-item"
          :class="{ 'is-disabled': item.disabled }"
          :disabled="item.disabled"
          @click="runAction(item)"
        >
          <el-icon v-if="item.key === 'close'" class="tab-context-icon" aria-hidden="true"><Close/></el-icon>
          <el-icon v-else-if="item.key === 'reload'" class="tab-context-icon" aria-hidden="true"><Refresh/></el-icon>
          <svg v-else-if="item.key === 'pin'" class="tab-context-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" d="M9.7 2.3 13.7 6.3l-1 .9-1.1-.4L9.2 9.2l.4 2.4-.9.9-2.3-2.3L3.3 13.3l-.6-.6 3.1-3.1-2.3-2.3.9-.9 2.4.4 2.4-2.4-.4-1.1z"/>
          </svg>
          <svg v-else-if="item.key === 'closeLeft'" class="tab-context-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" d="M3.2 3v10M13 8H6.2M8.8 5.4 6.2 8l2.6 2.6"/>
          </svg>
          <svg v-else-if="item.key === 'closeRight'" class="tab-context-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" d="M12.8 3v10M3 8h6.8M7.2 5.4 9.8 8l-2.6 2.6"/>
          </svg>
          <svg v-else-if="item.key === 'closeOthers'" class="tab-context-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" d="M6.4 3v10M9.6 3v10M1.8 8h2.8M3.3 6.5 4.8 8 3.3 9.5M14.2 8h-2.8M12.7 6.5 11.2 8l1.5 1.5"/>
          </svg>
          <svg v-else-if="item.key === 'closeAll'" class="tab-context-icon" viewBox="0 0 16 16" aria-hidden="true">
            <path fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" d="M3 5.5h10M10.5 3.3 13 5.5l-2.5 2.2M13 10.5H3M5.5 8.3 3 10.5l2.5 2.2"/>
          </svg>
          <span>{{item.label}}</span>
        </button>
      </template>
    </div>
  </Teleport>
</template>

<style scoped>
.workspace-rail {
  position: relative;
  display: flex;
  align-items: stretch;
  min-height: 40px;
  margin: 0 9px;
  padding: 3px 5px 0;
  overflow-x: auto;
  scrollbar-width: thin;
  border-radius: 0 0 8px 8px;
  background: var(--workspace-tab-bg);
}
.workspace-tab {
  display: flex;
  align-items: center;
  flex: none;
  padding-right: 7px;
  border-radius: 8px 8px 0 0;
  color: var(--workspace-muted);
  font-size: 13px;
  transition: color 140ms ease, background-color 140ms ease;
}
.workspace-tab + .workspace-tab:not(.is-current) { border-left: 1px solid var(--admin-divider); }
.workspace-tab.is-current { background: white; color: var(--el-color-primary); font-weight: 600; }
.workspace-tab:hover { color: var(--el-color-primary); }
.workspace-tab a { display: inline-flex; align-items: center; gap: 5px; padding: 8px 8px 8px 12px; white-space: nowrap; }
.workspace-tab button {
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  padding: 0;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.workspace-tab button:hover { background: var(--el-color-primary-light-9); }
.tab-pin-btn svg { width: 13px; height: 13px; color: var(--el-color-primary); }
</style>

<style>
.tab-context-menu {
  position: fixed;
  z-index: 3000;
  min-width: 172px;
  padding: 5px;
  border: 1px solid var(--admin-border, #e4e7ec);
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.14);
}
.tab-context-divider {
  height: 1px;
  margin: 4px 6px;
  background: var(--admin-divider, #edf0f4);
}
.tab-context-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 7px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--admin-ink, #1f2937);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  text-align: left;
  cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.tab-context-item:hover:not(:disabled) {
  background: var(--brand-teal-soft, #e8f7f7);
  color: var(--brand-link, #0e8688);
}
.tab-context-item.is-disabled,
.tab-context-item:disabled {
  color: #b4bcc8;
  cursor: not-allowed;
}
.tab-context-icon {
  width: 14px;
  height: 14px;
  flex: none;
  font-size: 14px;
}
</style>
