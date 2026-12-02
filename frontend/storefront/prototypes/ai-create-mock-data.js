// mock 数据：全部为演示值，素材取自 storefront/assets 里已有的示例图和机型模板。
// 不请求后端，不调用 AI，不扣真实额度。
window.MOCK = {
  sample: '../assets/ai-styles/original.png',
  styles: [
    { id: 'anime', name: '动漫人像', img: '../assets/ai-styles/anime.png' },
    { id: 'realism', name: '电影写实', img: '../assets/ai-styles/realism.png' },
    { id: '3d', name: '3D 角色', img: '../assets/ai-styles/3d.png' }
  ],
  models: [
    { id: 'i17', name: 'iPhone 17', shell: '../assets/phone-templates/iphone-17-a-preview.png', stock: true },
    { id: 'i16e', name: 'iPhone 16e', shell: '../assets/phone-templates/iphone-16e-preview.png', stock: false }
  ],
  defaultStyle: 'anime',
  flows: {
    style:  { title: '首页点风格示例卡', desc: '用户在首页点一张风格卡，带着风格进创作页。最常见路径。', start: 'home', credits: 5 },
    direct: { title: '首页点「AI 创作设计」', desc: '没有指定风格，用默认风格进创作页。', start: 'home', credits: 5, direct: true },
    scan:   { title: '扫码进入（锁定设备）', desc: '已识别设备，只有该设备有库存的机型可选，其余置灰。', start: 'create', credits: 5, device: '演示设备 · 示例网点', style: 'anime' },
    zero:   { title: '额度用完', desc: '剩余 0 次，生成按钮不可用并说明原因。', start: 'create', credits: 0, style: 'anime' },
    fail:   { title: '生成失败', desc: '模拟服务端失败：额度退回，提示原因，保留照片。', start: 'create', credits: 5, style: '3d', fail: true }
  }
};
