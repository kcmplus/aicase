import {homeLooks,homeStudio,homeBeforeAfter,handleHomeControl} from './v35-home.js';
// V35 presentation only. Identity, inventory, uploads and orders stay in their services.
const text=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const instagramUrl='https://www.instagram.com/popomo_customs';
const facebookUrl='https://www.facebook.com/share/19dHLK9ieE/?mibextid=wwXIfr';
const mark='<span>POPOM<span class="v35-logo-o">O</span></span><sup>®</sup>';
const symbols={user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',spark:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>'};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
export function shellHeader({lang='en-US',authenticated=false,language='',route='home'}={}){
 const say=(en,zh)=>text(lang,en,zh);
 const link=(href,en,zh)=>`<a href="${href}" ${route===href.slice(1)?'aria-current="page"':''}>${say(en,zh)}</a>`;
 const links=group=>`${link('#home','Home','首页')}${link('#designs','Works center','作品中心')}<details class="v35-nav-group" name="${group}"><summary>${say('How to use','如何使用')}</summary><div>${link('#how-it-works','Tutorial','使用教程')}<button type="button" data-shell-info="ai">${say('AI guide','AI 说明')}</button></div></details><details class="v35-nav-group" name="${group}"><summary>${say('About us','关于我们')}</summary><div>${link('#about','About POPOMO','关于 POPOMO')}<button type="button" data-shell-info="contact">${say('Contact us','联系我们')}</button><button type="button" data-shell-info="partners">${say('Partner with us','合作咨询')}</button></div></details>`;
 const accountLink=authenticated
  ?`<a class="v35-account" href="#account" aria-label="${say('My account','我的账户')}"><img class="v35-account-avatar" src="./assets/v35/avatar-popomo.svg" alt="" width="28" height="28"></a>`
  :`<a class="v35-account v35-account--sign-in" href="#account">${svg('user')}<span>${say('Sign in','登录')}</span></a>`;
 return `<div class="v35-topbar"><span>Your moments. Made yours.</span><div>${link('#orders','My orders','我的订单')}${link('#my-designs','My designs','我的设计')}${language}</div></div><header class="v35-header"><a class="v35-wordmark" href="#home" aria-label="${say('POPOMO home','POPOMO 首页')}">${mark}</a><nav class="v35-desktop-nav" aria-label="${say('Main navigation','主导航')}">${links('v35-desktop-nav')}</nav>${accountLink}<button class="v35-menu-button" type="button" data-shell-menu aria-controls="v35-menu" aria-expanded="false" aria-label="${say('Open menu','打开菜单')}">${svg('menu')}</button><button class="v35-contact" type="button" data-shell-info="contact">${say('Contact us','联系我们')} ↗</button></header><dialog id="v35-menu" class="v35-menu" aria-labelledby="v35-menu-title"><div class="v35-dialog-head"><h2 id="v35-menu-title" class="v35-wordmark">${mark}</h2><button type="button" data-shell-close aria-label="${say('Close menu','关闭菜单')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><nav aria-label="${say('Mobile navigation','手机导航')}">${links('v35-mobile-nav')}</nav><div class="v35-menu-bottom"><div class="v35-menu-language"><span>${say('Language','语言')}</span><div class="v35-language-options" role="group" aria-label="${say('Language','语言')}"><button type="button" data-shell-language="zh-CN" aria-pressed="${lang==='zh-CN'}">中文</button><button type="button" data-shell-language="en-US" aria-pressed="${lang==='en-US'}">English</button></div></div><p>A little more you.</p></div></dialog>`;
}
export function shellFooter(lang='en-US',home=false){
 const languageAnchor=lang==='zh-CN'?'#zh':'';
 const legalLinks=`<nav class="v35-legal-links" aria-label="${text(lang,'Legal','法律信息')}"><a href="./privacy.html${languageAnchor}">${text(lang,'Privacy Policy','隐私政策')}</a><a href="./terms.html${languageAnchor}">${text(lang,'Terms of Service','服务条款')}</a></nav>`;
 if(home)return `<footer class="v35-footer v35-home-footer"><a class="v35-wordmark" href="#home" aria-label="POPOMO">${mark}</a><p>${text(lang,'A little more you.','多一点你的风格。')}</p><div class="v35-socials"><a href="${facebookUrl}" aria-label="POPOMO Facebook" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 22v-9h3l.5-4H14V7c0-1.2.3-2 2-2h2V1.5c-.6-.1-1.8-.3-3-.3-3 0-5 1.9-5 5.3V9H7v4h3v9z"/></svg></a><a href="${instagramUrl}" aria-label="POPOMO Instagram" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a></div>${legalLinks}</footer>`;
 return `<footer class="v35-footer"><a class="v35-wordmark" href="#home" aria-label="POPOMO">${mark}</a><p>${text(lang,'A little more you.','多一点你的风格。')}</p><div><a href="#orders">${text(lang,'My orders','我的订单')}</a><button type="button" data-shell-info="station">${text(lang,'Print locations','打印网点')}</button><button type="button" data-shell-info="contact">${text(lang,'Contact us','联系我们')}</button></div>${legalLinks}</footer>`;
}
export function homePresentation({lang='en-US',busy=false,gallery='',station='',variant='',fullshot=false}={}){
 const say=(en,zh)=>text(lang,en,zh);
 const busyAttrs=`aria-busy="${busy}" ${busy?'disabled':''}`;
 const actions=(cls='')=>`<div class="v35-playground-actions ${cls}"><a class="v35-entry v35-primary" data-action="home-ai" href="#choose?source=photo&studio=1">${svg('spark')}<span>${say('Try AI on your photo','用我的照片试 AI 变身')}</span></a><button class="v35-entry v35-secondary" type="button" data-action="home-photo" ${busyAttrs}>${svg('upload')}<span>${busy?say('Reading your photo…','正在读取照片…'):say('Photo design','直接自由 DIY')}</span></button><a class="v35-entry v35-tertiary" href="#home-collection" data-home-collection>${svg('grid')}<span>${say('Curated templates','精选模板')}</span></a></div>`;
 const styleTiles=`<div class="v35-playground-styles" role="group" aria-label="${say('Choose an AI style to preview','选择 AI 风格预览')}">${Object.entries(homeLooks).map(([id,look])=>`<button type="button" class="v35-style-tile" data-home-look="${id}" aria-pressed="${id==='pet'}"><img src="${look.result}" alt="" width="88" height="110"><span>${say(look.en,look.zh)}</span></button>`).join('')}</div>`;
 const stylePills=`<div class="v35-v2-pills" role="group" aria-label="${say('Choose an AI style to preview','选择 AI 风格预览')}">${Object.entries(homeLooks).map(([id,look])=>`<button type="button" class="v35-v2-pill" data-home-look="${id}" aria-pressed="${id==='pet'}">${say(look.en,look.zh)}</button>`).join('')}</div>`;
 let heroHtml='';
 if(variant==='v1'){
  heroHtml=`<section class="v35-hero v35-hero-playground v35-hero-v1" aria-labelledby="v35-hero-title"><div class="v35-playground-stage v35-v1-grid" aria-label="${say('Interactive AI style preview stage','交互式 AI 风格试穿舞台')}"><div class="v35-v1-left"><div class="v35-v1-left-inner"><p class="v35-kicker"><span aria-hidden="true">${svg('spark')}</span> AI PHONE CASE STUDIO</p><h1 id="v35-hero-title">${say('Upload a photo,<br>wear <em>bold AI case art.</em>','上传照片，<br>一秒穿进<em>百变手机壳。</em>')}</h1><p class="v35-intro">${say('One everyday snapshot turns into custom wearable illustration—preview live below, then create yours in seconds.','只需一张生活照，AI 即刻生成专属潮玩插画，定格每个高光瞬间。')}</p>${actions('v35-v1-actions')}${styleTiles}</div></div><div class="v35-v1-right"><span class="v35-hero-watermark" aria-hidden="true">A MOMENT.<br>ALWAYS WITH YOU.</span><div class="v35-v1-stage-pair"><figure class="v35-stage-polaroid v35-taped-polaroid"><img data-home-original src="${homeLooks.pet.original}" alt="${say('Original example photo','原图示例')}" width="240" height="300"><figcaption>${say('ORIGINAL','原图示例')}</figcaption></figure><span class="v35-v1-curve-arrow" aria-hidden="true">↷</span><div class="v35-playground-case v35-v1-case"><div class="v35-demo-phone"><img data-home-result src="${homeLooks.pet.result}" alt="${say('Pet anime example','萌宠动漫示例')}" fetchpriority="high" width="240" height="460"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span></div><span class="v35-playground-badge" data-home-look-badge>✦ ${say(homeLooks.pet.en,homeLooks.pet.zh)}</span></div></div></div></div><div class="v35-v1-marquee" aria-hidden="true"><span>✦ ${say('INSTANT AI ART','AI 一键出图')}</span><em class="is-teal">✦ ${say('DROP-PROOF SHELL','环保防摔壳体')}</em><em class="is-pink">✦ ${say('DIY STICKER STUDIO','潮玩手帐定制')}</em><span>✦ ${say('48H EXPRESS PRINT','48小时极速发货')}</span><em class="is-teal">✦ A MOMENT. ALWAYS WITH YOU.</em></div></section>`;
 }else if(variant==='v2'){
  heroHtml=`<section class="v35-hero v35-hero-playground v35-hero-v2" aria-labelledby="v35-hero-title"><div class="v35-wrap"><div class="v35-playground-stage v35-v2-grid" aria-label="${say('Interactive AI style preview stage','交互式 AI 风格试穿舞台')}"><div class="v35-v2-copy"><p class="v35-v2-tag">POPOMO · AI × DIY STUDIO</p><h1 id="v35-hero-title">${say('Keep what you love,<br>always close. <em>Always yours</em>','让喜欢的事，<br>时刻随身。<em>一刻相伴</em>')}</h1><p class="v35-intro">${say('Upload a photo to transform into vibrant illustration or 3D vinyl art—crafted into a durable statement case.','上传一张照片，AI 一键变身潮流插画或 3D 潮玩，打造专属你的高质感艺术手机壳。')}</p>${actions('v35-v2-actions')}${stylePills}</div><div class="v35-v2-diorama"><figure class="v35-v2-polaroid"><img data-home-original src="${homeLooks.pet.original}" alt="${say('Original example photo','你的原图')}" width="180" height="220"><figcaption>${say('YOUR PHOTO','你的原图')}</figcaption></figure><span class="v35-v2-arrow" aria-hidden="true">↷</span><div class="v35-v2-trio"><div class="v35-v2-side v35-v2-side--left" aria-hidden="true"><div class="v35-demo-phone"><img src="./assets/ai-styles/3d.png" alt="" width="190" height="365"><span class="v35-demo-camera"><i></i><i></i><i></i><b></b></span></div></div><div class="v35-v2-center"><div class="v35-demo-phone"><img data-home-result src="${homeLooks.pet.result}" alt="${say('Pet anime example','萌宠动漫示例')}" fetchpriority="high" width="230" height="440"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span></div><span class="v35-playground-badge" data-home-look-badge>✦ ${say(homeLooks.pet.en,homeLooks.pet.zh)}</span></div><div class="v35-v2-side v35-v2-side--right" aria-hidden="true"><div class="v35-demo-phone"><img src="./assets/v35/inspiration/2.webp" alt="" width="190" height="365"><span class="v35-demo-camera"><i></i><i></i><i></i><b></b></span></div></div></div></div></div></div></section>`;
 }else if(variant==='v3'){
  heroHtml=`<section class="v35-hero v35-hero-playground v35-hero-v3" aria-labelledby="v35-hero-title"><div class="v35-wrap"><div class="v35-playground-stage v35-v3-stage" aria-label="${say('Interactive AI style preview stage','交互式 AI 风格试穿舞台')}"><div class="v35-v3-head"><p class="v35-v3-eyebrow">CUSTOM AI &amp; DIY PHONE CASE STUDIO</p><h1 id="v35-hero-title">${say('Pick a photo, craft your<br><em>statement case in 30s.</em>','选张照片，30 秒定制你的<br><em>专属高颜值手机壳。</em>')}</h1>${actions('v35-v3-actions')}</div><div class="v35-v3-bento"><article class="v35-v3-card v35-v3-card--photo"><span class="v35-v3-step v35-v3-step--dark">01 · ${say('YOUR PHOTO','你的照片')}</span><div class="v35-v3-dropframe"><figure class="v35-stage-polaroid"><img data-home-original src="${homeLooks.pet.original}" alt="${say('Original example photo','原图示例')}" width="180" height="220"><figcaption>${say('ORIGINAL','生活原图')}</figcaption></figure></div><a class="v35-v3-pill-btn" href="#choose?source=photo&studio=1">↑ ${say('Upload / Pick sample','传图 / 选示例')}</a></article><article class="v35-v3-card v35-v3-card--ai"><span class="v35-v3-step v35-v3-step--light" data-home-look-badge>✦ ${say(homeLooks.pet.en,homeLooks.pet.zh)}</span><div class="v35-v3-center-phone"><div class="v35-demo-phone"><img data-home-result src="${homeLooks.pet.result}" alt="${say('Pet anime example','萌宠动漫示例')}" fetchpriority="high" width="220" height="420"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span></div></div><div class="v35-v3-dock" role="group" aria-label="${say('Choose an AI style to preview','选择 AI 风格预览')}">${Object.entries(homeLooks).map(([id,look])=>`<button type="button" class="v35-v3-chip" data-home-look="${id}" aria-pressed="${id==='pet'}">${say(look.en,look.zh)}</button>`).join('')}</div></article><article class="v35-v3-card v35-v3-card--diy"><span class="v35-v3-step v35-v3-step--light">03 · ${say('STICKERS & TEXT','贴纸文字自由搭')}</span><div class="v35-v3-diy-visual"><span class="v35-diy-chip v35-diy-chip--a">POP!</span><span class="v35-diy-chip v35-diy-chip--b">RETRO</span><span class="v35-diy-chip v35-diy-chip--c">★ DIY</span><div class="v35-demo-phone"><img src="./assets/v35/inspiration/2.webp" alt="${say('Sticker DIY case','贴纸拼贴手机壳')}" width="165" height="316"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span></div></div><a class="v35-v3-pill-btn" href="#choose">${say('Open DIY studio','去自由搭配')} →</a></article></div></div></div></section>`;
 }else if(variant==='v4'){
  const fanCases=[
   ['./assets/ai-styles/anime.png','Anime Portrait','动漫插画','is-far-left'],
   ['./assets/ai-styles/travel-anime.png','Scenic Anime','治愈风景画','is-mid-left'],
   ['./assets/ai-styles/pets-3d.png','Pet 3D Toy','萌宠 3D 手办','is-center'],
   ['./assets/ai-styles/couples-anime.png','Couple Comic','情侣漫画','is-mid-right'],
   ['./assets/v35/inspiration/2.webp','Sticker Pop DIY','潮玩贴纸拼贴','is-far-right']
  ];
  const fanHtml=fanCases.map(([src,en,zh,pos])=>`<div class="v35-v4-fan-item ${pos}"><div class="v35-v4-clearcase"><div class="v35-v4-case-art"><img src="${src}" alt="${say(en,zh)}" ${pos==='is-center'?'fetchpriority="high"':''} width="190" height="350"><span class="v35-v4-case-gloss" aria-hidden="true"></span><span class="v35-v4-cam-guard" aria-hidden="true"><span class="v35-v4-cam-plate"><i></i><i></i><i></i><b></b><em></em></span></span></div></div></div>`).join('');
  heroHtml=`<section class="v35-hero v35-hero-playground v35-hero-v4" aria-labelledby="v35-hero-title"><div class="v35-wrap"><div class="v35-v4-head"><div class="v35-v4-card-head"><p class="v35-v4-kicker"><span aria-hidden="true">${svg('spark')}</span> AI PHONE CASE STUDIO</p><span class="v35-v4-status"><i class="v35-v4-dot" aria-hidden="true"></i> ${say('~8S AI RENDER · 3-MIN KIOSK','8秒 AI 出图 · 3分钟立取')}</span></div><h1 id="v35-hero-title">${say('One photo.<br>Endless <em>AI case styles.</em>','一张照片，<br>解锁百变 <em>AI 手机壳。</em>')}</h1><p class="v35-intro">${say('Turn your favorite photos, pet portraits, and everyday moments into custom AI-printed protective cases.','上传你的日常照片、萌宠写真或旅行记忆，一键生成 AI 艺术并高清印制在防摔手机壳上。')}</p>${actions('v35-v4-actions')}</div><div class="v35-v4-fan-stage" aria-label="${say('AI phone case style showcase','AI 手机壳风格展示')}"><div class="v35-v4-pod-cue"><figure class="v35-v4-fan-polaroid"><img src="./assets/ai-styles/pets-original.png" alt="${say('Original pet photo','萌宠原图')}" width="110" height="120"><figcaption>${say('YOUR PHOTO','你的原图')}</figcaption></figure><span class="v35-v4-pod-arrow" aria-hidden="true">✦ AI →</span></div><div class="v35-v4-fan">${fanHtml}</div><span class="v35-v4-float-tag is-right">✦ ${say('AI Restyle · Print on Demand','AI 重绘 · 按需定制打印')}</span></div></div><div class="v35-v4-horizon" aria-hidden="true"></div></section>`;
 }else{
  heroHtml=`<section class="v35-hero v35-hero-playground v35-hero-neopop" aria-labelledby="v35-hero-title"><div class="v35-wrap"><div class="v35-playground-stage v35-playground-split" aria-label="${say('Interactive AI style preview stage','交互式 AI 风格试穿舞台')}"><div class="v35-playground-copy"><p class="v35-kicker"><span aria-hidden="true">${svg('spark')}</span> AI PHONE CASE STUDIO</p><h1 id="v35-hero-title">${say('Turn any photo into <em>AI case art.</em>','上传照片，一秒穿进<em>百变潮玩手机壳。</em>')}</h1><p class="v35-intro">${say('Turn everyday snapshots into bold, wearable art—preview styles live, then generate with your own photo.','把日常瞬间变成随身携带的潮流艺术品：点击下方风格实时预览，再用你的照片一键变身。')}</p>${actions()}${styleTiles}</div><div class="v35-playground-visual"><span class="v35-hero-watermark" aria-hidden="true">A MOMENT.<br>ALWAYS<br>WITH YOU.</span><figure class="v35-stage-polaroid"><img data-home-original src="${homeLooks.pet.original}" alt="${say('Original example photo','原图示例')}" width="240" height="300"><figcaption>${say('ORIGINAL','原图示例')}</figcaption></figure><span class="v35-stage-arrow" aria-hidden="true">→</span><div class="v35-playground-case"><div class="v35-demo-phone"><img data-home-result src="${homeLooks.pet.result}" alt="${say('Pet anime example','萌宠动漫示例')}" fetchpriority="high" width="230" height="440"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span></div><span class="v35-playground-badge" data-home-look-badge>✦ ${say(homeLooks.pet.en,homeLooks.pet.zh)}</span></div></div><div class="v35-hero-ticker" aria-hidden="true"><span>✦ ${say('INSTANT AI TRANSFORM · 48H PRINT & SHIP · MAGSAFE READY · SCRATCH-PROOF HD PRINT','AI 即时转绘 · 48H 发货 · MAGSAFE 磁吸 · 高清抗刮不掉色')} · A MOMENT. ALWAYS WITH YOU.</span></div></div></div></section>`;
 }
 return `<div class="v35-home" ${variant?`data-home-variant="${variant}"`:''} ${fullshot?'data-fullshot="1"':''}>${heroHtml}${station}${homeStudio(lang)}${gallery}${homeBeforeAfter(lang)}<section class="v35-faq"><div class="v35-wrap"><div><p class="v35-kicker">A FEW THINGS TO KNOW</p><h2>${say('A few things<br>before you start.','开始前，<br>你可能想知道。')}</h2></div><div>${[['What kind of photo works best?','用什么照片，效果会更好？','Use a clear original and leave space around your subject. Check the camera cutout when previewing.','建议使用清晰原图，主体周围留有空间，预览时检查镜头开孔是否遮挡。'],['Can I preview before deciding?','可以先看效果，再决定吗？','Yes. Upload a photo and adjust the composition before continuing to your order.','可以。先上传照片调整构图，确认效果后再继续下单。'],['Is my phone model supported?','我的手机型号支持定制吗？','Before scanning, you can design any published model. Scan a station to check its stock and templates. Choose the exact model in your phone settings.','未扫码可设计全部已发布机型；扫码后按该设备的库存和模板筛选。请按手机设置中的准确型号选择。']].map(([en,zh,answer,zhAnswer])=>`<details><summary>${say(en,zh)}</summary><p>${say(answer,zhAnswer)}</p></details>`).join('')}</div></div></section></div>`;
}
export function shellInfo(kind,lang='en-US'){
 const say=(en,zh)=>text(lang,en,zh);
 const content={
  ai:[say('AI guide','AI 说明'),say('Choose a photo and an available AI style in the editor. Sign in to view your actual credits. Generation and charges are confirmed by the server; previews here are examples.','在编辑页选择照片和可用 AI 风格，登录后查看实际额度。生成结果和计费由服务端确认，首页图片仅为灵感示例。'),'#choose?source=photo&studio=1',say('Explore AI creation','探索 AI 创作')],
  tutorial:[say('Quick guide','操作指引'),say('Choose a photo, select an available model, and adjust the composition. Review and save your design before ordering. At the printer, scan its station QR code and confirm the paid order on your phone.','选择照片和可用机型，调整构图，预览并保存设计后再下单。到设备前扫描设备屏二维码，在手机上确认已付订单。'),'#how-it-works?section=steps',say('Read all steps','阅读完整教程')],
  about:[say('About POPOMO','关于 POPOMO'),say('Your moments. Made yours. Start with your own photo, explore a design, and make a case that feels like you.','把喜欢，带在身边。从自己的照片和灵感出发，设计专属手机壳。'),'#home',say('Start creating','开始创作')],
  contact:[say('Contact us','联系我们'),say('Contact details are not available here yet. Keep your order number when requesting help through your purchase channel.','联系资料暂未提供。如需订单协助，请保留订单号并通过购买渠道联系。')],
  partners:[say('Partner with us','合作咨询')],
  station:[say('Print locations','打印网点'),say('Nearby search is not available yet. Scan the QR code on the printer screen to verify its actual details. Scanning selects a station; it does not authorize payment or printing.','附近搜索暂未开放。请扫描设备屏上的二维码，核实实际设备资料。扫码仅选择设备，不代表付款或打印授权。'),'#locations',say('View print locations','查看打印网点')]
 };
 return content[kind]||content.contact;
}
// Native dialogs supply focus trapping, Escape and background inertness.
export function mountShell(root,{lang='en-US',onLanguage=()=>{}}={}){
 const menu=root.querySelector('#v35-menu'),opener=root.querySelector('[data-shell-menu]');
 if(!menu)return;
 const languagePicker=root.querySelector('.v35-language-picker');
 const languageButton=languagePicker?.querySelector('#language');
 const languagePanel=languagePicker?.querySelector('#v35-language-panel');
 const showLanguage=open=>{
  if(!languagePanel)return;
  languagePanel.hidden=!open;
  languageButton.setAttribute('aria-expanded',String(open));
 };
 const leaveLanguage=event=>{
  const next=event.type==='focusout'?event.relatedTarget:event.target;
  if(!languagePanel.hidden&&!languagePicker.contains(next))showLanguage(false);
 };
 const languageKey=event=>{
  if(event.key==='Escape'&&!languagePanel.hidden){
   event.preventDefault();showLanguage(false);languageButton.focus({preventScroll:true});
  }
 };
 if(languagePicker){
  document.addEventListener('click',leaveLanguage);
  languagePicker.addEventListener('focusout',leaveLanguage);
  languagePicker.addEventListener('keydown',languageKey);
 }
 let focusTarget=opener;
 const fan=root.querySelector('.v35-fan');
 const rotateFan=direction=>{
  const items=[...fan.querySelectorAll('.v35-fan-case')];
  const step=((Number(fan.dataset.step)||0)+direction+items.length)%items.length;fan.dataset.step=step;
  for(let i=0;i<items.length;i++)items[i].style.setProperty('--fan-index',(i-step+items.length)%items.length);
 };
 let start=null,suppressClick=false;
 const down=e=>{if(e.button!==0||e.target.closest('button'))return;start={x:e.clientX,y:e.clientY};suppressClick=false;};
 const up=e=>{if(!start)return;const x=e.clientX-start.x,y=e.clientY-start.y;start=null;if(Math.abs(x)>35&&Math.abs(x)>Math.abs(y)){rotateFan(x<0?1:-1);suppressClick=true;}};
 const cancel=()=>{start=null;};
 const click=e=>{if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}};
 const drag=e=>e.preventDefault();
 if(fan?.querySelectorAll){fan.addEventListener('pointerdown',down);fan.addEventListener('pointerup',up);fan.addEventListener('pointercancel',cancel);fan.addEventListener('click',click,true);fan.addEventListener('dragstart',drag);}

 const closeMenu=()=>{if(menu.open)menu.close();};
 const reset=()=>{opener.setAttribute('aria-expanded','false');document.body.classList.remove('v35-menu-open');};
 menu.addEventListener('close',()=>{reset();if(focusTarget?.isConnected)focusTarget.focus({preventScroll:true});});
 root.addEventListener('click',handle);
 const onInput=event=>{
  const range=event.target.closest('[data-home-compare]');if(!range)return;
  const stage=range.closest('.v35-hero-compare');if(stage)stage.style.setProperty('--home-reveal',range.value+'%');
 };
 root.addEventListener('input',onInput);
 function handle(event){
  const el=event.target.closest('#language,[data-shell-menu],[data-shell-close],[data-shell-info],[data-shell-language],[data-shell-fan],[data-home-filter],[data-home-look],[data-home-collection],#v35-menu a');if(!el)return;
  if(el.matches('[data-home-filter],[data-home-look],[data-home-collection]')){event.preventDefault();handleHomeControl(root,el,lang);}
  else if(el.matches('[data-shell-menu]')){menu.showModal();document.body.classList.add('v35-menu-open');opener.setAttribute('aria-expanded','true');menu.querySelector('[data-shell-close]').focus();}
  else if(el.matches('[data-shell-close],#v35-menu a'))closeMenu();
  else if(el===languageButton){
   const opening=languagePanel.hidden;
   if(opening)root.querySelectorAll('.v35-desktop-nav details[open]').forEach(group=>group.open=false);
   showLanguage(opening);
  }
  else if(el.dataset.shellLanguage){
   const returnFocus=el.closest('#v35-menu')?'[data-shell-menu]':'#language';
   closeMenu();showLanguage(false);onLanguage(el.dataset.shellLanguage,returnFocus);
  }
  else if(el.dataset.shellFan){
   rotateFan(Number(el.dataset.shellFan));
  }else if(el.dataset.shellInfo){
   focusTarget=menu.open?opener:el;closeMenu();
   const [title,description,href,label]=shellInfo(el.dataset.shellInfo,lang);
   const dialog=document.createElement('dialog');dialog.className='v35-info';dialog.setAttribute('aria-labelledby','v35-info-title');
   dialog.innerHTML=`<div class="v35-dialog-head"><h2 id="v35-info-title"></h2><button type="button" aria-label="${text(lang,'Close','关闭')}">×</button></div>${description?'<p></p>':''}`;
   dialog.querySelector('h2').textContent=title;
   if(description)dialog.querySelector('p').textContent=description;
   if(href){const link=document.createElement('a');link.className='v35-entry v35-primary';link.href=href;link.textContent=label+' ↗';link.addEventListener('click',()=>dialog.close());dialog.append(link);}
   if(el.dataset.shellInfo==='partners'){
    const channels=[
     ['Instagram',instagramUrl,'@popomo_customs'],
     [text(lang,'Email','邮箱'),'mailto:13342827869@163.com','13342827869@163.com'],
     ['Facebook',facebookUrl,'POPOMO']
    ];
    dialog.insertAdjacentHTML('beforeend',`<ul class="v35-partner-channels">${channels.map(([name,url,detail])=>`<li><a href="${url}"${url.startsWith('https:')?' target="_blank" rel="noopener noreferrer"':''}><strong>${name}</strong><span>${detail} <span aria-hidden="true">↗</span></span></a></li>`).join('')}</ul>`);
   }
   root.append(dialog);dialog.querySelector('button').addEventListener('click',()=>dialog.close());
   dialog.addEventListener('close',()=>{dialog.remove();if(focusTarget?.isConnected)focusTarget.focus({preventScroll:true});},{once:true});dialog.showModal();
  }
 }
 return ()=>{
  root.removeEventListener('click',handle);
  root.removeEventListener('input',onInput);
  if(languagePicker){
   document.removeEventListener('click',leaveLanguage);
   languagePicker.removeEventListener('focusout',leaveLanguage);
   languagePicker.removeEventListener('keydown',languageKey);
  }
  if(fan?.querySelectorAll){fan.removeEventListener('pointerdown',down);fan.removeEventListener('pointerup',up);fan.removeEventListener('pointercancel',cancel);fan.removeEventListener('click',click,true);fan.removeEventListener('dragstart',drag);}
  reset();
 };
}
