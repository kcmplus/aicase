<script setup>
import {computed, nextTick, ref, watch} from 'vue';
import {ArrowLeft} from '@element-plus/icons-vue';

const props = defineProps({
  kind: {type: String, required: true},
  mode: {type: String, required: true},
  title: {type: String, required: true},
  record: {type: Object, default: null},
  form: {type: Object, required: true},
  options: {type: Object, required: true},
  saving: Boolean,
  error: {type: String, default: ''},
  canEdit: Boolean,
});
const emit = defineEmits(['close', 'save', 'edit']);
const sectionGroups = {
  product: [{key: 'product', label: '商品主档'}, {key: 'mapping', label: '机型映射与上架'}],
  stock: [{key: 'snapshot', label: '库存快照'}, {key: 'stock-rules', label: '预警与销售设置'}],
  device: [{key: 'identity', label: '设备标识'}, {key: 'location', label: '地址与坐标'}, {key: 'device-status', label: '启用状态'}],
  connection: [{key: 'connection', label: '连接信息'}, {key: 'credentials', label: '凭据与状态'}],
};
const sections = computed(() => sectionGroups[props.kind]);
const readOnly = computed(() => props.mode === 'detail');
const heading = ref(null);
const fields = ref(null);
const active = ref('');
const productName = computed(() => props.record?.display_name || props.record?.name || '—');
const productSpecs = computed(() => (props.record?.specs || []).map(item => item.spec_name + '：' + item.spec_value).join(' · ') || '未提供规格');
const upstream = computed(() => props.record?.provider_profile);
const stock = computed(() => props.record);
const material = computed(() => ({standard:'普通款',magnetic:'磁吸款'}[props.record?.case_material] || '待确认'));
const date = value => value ? new Date(value).toLocaleString('zh-CN') : '—';

watch([() => props.kind, () => props.mode], async () => {
  active.value = sections.value[0].key;
  await nextTick();
  heading.value?.focus();
}, {immediate: true});

function goToSection(key) {
  active.value = key;
  const section = fields.value?.querySelector('#inventory-record-' + key);
  section?.scrollIntoView({block: 'start'});
  section?.querySelector('h2')?.focus({preventScroll: true});
}
</script>

<template>
  <section class="inventory-record" aria-labelledby="inventory-record-title">
    <header class="record-toolbar">
      <div class="record-toolbar-title">
        <el-button :icon="ArrowLeft" :disabled="saving" @click="emit('close')">返回列表</el-button>
        <h1 id="inventory-record-title" ref="heading" tabindex="-1">{{title}}</h1>
      </div>
      <div v-if="readOnly && canEdit" class="record-actions">
        <el-button type="primary" @click="emit('edit',record)">编辑商品映射</el-button>
      </div>
      <div v-else-if="!readOnly" class="record-actions">
        <el-button :disabled="saving" @click="emit('close')">取消</el-button>
        <el-button type="primary" :loading="saving" @click="emit('save')">保存</el-button>
      </div>
    </header>

    <el-alert v-if="error" class="record-error" :title="error" type="error" show-icon :closable="false"/>
    <div class="record-layout">
      <nav class="record-steps" aria-label="页面分区">
        <p>{{readOnly?'页面分区':'表单分区'}}</p>
        <button v-for="(section,index) in sections" :key="section.key" type="button"
          :class="{'is-current':active===section.key}" :aria-current="active===section.key?'location':undefined"
          @click="goToSection(section.key)">
          <span aria-hidden="true">{{index+1}}</span>{{section.label}}
        </button>
      </nav>
      <div ref="fields" class="record-fields">
        <el-form :model="form" label-position="top" :disabled="saving" autocomplete="off" @submit.prevent="!readOnly && emit('save')">
          <section v-for="section in sections" :id="'inventory-record-'+section.key" :key="section.key" class="record-card">
            <h2 tabindex="-1">{{section.label}}</h2>

            <template v-if="section.key==='product'">
              <div class="record-summary">
                <span class="record-initial" aria-hidden="true">{{productName.slice(0,1)}}</span>
                <div>
                  <strong>{{productName}}</strong>
                  <p>{{record.brand_name || '未提供品牌'}} · {{material}}</p>
                  <el-tag :type="record.active?'success':'info'" size="small">{{record.active?'启用':'停用'}}</el-tag>
                </div>
              </div>
              <dl class="record-grid record-readonly">
                <div><dt>供应商商品编号</dt><dd>{{record.goods_id || '—'}}</dd></div>
                <div><dt>来源连接</dt><dd>{{record.connection_name || '—'}}</dd></div>
                <div><dt>规格</dt><dd>{{productSpecs}}</dd></div>
                <div><dt>更新时间</dt><dd>{{date(record.updated_at)}}</dd></div>
              </dl>
            </template>

            <template v-else-if="section.key==='mapping'">
              <dl v-if="readOnly" class="record-grid record-readonly">
                <div><dt>本地机型</dt><dd>{{record.phone_model_name || '待映射'}}</dd></div>
                <div><dt>展示名称</dt><dd>{{record.display_name || '未设置'}}</dd></div>
                <div><dt>打印校准</dt><dd>{{record.print_ready?'机型已标记校准':'待打印校准'}}</dd></div>
              </dl>
              <div v-else class="record-grid">
                <el-form-item label="本地机型">
                  <el-select v-model="form.phone_model" filterable clearable placeholder="选择对应机型" @clear="form.phone_model=null">
                    <el-option v-for="model in options.phone_models" :key="model.id" :value="model.id" :label="model.name+(model.active?'':'（停用）')"/>
                  </el-select>
                </el-form-item>
                <el-form-item label="展示名称（可选）"><el-input v-model="form.display_name" maxlength="200" placeholder="请输入展示名称"/></el-form-item>
                <el-form-item label="启用"><el-switch v-model="form.active"/></el-form-item>
              </div>
              <p v-for="note in record.publication_notes" :key="note" class="record-note">{{note}}</p>
              <p v-if="!readOnly" class="record-note">模板校准在机型管理中维护。映射不会自动开放真实打印。</p>
            </template>

            <template v-else-if="section.key==='snapshot'">
              <dl class="record-grid record-readonly">
                <div><dt>商品</dt><dd>{{stock.product_name}}</dd></div>
                <div><dt>设备</dt><dd>{{stock.device_name}}</dd></div>
                <div><dt>库存合计</dt><dd>{{stock.stock}}</dd></div>
              </dl>
            </template>

            <template v-else-if="section.key==='stock-rules'">
              <div class="record-grid">
                <el-form-item label="低库存提醒阈值"><el-input-number v-model="form.low_stock_threshold" :min="0" :max="32767" :precision="0" controls-position="right"/></el-form-item>
                <el-form-item label="该设备商品销售开关"><el-switch v-model="form.active"/></el-form-item>
              </div>
              <p class="record-note">这里设置低库存提醒与销售开关，设备库存数量由同步更新。</p>
            </template>

            <template v-else-if="section.key==='identity'">
              <div class="record-grid">
                <el-form-item label="设备名称来源">
                  <el-select v-model="form.name_source"><el-option value="supplier" label="跟随供应商"/><el-option value="manual" label="人工指定"/></el-select>
                </el-form-item>
                <el-form-item label="人工设备名称">
                  <el-input v-model="form.name" :disabled="form.name_source==='supplier'" maxlength="120"/>
                  <small class="record-field-note">供应商名称：{{upstream?.device_name||'尚未同步'}}。切换来源会保留人工名称。</small>
                </el-form-item>
                <el-form-item label="供应商连接">
                  <el-select v-model="form.connection" :disabled="!!record" placeholder="请选择已配置的连接">
                    <el-option v-for="connection in options.connections" :key="connection.id" :value="connection.id" :label="connection.name+' · 商家 '+connection.shop_id"/>
                  </el-select>
                </el-form-item>
                <el-form-item label="供应商设备编号"><el-input v-model="form.vendor_device_id" :disabled="!!record" maxlength="40"/></el-form-item>
              </div>
            </template>

            <template v-else-if="section.key==='location'">
              <div class="record-grid">
                <el-form-item label="地址来源"><el-select v-model="form.location_source"><el-option value="supplier" label="跟随供应商"/><el-option value="manual" label="人工指定"/></el-select></el-form-item>
                <el-form-item label="人工地址">
                  <el-input v-model="form.location_note" :disabled="form.location_source==='supplier'" maxlength="200"/>
                  <small class="record-field-note">供应商地址：{{upstream?.address||'尚未同步'}}。切换来源会保留人工地址。</small>
                </el-form-item>
                <el-form-item label="楼层 / 安装点补充说明"><el-input v-model="form.installation_note" maxlength="200" placeholder="例如：一楼东门旁，不会被同步覆盖"/></el-form-item>
                <el-form-item label="供应商坐标类型确认">
                  <el-select v-model="form.supplier_coordinate_type">
                    <el-option value="" label="未确认，优先读取供应商类型"/>
                    <el-option value="WGS84" label="WGS84 · GPS 原始坐标"/>
                    <el-option value="GCJ02" label="GCJ02 · 国测局坐标（标准化待接入）"/>
                    <el-option value="BD09" label="BD09 · 百度坐标（标准化待接入）"/>
                  </el-select>
                </el-form-item>
              </div>
              <p class="record-note">仅在核实供应商坐标类型后选择。来源类型冲突时会暂停导航，等待核实。</p>
              <dl class="record-grid record-readonly">
                <div><dt>原始纬度</dt><dd>{{upstream?.coordinates?.latitude??'未提供'}}</dd></div>
                <div><dt>原始经度</dt><dd>{{upstream?.coordinates?.longitude??'未提供'}}</dd></div>
                <div><dt>供应商类型</dt><dd>{{upstream?.coordinates?.coordinate_type||'未提供'}}</dd></div>
              </dl>
            </template>

            <div v-else-if="section.key==='device-status'" class="record-grid">
              <el-form-item label="启用"><el-switch v-model="form.active"/></el-form-item>
            </div>

            <template v-else-if="section.key==='connection'">
              <div class="record-grid">
                <el-form-item label="连接名称"><el-input v-model="form.name" maxlength="120"/></el-form-item>
                <el-form-item label="设备服务地址">
                  <el-select v-model="form.base_url" :disabled="!!record"><el-option v-for="url in options.base_urls" :key="url" :value="url" :label="url"/></el-select>
                </el-form-item>
                <el-form-item label="商家编号"><el-input v-model="form.shop_id" :disabled="!!record" maxlength="40"/></el-form-item>
                <el-form-item label="自营收款记账币种">
                  <el-select v-model="form.payment_currency">
                    <el-option value="" label="未确认（不允许自动开印）"/><el-option value="USD" label="USD · 美元"/>
                  </el-select>
                </el-form-item>
              </div>
              <p class="record-note">供应商未返回币种时使用。请确认与实付金额币种一致，系统不会做汇率换算。</p>
            </template>

            <template v-else-if="section.key==='credentials'">
              <div class="record-grid">
                <el-form-item :label="record?'更新 Authorization（留空保留原凭据）':'Authorization'">
                  <el-input v-model="form.authorization" type="password" show-password autocomplete="new-password"/>
                </el-form-item>
                <el-form-item label="启用"><el-switch v-model="form.active"/></el-form-item>
              </div>
            </template>
          </section>
        </el-form>
      </div>
    </div>
  </section>
</template>

<style scoped>
.inventory-record { min-width: 0; color: var(--workspace-text); }
.record-toolbar, .record-steps, .record-card { border: 1px solid var(--workspace-border); border-radius: 10px; background: #fff; }
.record-toolbar {
  position: sticky;
  top: 0;
  z-index: 4;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  min-height: 59px;
  margin-bottom: 14px;
  padding: 10px 14px;
}
.record-toolbar-title, .record-actions { display: flex; align-items: center; gap: 8px; }
.record-toolbar-title { min-width: 0; }
.record-toolbar-title h1 { margin: 0; font-size: 18px; font-weight: 650; overflow-wrap: anywhere; }
.record-actions :deep(.el-button + .el-button) { margin-left: 0; }
.record-error { margin-bottom: 14px; }
.record-layout { display: grid; grid-template-columns: 190px minmax(0,1fr); align-items: start; gap: 14px; }
.record-steps { position: sticky; top: 76px; padding: 12px; }
.record-steps p { margin: 2px 8px 10px; color: var(--admin-secondary); font-size: 12px; font-weight: 600; }
.record-steps button {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--workspace-muted);
  text-align: left;
  font-size: 13px;
  font-weight: 650;
}
.record-steps button + button { margin-top: 3px; }
.record-steps button span {
  display: grid;
  place-items: center;
  flex: none;
  width: 18px;
  height: 18px;
  border: 1px solid #c9d1d9;
  border-radius: 50%;
  font-size: 11px;
}
.record-steps button:hover,
.record-steps button.is-current { background: var(--el-color-primary-light-9); color: var(--workspace-accent); }
.record-steps button.is-current span { border-color: var(--workspace-accent); background: var(--workspace-accent); color: #fff; }

.record-fields { min-width: 0; }
.record-fields :deep(.el-form) { display: grid; gap: 14px; }
.record-card { min-width: 0; padding: 18px 20px; scroll-margin-top: 76px; }
.record-card h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 16px; font-size: 15px; font-weight: 700; }
.record-card h2::before { width: 3px; height: 15px; border-radius: 2px; background: var(--workspace-accent); content: ''; }
.record-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px 18px; margin: 0; }
.record-grid :deep(.el-form-item) { min-width: 0; margin: 0; }
.record-grid :deep(.el-form-item__label) { margin-bottom: 6px; color: var(--workspace-muted) !important; font-weight: 600; }
.record-grid :deep(.el-input-number), .record-grid :deep(.el-select) { width: 100%; }
.record-grid :deep(.el-input__wrapper), .record-grid :deep(.el-select__wrapper) { min-height: 34px; }
.record-readonly dt { margin-bottom: 6px; color: var(--admin-secondary); font-size: 12px; }
.record-readonly dd { display: flex; align-items: center; min-height: 34px; margin: 0; padding: 5px 10px; border: 1px solid var(--admin-divider); border-radius: 7px; background: #f8fafb; font-size: 13px; overflow-wrap: anywhere; }
.record-note { margin: 12px 0 0; color: var(--workspace-muted); font-size: 12px; line-height: 1.65; }
.record-note + .record-readonly { margin-top: 12px; }
.record-field-note { display: block; margin-top: 5px; color: var(--workspace-muted); font-size: 12px; line-height: 1.5; }
.record-summary { display: flex; align-items: center; gap: 12px; margin: 0 0 15px; }
.record-summary strong { font-size: 17px; overflow-wrap: anywhere; }
.record-summary p { margin: 3px 0 6px; color: var(--workspace-muted); font-size: 12px; }
.record-initial { display: grid; place-items: center; flex: none; width: 58px; height: 58px; border-radius: 10px; background: var(--el-color-primary-light-9); color: var(--workspace-accent); font-size: 22px; font-weight: 750; }

@media(max-width:1150px) {
  .record-layout { grid-template-columns: 155px minmax(0,1fr); }
  .record-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
}
@media(max-width:700px) {
  .record-layout { grid-template-columns: minmax(0,1fr); }
  .record-steps { position: static; display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }
  .record-steps p { margin: 0 5px; }
  .record-steps button { width: auto; }
  .record-steps button + button { margin: 0; }
  .record-toolbar { position: static; }
  .record-card { padding: 14px; scroll-margin-top: 10px; }
}
@media(max-width:490px) {
  .record-grid { grid-template-columns: minmax(0,1fr); }
}
</style>
