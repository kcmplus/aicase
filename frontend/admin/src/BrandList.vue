<script setup>
import {computed, ref, watch} from 'vue';
import {Download, Plus, Printer, Search, Setting} from '@element-plus/icons-vue';
import {ElMessage} from 'element-plus';
import {allRecords} from './api.js';
import AdminPagination from './AdminPagination.vue';

const props=defineProps({
  rows: {type:Array,required:true},
  total: {type:Number,required:true},
  page: {type:Number,required:true},
  keyword: {type:String,default:''},
  status: {type:String,default:''},
  counts: {type:Object,default:null},
  loading: Boolean,
  error: {type:String,default:''},
  canAdd: Boolean,
  canEdit: Boolean,
  canDelete: Boolean,
});
const emit=defineEmits(['filter','update:page','create','view','edit','delete']);
const pageSize=20;
const states=[
  {key:'',label:'全部品牌',tone:'all'},
  {key:'true',label:'已启用',tone:'success'},
  {key:'false',label:'已停用',tone:'inactive'},
];
const columns=[
  {key:'name',label:'品牌名称'},
  {key:'code',label:'品牌标识'},
  {key:'sort_order',label:'显示顺序'},
  {key:'active',label:'当前状态'},
];
const optionalColumns=columns.slice(1);
const storageKey='popomo-admin.brand-columns';
const defaultFields=()=>optionalColumns.map(column=>column.key);
function readFields(){
  try{
    const stored=JSON.parse(localStorage.getItem(storageKey));
    if(Array.isArray(stored))return defaultFields().filter(key=>stored.includes(key));
  }catch{}
  return defaultFields();
}

const visibleFields=ref(readFields());
const draftFields=ref([]);
const visibleKeys=computed(()=>columns.filter(column=>column.key==='name'||visibleFields.value.includes(column.key)));
const keywordDraft=ref(props.keyword);
const selection=ref([]);
const table=ref(null);
const exporting=ref(false);
const preferencesOpen=ref(false);
watch(()=>props.keyword,value=>{keywordDraft.value=value;});
watch(()=>props.rows,()=>table.value?.clearSelection(),{flush:'post'});

function filter(status=props.status){
  emit('filter',{keyword:keywordDraft.value.trim(),status:status||''});
}
function reset(){
  keywordDraft.value='';
  filter('');
}
function showPreferences(){
  draftFields.value=[...visibleFields.value];
  preferencesOpen.value=true;
}
function savePreferences(){
  visibleFields.value=defaultFields().filter(key=>draftFields.value.includes(key));
  try{localStorage.setItem(storageKey,JSON.stringify(visibleFields.value));}catch{}
  preferencesOpen.value=false;
}
function quote(value){
  const text=String(value??'');
  const safe=typeof value==='string'&&/^\s*[=+@\t\r-]/.test(text)?"'"+text:text;
  return '"'+safe.replaceAll('"','""')+'"';
}
async function exportBrands(){
  if(exporting.value)return;
  exporting.value=true;
  try{
    const rows=selection.value.length?[...selection.value]:await allRecords('brands',{search:props.keyword,...(props.status&&{active:props.status})});
    if(!rows.length){ElMessage.info('当前没有可导出的品牌');return;}
    const csv=[visibleKeys.value.map(column=>column.label),...rows.map(row=>visibleKeys.value.map(({key})=>key==='active'?(row.active?'启用':'停用'):row[key]))]
      .map(cells=>cells.map(quote).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;link.download='品牌清单.csv';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }catch(error){ElMessage.error(error.message);}
  finally{exporting.value=false;}
}
function printPage(){window.print();}
</script>

<template>
  <div class="brand-page">
    <header class="brand-heading">
      <h1>品牌管理</h1>
      <div class="brand-actions">
        <el-button v-if="canAdd" type="primary" :icon="Plus" @click="emit('create')">新增品牌</el-button>
        <el-button :icon="Download" :loading="exporting" :disabled="loading||!total" @click="exportBrands">批量导出</el-button>
        <el-button :icon="Printer" :disabled="loading||!rows.length" @click="printPage">打印本页</el-button>
        <el-button :icon="Setting" @click="showPreferences">字段设置</el-button>
      </div>
    </header>

    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false"/>

    <section class="admin-card admin-list-card brand-results" aria-label="品牌列表">
      <div class="brand-tabs-bar">
        <div class="brand-segmented-tabs" role="tablist" aria-label="按品牌状态筛选">
          <button
            v-for="state in states"
            :key="state.tone"
            type="button"
            role="tab"
            class="brand-tab"
            :class="{ 'is-active': status === state.key }"
            :aria-selected="status === state.key"
            @click="filter(state.key)"
          >
            <span>{{state.label}}</span>
            <span class="brand-tab-count">{{counts?.[state.key]??'—'}}</span>
          </button>
        </div>
      </div>

      <form class="admin-filter-bar brand-filter" aria-label="品牌筛选" @submit.prevent="filter()">
        <el-input
          v-model="keywordDraft"
          class="brand-filter-keyword"
          :prefix-icon="Search"
          clearable
          placeholder="品牌名称 / 品牌标识"
          aria-label="品牌名称或标识"
          @clear="filter()"
        />
        <div class="admin-filter-bar-actions">
          <el-button type="primary" native-type="submit" :icon="Search">查询</el-button>
          <el-button native-type="button" @click="reset">重置</el-button>
        </div>
      </form>

      <div class="brand-table-wrap">
        <el-table
          ref="table"
          v-loading="loading"
          :data="rows"
          row-key="id"
          :max-height="'max(360px, calc(100dvh - 380px))'"
          class="brand-table"
          empty-text="暂无符合条件的品牌"
          @selection-change="selection=$event"
        >
          <el-table-column type="selection" width="42" align="center"/>
          <el-table-column label="品牌名称" min-width="220" show-overflow-tooltip>
            <template #default="{row}">
              <el-button link type="primary" @click="emit('view',row)">{{row.name}}</el-button>
            </template>
          </el-table-column>
          <el-table-column v-if="visibleFields.includes('code')" prop="code" label="品牌标识" min-width="210" show-overflow-tooltip/>
          <el-table-column v-if="visibleFields.includes('sort_order')" prop="sort_order" label="显示顺序" min-width="125"/>
          <el-table-column v-if="visibleFields.includes('active')" label="当前状态" min-width="136">
            <template #default="{row}">
              <el-tag :type="row.active?'success':'info'" effect="light" round>
                {{row.active?'已启用':'已停用'}}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="168" fixed="right">
            <template #default="{row}">
              <div class="brand-row-actions">
                <el-button link type="primary" @click="emit('view',row)">详情</el-button>
                <el-button v-if="canEdit" link type="primary" @click="emit('edit',row)">编辑</el-button>
                <el-button v-if="canDelete" link type="danger" @click="emit('delete',row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <AdminPagination
        class="brand-footer"
        :current-page="page"
        :total="total"
        :page-size="pageSize"
        :disabled="loading"
        :note="selection.length ? '已选 ' + selection.length + ' 条' : ''"
        @update:current-page="emit('update:page',$event)"
      />
    </section>

    <table class="brand-print-table">
      <thead><tr><th v-for="column in visibleKeys" :key="column.key">{{column.label}}</th></tr></thead>
      <tbody>
        <tr v-for="row in rows" :key="row.id">
          <td v-for="column in visibleKeys" :key="column.key">{{column.key==='active'?(row.active?'启用':'停用'):row[column.key]}}</td>
        </tr>
      </tbody>
    </table>

    <el-dialog v-model="preferencesOpen" title="字段设置" width="400px" align-center>
      <div class="brand-column-choices">
        <el-checkbox :model-value="true" disabled>品牌名称</el-checkbox>
        <el-checkbox-group v-model="draftFields" class="brand-column-choices">
          <el-checkbox v-for="column in optionalColumns" :key="column.key" :value="column.key">{{column.label}}</el-checkbox>
        </el-checkbox-group>
      </div>
      <template #footer>
        <el-button @click="draftFields=defaultFields()">恢复默认</el-button>
        <el-button type="primary" @click="savePreferences">应用</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
:global(.admin-shell .workspace:has(.brand-management)) { background: var(--admin-canvas); }
.brand-page { display: grid; gap: 16px; min-width: 0; color: var(--admin-ink); }
.brand-heading { display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap; }
.brand-heading h1 { margin: 0; font-size: 24px; font-weight: 700; letter-spacing: -.3px; color: var(--admin-ink); }
.brand-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.brand-actions :deep(.el-button) { margin-left: 0; border-radius: 8px; }
.brand-actions :deep(.el-button:not(.el-button--primary):not(:disabled)) { color: var(--admin-ink); border-color: var(--admin-divider); }

.brand-results { display: flex; flex-direction: column; min-height: clamp(400px, 64vh, 760px); }
.brand-tabs-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid var(--admin-divider);
  background: var(--admin-surface);
}
.brand-segmented-tabs {
  display: inline-flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border-radius: 9px;
  background: #f3f4f6;
}
.brand-tab {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 32px;
  padding: 5px 12px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--admin-secondary);
  font-size: 13px;
  font-weight: 500;
  transition: background-color 140ms ease, color 140ms ease, box-shadow 140ms ease;
}
.brand-tab:hover { color: var(--admin-ink); }
.brand-tab.is-active {
  background: var(--admin-surface);
  color: var(--admin-ink);
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(16, 24, 40, 0.08);
}
.brand-tab-count {
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: var(--admin-secondary);
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.brand-tab.is-active .brand-tab-count {
  background: var(--brand-teal-soft);
  color: var(--brand-link);
}

.brand-filter { flex-wrap: nowrap; background: var(--admin-surface); }
.brand-filter-keyword { flex: 1 1 220px; max-width: 320px; min-width: 180px; }
.brand-table-wrap { flex: 1; min-width: 0; }

.brand-page .brand-table {
  width: 100%;
  --el-table-header-bg-color: var(--admin-table-head);
  --el-table-header-text-color: #6b7280;
  --el-table-text-color: var(--admin-ink);
  --el-table-border-color: var(--admin-divider);
  --el-table-row-hover-bg-color: #f6f8fa;
  font-size: 13px;
}
.brand-table :deep(.el-table__header-wrapper th.el-table__cell) { height: 44px; padding: 0; font-size: 12px; font-weight: 650; white-space: nowrap; }
.brand-table :deep(.el-table__header-wrapper th .cell) { position: relative; }
.brand-table :deep(.el-table__header-wrapper th:not(:last-child) .cell::after) { position: absolute; top: 50%; right: 0; width: 1px; height: 20px; transform: translateY(-50%); background: var(--admin-divider); content: ''; }
.brand-table :deep(.el-table__body > tbody > tr > td) { height: 48px; padding-block: 4px; }
.brand-table :deep(.el-table__body .el-button.is-link) { font-size: 13px; font-weight: 500; }
.brand-table :deep(.el-table__empty-text) { color: var(--admin-secondary); }
.brand-row-actions { display: flex; align-items: center; gap: 10px; }
.brand-row-actions :deep(.el-button + .el-button) { margin-left: 0; }
.brand-footer { margin-top: auto; }
.brand-column-choices { display: grid; gap: 6px; }
.brand-print-table { display: none; }

@media(max-width:900px){
  .brand-filter { flex-wrap: wrap; }
  .brand-filter-keyword { flex: 1 1 200px; max-width: none; min-width: 0; }
}
@media(max-width:720px){
  .brand-actions { justify-content: flex-start; }
  .brand-filter-keyword { flex: 1 1 100%; max-width: none; width: 100%; }
}
@media print {
  :global(.admin-shell:has(.brand-page) .sidebar),
  :global(.admin-shell:has(.brand-page) .topbar),
  :global(.admin-shell:has(.brand-page) .workspace-rail),
  :global(.admin-shell:has(.brand-page) .page-footer) { display: none; }
  :global(.admin-shell .workspace:has(.brand-page)) { width: 100%; margin: 0; background: #fff; }
  .brand-heading .brand-actions, .brand-tabs-bar, .brand-filter, .brand-table-wrap, .brand-footer { display: none; }
  .brand-results { border: 0; box-shadow: none; min-height: 0; }
  .brand-print-table { display: table; width: 100%; border-collapse: collapse; font-size: 12px; text-align: left; }
  .brand-print-table :is(th,td) { padding: 8px; border-bottom: 1px solid var(--admin-divider); }
}
</style>
