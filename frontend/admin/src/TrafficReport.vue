<script setup>
import {computed, onBeforeUnmount, ref} from 'vue';
import {api} from './api.js';

const periods = [
  {key: '24h', label: '24 小时'}, {key: '7d', label: '7 天'}, {key: '30d', label: '30 天'},
];
const breakdowns = [
  {key: 'sources', title: '流量来源', unit: '访问次数'},
  {key: 'countries', title: '国家或地区', unit: '浏览量'},
  {key: 'devices', title: '设备类型', unit: '浏览量'},
];
const period = ref('24h');
const report = ref(null);
const loading = ref(false);
const error = ref('');
const metric = ref('page_views');
const selected = ref(null);
const number = new Intl.NumberFormat('zh-CN', {maximumFractionDigits: 2});
const regions = new Intl.DisplayNames(['zh-CN'], {type: 'region'});
const devices = {mobile: '手机', desktop: '桌面设备', tablet: '平板'};
const peak = computed(() => Math.max(1, ...report.value.trend.map(point => point[metric.value])));
let controller;

async function refresh(){
  controller?.abort();
  const current = new AbortController();
  controller = current;
  loading.value = true;
  error.value = '';
  report.value = null;
  selected.value = null;
  try {
    const data = await api('admin/dashboard/traffic/?period=' + period.value, {signal: current.signal});
    if (!current.signal.aborted) report.value = data;
  } catch (failure) {
    if (!current.signal.aborted) error.value = failure.message;
  } finally {
    if (!current.signal.aborted) loading.value = false;
  }
}
function changePeriod(value){
  if (period.value === value) return;
  period.value = value;
  refresh();
}
function label(key, value){
  if (key === 'sources') return value || '直接访问或来源未知';
  if (key === 'countries' && /^[A-Z]{2}$/.test(value)) return regions.of(value);
  if (key === 'devices') return devices[value.toLowerCase()] || value || '未知设备';
  return value || '未知';
}
function utc(value){
  return value.slice(5, 16).replace('T', ' ');
}
function bucket(point){
  return period.value === '24h' ? utc(point.start) : point.start.slice(0, 10);
}
onBeforeUnmount(() => controller?.abort());
defineExpose({refresh});
</script>

<template>
  <section class="dashboard-card traffic" aria-labelledby="traffic-title">
    <header class="report-head">
      <h2 id="traffic-title">顾客端流量</h2>
      <div class="periods" role="group" aria-label="统计时段">
        <button v-for="item in periods" :key="item.key" :aria-pressed="period===item.key"
                @click="changePeriod(item.key)">最近 {{item.label}}</button>
      </div>
    </header>
    <p v-if="loading" role="status">正在读取流量…</p>
    <p v-else-if="error" role="alert">{{error}} <el-button link @click="refresh">重试</el-button></p>
    <p v-else-if="!report?.configured">请在后端配置 Cloudflare 账号、站点标识和只读令牌。</p>
    <template v-else>
      <p class="window">{{utc(report.from)}} 至 {{utc(report.as_of)}} UTC · 已排除后台页面</p>
      <dl class="metrics">
        <div><dt>浏览量</dt><dd>{{number.format(report.page_views)}}</dd></div>
        <div><dt>访问次数</dt><dd>{{number.format(report.visits)}}</dd></div>
        <div><dt>每次访问浏览量</dt><dd>{{report.visits ? number.format(report.page_views / report.visits) : '—'}}</dd></div>
      </dl>
      <div class="report-head"><h3>{{period==='24h' ? '每小时' : '每日'}}趋势 · UTC</h3>
        <select v-model="metric" aria-label="趋势指标"><option value="page_views">浏览量</option><option value="visits">访问次数</option></select>
      </div>
      <div class="plot">
        <button v-for="point in report.trend" :key="point.start" class="column"
                :aria-label="bucket(point)+' UTC，浏览量 '+point.page_views+'，访问次数 '+point.visits"
                @focus="selected=point" @mouseenter="selected=point" @click="selected=point">
          <span :style="{height: (point[metric] / peak * 100) + '%', minHeight: point[metric] ? '2px' : '0'}"></span>
        </button>
      </div>
      <div class="axis"><span>{{bucket(report.trend[0])}}</span><span>{{bucket(report.trend[report.trend.length-1])}}</span></div>
      <div v-if="selected" class="point">{{bucket(selected)}} UTC · 浏览量 {{number.format(selected.page_views)}} · 访问次数 {{number.format(selected.visits)}}</div>
      <div class="rankings">
        <section v-for="group in breakdowns" :key="group.key">
          <h3>{{group.title}} <small>前 5 · {{group.unit}}</small></h3>
          <ol v-if="report[group.key].length">
            <li v-for="row in report[group.key]" :key="row.label"><span>{{label(group.key,row.label)}}</span><b>{{number.format(row.value)}}</b></li>
          </ol>
          <p v-else>该时段暂无记录</p>
        </section>
      </div>
    </template>
  </section>
</template>

<style scoped>
.traffic { min-width: 0; padding: 18px 20px; }
.report-head, .periods, .axis, li { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
.report-head, .periods { flex-wrap: wrap; }
.traffic h2, .traffic h3, .traffic p, dl, dd, ol { margin: 0; }
.traffic h2 { font-size: 18px; }
.traffic h3 { font-size: 14px; }
.traffic p, .axis, .point, dt, small { color: var(--dashboard-muted); font-size: 12px; }
.traffic p { margin-top: 10px; }
.periods { gap: 3px; }
button, select { font: inherit; cursor: pointer; }
.periods button, select { border: 1px solid var(--admin-divider); background: white; border-radius: 6px; padding: 5px 8px; font-size: 12px; }
.periods button[aria-pressed=true] { color: var(--brand-primary-ink); border-color: var(--dashboard-link); background: var(--dashboard-teal-soft); }
.metrics, .rankings { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 18px 0; }
dd { font-size: clamp(18px, 2.2vw, 30px); font-weight: 650; font-variant-numeric: tabular-nums; }
.plot { display: flex; height: 80px; gap: 2px; border-bottom: 1px solid var(--admin-divider); margin-top: 10px; }
.column { flex: 1; min-width: 0; display: flex; align-items: flex-end; padding: 0; border: 0; background: transparent; }
.column span { width: 100%; background: var(--dashboard-link); border-radius: 3px 3px 0 0; }
.column:is(:hover,:focus-visible) { background: var(--dashboard-teal-soft); }
.axis, .point { margin-top: 5px; }
.rankings { border-top: 1px solid var(--admin-divider); padding-top: 14px; margin-bottom: 0; }
small { font-weight: 400; white-space: nowrap; }
ol { padding: 0; list-style: none; }
li { border-bottom: 1px solid var(--admin-divider); padding: 6px 0; font-size: 13px; }
li span { overflow-wrap: anywhere; }
@media(max-width:720px) { .rankings { grid-template-columns: 1fr; } .traffic { padding: 14px; } .metrics { gap: 6px; } }
</style>
