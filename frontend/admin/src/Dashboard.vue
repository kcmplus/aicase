<script setup>
import {computed, onMounted, ref} from 'vue';
import {ArrowRight, Box, CollectionTag, Connection, DataBoard, Iphone, Picture, Refresh, Tickets, User, Wallet} from '@element-plus/icons-vue';
import TrafficReport from './TrafficReport.vue';
import {api, can, session} from './api.js';
import {displayLabels, resources, viewPermissionsFor} from './resources.js';

const data=ref(null);
const loading=ref(false);
const error=ref('');
const environment=import.meta.env.DEV?'本地开发环境':'管理环境';
const countFormat=new Intl.NumberFormat('zh-CN');
const dateFormat=new Intl.DateTimeFormat('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
const metricItems=[
  {key:'phone_models',tone:'teal',label:'支持的机型',to:'/phone-models',icon:Iphone},
  {key:'designs',tone:'pink',label:'Collection 设计',to:'/designs',icon:Picture},
  {key:'customers',tone:'indigo',label:'注册用户',to:'/customers',icon:User},
  {key:'orders',tone:'orange',label:'服务端订单',to:'/orders',icon:Tickets},
];
const shortcuts=[
  {key:'inventory',tone:'teal',to:'/inventory',icon:Box,description:'查看商品、设备和库存快照'},
  {key:'brands',tone:'indigo',to:'/brands',icon:CollectionTag,description:'管理品牌资料与启用状态'},
  {key:'phone-models',tone:'teal',to:'/phone-models',icon:Iphone,description:'维护机型和适配'},
  {key:'designs',tone:'pink',to:'/designs',icon:Picture,description:'管理 Collection 设计'},
  {key:'graphics',tone:'pink',to:'/graphics',icon:Picture,description:'整理贴纸与素材'},
  {key:'plans',tone:'orange',to:'/settings/plans',icon:Wallet,description:'配置打印与订阅价格'},
];
const visibleMetrics=computed(()=>metricItems.filter(({key})=>key in (data.value?.counts||{})));
const visibleShortcuts=computed(()=>shortcuts.filter(({key})=>
  (!resources[key].superuserOnly||session.user?.is_superuser)&&viewPermissionsFor(key).some(can)
));
const unknownStatus={labelValue:'状态未知',tone:'idle'};
const aiStates={
  unconfigured:{labelValue:'未配置',tone:'idle'},
  unreadable:{labelValue:'密钥无法读取',tone:'warning'},
  untested:{labelValue:'已配置 · 待检查',tone:'idle'},
  ok:{labelValue:'上次检查通过',tone:'ok'},
  error:{labelValue:'上次检查失败',tone:'warning'},
};
function paymentStatus(payment,provider){
  if(!payment)return unknownStatus;
  if(payment.provider!==provider)return {labelValue:'未启用',tone:'idle'};
  const mode=payment.mode==='live'?'正式':'测试';
  return payment.available?{labelValue:mode+' · 已启用',tone:'ok'}:{labelValue:mode+' · 配置异常',tone:'warning'};
}
const statusItems=computed(()=>{
  const current=error.value?null:data.value;
  const ai=current?.ai;
  return [
    {label:'管理后台 API',labelValue:error.value?'读取失败':'已连接',tone:error.value?'warning':'ok'},
    {label:'用户端同步',...(current?{labelValue:current.storefront_connected?'已接通':'待接通',tone:current.storefront_connected?'ok':'idle'}:unknownStatus)},
    {label:ai?.provider_label?'AI 生图 · '+ai.provider_label:'AI 生图',...(aiStates[ai?.state]||unknownStatus),
      title:ai?.last_check_at?'上次连接检查 '+formatDate(ai.last_check_at):undefined},
    {label:'Airwallex 支付',...paymentStatus(current?.payment,'airwallex')},
    {label:'Stripe 支付',...paymentStatus(current?.payment,'stripe')},
  ];
});

async function refresh(){
  if(loading.value)return;
  trafficReport.value?.refresh();
  loading.value=true;
  error.value='';
  try{data.value=await api('admin/dashboard/');}
  catch(failure){error.value=failure.message;}
  finally{loading.value=false;}
}
const trafficReport=ref(null);
function formatDate(value){
  const timestamp=new Date(value).getTime();
  return value&&Number.isFinite(timestamp)?dateFormat.format(timestamp):'—';
}
onMounted(refresh);
</script>

<template>
  <section class="dashboard-home" aria-labelledby="dashboard-title">
    <header class="dashboard-hero">
      <div class="dashboard-greeting">
        <span class="dashboard-hero-icon"><el-icon aria-hidden="true"><DataBoard/></el-icon></span>
        <div>
          <h1 id="dashboard-title">工作台概览</h1>
          <p>你好，{{session.user.name}}</p>
        </div>
      </div>
      <div class="dashboard-hero-actions">
        <span class="dashboard-environment">{{environment}}</span>
        <el-button tag="a" href="https://dash.cloudflare.com/?to=/:account/web-analytics" target="_blank" rel="noopener noreferrer">网站流量（Cloudflare）</el-button>
        <el-button type="primary" :icon="Refresh" :loading="loading" @click="refresh">刷新数据</el-button>
      </div>
    </header>

    <TrafficReport v-if="session.user?.is_superuser" ref="trafficReport"/>
    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false"/>
    <el-skeleton v-if="loading&&!data" :rows="5" animated/>
    <template v-if="data">
      <div v-if="visibleMetrics.length" class="dashboard-metrics" aria-label="核心指标">
        <router-link v-for="item in visibleMetrics" :key="item.key" :to="item.to" class="dashboard-tile" :class="item.tone">
          <span class="dashboard-tile-icon"><el-icon aria-hidden="true"><component :is="item.icon"/></el-icon></span>
          <span class="dashboard-tile-detail">
            <span>{{item.label}}</span>
            <strong>{{countFormat.format(data.counts[item.key])}}</strong>
          </span>
          <el-icon class="dashboard-link-arrow" aria-hidden="true"><ArrowRight/></el-icon>
        </router-link>
      </div>

      <div class="dashboard-middle" :class="{'dashboard-middle--single':!visibleShortcuts.length}">
        <section v-if="visibleShortcuts.length" class="dashboard-card" aria-labelledby="dashboard-shortcuts">
          <div class="dashboard-card-heading"><h2 id="dashboard-shortcuts">常用管理</h2></div>
          <div class="dashboard-shortcuts">
            <router-link v-for="item in visibleShortcuts" :key="item.key" :to="item.to" class="dashboard-shortcut" :class="item.tone">
              <span class="dashboard-shortcut-icon"><el-icon aria-hidden="true"><component :is="item.icon"/></el-icon></span>
              <span class="dashboard-shortcut-label">
                <strong>{{resources[item.key].title}}</strong>
                <span>{{item.description}}</span>
              </span>
              <el-icon class="dashboard-link-arrow" aria-hidden="true"><ArrowRight/></el-icon>
            </router-link>
          </div>
        </section>

        <section class="dashboard-card" aria-labelledby="dashboard-status">
          <div class="dashboard-card-heading">
            <h2 id="dashboard-status">连接状态</h2>
            <span class="dashboard-connection-icon"><el-icon aria-hidden="true"><Connection/></el-icon></span>
          </div>
          <dl class="dashboard-status-list">
            <div v-for="item in statusItems" :key="item.label">
              <dt>{{item.label}}</dt>
              <dd :class="'dashboard-status--'+item.tone" :title="item.title">{{item.labelValue}}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section v-if="can('management_api.view_auditlog')" class="dashboard-card dashboard-activity" aria-labelledby="dashboard-activity">
        <div class="dashboard-card-heading">
          <h2 id="dashboard-activity">最近操作</h2>
          <router-link to="/settings/audit-logs">查看日志 <el-icon aria-hidden="true"><ArrowRight/></el-icon></router-link>
        </div>
        <el-table class="dashboard-table" :data="data.activity" row-key="id" empty-text="还没有操作记录">
          <el-table-column prop="actor_name" label="操作人" min-width="112"/>
          <el-table-column label="动作" width="110">
            <template #default="{row}"><span class="dashboard-action-chip" :class="{'is-login':row.action==='login'}">{{displayLabels[row.action]||row.action}}</span></template>
          </el-table-column>
          <el-table-column prop="summary" label="内容" min-width="230" show-overflow-tooltip/>
          <el-table-column label="时间" width="142">
            <template #default="{row}">{{formatDate(row.created_at)}}</template>
          </el-table-column>
        </el-table>
      </section>
    </template>
  </section>
</template>

<style scoped>
.dashboard-home {
  --dashboard-text: var(--admin-ink);
  --dashboard-muted: var(--admin-secondary);
  --dashboard-shadow: 0 2px 10px rgba(17, 24, 39, 0.04);
  display: grid;
  gap: 16px;
  min-width: 0;
  color: var(--dashboard-text);
  --el-color-primary: #30b7b9;
  --el-color-primary-light-3: #269c9e;
  --el-color-primary-dark-2: #1f8587;
  --el-color-primary-light-9: #f4fafa;
  --el-color-primary-light-7: #30b7b9;
  --dashboard-teal-soft: #e6f7f7;
  --dashboard-link: #1f8e90;
}
:global(.admin-shell .workspace:has(.dashboard-home)) { background: var(--admin-canvas); }
.dashboard-hero, .dashboard-metrics, .dashboard-card {
  min-width: 0;
  border: 0;
  border-radius: 14px;
  background: #fff;
  box-shadow: var(--dashboard-shadow);
}
.dashboard-hero {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
  min-height: 125px;
  padding: 24px 26px;
  color: var(--admin-ink);
}
.dashboard-greeting, .dashboard-hero-actions { display: flex; align-items: center; gap: 14px; }
.dashboard-greeting { min-width: 0; }
.dashboard-hero-icon, .dashboard-tile-icon, .dashboard-shortcut-icon, .dashboard-connection-icon {
  display: grid;
  flex: none;
  place-items: center;
  border-radius: 9px;
}
.dashboard-hero-icon { width: 52px; height: 52px; background: var(--dashboard-teal-soft); color: var(--el-color-primary); font-size: 25px; }
.dashboard-greeting h1 { margin: 0 0 5px; font-size: 30px; line-height: 1.18; letter-spacing: -.35px; font-weight: 750; }
.dashboard-greeting p { margin: 0; font-size: 14px; color: var(--admin-secondary); overflow-wrap: anywhere; }
.dashboard-environment { padding: 5px 9px; border: 1px solid #e4e4e7; border-radius: 999px; color: var(--dashboard-link); font-size: 12px; white-space: nowrap; background: var(--dashboard-teal-soft); border-color: transparent; }
.dashboard-hero-actions { flex-wrap: wrap; }
.dashboard-hero-actions :deep(.el-button.el-button--primary) {
  --el-button-text-color: #fff;
  --el-button-hover-text-color: #fff;
  --el-button-active-text-color: #fff;
  font-weight: 650;
}

.dashboard-metrics {
  display: grid;
  grid-template-columns: repeat(auto-fit,minmax(min(100%,185px),1fr));
  gap: 13px;
  padding: 12px;
}

.dashboard-tile.teal { --tile-bg: #edf9f9; --icon-bg: #d4f2f2; }
.dashboard-tile.pink { --tile-bg: #fdf2f8; --icon-bg: #fce4f1; }
.dashboard-tile.indigo { --tile-bg: #eef2ff; --icon-bg: #e0e7ff; }
.dashboard-tile.orange { --tile-bg: #fef4e8; --icon-bg: #fde6c9; }
.dashboard-shortcut.teal { --icon-bg: #e6f7f7; --shortcut-hover-bg: #f2fbfb; --shortcut-hover-glow: rgba(48, 183, 185, 0.14); }
.dashboard-shortcut.pink { --icon-bg: #fdf2f8; --shortcut-hover-bg: #fdf4f9; --shortcut-hover-glow: rgba(228, 69, 146, 0.14); }
.dashboard-shortcut.indigo { --icon-bg: #eef2ff; --shortcut-hover-bg: #f4f5ff; --shortcut-hover-glow: rgba(99, 102, 241, 0.14); }
.dashboard-shortcut.orange { --icon-bg: #fef4e8; --shortcut-hover-bg: #fff8ef; --shortcut-hover-glow: rgba(217, 119, 6, 0.14); }
.teal { --icon-color: #30b7b9; }
.pink { --icon-color: #e44592; }
.indigo { --icon-color: #6366f1; }
.orange { --icon-color: #d97706; }
.dashboard-tile {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 88px;
  padding: 14px 15px;
  min-width: 0;
  border-radius: 12px;
  background: var(--tile-bg);
  transition: transform 160ms ease;
}
.dashboard-tile:hover { transform: translateY(-2px); }
.dashboard-tile-icon { width: 39px; height: 39px; background: var(--icon-bg); color: var(--icon-color); font-size: 19px; }
.dashboard-tile-detail { display: grid; gap: 2px; min-width: 0; font-size: 13px; color: var(--dashboard-muted); }
.dashboard-tile-detail strong { font-size: 24px; line-height: 1.12; font-weight: 750; font-variant-numeric: tabular-nums; color: var(--dashboard-text); }
.dashboard-link-arrow { margin-left: auto; flex: none; color: var(--dashboard-link); }

.dashboard-middle { display: grid; grid-template-columns: minmax(0,1.8fr) minmax(260px,1fr); gap: 16px; }
.dashboard-middle--single { grid-template-columns: minmax(0,1fr); }
.dashboard-card { overflow: hidden; }
.dashboard-card-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  min-height: 48px;
  padding: 10px 16px;
  background: #fff;
}
.dashboard-card-heading h2 { margin: 0; font-size: 15px; font-weight: 700; }
.dashboard-card-heading a { display: inline-flex; align-items: center; gap: 4px; color: var(--dashboard-link); font-size: 13px; font-weight: 650; }
.dashboard-card-heading a:hover { text-decoration: underline; color: var(--el-color-primary); }
.dashboard-shortcuts { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 9px; padding: 12px; }
.dashboard-shortcut {
  display: flex;
  align-items: center;
  min-width: 0;
  gap: 9px;
  min-height: 58px;
  padding: 8px 10px;
  border: 1px solid var(--admin-divider);
  border-radius: 10px;
  background: #fff;
  transition: background-color 160ms ease, border-color 160ms ease, box-shadow 160ms ease;
}
.dashboard-shortcut:is(:hover, :focus-visible) {
  background: var(--shortcut-hover-bg);
  border-color: var(--icon-color);
  box-shadow: 0 4px 12px var(--shortcut-hover-glow);
}
.dashboard-shortcut-icon { width: 32px; height: 32px; background: var(--icon-bg); color: var(--icon-color); font-size: 16px; }
.dashboard-shortcut-label { display: grid; min-width: 0; gap: 2px; }
.dashboard-shortcut-label strong { font-size: 13px; transition: color 160ms ease; }
.dashboard-shortcut-label > span { color: var(--dashboard-muted); font-size: 12px; overflow-wrap: anywhere; }
.dashboard-shortcut .dashboard-link-arrow { transition: color 160ms ease; }
.dashboard-shortcut:is(:hover, :focus-visible) .dashboard-shortcut-label strong,
.dashboard-shortcut:is(:hover, :focus-visible) .dashboard-link-arrow {
  color: var(--icon-color);
}

.dashboard-connection-icon { width: 27px; height: 27px; background: var(--el-color-primary-light-9); color: var(--brand-primary-ink); }
.dashboard-status-list { margin: 0; padding: 5px 15px 10px; }
.dashboard-status-list > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 43px; }
.dashboard-status-list > div + div { border-top: 1px solid var(--admin-divider); }
.dashboard-status-list dt { font-size: 13px; color: var(--dashboard-text); }
.dashboard-status-list dd { margin: 0; padding: 3px 7px; border-radius: 999px; font-size: 12px; font-weight: 650; white-space: nowrap; }
.dashboard-status--ok { background: var(--dashboard-teal-soft); color: var(--dashboard-link); }
.dashboard-status--idle { background: #ebedf2; color: #4c5263; }
.dashboard-status--warning { background: #ffeddc; color: #8f4517; }

.dashboard-activity .dashboard-table {
  --el-table-header-bg-color: var(--admin-table-head);
  --el-table-header-text-color: #374151;
  --el-table-text-color: #202536;
  --el-table-border-color: var(--admin-divider);
  --el-table-row-hover-bg-color: #f6f8fa;
  width: 100%;
  font-size: 13px;
}
.dashboard-table :deep(th.el-table__cell) { height: 42px; padding: 0; font-size: 12px; }
.dashboard-table :deep(td.el-table__cell) { height: 43px; padding-block: 4px; }
.dashboard-action-chip { padding: 3px 8px; border-radius: 5px; background: var(--dashboard-teal-soft); color: var(--dashboard-link); font-size: 12px; font-weight: 650; }

@media(max-width:1050px) {
  .dashboard-middle { grid-template-columns: minmax(0,1fr); }
  .dashboard-metrics { grid-template-columns: repeat(auto-fit,minmax(min(100%,220px),1fr)); }
}
@media(max-width:520px) {
  .dashboard-home { gap: 12px; }
  .dashboard-hero { padding: 16px; }
  .dashboard-hero-icon { width: 41px; height: 41px; font-size: 21px; }
  .dashboard-greeting h1 { font-size: 24px; }
  .dashboard-metrics { grid-template-columns: repeat(auto-fit,minmax(min(100%,140px),1fr)); gap: 8px; }
  .dashboard-tile { gap: 8px; padding: 10px; }
  .dashboard-tile-icon { width: 32px; height: 32px; font-size: 16px; }
  .dashboard-shortcuts { grid-template-columns: minmax(0,1fr); }
}
.dashboard-action-chip.is-login { background: #f4f4f5; color: #4b5563; }
.dashboard-tile:hover .dashboard-link-arrow { color: var(--el-color-primary); }
@media (prefers-reduced-motion: reduce) {
  .dashboard-tile, .dashboard-shortcut, .dashboard-shortcut-label strong, .dashboard-shortcut .dashboard-link-arrow { transition: none; }
  .dashboard-tile:hover { transform: none; }
}
</style>
