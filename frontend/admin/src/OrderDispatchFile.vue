<script setup>
import {computed,ref,watch} from 'vue';

const props=defineProps({order:{type:Object,required:true}});
const url=ref(''),spec=ref(null),error=ref(''),busy=ref(false),retry=ref(0);
const fulfillment=computed(()=>props.order.fulfillment);
const statusLabel=computed(()=>{
 const f=fulfillment.value;
 if(f?.simulated)return '本地模拟';
 return ({draft:'待准备文件',prepared:'待推送',submitting:'推送中',submitted:'已推送供应商',rejected:'供应商已拒绝',unknown:'推送结果待核实'})[f?.state]||'尚无推单记录';
});
const filePhase=computed(()=>fulfillment.value ? (fulfillment.value.state==='draft'?'draft':'prepared') : 'unbound');
const number=(value,places)=>Number(value.toFixed(places)).toString();

// A frozen file survives retries and supplier URL expiry. Only fetch again
// when the order changes, preparation completes, or staff explicitly retry.
watch([()=>props.order.id,filePhase,retry],async ([id,phase],_,cleanup)=>{
 url.value='';spec.value=null;error.value='';busy.value=phase!=='unbound';
 if(!busy.value)return;
 const controller=new AbortController();
 let objectUrl='';
 cleanup(()=>{controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);});
 try{
  const response=await fetch('/api/v1/admin/orders/'+id+'/print-file/',{credentials:'same-origin',cache:'no-store',signal:controller.signal});
  if(response.status===404)return;
  if(!response.ok)throw Error(response.status===403?'没有查看打印文件的权限。':'打印文件读取失败。');
  const metadata=JSON.parse(response.headers.get('X-Print-Spec'));
  if(!metadata?.width||!metadata.height)throw Error('无法读取打印文件尺寸。');
  const blob=await response.blob();
  if(controller.signal.aborted)return;
  objectUrl=URL.createObjectURL(blob);url.value=objectUrl;spec.value=metadata;
 }catch(e){if(!controller.signal.aborted)error.value=e.message;}
 finally{if(!controller.signal.aborted)busy.value=false;}
},{immediate:true});
</script>
<template>
 <article class="artwork-card">
  <h3>推单打印原图</h3>
  <p class="dispatch-state">{{statusLabel}}</p>
  <div class="file-stage" :aria-busy="busy">
   <el-image v-if="url" :src="url" :preview-src-list="[url]" preview-teleported fit="contain" alt="订单留存的推单打印 PNG"/>
   <span v-else-if="busy" role="status">正在读取原文件…</span>
   <span v-else-if="error" role="alert">{{error}} <el-button size="small" @click="retry++">重试</el-button></span>
   <span v-else>暂无留存的推单打印文件</span>
  </div>
  <template v-if="spec">
   <dl>
    <dt>文件像素（宽 × 高）</dt><dd>{{spec.width}} × {{spec.height}} px</dd>
    <dt>文件分辨率（横 × 纵）</dt><dd>{{spec.dpi ? spec.dpi.map(v=>number(v,2)).join(' × ')+' DPI' : '未记录有效的物理分辨率'}}</dd>
    <dt>按文件分辨率换算的打印尺寸</dt><dd>{{spec.size_cm ? spec.size_cm.map(v=>number(v,3)).join(' × ')+' cm' : '无法从此文件确定厘米数'}}</dd>
   </dl>
   <a :href="url" :download="'order-'+order.reference+'-print.png'">下载原始 PNG</a>
  </template>
 </article>
</template>
<style scoped>
.dispatch-state{color:var(--admin-secondary);margin:0 0 8px}
.file-stage{min-height:220px;display:grid;place-items:center;background:repeating-conic-gradient(#e4e7ec 0% 25%,#fff 0% 50%) 0 0/16px 16px;border-radius:8px}
.file-stage .el-image{width:min(170px,100%);cursor:zoom-in}
.file-stage span{padding:10px;background:#fffe;font-size:13px;text-align:center}
dl{font-size:13px;margin:12px 0}dt{color:var(--admin-secondary)}dd{margin:2px 0 8px;font-weight:600}
a{color:var(--el-color-primary);font-weight:600}
</style>
