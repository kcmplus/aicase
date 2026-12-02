<script setup>
import {computed,nextTick,onBeforeUnmount,onMounted,reactive,ref,watch} from 'vue';
import {onBeforeRouteLeave,onBeforeRouteUpdate,useRoute} from 'vue-router';
import {ElMessage,ElMessageBox} from 'element-plus';
import {InfoFilled,Plus,Refresh,Search,Setting} from '@element-plus/icons-vue';
import {api,can,session} from './api.js';
import InventoryRecord from './InventoryRecord.vue';
import {visibleInventorySections} from './inventory-navigation.js';
import AdminPagination from './AdminPagination.vue';
const props=defineProps({connectionsOnly:{type:Boolean,default:false}});
const permit=p=>can('management_api.'+p);
const route=useRoute();
const demoMode=computed(()=>import.meta.env.DEV&&route.query.demo==='1'&&!props.connectionsOnly);
const sections=computed(visibleInventorySections);
const tab=computed(()=>props.connectionsOnly?'':route.meta.inventorySection||route.params.inventorySection||sections.value[0]?.key||'');
const rows=ref([]),total=ref(0),page=ref(1),search=ref(''),device=ref(''),state=ref('');
const appliedSearch=ref('');
const pageSize=20;
const tableHeight='max(360px, calc(100dvh - 380px))';
const rowNumber=index=>(page.value-1)*pageSize+index+1;
const loading=ref(false),error=ref(''),options=ref({devices:[],phone_models:[],connections:[],base_urls:[]});
const syncing=ref(null),connections=ref([]),connectionsError=ref('');
const syncingModels=ref(false),modelSyncResult=ref(null);
const discovering=ref(null),discoveryResult=ref(''),discoveryStatus=ref('success');
function deviceInfoUrl(row){
 const url=new URL('/device.html',import.meta.env.DEV?'http://127.0.0.1:4173':location.origin);
 url.search=new URLSearchParams({mode:'info',device_id:row.vendor_device_id,shop_id:row.shop_id,lang:'zh-CN'}).toString();
 return url.href;
}
async function syncDevices(connection){
 if(discovering.value!==null)return;
 discovering.value=connection.id;connectionsError.value='';discoveryResult.value='';
 try{const result=await api(`admin/device-connections/${connection.id}/sync-devices/`,{method:'POST',body:{}});discoveryResult.value=result.message;discoveryStatus.value=result.status==='success'?'success':'warning';await refresh();await loadConnections();}
 catch(e){connectionsError.value=e.message;}finally{discovering.value=null;}
}
const editOpen=ref(false),kind=ref(''),editing=ref(null),form=reactive({}),saving=ref(false),formError=ref(''),saved=ref('');
const recordMode=ref('edit');
const dirty=computed(()=>editOpen.value&&recordMode.value==='edit'&&JSON.stringify(form)!==saved.value);
let returnFocus;
function openRecord(type,row,mode){
 if(!editOpen.value)returnFocus=document.activeElement;
 kind.value=type;editing.value=row;formError.value='';recordMode.value=mode;editOpen.value=true;
}
async function hideRecord(){
 editOpen.value=false;
 const previous=returnFocus;
 returnFocus=null;
 await nextTick();
 if(previous?.isConnected)previous.focus();
}
function showProduct(row){openRecord('product',row,'detail');}
const schema=computed(()=>sections.value.find(section=>section.key===tab.value));
const title=computed(()=>({product:recordMode.value==='detail'?'商品详情':'编辑商品映射',stock:'设备商品设置',device:editing.value?'编辑设备':'登记设备',connection:editing.value?'编辑连接':'新增连接'}[kind.value]));
const time=v=>v?new Date(v).toLocaleString('zh-CN'):'尚未同步';
const caseStyle=v=>({standard:'普通款',magnetic:'磁吸款'}[v]||'待确认');
const specs=v=>(v||[]).map(s=>`${s.spec_name}：${s.spec_value}`).join(' · ')||'未提供规格';
const statusText={never:'未同步',running:'同步中',success:'成功',failed:'失败'};
let requestId=0;
async function loadOptions(){options.value=await api('admin/inventory/options/');}
async function load(){
 if(!schema.value)return;
 const id=++requestId;loading.value=true;error.value='';
 const q=new URLSearchParams({page:page.value,search:appliedSearch.value});
 if(device.value&&tab.value!=='devices')q.set('device',device.value);
 if(tab.value==='stocks'&&state.value)q.set('state',state.value);
 if(tab.value==='products'&&state.value==='unmapped')q.set('unmapped','true');
 try{const data=await api(`admin/${schema.value.path}/?${q}`);if(id===requestId){rows.value=data.results;total.value=data.count;}}
 catch(e){if(id===requestId){error.value=e.message;rows.value=[];total.value=0;}}
 finally{if(id===requestId)loading.value=false;}
}
function filter(){appliedSearch.value=search.value.trim();page.value=1;load();}
function resetFilters(){search.value='';device.value='';state.value='';modelSyncResult.value=null;filter();}
function changePage(next){if(next===page.value)return;page.value=next;load();}
const stateTabs=computed(()=>{
 if(tab.value==='stocks')return [
  {value:'',label:'全部库存'},
  {value:'empty',label:'缺货'},
  {value:'low',label:'低库存'},
  {value:'stale',label:'数据已过期'},
 ];
 if(tab.value==='products')return [
  {value:'',label:'全部商品'},
  {value:'unmapped',label:'待映射机型'},
 ];
 return [];
});
function selectStateTab(value){
 if(state.value===value)return;
 state.value=value;
 filter();
}
watch(tab,section=>{
 if(!section)return;
 state.value='';search.value='';rows.value=[];total.value=0;modelSyncResult.value=null;filter();
});
async function refresh(){try{await loadOptions();if(!props.connectionsOnly)await load();}catch(e){error.value=e.message;}}
async function loadConnections(){
 connectionsError.value='';
 try{let all=[],next='admin/device-connections/';while(next){const data=await api(next);all.push(...data.results);next=data.next?data.next.split('/api/v1/')[1]:null;if(data.next&&!next)throw Error('连接列表地址不正确。');}connections.value=all;}
 catch(e){connectionsError.value=e.message;}
}
function edit(type,row=null){
 Object.keys(form).forEach(k=>delete form[k]);
 if(type==='product')Object.assign(form,{phone_model:row.phone_model,display_name:row.display_name,active:row.active});
 if(type==='stock')Object.assign(form,{active:row.active,low_stock_threshold:row.low_stock_threshold});
 if(type==='device')Object.assign(form,{name:row?.name||'',connection:row?.connection||null,vendor_device_id:row?.vendor_device_id||'',location_note:row?.location_note||'',name_source:row?.name_source||'supplier',location_source:row?.location_source||'supplier',installation_note:row?.installation_note||'',supplier_coordinate_type:row?.supplier_coordinate_type||'',active:row?.active??true,...(row?{revision:row.revision}:{})});
 if(type==='connection')Object.assign(form,{name:row?.name||'',base_url:row?.base_url||options.value.base_urls[0]||'',shop_id:row?.shop_id||'',payment_currency:row?.payment_currency??'USD',authorization:'',active:row?.active??true,...(row?{revision:row.revision}:{})});
 saved.value=JSON.stringify(form);openRecord(type,row,'edit');
}
async function save(){
 if(saving.value||!editOpen.value||recordMode.value!=='edit')return;
 saving.value=true;formError.value='';
 const path={product:'inventory/products',stock:'inventory/stocks',device:'devices',connection:'device-connections'}[kind.value];
 const body={...form};if(kind.value==='device'&&!body.name&&body.name_source==='supplier')body.name=editing.value?.provider_profile?.device_name||('打印设备 '+body.vendor_device_id);if(kind.value==='connection'&&editing.value&&!body.authorization)delete body.authorization;
 try{await api(`admin/${path}/${editing.value?editing.value.id+'/':''}`,{method:editing.value?'PATCH':'POST',body});
  if('authorization' in form)form.authorization='';saved.value=JSON.stringify(form);await hideRecord();ElMessage.success('已保存');await refresh();if(props.connectionsOnly)await loadConnections();
 }catch(e){formError.value=e.message;}finally{saving.value=false;}
}
async function closeEdit(){
 if(saving.value)return false;
 if(dirty.value){try{await ElMessageBox.confirm('修改尚未保存，是否丢弃？','关闭编辑',{confirmButtonText:'丢弃',cancelButtonText:'继续编辑'});}catch{return false;}}
 if('authorization' in form)form.authorization='';await hideRecord();return true;
}
async function syncProfile(row){
 if(discovering.value!==null)return;discovering.value=row.connection;
 try{const result=await api(`admin/devices/${row.id}/sync-profile/`,{method:'POST',body:{}});ElMessage.success(result.message);await refresh();}
 catch(e){ElMessage.error(e.message);await load();}finally{discovering.value=null;}
}
async function sync(id){
 if(syncing.value!==null)return;syncing.value=id;
 try{const result=await api(`admin/devices/${id}/sync/`,{method:'POST',body:{}});if(result.status==='success')ElMessage.success(result.message);else ElMessage.warning(result.message);await refresh();}
 catch(e){ElMessage.error(e.message);await load();}finally{syncing.value=null;}
}
async function syncModels(){
 if(!device.value||syncingModels.value)return;
 syncingModels.value=true;modelSyncResult.value=null;
 try{modelSyncResult.value=await api('admin/inventory/products/sync-models/',{method:'POST',body:{device:device.value}});await refresh();}
 catch(e){ElMessage.error(e.message);}finally{syncingModels.value=false;}
}
function unload(e){if(dirty.value){e.preventDefault();e.returnValue='';}}
onMounted(()=>{refresh();if(props.connectionsOnly)loadConnections();window.addEventListener('beforeunload',unload);});
onBeforeUnmount(()=>{requestId++;window.removeEventListener('beforeunload',unload);if('authorization' in form)form.authorization='';});
onBeforeRouteLeave(()=>editOpen.value?closeEdit():true);
onBeforeRouteUpdate((to,from)=>editOpen.value&&((to.meta.inventorySection||to.params.inventorySection)!==(from.meta.inventorySection||from.params.inventorySection)||to.query.demo!==from.query.demo)?closeEdit():true);
</script>

<template>
 <section class="inventory-page">
  <template v-if="!connectionsOnly">
  <div v-show="!editOpen" class="inventory-list">
   <header class="inventory-heading">
    <h1 class="inventory-list-title">{{schema?.label||"商品与库存"}}</h1>
    <div class="inventory-actions inventory-commands">
     <el-button v-if="session.user?.is_superuser&&!demoMode" :icon="Setting" @click="$router.push('/settings/connections')">设备连接配置</el-button>
     <el-button :icon="Refresh" :loading="loading" @click="refresh">刷新列表</el-button>
     <el-button v-if="tab==='devices'&&permit('add_device')" :icon="Plus" type="primary" @click="edit('device')">登记设备</el-button>
     <el-button v-if="tab==='products'&&options.can_sync_models" type="primary" :loading="syncingModels" :disabled="!device||syncingModels" @click="syncModels">同步所选设备机型</el-button>
     <el-button v-if="tab==='stocks'&&device&&permit('sync_device')" type="primary" :loading="syncing===device" :disabled="syncing!==null" @click="sync(device)">同步所选设备</el-button>
    </div>
   </header>
   <form class="inventory-card inventory-filters" aria-label="商品与库存筛选" @submit.prevent="filter">
    <label class="inventory-field">
     <span>关键词</span>
     <el-input v-model="search" :prefix-icon="Search" clearable :placeholder="tab==='devices'?'设备名称 / 编号 / 位置':'商品名称 / 编号 / 机型'" @clear="filter"/>
    </label>
    <label v-if="tab!=='devices'" class="inventory-field">
     <span>设备</span>
     <el-select v-model="device" clearable filterable placeholder="全部设备" aria-label="设备" @change="filter">
      <el-option v-for="d in options.devices" :key="d.id" :value="d.id" :label="d.name + ' · ' + d.vendor_device_id"/>
     </el-select>
    </label>
    <div class="inventory-actions inventory-filter-actions">
     <el-button type="primary" native-type="submit">查询</el-button>
     <el-button native-type="button" @click="resetFilters">重置</el-button>
    </div>
   </form>


   <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon/>
   <template v-if="tab==='products'&&modelSyncResult">
    <el-alert :title="modelSyncResult.device_name + '：' + modelSyncResult.message" :type="modelSyncResult.skipped?'warning':'success'" :closable="false" show-icon/>
    <p v-for="item in modelSyncResult.items.filter(i=>i.status==='skipped')" :key="item.product" class="inventory-hint">商品 {{item.goods_id}}：{{item.message}}</p>
   </template>

   <section v-if="schema" class="inventory-card admin-list-card inventory-results" aria-labelledby="inventory-table-title">
    <div v-if="stateTabs.length" class="admin-tabs-bar inventory-tabs-bar">
     <div class="admin-segmented-tabs" role="tablist" :aria-label="tab==='stocks'?'库存状态筛选':'机型映射筛选'">
      <button
       v-for="item in stateTabs"
       :key="item.value"
       type="button"
       role="tab"
       class="admin-tab"
       :class="{'is-active':state===item.value}"
       :aria-selected="state===item.value"
       @click="selectStateTab(item.value)"
      >
       <span>{{item.label}}</span>
      </button>
     </div>
    </div>
    <header class="inventory-results-head">
     <div>
      <h2 id="inventory-table-title">{{schema.title}}</h2>
      <span aria-live="polite">共 {{total}} {{schema.unit}}</span>
     </div>
     <el-tooltip v-if="schema.hint" placement="top-end" effect="light">
      <template #content><div class="inventory-tip-content">{{schema.hint}}</div></template>
      <button type="button" class="inventory-help"><el-icon aria-hidden="true"><InfoFilled/></el-icon>查看说明</button>
     </el-tooltip>
    </header>
    <el-table v-if="tab==='products'" key="products" v-loading="loading" :data="rows" row-key="id" class="inventory-data" :max-height="tableHeight" aria-label="商品总表" empty-text="暂无商品，请先登记设备并同步库存。">
     <el-table-column type="index" label="序号" :index="rowNumber" width="56" align="center"/>
     <el-table-column label="供应商商品编号" min-width="128" show-overflow-tooltip>
      <template #default="{row}"><span class="inventory-product-id">{{row.goods_id||'—'}}</span></template>
     </el-table-column>
     <el-table-column label="商品名称" min-width="208" show-overflow-tooltip>
      <template #default="{row}">
       <div class="inventory-product">
        <span class="inventory-product-initial" aria-hidden="true">{{(row.display_name||row.name||'—').slice(0,1)}}</span>
        <strong>{{row.display_name||row.name}}</strong>
       </div>
      </template>
     </el-table-column>
     <el-table-column label="品牌" min-width="100" show-overflow-tooltip>
      <template #default="{row}">{{row.brand_name||'—'}}</template>
     </el-table-column>
     <el-table-column label="规格" min-width="170" show-overflow-tooltip>
      <template #default="{row}">{{specs(row.specs)}}</template>
     </el-table-column>
     <el-table-column label="手机壳物料" min-width="104"><template #default="{row}">{{caseStyle(row.case_material)}}</template></el-table-column>
     <el-table-column prop="connection_name" label="来源连接" min-width="128" show-overflow-tooltip/>
     <el-table-column label="本地机型" min-width="142" show-overflow-tooltip>
      <template #default="{row}"><strong>{{row.phone_model_name||'待映射'}}</strong><div class="inventory-secondary">{{row.print_ready?'机型已标记校准':'待打印校准'}}</div></template>
     </el-table-column>
     <el-table-column label="我方配置" min-width="142" show-overflow-tooltip>
      <template #default="{row}"><el-tag :type="row.active?'success':'info'" size="small">{{row.active?'启用':'停用'}}</el-tag><div v-for="note in row.publication_notes" :key="note" class="inventory-secondary">{{note}}</div></template>
     </el-table-column>
     <el-table-column label="更新时间" min-width="162"><template #default="{row}">{{row.updated_at?time(row.updated_at):'—'}}</template></el-table-column>
     <el-table-column label="操作" width="132" fixed="right">
      <template #default="{row}">
       <div class="inventory-row-actions">
        <el-button link type="primary" @click="showProduct(row)">详情</el-button>
        <el-button v-if="permit('change_supplierproduct')" link type="primary" @click="edit('product',row)">编辑映射</el-button>
       </div>
      </template>
     </el-table-column>
    </el-table>
  <el-table v-else-if="tab==='stocks'" key="stocks" v-loading="loading" :data="rows" row-key="id" class="inventory-data" :max-height="tableHeight" aria-label="库存快照" empty-text="暂无库存快照，请在设备管理中同步库存。">
   <el-table-column type="expand"><template #default="{row}"><div class="inventory-expanded"><p>{{specs(row.specs)}} · {{row.lanes.length}} 条货道</p><el-table :data="row.lanes" size="small"><el-table-column prop="lane_number" label="货道编号"/><el-table-column prop="vendor_record_id" label="货道记录 ID"/><el-table-column prop="stock" label="剩余库存"/><el-table-column label="采集时间"><template #default="{row:lane}">{{time(lane.observed_at)}}</template></el-table-column></el-table><p class="inventory-secondary">货道仅用于查看；下单由设备方选道。{{row.template_url?'供应商已提供模板，仍需审核校准。':'供应商模板待补充，可再次同步。'}}</p><div v-if="row.template_asset?.image" class="inventory-template-preview"><a :href="row.template_asset.image" target="_blank" rel="noopener"><img :src="row.template_asset.image" :alt="row.phone_model_name+' 供应商底图'" loading="lazy"/></a><span>{{row.template_asset.width}} × {{row.template_asset.height}} px · {{row.template_asset.mask?'预览遮罩已生成':'遮罩待补充'}}</span></div><a v-if="row.template_url" :href="row.template_url" target="_blank" rel="noopener noreferrer">查看供应商模板</a><router-link v-if="permit('view_phonemodel')" to="/phone-models" class="inventory-template-link">在机型管理查看底图与遮罩</router-link></div></template></el-table-column>
   <el-table-column type="index" label="序号" :index="rowNumber" width="56" align="center"/>
   <el-table-column label="手机壳物料" min-width="110"><template #default="{row}">{{caseStyle(row.case_material)}}</template></el-table-column>
   <el-table-column label="商品 / 设备" min-width="220"><template #default="{row}"><strong>{{row.product_name}}</strong><div class="inventory-secondary">{{row.device_name}} · 商品 {{row.goods_id}}</div><div class="inventory-secondary">{{specs(row.specs)}}</div></template></el-table-column>
   <el-table-column label="库存合计" width="120"><template #default="{row}"><strong>{{row.stock}}</strong><el-tag v-if="row.low_stock" :type="row.stock===0?'danger':'warning'" size="small">{{row.stock===0?'缺货':'低库存'}}</el-tag></template></el-table-column>
   <el-table-column label="来源价格" min-width="140"><template #default="{row}">{{row.source_price??'—'}}<div class="inventory-secondary">{{row.source_currency||'币种未提供'}}</div></template></el-table-column>
   <el-table-column label="数据状态" min-width="190"><template #default="{row}"><el-tag :type="row.stale?'warning':'success'">{{row.stale?'已过期':'最近快照'}}</el-tag><div v-if="!row.device_active" class="inventory-secondary">设备或连接已停用</div><div class="inventory-secondary">{{time(row.observed_at)}}</div></template></el-table-column>
   <el-table-column label="预警阈值" width="100" prop="low_stock_threshold"/>
   <el-table-column v-if="permit('change_deviceproduct')" label="操作" width="94" fixed="right"><template #default="{row}"><el-button link type="primary" @click="edit('stock',row)">设置</el-button></template></el-table-column>
  </el-table>
  <el-table v-else-if="tab==='devices'" key="devices" v-loading="loading" :data="rows" row-key="id" class="inventory-data" :max-height="tableHeight" aria-label="设备清单" empty-text="尚未登记设备。先配置供应商连接，再登记设备。">
   <el-table-column type="index" label="序号" :index="rowNumber" width="56" align="center"/>
   <el-table-column label="设备" min-width="180"><template #default="{row}"><strong>{{row.display_identity?.name||row.name}}</strong><div class="inventory-secondary">设备 {{row.vendor_device_id}} · 商家 {{row.shop_id}}</div><div class="inventory-secondary">{{row.provider_profile?.device_num||'设备序列号待同步'}}</div><div class="inventory-secondary">{{row.display_identity?.location||'未填写设备位置'}}</div></template></el-table-column>
   <el-table-column label="资料来源" min-width="250"><template #default="{row}"><div>名称：{{row.name_source==='supplier'?'跟随供应商':'人工指定'}} · 地址：{{row.location_source==='supplier'?'跟随供应商':'人工指定'}}</div><div class="inventory-secondary">供应商名称：{{row.provider_profile?.device_name||'未提供'}}</div><div class="inventory-secondary">供应商地址：{{row.provider_profile?.address||'未提供'}}</div><div class="inventory-secondary">资料采集：{{time(row.provider_profile_at)}}</div><div class="inventory-secondary">{{row.profile_sync_message}}</div><div v-for="key in ['name_warning','address_warning','coordinate_error']" :key="key" class="inventory-secondary">{{row.provider_profile?.[key]}}</div><div v-if="row.provider_profile?.coordinates&&!row.display_identity?.coordinates" class="inventory-secondary">导航未开放：请核实坐标类型、冲突或来源异常。</div></template></el-table-column>
   <el-table-column label="启用状态" width="110"><template #default="{row}"><el-tag :type="row.active&&row.connection_active?'success':'info'">{{row.active&&row.connection_active?'启用':'停用'}}</el-tag></template></el-table-column>
   <el-table-column label="同步状态" min-width="250"><template #default="{row}"><el-tag :type="row.sync_status==='failed'?'danger':row.sync_status!=='success'?'info':row.stale?'warning':'success'">{{statusText[row.sync_status]||row.sync_status}}</el-tag><div class="inventory-secondary">{{row.sync_message||'尚未查询供应商库存'}}</div><div class="inventory-secondary">最近成功：{{time(row.last_success_at)}}</div></template></el-table-column>
   <el-table-column label="操作" width="192" fixed="right"><template #default="{row}"><div class="inventory-row-actions"><a v-if="row.active&&row.connection_active&&!demoMode" :href="deviceInfoUrl(row)" target="_blank" rel="noopener" class="inventory-code">设备信息页</a><el-button v-if="permit('change_device')" link type="primary" @click="edit('device',row)">编辑</el-button><el-button v-if="permit('sync_device')" link :loading="discovering===row.connection" :disabled="discovering!==null||!row.connection_active" @click="syncProfile(row)">同步资料</el-button><el-button v-if="permit('sync_device')" link type="primary" :disabled="syncing!==null||!row.active||!row.connection_active" :loading="syncing===row.id" @click="sync(row.id)">同步库存</el-button></div></template></el-table-column>
  </el-table>
  <el-table v-else-if="tab==='runs'" key="runs" v-loading="loading" :data="rows" row-key="id" class="inventory-data" :max-height="tableHeight" aria-label="同步记录" empty-text="暂无同步记录。">
   <el-table-column type="expand"><template #default="{row}"><div class="inventory-expanded"><p>仅记录库存快照变化，不代表销售或补货流水。</p><el-table :data="row.changes" size="small" empty-text="没有库存变化或本次未发布"><el-table-column prop="goods_id" label="商品 ID"/><el-table-column label="上次库存"><template #default="{row:change}">{{change.before??'首次同步'}}</template></el-table-column><el-table-column prop="after" label="本次库存"/></el-table></div></template></el-table-column>
   <el-table-column type="index" label="序号" :index="rowNumber" width="56" align="center"/>
   <el-table-column prop="device_name" label="设备" min-width="140"/><el-table-column prop="actor_name" label="触发人" width="130"/>
   <el-table-column label="结果" width="90"><template #default="{row}"><el-tag :type="row.status==='failed'?'danger':row.status==='success'?'success':'info'">{{statusText[row.status]||row.status}}</el-tag></template></el-table-column><el-table-column prop="message" label="详情" min-width="280"/><el-table-column label="开始时间" min-width="190"><template #default="{row}">{{time(row.started_at)}}</template></el-table-column>
  </el-table>
    <AdminPagination :current-page="page" :total="total" :page-size="pageSize" :disabled="loading" @change="changePage"/>
   </section>
  </div>
  </template>
  <section v-if="connectionsOnly" v-show="!editOpen" class="inventory-list">
   <div class="inventory-heading">
    <h1 class="inventory-list-title">设备连接</h1>
    <div class="inventory-actions">
     <el-button :icon="Refresh" @click="refresh();loadConnections()">刷新连接</el-button>
     <el-button :icon="Plus" type="primary" :disabled="!options.encryption_ready" @click="edit('connection')">新增连接</el-button>
    </div>
   </div>
   <el-alert v-if="error" :title="error" type="error" :closable="false"/>
   <el-alert v-if="!options.encryption_ready" title="服务端尚未配置凭据加密，请先完成加密配置。" type="warning" :closable="false"/>
   <el-alert v-if="connectionsError" :title="connectionsError" type="error" :closable="false"/>
   <el-alert v-if="discoveryResult" :title="discoveryResult" :type="discoveryStatus" :closable="false"/>

   <section class="inventory-card inventory-results" aria-labelledby="inventory-connections-title">
    <header class="inventory-results-head">
     <div>
      <h2 id="inventory-connections-title">供应商连接</h2>
      <span>共 {{connections.length}} 个连接</span>
     </div>
     <el-tooltip placement="top-end" effect="light">
      <template #content>
       <div class="inventory-tip-content">每个服务地址与商家独立配置。同步设备与机型会更新设备资料，并同步已启用设备的库存、机型、底图和遮罩；五分钟任务执行同样的流程。新设备默认停用，人工配置保留。</div>
      </template>
      <button type="button" class="inventory-help"><el-icon aria-hidden="true"><InfoFilled/></el-icon>查看说明</button>
     </el-tooltip>
    </header>
    <el-table :data="connections" row-key="id" class="inventory-data" :max-height="tableHeight" empty-text="暂无连接">
     <el-table-column prop="name" label="名称" min-width="142"/>
     <el-table-column prop="shop_id" label="商家编号" min-width="112"/>
     <el-table-column label="自营收款币种" min-width="128">
      <template #default="{row}">{{row.payment_currency||'未确认'}}</template>
     </el-table-column>
     <el-table-column prop="masked_key" label="凭据" min-width="108"/>
     <el-table-column label="状态" width="90">
      <template #default="{row}"><el-tag :type="row.active?'success':'info'" size="small">{{row.active?'启用':'停用'}}</el-tag></template>
     </el-table-column>
     <el-table-column label="资料同步" min-width="200">
      <template #default="{row}">
       {{statusText[row.profile_sync_status]||row.profile_sync_status}}
       <div class="inventory-secondary">{{time(row.profile_sync_at)}}</div>
       <div class="inventory-secondary">{{row.profile_sync_message}}</div>
      </template>
     </el-table-column>
     <el-table-column label="操作" width="154" fixed="right">
      <template #default="{row}">
       <div class="inventory-row-actions">
        <el-button link type="primary" @click="edit('connection',row)">编辑</el-button>
        <el-button link type="primary" :loading="discovering===row.id" :disabled="discovering!==null||!row.active" @click="syncDevices(row)">同步设备与机型</el-button>
       </div>
      </template>
     </el-table-column>
    </el-table>
   </section>
  </section>

  <InventoryRecord v-if="editOpen" :kind="kind" :mode="recordMode" :title="title" :record="editing"
   :form="form" :options="options" :saving="saving" :error="formError" :can-edit="permit('change_supplierproduct')"
   @close="closeEdit" @save="save" @edit="edit('product',$event)"/>
 </section>
</template>
<style scoped>
.inventory-template-preview{display:flex;align-items:center;gap:16px;margin:12px 0}.inventory-template-preview img{width:60px;height:120px;object-fit:contain}.inventory-template-link{margin-left:18px}

.inventory-heading{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:20px}.inventory-hint,.inventory-secondary{color:var(--admin-secondary)}.inventory-secondary{font-size:12px;line-height:1.7;margin-top:4px;overflow-wrap:anywhere}.inventory-expanded{padding:12px 28px}.inventory-hint{font-size:13px;line-height:1.7}.el-table .el-tag{margin-left:5px}@media(max-width:640px){.inventory-heading{align-items:flex-start;flex-direction:column}.inventory-expanded{padding:10px}}

.inventory-list { display: grid; gap: 12px; min-width: 0; }
.inventory-list-title { margin: 0 0 2px; color: var(--workspace-text); font-size: 24px; font-weight: 650; }
.inventory-card { min-width: 0; border: 1px solid var(--workspace-border); border-radius: 10px; background: #fff; }

.inventory-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 214px), 1fr));
  align-items: center;
  gap: 12px;
  padding: 14px 18px;
}
.inventory-field { display: flex; align-items: center; gap: 7px; min-width: 0; }
.inventory-field > span { flex: none; color: var(--workspace-muted); font-size: 12px; font-weight: 650; white-space: nowrap; }
.inventory-field :deep(.el-input), .inventory-field :deep(.el-select) { flex: 1; width: auto; min-width: 0; }
.inventory-actions { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; }
.inventory-actions :deep(.el-button + .el-button) { margin-left: 0; }
.inventory-filter-actions { justify-content: flex-end; }

.inventory-results { padding: 14px; }
.inventory-tabs-bar { margin: -14px -14px 14px; }
.inventory-results-head, .inventory-results-head > div { display: flex; gap: 10px; align-items: baseline; }
.inventory-results-head { justify-content: space-between; margin-bottom: 12px; }
.inventory-results-head h2 { margin: 0; color: var(--workspace-text); font-size: 15px; font-weight: 700; }
.inventory-results-head span { color: var(--workspace-muted); font-size: 12px; }
.inventory-help { display: inline-flex; align-items: center; gap: 4px; padding: 0; border: 0; background: transparent; color: var(--workspace-accent); font-size: 12px; }
.inventory-tip-content { max-width: min(360px, calc(100vw - 42px)); font-size: 13px; line-height: 1.65; }
.inventory-page :deep(.el-table) {
  --el-table-text-color: #1f1f1f;
  --el-table-row-hover-bg-color: #f7f8fa;
  --el-table-bg-color: #fff;
  --el-table-tr-bg-color: #fff;
}
.inventory-data { width: 100%; border-radius: 8px 8px 0 0; }
.inventory-data :deep(.el-table__empty-text),
.inventory-data .inventory-secondary { color: #667085; }
.inventory-data :deep(.el-table__header-wrapper th.el-table__cell) {
  height: 46px;
  padding: 0;
  background: var(--admin-table-head);
  color: #6b7280;
  font-size: 13px;
  font-weight: 650;
  white-space: nowrap;
}
.inventory-data :deep(.el-table__header-wrapper th .cell) { position: relative; padding-inline: 12px; }
.inventory-data :deep(.el-table__header-wrapper th:not(:last-child) .cell::after) {
  position: absolute;
  top: 50%;
  right: 0;
  width: 1px;
  height: 22px;
  transform: translateY(-50%);
  background: var(--el-table-border-color);
  content: '';
  pointer-events: none;
}
.inventory-data :deep(.el-table__body > tbody > tr > td) { height: 47px; padding-block: 4px; }
.inventory-data :deep(.el-table__body .cell) { line-height: 20px; }
.inventory-data .inventory-secondary { margin-top: 2px; line-height: 1.45; }
.inventory-data :deep(.el-table__empty-block) { min-height: 210px; }
.inventory-data :deep(.el-table__empty-text) { white-space: normal; line-height: 1.6; }
.inventory-data :deep(.el-table__body .el-button.is-link) { color: var(--workspace-accent); }
.inventory-data :deep(.el-table__body .el-button.is-link.is-disabled) { color: var(--el-disabled-text-color); }
.inventory-data :deep(.el-table__body .el-button.is-link:not(.is-disabled):hover), .inventory-row-actions a:hover { text-decoration: underline; }
.inventory-code { color: var(--workspace-accent); }
.inventory-product-id { color: #344054; font-variant-numeric: tabular-nums; }
.inventory-row-actions { display: flex; align-items: center; gap: 6px 10px; flex-wrap: wrap; }
.inventory-row-actions :deep(.el-button + .el-button) { margin-left: 0; }

.inventory-results :deep(.admin-pagination) { margin: auto -14px -14px; padding: 12px 14px; }
@media(max-width:640px) {
  .inventory-filters, .inventory-results { padding-inline: 10px; }
  .inventory-tabs-bar { margin-inline: -10px; }
  .inventory-results :deep(.admin-pagination) { margin-inline: -10px; padding-inline: 10px; }
}

.inventory-heading { margin: 0; }
.inventory-product { display: flex; align-items: center; gap: 8px; min-width: 0; }
.inventory-product strong { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.inventory-product-initial {
 display: grid;
 place-items: center;
 flex: none;
 width: 29px;
 height: 29px;
 border-radius: 6px;
 background: #f1f2f4;
 color: #475467;
 font-weight: 700;
}
.inventory-list :deep(.el-input__wrapper),
.inventory-list :deep(.el-select__wrapper) { min-height: 32px; border-radius: 8px; }
.inventory-actions :deep(.el-button) { border-radius: 8px; }
.inventory-data :deep(.el-tag) { height: 22px; margin-left: 0; padding-inline: 8px; border: 0; border-radius: 999px; font-size: 12px; font-weight: 500; }
.inventory-data :deep(.el-tag--success) { --el-tag-bg-color: #ecfdf5; --el-tag-text-color: #18794e; }
.inventory-data :deep(.el-tag--info) { --el-tag-bg-color: #f3f4f6; --el-tag-text-color: #5f6674; }
.inventory-data :deep(.el-tag--warning) { --el-tag-bg-color: #fff3e3; --el-tag-text-color: #914a14; }
.inventory-data :deep(.el-tag--danger) { --el-tag-bg-color: #fcebed; --el-tag-text-color: #a52b3a; }
.inventory-data :deep(.cell .el-tag:not(:first-child)) { margin-left: 6px; }
.inventory-expanded {
 margin: 12px;
 padding: 14px;
 border: 1px solid var(--workspace-border);
 border-radius: 8px;
 background: #f7f8fa;
}
.inventory-expanded > p { margin: 0 0 9px; }
.inventory-expanded :deep(.el-table) { border-radius: 6px; }
.inventory-expanded :deep(.el-table__body > tbody > tr > td) { height: 42px; }
.inventory-expanded a { color: var(--workspace-accent); }
</style>
