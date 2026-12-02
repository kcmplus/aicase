<script setup>
import {computed} from 'vue';
import {phoneTemplates} from '../../storefront/phone-templates.js';
const props=defineProps({model:{type:String,default:''}});
// Bundle these shared files with the admin app so previews do not depend on
// the separate storefront development server or its /assets proxy.
const assets=import.meta.glob('../../storefront/assets/phone-templates/*.png',{eager:true,query:'?url',import:'default'});
const assetUrl=path=>assets[`../../storefront${path}`]||path;
const templates=computed(()=>phoneTemplates.filter(t=>!props.model||t.model===props.model)
 .map(t=>({...t,overlay:assetUrl(t.overlay),mask:assetUrl(t.mask)})));
</script>
<template>
 <section v-if="templates.length" class="phone-template-info" aria-label="已接入的机型模板">
  <p class="template-help">以下为当前用户端使用的本地模板；下方供应商底图单独保留，不自动覆盖已接入版本。</p>
  <div class="template-grid">
   <article v-for="item in templates" :key="item.id" class="template-card">
    <div class="template-images"><figure><img :src="item.overlay" :alt="item.model+' 供应商底图'"/><figcaption>供应商底图</figcaption></figure><figure><span class="mask-preview" :style="{aspectRatio:item.printWidth+'/'+item.printHeight,maskImage:`url(${item.mask})`,WebkitMaskImage:`url(${item.mask})`}"></span><figcaption>打印范围</figcaption></figure></div>
    <div><h3>{{item.model}}</h3><code>{{item.id}}</code><p>{{item.printWidth}} × {{item.printHeight}} px · 300 DPI</p><small>{{item.sizeEvidence==='vendor-print-sample'?'画布尺寸已与供应商样图核对':'画布尺寸按底图分辨率推算，待确认'}}</small><p class="pending">待打样校准 · 未连接打印设备</p></div>
   </article>
  </div>
 </section>
</template>
<style scoped>
.phone-template-info{margin:0}.template-help{font-size:12px;color:var(--admin-secondary);line-height:1.8;margin-bottom:14px}.template-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(290px,1fr));gap:16px}.template-card{display:flex;align-items:center;gap:18px;padding:18px;border:1px solid var(--admin-divider);border-radius:12px;background:var(--admin-canvas)}.template-images{display:flex;gap:12px;flex-shrink:0}.template-images figure{margin:0;text-align:center}.template-images img,.mask-preview{display:block;width:53px;height:auto;max-width:100%}.mask-preview{background:var(--el-color-primary);mask-size:100% 100%;-webkit-mask-size:100% 100%;mask-mode:alpha}.template-images figcaption{font-size:10px;color:var(--admin-secondary);margin-top:8px}.template-card h3{font-size:15px;margin:0 0 6px;color:var(--admin-ink)}.template-card code{font-size:11px;color:var(--admin-secondary)}.template-card p{font-size:12px;line-height:1.6;margin:6px 0}.template-card small{font-size:11px;color:var(--admin-secondary)}.template-card .pending{color:#b45309}
</style>
