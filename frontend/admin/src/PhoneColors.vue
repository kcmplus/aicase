<script setup>
import {computed,onMounted,reactive,ref,watch} from 'vue';
import {useRoute,onBeforeRouteLeave} from 'vue-router';
import {Plus,Refresh,Upload} from '@element-plus/icons-vue';
import {api,can} from './api.js';
import AdminPagination from './AdminPagination.vue';
const route=useRoute();
const models=ref([]),modelId=ref(Number(route.query.phone_model)||null),rows=ref([]),statusFilter=ref(''),page=ref(1),pageSize=20,loading=ref(false),busy=ref(false),error=ref(''),notice=ref('');
const open=ref(false),editing=ref(null),form=reactive({rgb:{r:255,g:255,b:255}}),files=reactive({overlay:null,mask:null}),templateId=ref(''),review=ref('');
const initOpen=ref(false),initReport=ref(null),initError=ref('');
const initLabels={matched:'精确匹配',unmatched:'未匹配，跳过',ambiguous:'多匹配，跳过',needs_review:'待确认，跳过',would_create:'待新增停用草稿',created:'已新增停用草稿',existing:'已存在，保持原样'};
onBeforeRouteLeave(()=>!busy.value);
const allowed=action=>can(`management_api.${action}_phonecolor`);
const model=computed(()=>models.value.find(m=>m.id===modelId.value));
const filteredRows=computed(()=>rows.value.filter(row=>statusFilter.value===''?true:statusFilter.value==='true'?Boolean(row.active):!row.active));
const pagedRows=computed(()=>filteredRows.value.slice((page.value-1)*pageSize,page.value*pageSize));
const colorTabs=computed(()=>{
 const enabled=rows.value.filter(row=>row.active).length;
 return [
  {value:'',label:'全部颜色',count:rows.value.length},
  {value:'true',label:'已启用',count:enabled},
  {value:'false',label:'已停用',count:rows.value.length-enabled},
 ];
});
function selectStatusTab(value){statusFilter.value=value;}
watch([modelId,statusFilter],()=>{page.value=1;});
watch(filteredRows,list=>{const max=Math.max(1,Math.ceil(list.length/pageSize));if(page.value>max)page.value=max;});
const colorHex=computed({get:()=>[form.rgb?.r,form.rgb?.g,form.rgb?.b].every(Number.isInteger)?'#'+['r','g','b'].map(k=>form.rgb[k].toString(16).padStart(2,'0')).join(''):'#ffffff',set:value=>{if(/^#[0-9a-f]{6}$/i.test(value||''))form.rgb={r:parseInt(value.slice(1,3),16),g:parseInt(value.slice(3,5),16),b:parseInt(value.slice(5,7),16)};}});
const swatch=rgb=>`rgb(${rgb.r},${rgb.g},${rgb.b})`;
async function load(){
 loading.value=true;error.value='';rows.value=[];
 try{
  if(!modelId.value)return;
  const all=[];let p=1;
  while(true){const data=await api(`admin/phone-colors/?phone_model=${modelId.value}&page=${p}`);all.push(...data.results);if(!data.next)break;p++;}
  rows.value=all;
 }catch(e){error.value=e.message;}finally{loading.value=false;}
}
onMounted(async()=>{loading.value=true;try{models.value=await api('admin/phone-colors/options_catalog/');if(!models.value.some(m=>m.id===modelId.value))modelId.value=null;await load();}catch(e){error.value=e.message;}finally{loading.value=false;}});
function edit(row=null){
 editing.value=row;Object.assign(form,row?{code:row.code,name:row.name,rgb:{...row.rgb},region_note:row.region_note,source:row.source,sort_order:row.sort_order,is_default:row.is_default,active:row.active}:{code:'',name:'',rgb:{r:255,g:255,b:255},region_note:'',source:'',sort_order:0,is_default:false,active:false});
 files.overlay=files.mask=null;review.value='';templateId.value=row?.resource?.template_id||model.value?.templates?.[0]?.id||'';error.value='';notice.value='';open.value=true;
}
async function action(work,message){
 if(busy.value)return;
 busy.value=true;error.value='';notice.value='';
 try{await work();notice.value=message;await load();}catch(e){error.value=e.message;}finally{busy.value=false;}
}
async function save(){
 await action(async()=>{const body={...form,rgb:{...form.rgb}};if(!editing.value)body.phone_model=modelId.value;
  const row=await api(`admin/phone-colors/${editing.value?editing.value.id+'/':''}`,{method:editing.value?'PATCH':'POST',body});editing.value=row;Object.assign(form,{active:row.active});
 },'颜色配置已保存。');
}
async function upload(){
 if(!editing.value||!files.overlay||!files.mask)return;
 await action(async()=>{const body=new FormData();body.append('overlay',files.overlay);body.append('mask',files.mask);body.append('template_id',templateId.value);
  editing.value=await api(`admin/phone-colors/${editing.value.id}/resources/`,{method:'POST',body});form.active=false;review.value='';files.overlay=files.mask=null;
 },'新版本已保存并停用颜色，请核验当前资源后再启用。');
}
async function verify(){
 await action(async()=>{editing.value=await api(`admin/phone-colors/${editing.value.id}/verify-resources/`,{method:'POST',body:{version:editing.value.resource.version,review_note:review.value}});},'当前资源已人工核验；启用仍需单独保存。');
}
async function previewInitialization(){
 if(busy.value)return;
 initOpen.value=true;initReport.value=null;initError.value='';busy.value=true;
 try{initReport.value=await api('admin/phone-colors/initialize-reference/');}
 catch(e){initError.value=e.message;}finally{busy.value=false;}
}
async function initializeColors(){
 if(busy.value||!initReport.value||initReport.value.mode!=='preview')return;
 busy.value=true;initError.value='';
 try{
  initReport.value=await api('admin/phone-colors/initialize-reference/',{method:'POST',body:{reference_sha256:initReport.value.reference_sha256,confirm:true}});
  await load();
 }catch(e){initError.value=e.message+' 可重新预览核实；已有配置不会被覆盖。';}finally{busy.value=false;}
}
function closeInitialization(done){if(!busy.value)done();}
function close(done){if(!busy.value){if(typeof done==='function')done();else open.value=false;}}
</script>

<template>
 <section class="colors-page">
  <header class="colors-heading">
   <div>
    <h1>机型颜色</h1>
    <p class="muted">RGB 是近似显示色。颜色仅用于机身预览，不改变壳体 SKU、库存、打印模板或校准状态。</p>
   </div>
   <div class="colors-heading-actions">
    <el-button :disabled="busy||loading" @click="previewInitialization">预览初始化</el-button>
    <el-button v-if="allowed('add')" type="primary" :icon="Plus" :disabled="!modelId||busy" @click="edit()">新增颜色草稿</el-button>
   </div>
  </header>

  <el-alert v-if="error&&!open" :title="error" type="error" :closable="false"/>

  <section class="admin-card admin-list-card color-panel">
   <div v-if="modelId" class="admin-tabs-bar">
    <div class="admin-segmented-tabs" role="tablist" aria-label="颜色状态筛选">
     <button
      v-for="item in colorTabs"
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

   <div class="admin-filter-bar color-filter">
    <el-select v-model="modelId" class="color-model-select" filterable placeholder="选择现有机型" aria-label="选择颜色所属机型" :disabled="busy||loading" @change="load">
     <el-option v-for="item in models" :key="item.id" :value="item.id" :label="item.brand+' · '+item.name"/>
    </el-select>
    <el-button :icon="Refresh" :disabled="busy||loading" @click="load">刷新</el-button>
    <span v-if="modelId" class="record-count">共 {{filteredRows.length}} 项颜色配置</span>
   </div>

   <el-empty v-if="!modelId" description="请选择机型。颜色可选，未配置不影响原有有效预览。"/>
   <template v-else>
    <el-table v-loading="loading" :data="pagedRows" :max-height="'max(360px, calc(100dvh - 380px))'" empty-text="尚无颜色，颜色可选；用户端沿用原有效预览。">
     <el-table-column label="颜色 / RGB" min-width="200"><template #default="{row}"><span class="swatch" :style="{background:swatch(row.rgb)}"></span>{{row.name||row.code}} · <span class="tabular-nums">{{row.rgb.r}}, {{row.rgb.g}}, {{row.rgb.b}}</span></template></el-table-column>
     <el-table-column prop="code" label="稳定编码" min-width="150"/>
     <el-table-column prop="sort_order" label="排序" width="88"/>
     <el-table-column label="状态" width="130">
      <template #default="{row}">
       <el-tag :type="row.active?'success':'info'" effect="light" round>{{row.active?'启用':'停用'}}</el-tag>
       <el-tag v-if="row.is_default" type="warning" effect="light" round style="margin-left:6px">默认</el-tag>
      </template>
     </el-table-column>
     <el-table-column label="预览资源" min-width="200"><template #default="{row}">{{row.resource?`v${row.resource.version} · ${row.resource.verified_at?'已人工核验':'待人工核验'}`:'RGB 色块（未配置预览素材）'}}</template></el-table-column>
     <el-table-column label="操作" width="96" fixed="right"><template #default="{row}"><el-button link type="primary" @click="edit(row)">{{allowed('change')?'管理':'查看'}}</el-button></template></el-table-column>
    </el-table>
    <AdminPagination v-model:current-page="page" :total="filteredRows.length" :page-size="pageSize" :disabled="loading" unit="项颜色"/>
   </template>
  </section>

  <el-drawer v-model="initOpen" title="参考颜色初始化 · 预览与结果" size="min(1000px,100vw)" :before-close="closeInitialization" :close-on-click-modal="!busy" :close-on-press-escape="!busy" :show-close="!busy" destroy-on-close>
   <el-alert v-if="initError" :title="initError" type="error" :closable="false"/>
   <div v-loading="busy" class="initialization-report">
    <p>唯一资料：phone-color-reference.json。RGB 为近似显示色，官方资料核实不代表预览资源核验、库存可售或打印校准。当前机型筛选不限制此操作；以下列出全库实际匹配情况。</p>
    <template v-if="initReport">
     <el-alert :title="initReport.mode==='executed'?'本次执行已保存；新增项全部停用且无资源。':'以下为只读预览，尚未写入。执行时重新核对数据库，结果可能随配置变化。'" :type="initReport.mode==='executed'?'success':'info'" :closable="false"/>
     <p class="reference-digest">资料 v{{initReport.reference_version}} · {{initReport.researched_at}} · SHA-256 {{initReport.reference_sha256}}</p>
     <dl class="initialization-counts"><template v-for="[key,label] in [['total_models','参考机型'],['verified_models','已核实机型'],['reference_colors','参考颜色'],['matched_models','匹配机型'],['unmatched_models','未匹配'],['ambiguous_models','多匹配'],['needs_review_models','待确认'],['new_colors',initReport.mode==='executed'?'本次新增':'预计新增'],['existing_colors','已有保留']]" :key="key"><div><dt>{{label}}</dt><dd>{{initReport.summary[key]}}</dd></div></template></dl>
     <el-table :data="initReport.items" row-key="model_name" max-height="440">
      <el-table-column type="expand"><template #default="{row}"><p v-if="!row.colors.length">{{initLabels[row.result]}}；未导入颜色，未猜测其他机型或共用模板。</p><el-table v-else :data="row.colors"><el-table-column prop="code" label="编码" min-width="150"/><el-table-column prop="name" label="辅助名称" min-width="170"/><el-table-column label="近似 RGB" min-width="150"><template #default="{row:color}"><span class="swatch" :style="{background:swatch(color.rgb)}"></span>{{color.rgb.r}}, {{color.rgb.g}}, {{color.rgb.b}}</template></el-table-column><el-table-column label="处理" min-width="170"><template #default="{row:color}">{{initLabels[color.result]}}</template></el-table-column><el-table-column prop="region_note" label="区域 / 网络 / 特别版" min-width="250"/><el-table-column prop="source" label="来源（不抓取）" min-width="250"/></el-table></template></el-table-column>
      <el-table-column prop="brand" label="品牌" width="100"/><el-table-column prop="model_name" label="参考机型" min-width="190"/><el-table-column label="处理结果" min-width="160"><template #default="{row}">{{initLabels[row.result]}}</template></el-table-column><el-table-column label="现有机型 ID" min-width="130"><template #default="{row}">{{row.candidate_ids.join(', ')||'—'}}</template></el-table-column><el-table-column prop="notes" label="核实 / 待确认说明" min-width="250"/>
     </el-table>
    </template>
   </div>
   <template #footer><el-button :disabled="busy" @click="previewInitialization">重新预览</el-button><el-button v-if="allowed('add')" type="primary" :loading="busy" :disabled="busy||initReport?.mode!=='preview'" @click="initializeColors">确认仅新增停用草稿</el-button></template>
  </el-drawer>

  <el-drawer v-model="open" :title="(editing?'管理':'新增')+' · '+(model?.name||'机型')+'颜色'" size="min(760px,100vw)" :before-close="close" :close-on-click-modal="!busy" :close-on-press-escape="!busy" :show-close="!busy" destroy-on-close>
   <el-alert v-if="error" :title="error" type="error" :closable="false" class="form-alert"/><el-alert v-if="notice" :title="notice" type="success" :closable="false" class="form-alert"/>
   <el-form label-position="top" :disabled="busy||!(editing?allowed('change'):allowed('add'))" @submit.prevent="save">
    <el-form-item label="稳定颜色编码（创建后不可修改）" required><el-input v-model="form.code" :disabled="Boolean(editing)" maxlength="80" placeholder="例如 natural-titanium"/></el-form-item>
    <el-form-item label="辅助名称"><el-input v-model="form.name" maxlength="120"/></el-form-item>
    <el-form-item label="近似显示色 RGB" required><div class="rgb-fields"><el-color-picker v-model="colorHex" color-format="hex" aria-label="颜色取色器"/><label v-for="channel in ['r','g','b']" :key="channel">{{channel.toUpperCase()}} <el-input-number v-model="form.rgb[channel]" :min="0" :max="255" :precision="0" :aria-label="channel.toUpperCase()+'通道'"/></label><span>{{colorHex}}</span></div></el-form-item>
    <el-form-item label="区域 / 网络 / 特别版备注"><el-input v-model="form.region_note" maxlength="300"/></el-form-item>
    <el-form-item label="资料来源（不自动抓取）"><el-input v-model="form.source" maxlength="500"/></el-form-item>
    <el-form-item label="排序"><el-input-number v-model="form.sort_order" :min="0" :precision="0"/></el-form-item>
    <el-form-item label="默认项（每机型最多一项）"><el-switch v-model="form.is_default"/></el-form-item>
    <el-form-item label="启用颜色选项"><el-switch v-model="form.active"/></el-form-item>
    <el-button v-if="editing?allowed('change'):allowed('add')" type="primary" :loading="busy" native-type="submit">保存颜色配置</el-button>
   </el-form>
   <section v-if="editing" class="resource-panel">
    <h2>预览资源</h2><p>仅上传有权使用的 PNG。两张图须与所绑定模板尺寸一致，均含透明与不透明区域，每张最多 10 MB / 800 万像素。不得上传客户照片。资源替换后自动停用并等待重新核验。</p>
    <template v-if="editing.resource"><p>v{{editing.resource.version}} · {{editing.resource.width}} × {{editing.resource.height}} px · {{editing.resource.template_id}}</p><div class="previews"><figure v-for="role in ['overlay','mask']" :key="role"><a :href="editing.resource[role]" target="_blank" rel="noopener"><img :src="editing.resource[role]" :alt="role==='overlay'?'机身覆盖图':'透明遮罩'"/></a><figcaption>{{role==='overlay'?'机身覆盖图':'透明遮罩'}}</figcaption></figure></div><p>{{editing.resource.verified_at?'已核验：'+editing.resource.verified_by+' · '+editing.resource.verified_at:'尚未人工核验'}} {{editing.resource.review_note}}</p></template>
    <el-empty v-else description="缺资源，可保留停用草稿。"/>
    <div v-if="allowed('change')" class="color-section-box">
     <h3>上传新资源版本</h3>
     <el-select v-model="templateId" placeholder="选择所绑定的模板版本" aria-label="资源模板版本" :disabled="busy"><el-option v-for="t in model?.templates||[]" :key="t.id" :value="t.id" :label="`${t.id} · ${t.width} × ${t.height}`"/></el-select>
     <p v-if="!model?.templates?.length">当前机型没有可绑定的模板，先配置底图与遮罩。</p>
     <div class="color-file-row">
      <label class="upload-button"><el-icon><Upload/></el-icon>{{files.overlay?'已选：'+files.overlay.name:'选择机身覆盖图'}}<input type="file" accept="image/png" :disabled="busy" @change="files.overlay=$event.target.files[0]||null"/></label>
      <label class="upload-button"><el-icon><Upload/></el-icon>{{files.mask?'已选：'+files.mask.name:'选择透明遮罩'}}<input type="file" accept="image/png" :disabled="busy" @change="files.mask=$event.target.files[0]||null"/></label>
     </div>
     <el-button :loading="busy" :disabled="busy||!files.overlay||!files.mask||!templateId" @click="upload">上传新版本并停用</el-button>
    </div>
    <div v-if="allowed('verify')&&allowed('change')&&editing.resource" class="color-section-box">
     <h3>人工核验当前版本</h3>
     <p>检查链接中的实际资源、透明范围、尺寸和使用权。此操作不代表库存可售或真机打印已校准。</p>
     <el-input v-model="review" type="textarea" maxlength="500" :disabled="busy" placeholder="记录资源来源、检查内容与结果"/>
     <el-button style="margin-top:12px" :loading="busy" :disabled="busy||!review.trim()" @click="verify">核验 v{{editing.resource.version}}</el-button>
    </div>
   </section>
  </el-drawer>
 </section>
</template>

<style scoped>
.colors-page{display:grid;gap:16px;min-width:0}
.colors-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.colors-heading h1{margin:0 0 4px;font-size:24px;font-weight:700;color:var(--admin-ink)}
.colors-heading .muted{margin:0;font-size:13px}
.colors-heading-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.colors-heading-actions :deep(.el-button + .el-button){margin-left:0}
.color-panel{display:flex;flex-direction:column}
.color-model-select{width:340px;max-width:100%}
.tabular-nums{font-variant-numeric:tabular-nums}
.swatch{display:inline-block;width:18px;height:18px;border:1px solid var(--admin-divider);border-radius:50%;vertical-align:middle;margin-right:8px}
.rgb-fields{display:flex;flex-wrap:wrap;gap:12px;align-items:center}.rgb-fields .el-input-number{width:100px}
.resource-panel{margin-top:24px;padding-top:20px;border-top:1px solid var(--admin-divider)}
.resource-panel h2{font-size:16px;margin:0 0 8px;color:var(--admin-ink)}
.resource-panel p,.initialization-report p{font-size:13px;line-height:1.75;color:var(--admin-secondary)}
.previews{display:flex;gap:20px;margin:12px 0}.previews figure{margin:0}.previews img{width:130px;max-height:260px;object-fit:contain;background:repeating-conic-gradient(#e4e7ec 0% 25%,#fff 0% 50%) 0/16px 16px;border-radius:8px}.previews figcaption{font-size:12px;color:var(--admin-secondary);margin-top:6px}
.color-section-box{border:1px solid var(--admin-divider);border-radius:10px;background:var(--admin-canvas);margin-top:16px;padding:16px}
.color-section-box h3{font-size:14px;margin:0 0 12px;color:var(--admin-ink)}
.color-section-box .el-select{width:100%}
.color-file-row{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 14px}
.initialization-counts{display:flex;flex-wrap:wrap;gap:18px;padding:12px 16px;background:var(--admin-canvas);border:1px solid var(--admin-divider);border-radius:10px}
.initialization-counts dt{font-size:12px;color:var(--admin-secondary)}
.initialization-counts dd{margin:4px 0 0;font-size:20px;font-weight:700;color:var(--admin-ink);font-variant-numeric:tabular-nums}
.reference-digest{overflow-wrap:anywhere;font-size:12px}
.initialization-report{min-height:130px}
@media(max-width:650px){.color-model-select{width:100%}}
</style>
