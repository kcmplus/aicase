<script setup>
import {computed,ref,watch} from 'vue';
import {useRouter,useRoute} from 'vue-router';
import {ElMessage} from 'element-plus';
import * as icons from '@element-plus/icons-vue';
import WorkspaceTabs from './WorkspaceTabs.vue';
import {session,api,can} from './api.js';
import {resources,viewPermissionsFor} from './resources.js';
import {settingsResourceKeys,visibleSettings} from './settings-navigation.js';
import {visibleInventorySections} from './inventory-navigation.js';
import {visibleAISections} from './ai-navigation.js';
const router=useRouter(),route=useRoute(),mobileOpen=ref(false),passwordOpen=ref(false),oldPassword=ref(''),newPassword=ref(''),saving=ref(false),reloadNonce=ref(0);
const menus=computed(()=>Object.entries(resources).filter(([key])=>!resources[key].hidden&&(!resources[key].superuserOnly||session.user.is_superuser)&&viewPermissionsFor(key).some(can)));
const content=computed(()=>menus.value.filter(([key])=>!settingsResourceKeys.has(key)));
const settingsVisible=computed(()=>visibleSettings(session.user).length>0);
const inventoryMenu=computed(visibleInventorySections);
const aiMenu=computed(visibleAISections);
const demoMode=computed(()=>import.meta.env.DEV&&route.query.demo==='1'&&(route.meta.resource==='brands'||route.meta.module==='inventory'));
const workspaceKey=computed(()=>(route.meta.module||route.path)+(demoMode.value?':demo':''));
const realPage=computed(()=>{
 const {demo,...query}=route.query;
 return {path:route.path,query,hash:route.hash};
});
function navTarget(path){
 return demoMode.value&&(path==='/brands'||path.startsWith('/inventory/'))?{path,query:{demo:'1'}}:path;
}
const inventoryExpanded=ref(false);
const aiExpanded=ref(false);
const currentInventorySection=computed(()=>inventoryMenu.value.find(section=>section.key===(route.meta.inventorySection||route.params.inventorySection)));
const currentAISection=computed(()=>aiMenu.value.find(section=>section.key===route.meta.aiSection));
watch(()=>route.meta.module,module=>{
 if(module==='inventory')inventoryExpanded.value=true;
 if(module==='ai')aiExpanded.value=true;
},{immediate:true});
watch(()=>route.path,()=>mobileOpen.value=false);
const storefront=import.meta.env.DEV?'http://127.0.0.1:4173/':'/';
async function logout(){try{await api('auth/session/',{method:'DELETE'});session.user=null;await router.push('/login');}catch(e){ElMessage.error(e.message);}}
async function changePassword(){saving.value=true;try{await api('auth/password/',{method:'POST',body:{old_password:oldPassword.value,new_password:newPassword.value}});passwordOpen.value=false;oldPassword.value='';newPassword.value='';ElMessage.success('密码已更新');}catch(e){ElMessage.error(e.message);}finally{saving.value=false;}}
</script>
<template><router-view v-if="route.path==='/login'"/><div v-else-if="session.user" class="admin-shell"><button v-if="mobileOpen" class="sidebar-shade" aria-label="收起菜单" @click="mobileOpen=false"></button><aside class="sidebar" :class="{open:mobileOpen}"><router-link to="/" class="wordmark">POPOMO</router-link><div class="workspace-label"><span class="status-dot"></span> 管理工作台 <span class="workspace-version">01</span></div><nav aria-label="后台功能"><router-link to="/" class="nav-link" :class="{selected:route.path==='/'}"><el-icon><icons.DataBoard/></el-icon>概览</router-link><template v-for="[label,items] in [['内容与业务',content]]" :key="label"><p v-if="items.length" class="nav-group">{{label}}</p><template v-for="[key,item] in items" :key="key">
  <div v-if="key==='inventory'" class="inventory-nav">
    <button type="button" class="nav-link inventory-nav-toggle" :class="{'is-active':route.meta.module==='inventory'}"
      :aria-expanded="inventoryExpanded" aria-controls="inventory-nav-items" @click="inventoryExpanded=!inventoryExpanded">
      <el-icon aria-hidden="true"><icons.Box/></el-icon>{{item.title}}
      <el-icon class="inventory-nav-chevron" aria-hidden="true"><icons.ArrowDown/></el-icon>
    </button>
    <ul v-show="inventoryExpanded" id="inventory-nav-items" class="inventory-nav-items">
      <li v-for="section in inventoryMenu" :key="section.key">
        <router-link :to="navTarget('/inventory/'+section.key)" class="nav-link"
          :class="{selected:route.meta.module==='inventory'&&(route.meta.inventorySection||route.params.inventorySection)===section.key}">
          {{section.label}}
        </router-link>
      </li>
    </ul>
  </div>
  <div v-else-if="key==='ai'&&aiMenu.length" class="inventory-nav">
    <button type="button" class="nav-link inventory-nav-toggle" :class="{'is-active':route.meta.module==='ai'}"
      :aria-expanded="aiExpanded" aria-controls="ai-nav-items" @click="aiExpanded=!aiExpanded">
      <el-icon aria-hidden="true"><icons.MagicStick/></el-icon>{{item.title}}
      <el-icon class="inventory-nav-chevron" aria-hidden="true"><icons.ArrowDown/></el-icon>
    </button>
    <ul v-show="aiExpanded" id="ai-nav-items" class="inventory-nav-items">
      <li v-for="section in aiMenu" :key="section.key">
        <router-link :to="section.path" class="nav-link"
          :class="{selected:route.meta.module==='ai'&&route.meta.aiSection===section.key}">
          {{section.label}}
        </router-link>
      </li>
    </ul>
  </div>
  <router-link v-else :to="navTarget('/'+key)" class="nav-link" :class="{selected:route.path==='/'+key||route.meta.module===key}">
    <el-icon><component :is="icons[item.icon]"/></el-icon>{{item.title}}
  </router-link>
</template></template><template v-if="settingsVisible"><p class="nav-group">管理</p><router-link to="/settings" class="nav-link" :class="{selected:route.meta.module==='settings'}"><el-icon><icons.Setting/></el-icon>设置</router-link></template></nav><a class="visit-store" :href="storefront" target="_blank" rel="noopener">打开用户端 <el-icon><icons.TopRight/></el-icon></a><div class="sidebar-foot">GOOD DESIGN. GOOD DAYS.</div></aside><div class="workspace"><header class="topbar"><div class="breadcrumb"><button class="mobile-menu" aria-label="打开菜单" @click="mobileOpen=true"><el-icon><icons.Menu/></el-icon></button><span>工作空间</span><span class="slash">/</span><strong>{{route.meta.module==='settings'?'设置':resources[route.meta.module||route.meta.resource]?.title||'概览'}}</strong><template v-if="currentInventorySection"><span class="slash">/</span><span>{{currentInventorySection.label}}</span></template><template v-if="currentAISection"><span class="slash">/</span><span>{{currentAISection.label}}</span></template></div><div class="account"><span class="avatar">{{session.user.name.slice(0,1).toUpperCase()}}</span><span>{{session.user.name}}</span><el-dropdown trigger="click"><el-button text aria-label="账号选项"><el-icon><icons.ArrowDown/></el-icon></el-button><template #dropdown><el-dropdown-menu><el-dropdown-item @click="passwordOpen=true">修改密码</el-dropdown-item><el-dropdown-item @click="logout">退出登录</el-dropdown-item></el-dropdown-menu></template></el-dropdown></div></header><WorkspaceTabs @reload="reloadNonce++"/><main class="main-content">
  <aside v-if="demoMode" class="admin-demo-notice" aria-label="数据来源">
    <div><strong>演示数据</strong><span>修改仅在当前标签页生效，刷新后重置。</span></div>
    <router-link :to="realPage">返回真实数据</router-link>
  </aside>
  <router-view :key="workspaceKey+':'+reloadNonce"/>
</main><footer class="page-footer">POPOMO ADMIN <span>让创意有序发生。</span></footer></div><el-dialog v-model="passwordOpen" title="修改登录密码" width="420px"><el-form label-position="top" @submit.prevent="changePassword"><el-form-item label="当前密码"><el-input v-model="oldPassword" type="password" show-password autocomplete="current-password"/></el-form-item><el-form-item label="新密码（至少 12 位）"><el-input v-model="newPassword" type="password" show-password autocomplete="new-password"/></el-form-item></el-form><template #footer><el-button @click="passwordOpen=false">取消</el-button><el-button type="primary" :loading="saving" @click="changePassword">更新密码</el-button></template></el-dialog></div><div v-else class="loading-screen">正在连接管理工作台…</div></template>
