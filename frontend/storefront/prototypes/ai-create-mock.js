// mock 脚本：纯前端演示。照片只在本页内存里显示，不上传。生成结果是已有的风格示例图，不是真实 AI 输出。
(() => {
  const M = window.MOCK, $ = (s) => document.querySelector(s);
  const key = new URLSearchParams(location.search).get('flow');
  const F = M.flows[key];
  const phone = $('#phone');
  if (!F) { menu(); return; }
  const S = { screen: F.start, style: F.style || null, model: 'i17', photo: null, credits: F.credits, slide: 0, sheet: null, toast: '', busy: false, waited: 0 };
  const styleOf = (id) => M.styles.find((x) => x.id === id) || M.styles.find((x) => x.id === M.defaultStyle);
  const modelOf = (id) => M.models.find((x) => x.id === id);
  if (F.device) S.model = M.models.find((m) => m.stock).id;
  $('#banner').textContent = '演示：' + F.title + '。不连后端，不扣真实额度，生成结果是已有风格示例图。';
  $('#switch').hidden = false;

  function menu() {
    $('#banner').textContent = '演示入口：选一条进入链路看效果。mock 数据，不连后端，不调用 AI，不改动原页面。';
    phone.className = 'phone menu';
    phone.innerHTML = '<div class="menu-list">' + Object.entries(M.flows).map(([k, f]) =>
      '<a class="card" href="?flow=' + k + '" style="text-decoration:none;color:inherit"><b>' + f.title + '</b><p>' + f.desc + '</p></a>').join('') + '</div>';
  }
  function caseHtml(m, art, w) {
    return '<div class="case" style="width:' + w + 'px"><img class="art" src="' + art + '" alt=""><img class="shell" src="' + m.shell + '" alt="' + m.name + ' 手机壳模板"></div>';
  }
  function top(title, back) {
    return '<div class="topbar"><button data-act="' + (back || 'noop') + '" aria-label="返回">' + (back ? '←' : '') + '</button><span>' + title + '</span><span class="credit">剩 ' + S.credits + ' 次</span></div>';
  }
  function home() {
    const cards = M.styles.map((s) => '<div data-act="pickStyle" data-id="' + s.id + '"><img src="' + M.sample + '" alt="" style="margin-bottom:2px"><div class="center hint">↓</div><img src="' + s.img + '" alt="' + s.name + '">' + s.name + '</div>').join('');
    return '<div class="topbar"><span>POPOMO</span><span class="credit">剩 ' + S.credits + ' 次</span></div>' +
      '<div class="body"><div class="hint" style="letter-spacing:1px">POPOMO AI STUDIO</div><h2 style="margin:4px 0 6px;font-size:20px">让熟悉的照片，有点不可思议。</h2>' +
      '<div class="hint">点一张喜欢的风格开始。</div><div class="sty" style="margin-top:10px">' + cards + '</div></div>' +
      '<div class="foot"><button class="btn" data-act="goCreate">AI 创作设计</button><div class="hint center">不选风格也可以，用默认风格</div></div>';
  }
  function create() {
    const st = styleOf(S.style), m = modelOf(S.model);
    const preview = S.photo
      ? caseHtml(m, S.photo, 140) + '<div class="hint center">先看构图：照片套上 ' + m.name + ' 的壳</div>'
      : '<div class="pair"><img src="' + M.sample + '" alt="示例原图"><span>→</span><img src="' + st.img + '" alt="' + st.name + '"></div><div class="hint center">「' + st.name + '」风格示例对照</div>';
    const dev = F.device ? '<div class="hint">已识别设备：' + F.device + '</div>' : '';
    const dis = S.busy || S.credits < 1 || !S.photo;
    const label = S.busy ? '生成中…已等待 ' + S.waited + ' 秒' : S.credits < 1 ? '额度已用完' : '生成（使用 1 次 AI）';
    const note = S.credits < 1 ? '剩余 0 次，暂时不能生成。可以先去编辑器手动设计。' : !S.photo ? '请先选一张照片' : '';
    return top('AI 创作', 'goHome') + '<div class="body">' + dev + '<div style="margin:6px 0">' + preview + '</div>' +
      '<div class="center" style="margin:8px 0"><span class="tag" data-act="openStyle">风格：' + st.name + (S.style ? '' : '（默认）') + ' ▾</span></div>' +
      '<div class="center"><span class="tag" data-act="pickPhoto">' + (S.photo ? '换一张照片' : '选择照片') + '</span> <span class="tag" data-act="samplePhoto">用示例照片</span></div>' +
      '<input type="file" id="file" accept="image/*" hidden>' +
      '<details style="margin-top:10px;font-size:13px"><summary>补充一句（选填）</summary><input placeholder="例如：保留背景" style="width:100%;margin-top:6px;padding:8px;border:1px solid #ddd;border-radius:8px"></details></div>' +
      '<div class="foot"><button class="btn" data-act="generate" ' + (dis ? 'disabled' : '') + '>' + label + '</button>' + (note ? '<div class="hint center">' + note + '</div>' : '') + '</div>';
  }
  function result() {
    const st = styleOf(S.style), m = modelOf(S.model);
    const slide = S.slide === 0
      ? caseHtml(m, st.img, 170) + '<div class="hint center">1 / 2 · ' + m.name + ' 壳预览（示例图，非真实 AI 输出）</div>'
      : '<div class="case" style="width:170px;aspect-ratio:9/19;border-radius:26px;border:4px solid #222"><img class="art" src="' + st.img + '" alt=""><div style="position:absolute;top:34px;width:100%;text-align:center;color:#fff;text-shadow:0 1px 4px #0008"><div style="font-size:12px">11月25日 周三</div><div style="font-size:42px;font-weight:600">09:41</div></div></div><div class="hint center">2 / 2 · 锁屏预览</div>';
    const main = S.slide === 0 ? '<button class="btn" data-act="confirmPrint">确认机型，去打印</button>' : '<button class="btn" data-act="saveWall">保存壁纸</button>';
    return top('AI 创作', 'goCreate') + '<div class="body"><div style="margin:6px 0">' + slide + '</div>' +
      '<div class="center"><span class="tag" data-act="slide">' + (S.slide === 0 ? '看壁纸 →' : '← 看手机壳') + '</span></div>' +
      '<div class="center hint">风格：' + st.name + ' · 机型：' + m.name + ' <a href="#" data-act="openModel">更换</a></div></div>' +
      '<div class="foot">' + main + '<div class="row"><button class="btn ghost" data-act="regen">再生成（扣 1 次）</button><button class="btn ghost" data-act="tune">微调</button></div></div>';
  }
  function sheet() {
    if (S.sheet === 'style') {
      return '<div class="mask" data-act="closeSheet"><div class="sheet" data-stop="1"><h3>换风格</h3>' + M.styles.map((s) =>
        '<div class="opt ' + (s.id === S.style ? 'on' : '') + '" data-act="setStyle" data-id="' + s.id + '"><span>' + s.name + '</span><img src="' + s.img + '" alt="" style="width:34px;height:34px;border-radius:6px;object-fit:cover"></div>').join('') + '</div></div>';
    }
    return '<div class="mask" data-act="closeSheet"><div class="sheet" data-stop="1"><h3>更换机型</h3><div class="hint">' + (F.device ? '已锁定设备，无库存的机型置灰' : '未扫码：显示全部已发布机型') + '</div>' +
      M.models.map((m) => { const off = F.device && !m.stock; return '<div class="opt ' + (m.id === S.model ? 'on ' : '') + (off ? 'off' : '') + '" ' + (off ? '' : 'data-act="setModel" data-id="' + m.id + '"') + '><span>' + m.name + '</span><span class="hint">' + (off ? '该设备无库存' : '') + '</span></div>'; }).join('') +
      '<div class="hint">换机型只重新合成预览，不重新调用 AI，不扣额度（待开发确认）</div></div></div>';
  }
  function render() {
    phone.className = 'phone';
    phone.innerHTML = S.screen === 'home' ? home() : S.screen === 'create' ? create() : result();
    if (S.sheet) phone.insertAdjacentHTML('beforeend', sheet());
    if (S.toast) phone.insertAdjacentHTML('beforeend', '<div class="toast">' + S.toast + '</div>');
  }
  function say(t, ms) { S.toast = t; render(); setTimeout(() => { S.toast = ''; render(); }, ms || 2800); }
  function generate() {
    if (S.busy || S.credits < 1 || !S.photo) return;
    S.credits -= 1; S.busy = true; S.waited = 0; render();
    const tick = setInterval(() => { S.waited += 1; if (S.screen === 'create') render(); }, 1000);
    setTimeout(() => {
      clearInterval(tick); S.busy = false;
      if (F.fail) { S.credits += 1; render(); say('生成失败：服务暂时繁忙。额度已退回，照片已保留，可以直接再试。（模拟失败）', 4200); }
      else { S.screen = 'result'; S.slide = 0; render(); }
    }, 2500);
  }
  const acts = {
    noop() {}, goHome() { S.screen = 'home'; render(); }, goCreate() { S.screen = 'create'; render(); },
    pickStyle(d) { S.style = d.id; S.screen = 'create'; render(); },
    openStyle() { S.sheet = 'style'; render(); }, openModel() { S.sheet = 'model'; render(); },
    closeSheet() { S.sheet = null; render(); },
    setStyle(d) { S.style = d.id; S.sheet = null; render(); }, setModel(d) { S.model = d.id; S.sheet = null; render(); },
    pickPhoto() { $('#file').click(); }, samplePhoto() { S.photo = M.sample; render(); },
    generate, slide() { S.slide = S.slide ? 0 : 1; render(); },
    confirmPrint() { say('演示：这里进入结算（配送方式、付款、设备确认沿用现有流程），mock 不实现。', 3600); },
    saveWall() { say('演示：这里保存壁纸，mock 不实现。'); },
    tune() { say('演示：带着结果进入现有编辑器加文字、移位，mock 不实现。', 3400); },
    regen() { if (S.credits < 1) return say('额度已用完，不能再生成。'); S.screen = 'create'; generate(); }
  };
  phone.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.classList.contains('mask') && e.target.closest('[data-stop]')) return;
    e.preventDefault(); (acts[el.dataset.act] || acts.noop)(el.dataset);
  });
  phone.addEventListener('change', (e) => {
    if (e.target.id !== 'file' || !e.target.files[0]) return;
    const r = new FileReader(); r.onload = () => { S.photo = r.result; render(); }; r.readAsDataURL(e.target.files[0]);
  });
  render();
})();
