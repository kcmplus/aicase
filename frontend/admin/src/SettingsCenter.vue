<script setup>
import {computed,ref} from 'vue';
import {useRoute} from 'vue-router';
import * as icons from '@element-plus/icons-vue';
import {ArrowLeft,ArrowRight,Search} from '@element-plus/icons-vue';
import {session} from './api.js';
import {visibleSettings} from './settings-navigation.js';

const route=useRoute(),search=ref('');
const items=computed(()=>visibleSettings(session.user));
const home=computed(()=>route.path.replace(/\/$/,'')==='/settings');
const groups=computed(()=>['客户与收款','服务连接','管理与安全'].map(title=>({
  title,
  items:items.value.filter(item=>item.group===title&&`${item.title} ${item.description}`.toLowerCase().includes(search.value.trim().toLowerCase()))
})).filter(group=>group.items.length));
const navGroups=computed(()=>['客户与收款','服务连接','管理与安全'].map(title=>({
  title,
  items:items.value.filter(item=>item.group===title)
})).filter(group=>group.items.length));
const active=item=>route.path===item.path||route.path.startsWith(item.path+'/');
</script>

<template>
 <section class="settings-center">
  <template v-if="home">
   <header class="settings-heading">
    <div>
     <h1>设置</h1>
     <p class="muted">登录、收款、服务连接和后台权限，集中在这里管理。</p>
    </div>
    <el-input v-model="search" clearable class="settings-search" :prefix-icon="Search" placeholder="搜索设置，如 Google、支付、设备" aria-label="搜索设置"/>
   </header>

   <section v-for="group in groups" :key="group.title" class="settings-group">
    <h2>{{group.title}}</h2>
    <div class="settings-grid">
     <router-link v-for="item in group.items" :key="item.key" :to="item.path" class="settings-card" :class="item.tone">
      <span class="settings-card-icon"><el-icon aria-hidden="true"><component :is="icons[item.icon]"/></el-icon></span>
      <span class="settings-card-body">
       <strong>{{item.title}}</strong>
       <span>{{item.description}}</span>
      </span>
      <el-icon class="settings-card-arrow" aria-hidden="true"><ArrowRight/></el-icon>
     </router-link>
    </div>
   </section>

   <el-empty v-if="!groups.length" description="没有匹配的设置，请换个关键词。"/>
  </template>

  <div v-else class="settings-shell">
   <aside class="admin-card settings-aside" aria-label="设置分类">
    <router-link class="settings-back" to="/settings">
     <el-icon aria-hidden="true"><ArrowLeft/></el-icon>
     <span>全部设置</span>
    </router-link>
    <div v-for="group in navGroups" :key="group.title" class="settings-nav-group">
     <p>{{group.title}}</p>
     <router-link v-for="item in group.items" :key="item.key" :to="item.path" class="settings-nav-link" :class="{active:active(item)}" :aria-current="active(item)?'page':undefined">
      <el-icon aria-hidden="true"><component :is="icons[item.icon]"/></el-icon>
      <span>{{item.title}}</span>
     </router-link>
    </div>
   </aside>

   <div class="settings-body">
    <router-view :key="route.meta.settingsSection||route.path"/>
   </div>
  </div>
 </section>
</template>

<style scoped>
.settings-center{min-width:0}
.settings-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.settings-heading h1{margin:0 0 4px;font-size:24px;font-weight:700;color:var(--admin-ink)}
.settings-heading .muted{margin:0;font-size:13px}
.settings-search{width:320px;max-width:100%}

.settings-group{margin:0 0 26px}
.settings-group h2{font-size:13px;font-weight:650;color:var(--admin-secondary);margin:0 0 12px}
.settings-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}

.settings-card{
  display:flex;
  align-items:center;
  gap:14px;
  padding:18px 20px;
  background:var(--admin-surface);
  border:1px solid var(--admin-divider);
  border-radius:12px;
  text-decoration:none;
  color:var(--admin-ink);
  min-width:0;
  transition:background-color 160ms ease,border-color 160ms ease,box-shadow 160ms ease,transform 160ms ease;
}
.settings-card.teal{--icon-bg:#e6f7f7;--icon-color:#30b7b9;--hover-bg:#f2fbfb;--hover-glow:rgba(48,183,185,.14)}
.settings-card.pink{--icon-bg:#fdf2f8;--icon-color:#e44592;--hover-bg:#fdf4f9;--hover-glow:rgba(228,69,146,.14)}
.settings-card.indigo{--icon-bg:#eef2ff;--icon-color:#6366f1;--hover-bg:#f4f5ff;--hover-glow:rgba(99,102,241,.14)}
.settings-card.orange{--icon-bg:#fef4e8;--icon-color:#d97706;--hover-bg:#fff8ef;--hover-glow:rgba(217,119,6,.14)}
.settings-card:is(:hover,:focus-visible){
  background:var(--hover-bg);
  border-color:var(--icon-color);
  box-shadow:0 4px 14px var(--hover-glow);
  transform:translateY(-1px);
}
.settings-card:focus-visible{outline:2px solid var(--icon-color);outline-offset:2px}
.settings-card-icon{
  display:grid;
  place-items:center;
  flex:none;
  width:42px;
  height:42px;
  border-radius:10px;
  background:var(--icon-bg);
  color:var(--icon-color);
  font-size:20px;
}
.settings-card-body{display:grid;gap:3px;flex:1;min-width:0}
.settings-card-body strong{font-size:14px;font-weight:650;color:var(--admin-ink);transition:color 160ms ease}
.settings-card-body span{font-size:12px;color:var(--admin-secondary);line-height:1.55;overflow-wrap:anywhere}
.settings-card-arrow{flex:none;color:#9ca3af;transition:color 160ms ease,transform 160ms ease}
.settings-card:is(:hover,:focus-visible) .settings-card-body strong{color:var(--icon-color)}
.settings-card:is(:hover,:focus-visible) .settings-card-arrow{color:var(--icon-color);transform:translateX(2px)}

.settings-shell{display:grid;grid-template-columns:212px minmax(0,1fr);align-items:start;gap:20px}
.settings-aside{position:sticky;top:16px;padding:12px}
.settings-back{
  display:flex;
  align-items:center;
  gap:8px;
  padding:8px 10px 12px;
  margin-bottom:8px;
  border-bottom:1px solid var(--admin-divider);
  font-size:13px;
  font-weight:600;
  color:var(--brand-link);
}
.settings-back:hover{color:var(--brand-link-hover)}
.settings-nav-group{margin-top:12px}
.settings-nav-group:first-of-type{margin-top:4px}
.settings-nav-group p{margin:0 10px 6px;font-size:11px;font-weight:600;color:#9ca3af}
.settings-nav-link{
  display:flex;
  align-items:center;
  gap:9px;
  padding:8px 10px;
  border-radius:8px;
  color:var(--admin-secondary);
  font-size:13px;
  font-weight:500;
  text-decoration:none;
  transition:background-color 140ms ease,color 140ms ease;
}
.settings-nav-link + .settings-nav-link{margin-top:2px}
.settings-nav-link:hover{background:var(--admin-canvas);color:var(--admin-ink)}
.settings-nav-link.active{background:var(--brand-teal-soft);color:var(--brand-link);font-weight:650}
.settings-nav-link:focus-visible,.settings-back:focus-visible{outline:2px solid var(--el-color-primary);outline-offset:2px}
.settings-body{min-width:0}

@media(max-width:1150px){.settings-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:960px){
  .settings-shell{grid-template-columns:minmax(0,1fr);gap:14px}
  .settings-aside{position:static;display:flex;align-items:center;gap:6px;overflow-x:auto;padding:10px}
  .settings-back{padding:6px 10px;margin:0;border-bottom:0;border-right:1px solid var(--admin-divider);white-space:nowrap}
  .settings-nav-group{display:flex;align-items:center;gap:4px;margin:0}
  .settings-nav-group p{display:none}
  .settings-nav-link{white-space:nowrap;padding:7px 10px}
  .settings-nav-link + .settings-nav-link{margin-top:0}
}
@media(max-width:650px){
  .settings-grid{grid-template-columns:1fr}
  .settings-search{width:100%}
  .settings-card{padding:16px}
}
@media(prefers-reduced-motion:reduce){
  .settings-card,.settings-card-body strong,.settings-card-arrow,.settings-nav-link{transition:none}
  .settings-card:is(:hover,:focus-visible){transform:none}
}
</style>
