<script setup>
import PhoneTemplateInfo from './PhoneTemplateInfo.vue';
import {computed,onMounted,onBeforeUnmount,ref,watch} from 'vue';
import {onBeforeRouteLeave} from 'vue-router';
import {InfoFilled,Refresh,Search} from '@element-plus/icons-vue';
import {ElMessage,ElMessageBox} from 'element-plus';
import {api,allRecords,can,session} from './api.js';
import {composePrompt,promptTemplates} from './prompt-templates.js';
import AdminPagination from './AdminPagination.vue';
defineProps({embedded:Boolean});

const definitions={
  style:{resource:'ai-styles',field:'prompt',model:'aistyle',label:'风格提示词'},
  model:{resource:'phone-models',field:'adaptation_prompt',model:'phonemodel',label:'机型适配提示词'},
};
const visible=key=>can(`management_api.view_${definitions[key].model}`);
const kind=ref('model');
const styles=ref([]),models=ref([]),loading=ref(false),error=ref(''),query=ref(''),statusFilter=ref(''),page=ref(1),pageSize=20;
const showTemplates=ref(false);
const open=ref(false),record=ref(null),editorKind=ref('model'),draft=ref(''),saving=ref(false),reading=ref(false),formError=ref(''),preset=ref(''),partner=ref(null);
const definition=computed(()=>definitions[editorKind.value]);
const editable=computed(()=>can(`management_api.change_${definition.value.model}`));
const dirty=computed(()=>Boolean(record.value)&&draft.value!==(record.value[definition.value.field]||''));
const statusTabs=computed(()=>{
  const configuredCount=models.value.filter(row=>configured(row,'model')).length;
  return [
    {value:'',label:'全部',count:models.value.length},
    {value:'configured',label:'已设置',count:configuredCount},
    {value:'empty',label:'未设置',count:models.value.length-configuredCount},
  ];
});
function selectStatusTab(value){statusFilter.value=value;}
const filteredRows=computed(()=>{
  const term=query.value.trim().toLowerCase();
  return models.value.filter(row=>{
    const hasPrompt=configured(row,'model');
    if(statusFilter.value==='configured'&&!hasPrompt)return false;
    if(statusFilter.value==='empty'&&hasPrompt)return false;
    return !term||`${row.name} ${row.code} ${row.adaptation_prompt||''}`.toLowerCase().includes(term);
  });
});
const pagedRows=computed(()=>filteredRows.value.slice((page.value-1)*pageSize,page.value*pageSize));
watch([query,statusFilter],()=>{page.value=1;});
watch(filteredRows,list=>{const maxPage=Math.max(1,Math.ceil(list.length/pageSize));if(page.value>maxPage)page.value=maxPage;});

const templates=computed(()=>promptTemplates.filter(t=>t.kind===editorKind.value&&(t.id!=='iphone15pro-study'||record.value?.name==='iPhone 15 Pro')));
const partners=computed(()=>editorKind.value==='style'?models.value:styles.value);
const combined=computed(()=>{
  if(!record.value)return '';
  const current={...record.value,[definition.value.field]:draft.value};
  const other=partners.value.find(row=>row.id===partner.value);
  return editorKind.value==='style'?composePrompt(current,other):composePrompt(other,current);
});
const formatDate=value=>value?new Date(value).toLocaleString('zh-CN'):'—';
const configured=(row,key)=>Boolean(row[definitions[key].field]?.trim());
const excerpt=(row,key)=>(row[definitions[key].field]||'').replace(/\s+/g,' ').slice(0,95);

async function load(){
  loading.value=true;error.value='';
  const keys=Object.keys(definitions).filter(visible);
  const results=await Promise.allSettled(keys.map(key=>allRecords(definitions[key].resource)));
  for(let i=0;i<keys.length;i++){
    const target=keys[i]==='style'?styles:models;
    if(results[i].status==='fulfilled')target.value=results[i].value;
    else{target.value=[];error.value+=`${definitions[keys[i]].label}加载失败：${results[i].reason.message} `;}
  }
  loading.value=false;
}
async function edit(row){
  editorKind.value=kind.value;record.value=null;draft.value='';formError.value='';preset.value='';partner.value=null;open.value=true;reading.value=true;
  try{
    const data=await api(`admin/${definition.value.resource}/${row.id}/`);
    record.value=data;draft.value=data[definition.value.field]||'';
  }catch(e){formError.value=e.message;}finally{reading.value=false;}
}
async function save(){
  if(!record.value||!editable.value||saving.value)return;
  saving.value=true;formError.value='';
  try{
    const data=await api(`admin/${definition.value.resource}/${record.value.id}/`,{method:'PATCH',body:{[definition.value.field]:draft.value}});
    record.value=data;draft.value=data[definition.value.field]||'';
    ElMessage.success('提示词已保存到后台');await load();
  }catch(e){formError.value=e.message;}finally{saving.value=false;}
}
async function confirmDiscard(){
  if(saving.value||reading.value)return false;
  if(!dirty.value)return true;
  try{await ElMessageBox.confirm('提示词有未保存的修改，关闭后将丢弃这些修改。','关闭编辑',{confirmButtonText:'丢弃修改',cancelButtonText:'继续编辑',type:'warning'});return true;}catch{return false;}
}
async function close(done){if(await confirmDiscard()){record.value=null;draft.value='';typeof done==='function'?done():open.value=false;}}
async function fillTemplate(){
  const template=templates.value.find(item=>item.id===preset.value);
  if(!template||!editable.value)return;
  if(draft.value.trim()){
    try{await ElMessageBox.confirm('模板将替换编辑框里的内容。点击保存后才会更新后台。','填入模板',{confirmButtonText:'填入',cancelButtonText:'取消'});}catch{return;}
  }
  draft.value=template.text;
}
async function copy(){try{await navigator.clipboard.writeText(combined.value);ElMessage.success('已复制组合提示词');}catch{ElMessage.warning('复制失败，请在预览框内选中文本后复制。');}}
function resetFilters(){query.value='';statusFilter.value='';page.value=1;}
function beforeUnload(event){if(dirty.value){event.preventDefault();event.returnValue='';}}
onMounted(()=>{load();window.addEventListener('beforeunload',beforeUnload);});
onBeforeUnmount(()=>window.removeEventListener('beforeunload',beforeUnload));
onBeforeRouteLeave(()=>confirmDiscard());
</script>

<template>
  <section class="prompt-page">
    <header class="prompt-heading">
      <div>
        <h1>机型适配</h1>
        <p class="muted">维护各机型的英文构图提示词（如主体位置、镜头避让与裁切安全区），提示词仅保存在后台。</p>
      </div>
      <div class="prompt-heading-actions">
        <el-tooltip placement="bottom-end" effect="light">
          <template #content>
            <div class="prompt-tip">用英文保存各机型的构图要求；文字规则不能替代实测打印模板，修改不会自动重新生成效果图。</div>
          </template>
          <el-button :icon="InfoFilled" @click="showTemplates=!showTemplates">{{showTemplates?'收起本地模板':'本地模板参考'}}</el-button>
        </el-tooltip>
        <router-link v-if="session.user?.is_superuser" to="/settings/ai">
          <el-button>生图服务配置</el-button>
        </router-link>
        <el-button :icon="Refresh" :loading="loading" @click="load">刷新</el-button>
      </div>
    </header>

    <el-collapse-transition>
      <section v-if="showTemplates" class="admin-card template-drawer-card">
        <PhoneTemplateInfo/>
      </section>
    </el-collapse-transition>

    <el-alert v-if="error" :title="error" type="error" :closable="false"/>

    <section class="admin-card admin-list-card prompt-panel">
      <div class="admin-tabs-bar">
        <div class="admin-segmented-tabs" role="tablist" aria-label="配置状态筛选">
          <button
            v-for="item in statusTabs"
            :key="item.value"
            type="button"
            role="tab"
            class="admin-tab"
            :class="{'is-active':statusFilter===item.value}"
            :aria-selected="statusFilter===item.value"
            @click="selectStatusTab(item.value)"
          >
            <span>{{item.label}}</span>
            <span class="admin-tab-count">{{item.count}}</span>
          </button>
        </div>
      </div>

      <div class="admin-filter-bar prompt-filter">
        <el-input v-model="query" class="prompt-filter-input" :prefix-icon="Search" aria-label="搜索提示词" placeholder="搜索机型名称、标识或提示词内容" clearable/>
        <el-button v-if="query||statusFilter" @click="resetFilters">重置</el-button>
        <span class="record-count">共 {{filteredRows.length}} 条配置</span>
      </div>

      <el-table v-loading="loading" :data="pagedRows" :max-height="'max(360px, calc(100dvh - 380px))'" empty-text="暂无匹配机型">
        <el-table-column label="机型" min-width="180">
          <template #default="{row}">
            <strong class="cell-name">{{row.name}}</strong>
            <div class="prompt-code">{{row.code}}{{row.active?'':' · 已停用'}}</div>
          </template>
        </el-table-column>
        <el-table-column label="配置状态" width="110">
          <template #default="{row}">
            <el-tag :type="configured(row,'model')?'success':'info'" effect="light" round>
              {{configured(row,'model')?'已设置':'未设置'}}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="提示词内容" min-width="280">
          <template #default="{row}">
            <p class="prompt-excerpt">{{excerpt(row,'model')||'尚未填写，打开后可编辑或填入模板。'}}</p>
          </template>
        </el-table-column>
        <el-table-column label="最后更新" width="175">
          <template #default="{row}">{{formatDate(row.updated_at)}}</template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{row}">
            <el-button link type="primary" :aria-label="'查看提示词 '+row.name" @click="edit(row)">
              {{can(`management_api.change_${definitions.model.model}`)?'查看 / 编辑':'查看'}}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <AdminPagination v-model:current-page="page" :total="filteredRows.length" :page-size="pageSize" :disabled="loading"/>
    </section>

    <el-drawer v-model="open" :title="definition.label+(record?' · '+record.name:'')" size="760px" :before-close="close" :close-on-click-modal="!saving&&!reading" :close-on-press-escape="!saving&&!reading" :show-close="!saving&&!reading" destroy-on-close>
      <div v-loading="reading">
        <el-alert v-if="formError" :title="formError" type="error" :closable="false" class="form-alert"/>
        <template v-if="record">
          <div class="prompt-meta"><el-tag :type="editable?'success':'info'" effect="light" round>{{editable?'可编辑':'仅查看'}}</el-tag><span>更新于 {{formatDate(record.updated_at)}}</span><el-tag v-if="dirty" type="warning" effect="light" round>未保存</el-tag></div>
          <el-alert v-if="editorKind==='model'" title="请以实际壳型的打印模板为准。填写适配提示词不会将机型标记为打印已校准。" type="info" :closable="false" class="form-alert"/>
          <div v-if="editable" class="template-row"><el-select v-model="preset" aria-label="选择提示词模板" placeholder="选择一个模板作为起点" :disabled="saving"><el-option v-for="item in templates" :key="item.id" :value="item.id" :label="item.name"/></el-select><el-button :disabled="!preset||saving" @click="fillTemplate">填入模板</el-button></div>
          <label class="prompt-label" for="prompt-draft">{{definition.label}}</label>
          <el-input id="prompt-draft" v-model="draft" type="textarea" :rows="13" :readonly="!editable" :disabled="saving" maxlength="4000" show-word-limit :placeholder="'描述此机型的画布比例、镜头避让和主体安全区域…'"/>
          <p class="muted draft-note">{{editable?'修改后点击保存；留空保存可清除这份提示词。':'你可以查看和复制提示词，修改需要相应管理权限。'}}</p>
          <div class="prompt-preview">
            <h2>组合预览</h2><p class="muted">将风格与机型要求放在一起，方便复制测试。此处不会发起生图请求。{{dirty?'当前预览包含未保存的修改。':''}}</p>
            <el-select v-if="partners.length" v-model="partner" clearable filterable aria-label="选择预览风格" placeholder="选择风格，一起预览生成要求"><el-option v-for="item in partners" :key="item.id" :value="item.id" :label="item.name+(item.active?'':'（已停用）')"/></el-select>
            <p v-else class="muted">暂无可选择的风格，或当前账号没有查看权限。</p>
            <p v-if="partner&&!configured(partners.find(item=>item.id===partner)||{},'style')" class="prompt-warning">所选风格尚未设置提示词，组合内容暂不包含对应要求。</p>
            <el-input :model-value="combined" aria-label="组合提示词预览" type="textarea" :rows="8" readonly/>
            <el-button @click="copy" :disabled="!combined">复制组合提示词</el-button>
          </div>
        </template>
      </div>
      <template #footer><div class="drawer-footer"><span>{{dirty?'有未保存的修改':'配置保存在服务端'}}</span><el-button :disabled="saving||reading" @click="close">关闭</el-button><el-button v-if="record&&editable" type="primary" :loading="saving" :disabled="!dirty||reading" @click="save">保存提示词</el-button></div></template>
    </el-drawer>
  </section>
</template>

<style scoped>
.prompt-page{display:grid;gap:16px;min-width:0}
.prompt-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.prompt-heading h1{margin:0 0 4px;font-size:24px;font-weight:700;color:var(--admin-ink)}
.prompt-heading .muted{margin:0;font-size:13px}
.prompt-heading-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.prompt-heading-actions :deep(.el-button + .el-button){margin-left:0}
.prompt-tip{max-width:320px;font-size:12px;line-height:1.6}
.template-drawer-card{padding:16px 20px}
.prompt-panel{display:flex;flex-direction:column}
.prompt-filter-input{max-width:340px;flex:1 1 220px}
.prompt-excerpt{font-size:12px;line-height:1.6;margin:0;color:var(--admin-secondary);white-space:normal;overflow-wrap:anywhere}
.prompt-code{font-size:11px;color:#9ca3af;margin-top:3px}
.prompt-meta{display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--admin-secondary);margin-bottom:20px}
.template-row{display:flex;gap:10px;margin:20px 0}
.template-row .el-select{flex:1;min-width:0}
.prompt-label{display:block;font-size:13px;color:var(--admin-ink);font-weight:600;margin:0 0 10px}
.draft-note{font-size:12px;margin:10px 0 22px}
.prompt-preview{background:var(--admin-canvas);border:1px solid var(--admin-divider);border-radius:10px;padding:18px;margin-top:24px}
.prompt-preview h2{font-size:15px;margin:0 0 8px;color:var(--admin-ink)}
.prompt-preview>.muted{font-size:12px}
.prompt-preview .el-select{margin-bottom:14px}
.prompt-preview .el-button{margin-top:12px}
.prompt-warning{font-size:12px;line-height:1.6;color:#b45309}
.prompt-page :deep(textarea){line-height:1.8;font-size:13px;overflow-wrap:anywhere}
@media(max-width:700px){.prompt-preview{padding:14px}.prompt-filter-input{max-width:none;width:100%;flex:1 1 100%}}
</style>
