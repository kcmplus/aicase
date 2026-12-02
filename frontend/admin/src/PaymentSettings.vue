<script setup>
import {useRoute} from 'vue-router';
const route=useRoute();
const channels=[{path:'/settings/payments/airwallex',label:'Airwallex'},{path:'/settings/payments/stripe',label:'Stripe'}];
</script>
<template>
 <section class="payment-settings">
  <header class="payment-heading">
   <div>
    <h1>支付配置</h1>
    <p class="muted">统一管理支付渠道及测试、正式环境。启用渠道后，新订单使用该渠道，已有订单保留原支付方式。</p>
   </div>
  </header>
  <nav class="payment-tabs" aria-label="支付渠道">
   <router-link v-for="channel in channels" :key="channel.path" :to="channel.path" :class="{active:route.path===channel.path}" :aria-current="route.path===channel.path?'page':undefined">{{channel.label}}</router-link>
  </nav>
  <router-view/>
 </section>
</template>
<style scoped>
.payment-heading{margin-bottom:16px}
.payment-heading h1{margin:0 0 4px;font-size:24px;font-weight:700;color:var(--admin-ink)}
.payment-heading .muted{margin:0;font-size:13px}
.payment-tabs{
  display:inline-flex;
  gap:4px;
  padding:4px;
  margin-bottom:18px;
  background:#eef0f4;
  border:1px solid var(--admin-divider);
  border-radius:10px;
  max-width:100%;
  flex-wrap:wrap;
}
.payment-tabs a{
  display:flex;
  align-items:center;
  justify-content:center;
  min-height:34px;
  padding:6px 18px;
  border-radius:7px;
  color:var(--admin-secondary);
  font-size:13px;
  font-weight:500;
  text-decoration:none;
  transition:background-color 140ms ease,color 140ms ease,box-shadow 140ms ease;
}
.payment-tabs a:hover{color:var(--admin-ink)}
.payment-tabs a.active{background:var(--admin-surface);color:var(--brand-link);font-weight:650;box-shadow:0 1px 3px rgba(16,24,40,.08)}
.payment-tabs a:focus-visible{outline:2px solid var(--el-color-primary);outline-offset:2px}
.payment-settings :deep(.payment-section-heading){display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:16px}
.payment-settings :deep(.payment-section-heading h2){font-size:17px;font-weight:700;margin:0 0 4px;color:var(--admin-ink)}
.payment-settings :deep(.payment-section-heading .muted){font-size:12px;line-height:1.7;margin:0}
@media(max-width:650px){
  .payment-tabs{width:100%;display:flex}
  .payment-tabs a{flex:1;padding:8px}
  .payment-settings :deep(.payment-section-heading){align-items:flex-start}
}
</style>
