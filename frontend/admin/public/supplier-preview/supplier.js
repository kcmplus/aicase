'use strict';

const $ = selector => document.querySelector(selector);
const supplierTab = '供应商管理';
const statuses = ['建联中', '合作审核中', '合作中', '暂停合作', '已终止'];
const regionOptions = ['国内', '港澳台', '海外'];
const typeOptions = ['制造商', '经销商', '服务商'];
const qualificationOptions = ['待审核', '已通过', '未通过'];
const ownerOptions = ['李乐怡', '邱结仪', '李敏仪'];
const categoryOptions = ['方便速食', '罐头及腌制品', '干货', '休闲零食', '其他'];
const fields = [
  { key: 'code', label: '供应商编码', width: 110, required: true },
  { key: 'name', label: '供应商名称', width: 220, required: true },
  { key: 'region', label: '区域', width: 80, options: regionOptions },
  { key: 'location', label: '省/市/区', width: 160 },
  { key: 'brand', label: '品牌', width: 110 },
  { key: 'type', label: '供应商类型', width: 100, options: typeOptions },
  { key: 'category', label: '主营品类', width: 110, options: categoryOptions },
  { key: 'contact', label: '主要联系人', width: 110 },
  { key: 'currency', label: '结算币种', width: 90, options: ['CNY', 'USD', 'HKD'] },
  { key: 'owner', label: '内部负责人', width: 100, options: ownerOptions },
  { key: 'qualification', label: '资质状态', width: 100, options: qualificationOptions },
  { key: 'foodSafety', label: '重大食品安全问题', width: 180, options: ['是', '否'] },
  { key: 'status', label: '合作状态', width: 115, options: statuses },
  { key: 'updated', label: '更新时间', width: 150, readonly: true },
  { key: 'alias', label: '简称' },
  { key: 'phone', label: '手机', type: 'tel' },
];
const columns = fields.filter(field => field.width);
const filterFields = [
  { key: 'region', label: '供应商区域', placeholder: '全部区域', options: regionOptions },
  { key: 'type', label: '供应商类型', placeholder: '全部类型', options: typeOptions },
  { key: 'qualification', label: '资质状态', placeholder: '全部状态', options: qualificationOptions },
  { key: 'owner', label: '内部负责人', placeholder: '全部负责人', options: ownerOptions },
];

const seedRows = [
  ['SUP9901', '河南京华食品科技有限公司', '方便速食', '申经理', '', '17 16:32'],
  ['SUP8152', '云南壹期亚生物科技有限公司', '罐头及腌制品', '张姗', '李乐怡', '17 14:28'],
  ['SUP5970', '金唐（福建）健康科技有限公司', '干货', '李清', '', '13 16:48'],
  ['SUP0979', '古田县华升食品有限公司', '干货', '林华用', '邱结仪', '13 16:25'],
  ['SUP0000', '广州市宝丰兴隆商业有限公司', '干货', '赖彦', '', '13 15:20'],
  ['SUP5110', '东宁北域良人山珍食品有限公司', '干货', '马丽亚', '邱结仪', '13 15:02'],
  ['SUP7570', '泉州鑫泰食品有限公司', '方便速食', '钟嘉琪', '李敏仪', '09 15:36'],
  ['SUP1021', '龙海乐畅食品有限公司', '休闲零食', '陈伟文', '李乐怡', '06 17:14'],
  ['SUP1965', '福建古田雅菌食品有限公司', '干货', '郑紫娟', '邱结仪', '04 16:20'],
  ['SUP2178', '四川米老头食品工业集团股份有限公司', '休闲零食', '杨雨馨', '李乐怡', '03 09:16'],
].map(([code, name, category, contact, owner, time]) => ({
  code, name, category, contact, owner, updated: '2026-11-' + time, region: '国内', currency: 'CNY',
  type: code === 'SUP0000' ? '经销商' : '制造商', status: code === 'SUP1965' ? '建联中' : '合作审核中',
}));

const demos = Array.from({ length: 37 }, (_, index) => {
  const number = String(index + 1).padStart(2, '0');
  return {
    code: 'DEMO' + number, name: '示例供应商 ' + number, alias: '示例 ' + number, region: regionOptions[index % 3],
    type: typeOptions[index % 3], currency: index % 3 === 2 ? 'USD' : 'CNY', category: categoryOptions[index % 5],
    owner: ownerOptions[index % 3], qualification: qualificationOptions[index % 3], updated: '2026-11-02 09:00',
    status: index < 18 ? '建联中' : index < 35 ? '合作审核中' : '合作中',
  };
});

const icons = {
  menu: '<path d="M4 6h16M4 12h12M4 18h16"/>',
  home: '<path d="m2 11 10-9 10 9M5 9v13h5v-7h4v7h5V9"/>',
  refresh: '<path d="M20 4v6h-6m6-1a8 8 0 1 0 0 7"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  expand: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
  folder: '<path d="M3 4h7l2 3h9v13H3zM6 14h11"/>',
  warehouse: '<path d="m2 9 10-6 10 6M3 21h18M5 10v9m7-9v9m7-9v9"/>',
  mail: '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="m2 6 10 8L22 6"/>',
  finance: '<circle cx="12" cy="12" r="10"/><path d="m8 6 4 5 4-5m-8 6h8m-8 3h8m-4-4v7"/>',
  list: '<path d="M4 3h16v18H4zm3 5h10M7 12h10m-10 4h10"/>',
  chevron: '<path d="m5 9 7 7 7-7"/>',
  upload: '<path d="m6 9 6-6 6 6m-6-6v17"/>',
  download: '<path d="m6 15 6 6 6-6m-6 6V4"/>',
  plus: '<path d="M12 4v16M4 12h16"/>',
};
const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';

const storageKey = 'popomo-supplier-preview-v1';
const pageSize = 10;
const selection = new Set();
const initialTabs = ['首页', '国内仓库', '补货商品库', '需求单', '销售线索', '采购单', supplierTab, '供应链商品库', '预合作商品', '基础数据', '国内仓入库', '国内仓商品', '门店进货单', '门店订单'];
const workspaceTabs = [...initialTabs];
let activeWorkspace = supplierTab;
let suppliers = loadSuppliers();
let activeStatus = '';
let filters = {};
let page = 1;
let onDialogSubmit;
let menuTrigger;
let toastTimer;

function loadSuppliers() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved) && saved.every(row => row && typeof row.code === 'string' && typeof row.name === 'string')) return saved;
  } catch {}
  return [...seedRows, ...demos];
}

function updateSuppliers(next, message) {
  suppliers = next;
  try {
    localStorage.setItem(storageKey, JSON.stringify(suppliers));
  } catch {
    message += '（当前浏览器仅能保存至本次会话）';
  }
  render();
  return message;
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
}

function selectMarkup(field, value = '') {
  const blank = field.required ? '' : '<option value="">' + escapeHtml(field.placeholder || '请选择') + '</option>';
  const options = field.options.map(option => '<option' + (option === value ? ' selected' : '') + '>' + escapeHtml(option) + '</option>').join('');
  return '<select name="' + field.key + '">' + blank + options + '</select>';
}

function setWorkspace(tab) {
  if (!workspaceTabs.includes(tab)) workspaceTabs.push(tab);
  activeWorkspace = tab;
  $('#supplier-page').hidden = tab !== supplierTab;
  $('#module-page').hidden = tab === supplierTab;
  $('#module-title').textContent = tab;
  document.querySelectorAll('.side [data-workspace]').forEach(button => {
    const current = button.dataset.workspace === tab;
    button.classList.toggle('selected', current);
    if (current) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  $('#workspace-tabs').replaceChildren(...workspaceTabs.map(title => {
    const element = document.createElement('div');
    element.className = 'workspace-tab' + (title === tab ? ' active' : '');
    const open = document.createElement('button');
    open.textContent = title;
    if (title === tab) open.setAttribute('aria-current', 'page');
    open.onclick = () => setWorkspace(title);
    const close = document.createElement('button');
    close.textContent = '×';
    close.setAttribute('aria-label', '关闭' + title);
    close.onclick = () => {
      const index = workspaceTabs.indexOf(title);
      workspaceTabs.splice(index, 1);
      setWorkspace(title === activeWorkspace ? workspaceTabs[Math.max(0, index - 1)] || supplierTab : activeWorkspace);
    };
    element.append(open, close);
    return element;
  }));
}

function filteredSuppliers() {
  return suppliers.filter(row => {
    const text = [row.code, row.name, row.alias, row.contact, row.phone].join(' ').toLowerCase();
    return (!filters.keyword || text.includes(filters.keyword)) && filterFields.every(({ key }) => !filters[key] || row[key] === filters[key]);
  });
}

function message(text) {
  const toast = $('#toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
}

const badgeColors = {
  '建联中': 'gray', '合作审核中': 'amber', '合作中': 'plum', '暂停合作': 'amber', '已终止': 'gray',
  '方便速食': 'amber', '罐头及腌制品': 'gray', '干货': 'red', '经销商': 'plum', '已通过': 'plum', '未通过': 'red', '待审核': 'amber',
};

function cell(row, key) {
  const text = escapeHtml(row[key] || '-');
  if (['region', 'type', 'category', 'currency', 'qualification', 'status'].includes(key)) {
    return '<span class="badge ' + (badgeColors[row[key]] || '') + '">' + text + '</span>';
  }
  if (key === 'owner') return '<span class="owner-icon' + (row.owner ? '' : ' gray') + '" aria-hidden="true">' + escapeHtml(row.owner?.slice(0, 1) || '–') + '</span>' + text;
  return text;
}

function render() {
  const matched = filteredSuppliers();
  const list = activeStatus ? matched.filter(row => row.status === activeStatus) : matched;
  $('#status-tabs').innerHTML = ['', ...statuses].map(status => {
    const count = status ? matched.filter(row => row.status === status).length : matched.length;
    return '<button class="status-tab" role="tab" aria-selected="' + (activeStatus === status) + '" data-status="' + status + '">' + (status || '全部供应商') + '（' + count + '）</button>';
  }).join('');
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  page = Math.min(page, pages);
  const rows = list.slice((page - 1) * pageSize, page * pageSize);
  const actions = '<div class="row-actions"><button class="link" data-action="detail">详情</button><button class="link" data-action="edit">编辑</button><button class="link danger" data-action="delete">删除</button><button class="link" data-action="more" aria-haspopup="menu" aria-expanded="false">更多 ' + icon('chevron') + '</button></div>';
  $('#rows').innerHTML = rows.length ? rows.map(row =>
    '<tr data-code="' + escapeHtml(row.code) + '"><td><input type="checkbox" aria-label="选择 ' + escapeHtml(row.name) + '"' + (selection.has(row.code) ? ' checked' : '') + '></td>' +
    columns.map(({ key }) => '<td title="' + escapeHtml(row[key] || '') + '">' + cell(row, key) + '</td>').join('') + '<td>' + actions + '</td></tr>'
  ).join('') : '<tr><td colspan="' + (columns.length + 2) + '" class="empty-row">暂无符合条件的供应商</td></tr>';
  const all = $('#all-rows');
  all.checked = rows.length > 0 && rows.every(row => selection.has(row.code));
  all.indeterminate = !all.checked && rows.some(row => selection.has(row.code));
  all.disabled = !rows.length;
  $('#batch').disabled = !selection.size;
  $('#selection-count').textContent = selection.size ? '已选 ' + selection.size : '';
  $('#pagination').innerHTML = '<span>共 ' + list.length + ' 条</span><button data-page="' + (page - 1) + '"' + (page === 1 ? ' disabled' : '') + '>上一页</button>' +
    Array.from({length: pages}, (_, i) => i + 1).filter(number => number === 1 || number === pages || Math.abs(number - page) < 3).map((number, index, numbers) =>
      (index && number - numbers[index - 1] > 1 ? '<span>…</span>' : '') + '<button data-page="' + number + '"' + (number === page ? ' aria-current="page"' : '') + '>' + number + '</button>'
    ).join('') + '<button data-page="' + (page + 1) + '"' + (page === pages ? ' disabled' : '') + '>下一页</button>';
}

function showDialog(title, body, submitLabel, submit) {
  $('#dialog-title').textContent = title;
  $('#dialog-body').innerHTML = body;
  $('#cancel-dialog').textContent = submit ? '取消' : '关闭';
  $('#confirm-dialog').textContent = submitLabel;
  $('#confirm-dialog').hidden = !submit;
  onDialogSubmit = submit;
  $('#dialog').showModal();
}

function showDetail(row) {
  const detail = fields.map(({ key, label }) => '<div><dt>' + label + '</dt><dd>' + escapeHtml(row[key] || '-') + '</dd></div>').join('');
  showDialog('供应商详情', '<dl class="detail-grid">' + detail + '</dl>', '', null);
}

function stamp() {
  return new Date().toLocaleString('sv-SE').slice(0, 16);
}

function editSupplier(row) {
  const defaults = row || { region: '国内', type: '制造商', currency: 'CNY', status: '建联中' };
  const input = fields.filter(field => !field.readonly).map(field => {
    const value = defaults[field.key] || '';
    const control = field.options ? selectMarkup(field, value) : '<input name="' + field.key + '" type="' + (field.type || 'text') + '" value="' + escapeHtml(value) + '" maxlength="100"' + (field.required ? ' required' : '') + '>';
    return '<label>' + field.label + (field.required ? ' *' : '') + control + '</label>';
  }).join('');
  showDialog(row ? '编辑供应商' : '新增供应商', '<div class="form-grid">' + input + '</div><output id="dialog-error"></output>', '保存', form => {
    const next = Object.fromEntries([...form.entries()].map(([key, value]) => [key, value.trim()]));
    if (!next.code || !next.name) throw Error('请填写供应商编码和名称。');
    if (suppliers.some(item => item !== row && item.code.toLowerCase() === next.code.toLowerCase())) throw Error('供应商编码已存在。');
    next.updated = stamp();
    selection.delete(row?.code);
    if (!row) page = 1;
    return updateSuppliers(row ? suppliers.map(item => item === row ? next : item) : [next, ...suppliers], row ? '已保存供应商' : '已新增供应商');
  });
}


const transitions = [
  { label: '提交审核', from: ['建联中'], to: '合作审核中' },
  { label: '审核通过', from: ['合作审核中'], to: '合作中' },
  { label: '驳回审核', from: ['合作审核中'], to: '建联中' },
  { label: '撤回审核', from: ['合作审核中'], to: '建联中' },
  { label: '暂停合作', from: ['合作中'], to: '暂停合作' },
  { label: '恢复合作', from: ['暂停合作'], to: '合作中' },
  { label: '终止合作', from: ['合作中', '暂停合作'], to: '已终止', danger: true },
  { label: '重新申请', from: ['已终止'], to: '合作审核中' },
];

function confirmChange(rows, label, change) {
  const names = rows.length === 1 ? '「' + rows[0].name + '」' : rows.length + ' 家供应商';
  showDialog(label, '<p>确认对 ' + escapeHtml(names) + ' 执行' + escapeHtml(label) + '？</p>', '确认', () => {
    const affected = new Set(rows.map(row => row.code));
    for (const code of affected) selection.delete(code);
    const next = change ? suppliers.map(row => affected.has(row.code) ? { ...row, status: change, updated: stamp() } : row) : suppliers.filter(row => !affected.has(row.code));
    return updateSuppliers(next, '已处理 ' + rows.length + ' 家供应商');
  });
}

function hideMenu(restoreFocus = false) {
  const trigger = menuTrigger;
  if (!trigger) return;
  $('#menu').hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  menuTrigger = null;
  if (restoreFocus) trigger.focus();
}

function showMenu(trigger, rows, batch = false) {
  const wasOpen = menuTrigger === trigger;
  hideMenu();
  if (wasOpen) return;
  const menu = $('#menu');
  const prefix = batch ? '批量' : '';
  const items = transitions.map(action => ({ ...action, rows: rows.filter(row => action.from.includes(row.status)) })).filter(item => item.rows.length);
  if (batch) items.push({ label: '删除', danger: true, rows });
  if (!items.length) return;
  menu.replaceChildren(...items.map(item => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('role', 'menuitem');
    button.textContent = prefix + item.label + (batch ? '（' + item.rows.length + '）' : '');
    button.classList.toggle('danger', Boolean(item.danger));
    button.onclick = () => {
      hideMenu(true);
      confirmChange(item.rows, prefix + item.label, item.to);
    };
    return button;
  }));
  const rect = trigger.getBoundingClientRect();
  trigger.setAttribute('aria-expanded', 'true');
  menuTrigger = trigger;
  menu.hidden = false;
  menu.style.left = Math.max(6, Math.min(rect.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 6)) + 'px';
  menu.style.top = (rect.bottom + menu.offsetHeight + 4 > innerHeight ? Math.max(6, rect.top - menu.offsetHeight - 4) : rect.bottom + 4) + 'px';
  menu.firstElementChild.focus();
}

const csvFields = fields.filter(field => !field.readonly);
const quoteCsv = value => {
  const text = String(value ?? '');
  const safe = /^[\s]*[=+@\t\r-]/.test(text) ? "'" + text : text;
  return '"' + safe.replace(/"/g, '""') + '"';
};
function downloadCsv(name, rows) {
  const csv = [csvFields.map(field => field.label), ...rows.map(row => csvFields.map(field => row[field.key]))].map(row => row.map(quoteCsv).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readCsv(text) {
  const rows = [];
  let row = [], value = '', quoted = false, closed = false;
  for (let index = 0; index < text.length; index++) {
    const current = text[index];
    if (quoted) {
      if (current === '"' && text[index + 1] === '"') {
        value += '"';
        index++;
      } else if (current === '"') {
        quoted = false;
        closed = true;
      } else value += current;
    } else if (current === ',' || current === '\r' || current === '\n') {
      row.push(value.trim());
      value = '';
      closed = false;
      if (current !== ',') {
        if (current === '\r' && text[index + 1] === '\n') index++;
        if (row.some(Boolean)) rows.push(row);
        row = [];
      }
    } else if (current === '"' && !value && !closed) {
      quoted = true;
    } else {
      if (closed || current === '"') throw Error('CSV 引号格式有误。');
      value += current;
    }
  }
  if (quoted) throw Error('CSV 引号未闭合。');
  row.push(value.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function importSuppliers() {
  showDialog('导入供应商', '<p>下载模板并填写数据，再选择 UTF-8 编码的 CSV 文件。</p><p><button type="button" id="download-template">下载 CSV 模板</button></p><label>CSV 文件 <input type="file" name="csv" accept=".csv,text/csv" required></label><output id="dialog-error"></output>', '导入', async form => {
    const file = form.get('csv');
    if (!file?.size) throw Error('请选择包含数据的 CSV 文件。');
    if (file.size > 2_000_000) throw Error('请选择小于 2 MB 的 CSV 文件。');
    const [head, ...data] = readCsv((await file.text()).replace(/^\uFEFF/, ''));
    if (!head?.includes('供应商名称') || !head.includes('供应商编码') || !data.length) throw Error('请使用模板并填写供应商编码和名称。');
    const codes = new Set(suppliers.map(row => row.code.toLowerCase()));
    const next = data.map((cells, index) => {
      const row = Object.fromEntries(csvFields.map(field => [field.key, cells[head.indexOf(field.label)] || '']));
      const key = row.code.toLowerCase();
      if (!key || !row.name) throw Error('第 ' + (index + 2) + ' 行缺少编码或名称。');
      if (codes.has(key)) throw Error('供应商编码重复 ' + row.code);
      const invalid = csvFields.find(field => row[field.key] && field.options && !field.options.includes(row[field.key]));
      if (invalid) throw Error('第 ' + (index + 2) + ' 行的「' + invalid.label + '」无效，可填写 ' + invalid.options.join('、') + '。');
      codes.add(key);
      return { ...row, region: row.region || '国内', currency: row.currency || 'CNY', status: row.status || '建联中', updated: stamp() };
    });
    page = 1;
    return updateSuppliers([...next, ...suppliers], '已导入 ' + next.length + ' 家供应商');
  });
  $('#download-template').onclick = () => downloadCsv('供应商导入模板.csv', []);
}

function updateFilters() {
  filters = Object.fromEntries(new FormData($('#filters')));
  filters.keyword = filters.keyword.trim().toLowerCase();
  document.querySelectorAll('#select-filters select').forEach(select => select.classList.toggle('empty', !select.value));
  selection.clear();
  page = 1;
  render();
}

function changePage(next) {
  page = next;
  selection.clear();
  hideMenu();
  render();
}

document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });
$('#select-filters').innerHTML = filterFields.map(field => '<label>' + field.label + selectMarkup(field) + '</label>').join('');
document.querySelectorAll('#select-filters select').forEach(select => {
  select.classList.add('empty');
  select.onchange = () => select.classList.toggle('empty', !select.value);
});
$('#cols').innerHTML = '<col style="width:32px">' + columns.map(field => '<col style="width:' + field.width + 'px">').join('') + '<col style="width:280px">';
$('#head').innerHTML = '<th scope="col"><input id="all-rows" type="checkbox" aria-label="选择本页供应商"></th>' +
  columns.map(field => '<th scope="col">' + field.label + '</th>').join('') + '<th scope="col">操作</th>';

$('#filters').onsubmit = event => { event.preventDefault(); updateFilters(); };
$('#filters').onreset = () => {
  activeStatus = '';
  queueMicrotask(updateFilters);
};
$('#status-tabs').onclick = event => {
  const tab = event.target.closest('[data-status]');
  if (!tab) return;
  activeStatus = tab.dataset.status;
  updateFilters();
  [...$('#status-tabs').children].find(button => button.dataset.status === activeStatus)?.focus({ preventScroll: true });
};
$('#pagination').onclick = event => {
  const button = event.target.closest('[data-page]');
  if (button) changePage(Number(button.dataset.page));
};
$('#all-rows').onchange = event => {
  $('#rows').querySelectorAll('tr[data-code]').forEach(row => {
    if (event.target.checked) selection.add(row.dataset.code);
    else selection.delete(row.dataset.code);
  });
  render();
};
$('#rows').onchange = event => {
  if (event.target.type !== 'checkbox') return;
  const code = event.target.closest('tr').dataset.code;
  if (event.target.checked) selection.add(code);
  else selection.delete(code);
  render();
  [...$('#rows').querySelectorAll('tr[data-code]')].find(row => row.dataset.code === code)?.querySelector('input').focus({ preventScroll: true });
};
$('#rows').onclick = event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const row = suppliers.find(item => item.code === button.closest('tr').dataset.code);
  if (button.dataset.action === 'detail') showDetail(row);
  if (button.dataset.action === 'edit') editSupplier(row);
  if (button.dataset.action === 'delete') confirmChange([row], '删除供应商');
  if (button.dataset.action === 'more') showMenu(button, [row]);
};
$('#batch').onclick = event => showMenu(event.currentTarget, suppliers.filter(row => selection.has(row.code)), true);
$('#add').onclick = () => editSupplier();
$('#import').onclick = importSuppliers;
$('#export').onclick = () => {
  const rows = filteredSuppliers().filter(row => !activeStatus || row.status === activeStatus);
  if (!rows.length) return message('当前筛选结果没有可导出的数据');
  downloadCsv('供应商列表.csv', rows);
  message('已导出 ' + rows.length + ' 家供应商');
};

const dialog = $('#dialog');
$('#cancel-dialog').onclick = $('#close-dialog').onclick = () => {
  if (!$('#confirm-dialog').disabled) dialog.close();
};
dialog.addEventListener('cancel', event => {
  if ($('#confirm-dialog').disabled) event.preventDefault();
});
dialog.addEventListener('click', event => {
  if (event.target === dialog && !$('#confirm-dialog').disabled) dialog.close();
});
$('#dialog-form').onsubmit = async event => {
  event.preventDefault();
  const button = $('#confirm-dialog');
  if (!onDialogSubmit || button.disabled) return;
  const error = $('#dialog-error');
  if (error) error.textContent = '';
  button.disabled = true;
  try {
    const result = await onDialogSubmit(new FormData(event.currentTarget));
    dialog.close();
    if (result) message(result);
  } catch (failure) {
    if (error) error.textContent = failure.message;
    else message(failure.message);
  } finally {
    button.disabled = false;
  }
};
document.addEventListener('pointerdown', event => {
  if (!$('#menu').contains(event.target) && !menuTrigger?.contains(event.target)) hideMenu();
});
document.addEventListener('focusin', event => {
  if (!$('#menu').contains(event.target) && !menuTrigger?.contains(event.target)) hideMenu();
});
document.addEventListener('keydown', event => {
  if (!menuTrigger) return;
  if (event.key === 'Escape') hideMenu(true);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const buttons = [...$('#menu').children];
    const index = buttons.indexOf(document.activeElement);
    const direction = event.key === 'ArrowDown' ? 1 : -1;
    event.preventDefault();
    buttons[(index + direction + buttons.length) % buttons.length].focus();
  }
});
addEventListener('scroll', () => hideMenu(), true);
addEventListener('resize', () => hideMenu());

function setNav(collapsed) {
  document.body.classList.toggle('nav-collapsed', collapsed);
  $('#toggle-nav').setAttribute('aria-expanded', String(!collapsed));
}
setNav(matchMedia('(max-width: 570px)').matches);
$('#toggle-nav').onclick = () => setNav(!document.body.classList.contains('nav-collapsed'));
$('#home').onclick = $('#back').onclick = () => setWorkspace(supplierTab);
$('#refresh').onclick = () => { setWorkspace(supplierTab); updateFilters(); message('列表已刷新'); };
$('#focus-search').onclick = () => { setWorkspace(supplierTab); $('#filters input').focus(); };
$('#fullscreen').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    message('当前浏览器无法切换全屏');
  }
};
document.querySelectorAll('.side [data-workspace]').forEach(button => {
  button.onclick = () => {
    setWorkspace(button.dataset.workspace);
    if (matchMedia('(max-width: 570px)').matches) setNav(true);
  };
});
setWorkspace(supplierTab);
render();
