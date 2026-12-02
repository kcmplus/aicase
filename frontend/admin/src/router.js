import {createRouter,createWebHistory} from 'vue-router';
import {session,restoreSession,can} from './api.js';
import {resources,viewPermissionsFor} from './resources.js';
import Login from './Login.vue';
import Dashboard from './Dashboard.vue';
import ResourcePage from './ResourcePage.vue';
import PromptSettings from './PromptSettings.vue';
import AirwallexSettings from './AirwallexSettings.vue';
import StripeSettings from './StripeSettings.vue';
import Customers from './Customers.vue';
import MailSettings from './MailSettings.vue';
import AIServiceSettings from './AIServiceSettings.vue';
import AIUsage from './AIUsage.vue';
import AICenter from './AICenter.vue';
import AIExampleWorkbench from './AIExampleWorkbench.vue';
import InventoryCenter from './InventoryCenter.vue';
import PaymentSettings from './PaymentSettings.vue';
import PhoneColors from './PhoneColors.vue';
import SettingsCenter from './SettingsCenter.vue';
import {settingsResourceKeys,visibleSettings} from './settings-navigation.js';
import {visibleInventorySections} from './inventory-navigation.js';
import {visibleAISections} from './ai-navigation.js';
const aiResources=['ai','ai-prompts','ai-service','ai-usage','ai-examples','ai-styles'];
const paymentResources=['payments','stripe','airwallex'];
const aiRedirect=path=>to=>({path,query:to.query,hash:to.hash});
const firstInventoryPath=()=>{const first=visibleInventorySections()[0];return first?'/inventory/'+first.key:'/';};
const aiPromptRedirect=to=>{
  const tab=to.query.tab;
  const target=tab==='style'?'/ai/styles':tab==='model'?'/ai/models':'/ai/examples';
  const {tab:_,...query}=to.query;
  return {path:target,query,hash:to.hash};
};
export const router=createRouter({history:createWebHistory(import.meta.env.BASE_URL),routes:[
  {path:'/login',component:Login},
  {path:'/',component:Dashboard},
  {path:'/inventory',meta:{resource:'inventory',module:'inventory'},children:[
    {path:'',redirect:firstInventoryPath},
    ...['products','stocks','devices','runs'].map(section=>({
      path:section,
      component:InventoryCenter,
      meta:{resource:'inventory',module:'inventory',inventorySection:section},
    })),
    {path:'sync-runs',redirect:aiRedirect('/inventory/runs')},
    {path:':pathMatch(.*)*',redirect:firstInventoryPath},
  ]},
  {path:'/devices',redirect:aiRedirect('/inventory/devices')},
  {path:'/device-connections',redirect:aiRedirect('/settings/connections')},
  {path:'/phone-colors',component:PhoneColors,meta:{resource:'phone-colors'}},
  {path:'/settings',component:SettingsCenter,meta:{module:'settings'},children:[
    {path:'mail',component:MailSettings,meta:{resource:'mail'}},
    {path:'ai',component:AIServiceSettings,meta:{resource:'ai-service'}},
    {path:'connections',component:InventoryCenter,props:{connectionsOnly:true},meta:{resource:'device-connections'}},
    ...['plans','users','roles','audit-logs'].map(resource=>({path:resource,component:ResourcePage,props:{resource},meta:{resource}})),
    {path:'payments',component:PaymentSettings,meta:{resource:'payments',settingsSection:'payments'},children:[
      {path:'',redirect:'/settings/payments/airwallex'},
      {path:'airwallex',component:AirwallexSettings,props:{embedded:true},meta:{resource:'airwallex'}},
      {path:'stripe',component:StripeSettings,props:{embedded:true},meta:{resource:'stripe'}},
    ]},
  ]},
  ...['mail','plans','users','roles','audit-logs','payments'].map(key=>({path:'/'+key,redirect:aiRedirect('/settings/'+key)})),
  {path:'/payments/airwallex',redirect:aiRedirect('/settings/payments/airwallex')},
  {path:'/payments/stripe',redirect:aiRedirect('/settings/payments/stripe')},
  {path:'/airwallex',redirect:aiRedirect('/settings/payments/airwallex')},
  {path:'/stripe',redirect:aiRedirect('/settings/payments/stripe')},
  {path:'/ai',component:AICenter,meta:{resource:'ai',module:'ai'},children:[
    {path:'',meta:{module:'ai'},redirect:()=>{const first=visibleAISections()[0];return first?first.path:'/';}},
    {path:'examples',component:AIExampleWorkbench,meta:{resource:'ai-examples',module:'ai',aiSection:'examples'}},
    {path:'styles',component:ResourcePage,props:{resource:'ai-styles'},meta:{resource:'ai-styles',module:'ai',aiSection:'styles'}},
    {path:'models',component:PromptSettings,meta:{resource:'phone-models',module:'ai',aiSection:'models'}},
    {path:'prompts',redirect:aiPromptRedirect},
    {path:'service',redirect:aiRedirect('/settings/ai')},
    {path:'usage',component:AIUsage,meta:{resource:'ai-usage',module:'ai',aiSection:'usage'}},
  ]},
  {path:'/ai-prompts',redirect:aiPromptRedirect},
  {path:'/ai-service',redirect:aiRedirect('/settings/ai')},
  {path:'/ai-usage',redirect:aiRedirect('/ai/usage')},
  {path:'/ai-examples',redirect:aiRedirect('/ai/examples')},
  {path:'/ai-styles',redirect:aiRedirect('/ai/styles')},
  ...Object.keys(resources).filter(key=>!settingsResourceKeys.has(key)&&key!=='inventory'&&key!=='phone-colors'&&!aiResources.includes(key)&&!paymentResources.includes(key)).map(resource=>({path:'/'+resource,component:resource==='customers'?Customers:resource==='mail'?MailSettings:ResourcePage,props:{resource},meta:{resource}})),
  {path:'/:pathMatch(.*)*',redirect:'/'},
]});
router.beforeEach(async to=>{
  if(!session.ready || to.path!=='/login'){try{await restoreSession();}catch{return to.path==='/login'?true:'/login';}}
  if(!session.user&&to.path!=='/login')return '/login';
  if(session.user&&to.path==='/login')return '/';
  if(to.meta.module==='settings'&&!visibleSettings(session.user).length)return '/';
  if(to.meta.resource&&resources[to.meta.resource].superuserOnly&&!session.user?.is_superuser)return '/';
  if(to.meta.resource&&!viewPermissionsFor(to.meta.resource).some(can))return '/';
  if(to.meta.module==='inventory'){
    const sections=visibleInventorySections();
    if(!sections.length)return '/';
    const sectionKey=to.meta.inventorySection||to.params.inventorySection;
    if(!sections.some(section=>section.key===sectionKey)){
      return {path:'/inventory/'+sections[0].key,query:to.query,hash:to.hash,replace:true};
    }
  }
});
