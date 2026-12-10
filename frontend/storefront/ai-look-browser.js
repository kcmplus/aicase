import {aiGroups} from './ai-examples.js';
import {imageTag} from './image-view.js';
import {localized,locale,t} from './simple-i18n.js';
import {esc,icon} from './art.js';
import {AI_AVAILABLE,credits} from './ai-membership.js';
import {AI_GENERATION_CONNECTED} from './runtime-catalog.js';
import {phoneTemplate} from './phone-templates.js';
import {frozenPhoneColor} from './phone-colors.js';

const ORIGINAL_THEME_MAP={
 '/assets/ai-styles/original.png':{key:'portrait',name:'Portrait',name_zh:'人像'},
 '/assets/ai-styles/pets-original.png':{key:'pets',name:'Pets',name_zh:'宠物'},
 '/assets/ai-styles/cat-original.png':{key:'pets',name:'Pets',name_zh:'宠物'},
 '/assets/ai-styles/couples-original.png':{key:'couples',name:'Couples',name_zh:'情侣'},
 '/assets/ai-styles/travel-original.png':{key:'travel',name:'Travel',name_zh:'旅行'},
 '/assets/ai-styles/street-original.png':{key:'travel',name:'Travel',name_zh:'旅行'},
 '/assets/ai-styles/still-life-original.png':{key:'still-life',name:'Still life',name_zh:'静物'},
 '/assets/ai-styles/bouquet-original.png':{key:'still-life',name:'Still life',name_zh:'静物'},
};
const MERGED_TRIGGER_ORIGINALS=new Set(['/assets/ai-styles/cat-original.png','/assets/ai-styles/street-original.png','/assets/ai-styles/bouquet-original.png']);

function studioSubjectGroups(rawGroups){
 const norm=p=>String(p||'').replace(/^\.\//,'/');
 if(!rawGroups.some(g=>MERGED_TRIGGER_ORIGINALS.has(norm(g.original))))return rawGroups;
 const buckets=new Map();
 for(const g of rawGroups){
  const theme=ORIGINAL_THEME_MAP[norm(g.original)];
  const key=theme?`theme:${theme.key}`:g.key;
  if(!buckets.has(key)){
   buckets.set(key,{
    key,
    original:g.original,
    example:theme?{...g.example,name:theme.name,name_zh:theme.name_zh}:g.example,
    examples:[...g.examples],
    looks:[...g.looks],
   });
  }else{
   const bucket=buckets.get(key);
   bucket.examples.push(...g.examples);
   bucket.looks.push(...g.looks);
  }
 }
 return [...buckets.values()];
}

// Select the exact saved example/style pair, even when originals are shared.
export function activeLook(state){
 const groups=studioSubjectGroups(aiGroups());
 const group=groups.find(g=>g.looks.some(l=>l.example.id===state.aiExample&&l.style.id===state.aiStyle))||groups.find(g=>g.examples.some(e=>e.id===state.aiExample))||groups[0];
 if(!group)return {groups};
 const look=group.looks.find(l=>l.example.id===state.aiExample&&l.style.id===state.aiStyle)||group.looks[0];
 return {groups,group,look,index:group.looks.indexOf(look)};
}

export function lookBrowserContent(state,job,ui={}){
 const {groups,group,look,index}=activeLook(state);if(!look)return '';
 const hasPhoto=state.source==='photo'&&Boolean(state.photo),mode=ui.lookMode==='compare'?'compare':'effect',reveal=Math.max(0,Math.min(100,Number.isFinite(ui.lookCompare)?ui.lookCompare:50));
 return `<header class="look-header"><div class="look-header-main"><h2 id="look-browser-title">AI Studio</h2><div class="v35-mode-switch v35-mode-switch-compact" role="tablist" aria-label="Workspace mode"><button type="button" class="v35-mode-tab" role="tab" aria-selected="true"><span aria-hidden="true">✦</span> ${t('AI Studio')}</button><button type="button" class="v35-mode-tab" role="tab" data-look-action="close" aria-selected="false"><span aria-hidden="true">✎</span> ${t('Custom Design')}</button></div></div><button type="button" class="look-close" data-look-action="close" aria-label="Close AI Studio" autofocus>${icon('close',21)}</button></header>
 <div class="look-body"><h3 class="look-selection-title">${t('Choose a creative category and style')}</h3><div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(groupLabel(g))}</button>`).join('')}</div>
 <section class="look-choices" aria-label="Choose your AI look">  <div class="look-filmstrip">${group.looks.map(({example,style,image})=>`<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(groupLabel(group))}">${imageTag(image,{alt:'',sizes:'(max-width: 760px) 96px, 120px'})}<span>${esc(localized(style))}</span><i aria-hidden="true">${icon('check',12)}</i></button>`).join('')}</div>
<div class="look-title-row"><div><span class="look-example-label">${esc(groupLabel(group))} · ${group.looks.length} <span>AI looks</span></span><h3>${esc(localized(look.style))}</h3></div><div class="look-arrows"><span>${index+1} / ${group.looks.length}</span><button type="button" data-ai-look-step="-1" aria-label="Previous AI look">${icon('back',17)}</button><button type="button" data-ai-look-step="1" aria-label="Next AI look">${icon('arrow',17)}</button></div></div>
 </section>
 <section class="look-preview" aria-label="Style example preview">
  <div class="look-comparison" data-look-view="${mode}" style="--look-reveal:${reveal}%">
   ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 100vw, 700px',loading:'eager'})}
   <div class="look-before">${imageTag(look.example.original||group.original,{alt:`${t('Original photo')} · ${localized(look.example)}`,sizes:'(max-width: 760px) 100vw, 700px',loading:'eager'})}</div>
<div class="look-preview-top"><div class="look-view-switch" role="group" aria-label="Example view"><button type="button" data-look-mode="effect" aria-pressed="${mode==='effect'}">AI effect</button><button type="button" data-look-mode="compare" aria-pressed="${mode==='compare'}">Compare</button></div><button type="button" class="look-enlarge" data-look-action="zoom" aria-label="Enlarge style example" aria-pressed="false">${icon('scan',18)}</button></div>
   <span class="look-before-label">Original</span><span class="look-after-label">Style example</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
   <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="Compare original and AI example" aria-valuetext="${reveal}%" ${mode==='effect'?'hidden':''}>

   <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
  </div><p class="look-preview-note">${mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original'}</p>
 </section>

 </div><footer class="look-dock"><div class="look-dock-actions"><button type="button" class="look-upload" data-ai-action="upload">${hasPhoto?imageTag(state.photo,{alt:'',sizes:'36px'}):'<span aria-hidden="true">＋</span>'}<span>${hasPhoto?t('Change photo'):t('Upload your photo')}</span></button><button type="button" class="button look-cta" data-ai-action="create" ${(AI_GENERATION_CONNECTED?AI_AVAILABLE&&hasPhoto:ui.demoAllowed)?'':'disabled'}>${t('Generate AI effect')} ${icon('arrow',18)}</button></div>
  ${!AI_AVAILABLE||(!AI_GENERATION_CONNECTED&&!ui.demoAllowed)?`<p class="look-disclaimer" role="status">${t('AI generation is currently unavailable.')}</p>`:`<p class="look-disclaimer">${t('Generation starts after confirmation.')}</p>`}
  ${job?'<a class="look-latest" href="#ai">My latest render →</a>':''}
 </footer>`;
}

const STYLE_PACK_META={
 'split-illustration':{order:1,category:'story',tone:'story',tag:'Split Art',tagZh:'分屏插画',hint:'Photo + naive art',hintZh:'实景对照插画',fit:'Travel · Pets · Street',fitZh:'适合：风景 · 宠物 · 街拍',focus:'center 50%'},
 'minimal-healing':{order:2,category:'story',tone:'story',tag:'Minimal',tagZh:'极简留白',hint:'Warm white + tiny ink',hintZh:'暖白留白 · 线稿小人',fit:'Objects · Pets · Food',fitZh:'适合：静物 · 宠物 · 美食',focus:'center 62%'},
 'star-collage':{order:3,category:'collage',tone:'collage',tag:'Star Collage',tagZh:'杂志拼贴',hint:'B&W cutout + stars',hintZh:'黑白剪贴 · 复古星芒',fit:'Portrait · Birthday · Pet',fitZh:'适合：人像 · 生日 · 合照',focus:'center 36%'},
 'vinyl-sleeve':{order:4,category:'craft',tone:'craft',tag:'Film Sleeve',tagZh:'复古胶片',hint:'Duotone sleeve grain',hintZh:'双色胶片 · 做旧暗角',fit:'Portrait · Couple · Band',fitZh:'适合：人像 · 情侣 · 旅行',focus:'center 36%'},
 'silver-relief':{order:5,category:'craft',tone:'craft',tag:'Metal Relief',tagZh:'金属压印',hint:'Brushed silver emboss',hintZh:'拉丝银浮雕 · 立体光影',fit:'Portrait · Logo · Emblem',fitZh:'适合：人像 · 标牌 · 图形',focus:'center 36%'},
 'block-print':{order:6,category:'craft',tone:'craft',tag:'Stamp Print',tagZh:'版画印章',hint:'Hand-carved ink block',hintZh:'手工刻痕 · 套色版画',fit:'Travel · Scenery · Pet',fitZh:'适合：旅行 · 建筑 · 宠物',focus:'center 54%'},
 'impasto-miniature':{order:7,category:'craft',tone:'craft',tag:'Impasto 3D',tagZh:'厚涂微缩',hint:'Thick paint miniature',hintZh:'油画刀肌理 · 微缩世界',fit:'Travel · Landmark · View',fitZh:'适合：建筑 · 城市 · 风景',focus:'center 58%'},
 'sticky-note':{order:8,category:'collage',tone:'collage',tag:'Sticky Note',tagZh:'便利贴拼',hint:'Offset photo grid + tape',hintZh:'错位方格 · 纸胶带',fit:'Travel · Bouquet · Portrait',fitZh:'适合：风景 · 花束 · 纪念',focus:'center 56%'},
 'photo-story':{order:9,category:'story',tone:'story',tag:'Photo Story',tagZh:'故事拼贴',hint:'Photo + giant silhouette',hintZh:'实景 + 放大剪影小人',fit:'Objects · Pet · Travel',fitZh:'适合：静物 · 乐器 · 宠物',focus:'center 52%'},
 'surreal-print':{order:10,category:'story',tone:'story',tag:'Exhibition',tagZh:'印刷展览',hint:'Film top + screenprint',hintZh:'静谧胶片 · 丝网波纹',fit:'Portrait · Dance · Mood',fitZh:'适合：人像 · 情绪 · 艺术',focus:'center 36%'},
 'photo-poem':{order:11,category:'collage',tone:'collage',tag:'Photo Poem',tagZh:'撕纸诗意',hint:'Torn paper + vellum',hintZh:'撕纸层叠 · 半透纸艺',fit:'Couple · Travel · Daily',fitZh:'适合：情侣 · 旅行 · 日常',focus:'center 56%'},
 'pet-pop-stickers':{order:12,category:'collage',tone:'collage',tag:'Pop Stickers',tagZh:'波普贴纸',hint:'90s sticker collage',hintZh:'贴纸白边 · 90s 波普',fit:'Pets · Cat · Dog',fitZh:'适合：猫狗萌宠 · 周边',focus:'center 52%'},
 'oil-pastel-pet':{order:13,category:'craft',tone:'craft',tag:'Oil Pastel',tagZh:'油画棒',hint:'Waxy pastel strokes',hintZh:'蜡笔厚涂 · 温暖叠色',fit:'Pets · Animal portrait',fitZh:'适合：宠物肖像 · 头像',focus:'center 50%'},
 'geometric-paper':{order:14,category:'collage',tone:'collage',tag:'Geometric',tagZh:'几何拼贴',hint:'Layered cut-paper shapes',hintZh:'几何剪纸 · 编辑色块',fit:'Couple · Abstract · Brand',fitZh:'适合：合照 · 抽象 · 创意',focus:'center 48%'},
};

const GALLERY_CATEGORIES=[
 {id:'all',en:'All',zh:'全部'},
 {id:'collage',en:'Collage & Pop',zh:'拼贴波普'},
 {id:'story',en:'Split & Story',zh:'分屏叙事'},
 {id:'craft',en:'Print & Texture',zh:'印刷厚涂'},
];

const ORIGINAL_GROUP_LABELS={
 '/assets/ai-styles/original.png':{name:'Portrait',name_zh:'人像'},
 '/assets/ai-styles/pets-original.png':{name:'Pets',name_zh:'宠物'},
 '/assets/ai-styles/cat-original.png':{name:'Pets',name_zh:'宠物'},
 '/assets/ai-styles/couples-original.png':{name:'Couples',name_zh:'情侣'},
 '/assets/ai-styles/travel-original.png':{name:'Travel',name_zh:'旅行'},
 '/assets/ai-styles/street-original.png':{name:'Travel',name_zh:'旅行'},
 '/assets/ai-styles/still-life-original.png':{name:'Still life',name_zh:'静物'},
 '/assets/ai-styles/bouquet-original.png':{name:'Still life',name_zh:'静物'},
};

function groupLabel(group){
 const normalized=String(group?.original||'').replace(/^\.\//,'/');
 const known=ORIGINAL_GROUP_LABELS[normalized];
 const singleCaseOnly=group?.examples?.length&&group.examples.every(ex=>Object.keys(ex.results||{}).length<=1);
 if(known&&singleCaseOnly)return localized(known);
 return localized(group.example);
}

function styleBadgeMeta(style){
 const id=String(style?.id||'').toLowerCase();
 if(STYLE_PACK_META[id])return STYLE_PACK_META[id];
 const cat=String(style?.category||'').toLowerCase();
 if(cat==='collage')return {order:90,category:'collage',tone:'collage',tag:'Collage',tagZh:'拼贴',hint:'Layered collage',hintZh:'层叠拼贴',fit:'All photos',fitZh:'全场景适用',focus:'center 45%'};
 if(cat==='story')return {order:91,category:'story',tone:'story',tag:'Editorial',tagZh:'叙事',hint:'Minimalist split',hintZh:'留白叙事',fit:'All photos',fitZh:'全场景适用',focus:'center 45%'};
 if(cat==='craft')return {order:92,category:'craft',tone:'craft',tag:'Craft Print',tagZh:'印刷质感',hint:'Artistic texture',hintZh:'艺术肌理',fit:'All photos',fitZh:'全场景适用',focus:'center 45%'};
 if(id.includes('anime')||id.includes('manga')||id.includes('ghibli'))return {order:95,category:'craft',tone:'anime',tag:'2D Anime',tagZh:'二次元',hint:'Hand-drawn lines',hintZh:'手绘线条',fit:'Portrait · Pet',fitZh:'适合：人像 · 宠物',focus:'center 25%'};
 if(id.includes('cinema')||id.includes('film')||id.includes('photo')||id.includes('real'))return {order:96,category:'craft',tone:'cinema',tag:'Film Look',tagZh:'电影质感',hint:'Warm film light',hintZh:'暖光胶片',fit:'Portrait · Travel',fitZh:'适合：人像 · 旅行',focus:'center 25%'};
 if(id.includes('3d')||id.includes('clay')||id.includes('toy')||id.includes('pixar')||id.includes('character'))return {order:97,category:'craft',tone:'3d',tag:'3D Render',tagZh:'3D 立体',hint:'Soft 3D sculpt',hintZh:'立体柔光',fit:'Portrait · Pet',fitZh:'适合：人像 · 宠物',focus:'center 25%'};
 return {order:99,category:'collage',tone:'art',tag:'AI Style',tagZh:'AI 风格',hint:'Artistic finish',hintZh:'艺术笔触',fit:'All photos',fitZh:'全场景适用',focus:'center 45%'};
}

export function inlineAIStudioContent(state,job,account={},ui={}){
 const {groups,group,look,index}=activeLook(state);if(!look)return '';
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const hasPhoto=state.source==='photo'&&Boolean(state.photo);
 const mode=ui.lookMode==='compare'?'compare':'effect';
 const reveal=Math.max(0,Math.min(100,Number.isFinite(ui.lookCompare)?ui.lookCompare:50));
 const c=credits(account),remaining=account?.authenticated?(c.trial+c.monthly):null;
 const activeMeta=styleBadgeMeta(look.style);
 const activeModel=state.model||'iPhone 16 Pro';
 const template=phoneTemplate(activeModel,state.phoneTemplateId);
 const frozen=state.phoneColor?frozenPhoneColor(state.phoneColor):null;
 const color=frozen?.resource&&template&&frozen.resource.templateId===template.id&&frozen.resource.width===template.sourceWidth&&frozen.resource.height===template.sourceHeight?frozen:null;
 const isSamsung=activeModel.startsWith('Samsung');
 const pureStyleHtml=`<div class="look-comparison" data-look-view="effect" data-style-tone="${activeMeta.tone}" style="--look-reveal:0%">
      ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 80vw, 360px',loading:'eager'})}
      ${template?'':'<div class="camera" aria-hidden="true"><i></i><i></i><i></i><b></b></div><span class="case-edge" aria-hidden="true"></span>'}
      <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
     </div>`;
 const compareStyleHtml=`<div class="look-comparison" data-look-view="compare" data-style-tone="${activeMeta.tone}" style="--look-reveal:${reveal}%">
      ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 80vw, 360px',loading:'eager'})}
      <div class="look-before">${imageTag(look.example.original||group.original,{alt:`${t('Original photo')} · ${localized(look.example)}`,sizes:'(max-width: 760px) 80vw, 360px',loading:'eager'})}</div>
      ${template?'':'<div class="camera" aria-hidden="true"><i></i><i></i><i></i><b></b></div><span class="case-edge" aria-hidden="true"></span>'}
      <span class="look-before-label">${say('Original','原图')}</span><span class="look-after-label">${say('AI style','AI 风格')}</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
      <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="${say('Compare original and AI example','对比原图与 AI 风格')}" aria-valuetext="${reveal}%">
      <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
     </div>`;
 const wrapCaseShell=inner=>template
  ? `<div class="v35-ai-case-shell phone-case vendor-template" style="aspect-ratio:${template.printWidth}/${template.printHeight};--print-mask:url('${esc(color?.resource.mask||template.mask)}')" data-phone-template="${esc(template.id)}"><div class="print-surface">${inner}</div><img class="template-overlay" src="${esc(color?.resource.overlay||template.previewOverlay)}" alt="" draggable="false" aria-hidden="true"></div>`
  : `<div class="v35-ai-case-shell phone-case${isSamsung?' samsung':''}">${inner}</div>`;
 const caseShellHtml=wrapCaseShell(pureStyleHtml);
 const compareShellHtml=wrapCaseShell(compareStyleHtml);
 const a1Captions=[
  say('Case × matching lockscreen wallpaper (swipe for more)','壳 × 同款锁屏壁纸（左右滑动看更多效果）'),
  say('Single case HD detail · Camera cutout preview','单壳高清细节 · 镜头孔位避让预览'),
  say('Drag slider: Original vs AI style','拖动滑块：原图 vs AI 风格对比'),
 ];
 return `<div class="v35-ai-inline-grid">
  <div class="v35-ai-inline-stage">
   <div class="v35-ai-stage-head">
    <span class="v35-ai-stage-badge" data-style-tone="${activeMeta.tone}">${esc(localized(look.style))}</span>
    <span class="v35-carousel-counter" data-carousel-counter>1 / 3</span>
   </div>
   <div class="v35-carousel-stage" data-carousel-stage>
    <button type="button" class="v35-carousel-arrow v35-carousel-prev" data-carousel-prev aria-label="${say('Previous preview','上一张预览')}" disabled>‹</button>
    <button type="button" class="v35-carousel-arrow v35-carousel-next" data-carousel-next aria-label="${say('Next preview','下一张预览')}">›</button>
    <div class="v35-carousel-track" data-carousel-track>
     <div class="v35-carousel-slide" data-carousel-slide="0" data-caption="${esc(a1Captions[0])}">
      <div class="v35-duo-stage">
       <div class="v35-duo-case">${caseShellHtml}</div>
       <div class="v35-duo-wallpaper">
        <div class="v35-a3-lockscreen">
         ${imageTag(look.image,{alt:say('Matching lockscreen wallpaper','同款锁屏壁纸'),loading:'eager'})}
         <div class="v35-a3-lockscreen-hud" aria-hidden="true">
          <span class="v35-a3-lockscreen-notch"></span>
          <strong class="v35-a3-lockscreen-time">09:41</strong>
          <span class="v35-a3-lockscreen-date">${say('Wednesday, June 6','6月6日 星期三')}</span>
         </div>
         <span class="v35-a3-lockscreen-bar" aria-hidden="true"></span>
        </div>
       </div>
      </div>
     </div>
     <div class="v35-carousel-slide" data-carousel-slide="1" data-caption="${esc(a1Captions[1])}">
      <div class="v35-carousel-single-case">${caseShellHtml}</div>
     </div>
     <div class="v35-carousel-slide" data-carousel-slide="2" data-caption="${esc(a1Captions[2])}">
      <div class="v35-carousel-compare">${compareShellHtml}</div>
     </div>
    </div>
    <div class="v35-carousel-footer">
     <p class="v35-carousel-caption" data-carousel-caption>${esc(a1Captions[0])}</p>
     <div class="v35-carousel-dots" role="tablist" aria-label="${say('Preview slides','预览切换')}">${a1Captions.map((cap,i)=>`<button type="button" class="v35-carousel-dot${i===0?' is-active active':''}" data-carousel-dot="${i}" role="tab" aria-selected="${i===0}" aria-label="${esc(cap)}"></button>`).join('')}</div>
    </div>
   </div>
  </div>
  <aside class="v35-ai-inline-panel">
   <div class="v35-ai-panel-scroll">
    <div class="v35-ai-credits-bar">
     <span class="v35-ai-credits-pill">✦ ${remaining!==null?say(`${remaining} AI credits left`,`剩 ${remaining} 次 AI 创作`):say('Sign in for free AI credits','登录即领免费 AI 创作次数')}</span>
     ${job?`<a class="v35-ai-latest-link" href="#ai">${say('Latest render →','查看上次生成 →')}</a>`:''}
    </div>
    <section class="v35-ai-step-block">
     <h3>1. ${say('Upload your photo','上传你的照片')}</h3>
     <button type="button" class="v35-ai-upload-drop ${hasPhoto?'has-photo':''}" data-ai-action="upload">
      ${hasPhoto?`<img src="${esc(state.photo)}" alt=""><div><strong>${say('Photo ready','照片已就绪')}</strong><span>${say('Click to replace photo','点击更换照片')}</span></div>`:`<span class="v35-ai-upload-plus" aria-hidden="true">＋</span><div><strong>${say('Click or drag to upload photo','点击或拖拽上传照片')}</strong><span>${say('Clear portrait, pet, or travel shot works best','人像、萌宠或旅行清晰原图效果最佳')}</span></div>`}
     </button>
    </section>
    <section class="v35-ai-step-block">
     <div class="v35-ai-step-head">
      <h3>2. ${say('Choose AI style','选择 AI 风格')}</h3>
      <div class="v35-ai-step-actions">
       <span class="v35-ai-count">${index+1} / ${group.looks.length}</span>
       <button type="button" class="v35-ai-more-btn" data-ai-action="more-styles">${say('More ›','更多 ›')}</button>
      </div>
     </div>
     <div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(groupLabel(g))}</button>`).join('')}</div>
     <div class="v35-ai-style-grid look-filmstrip">${group.looks.map(({example,style,image})=>{const meta=styleBadgeMeta(style);return `<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" data-style-tone="${meta.tone}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(groupLabel(group))}"><span class="v35-look-thumb-media">${imageTag(image,{alt:'',sizes:'120px'})}</span><span>${esc(localized(style))}</span><i aria-hidden="true">${icon('check',12)}</i></button>`;}).join('')}</div>
    </section>
   </div>
   <footer class="v35-ai-inline-footer">
    <button type="button" class="button primary full v35-ai-generate-cta" data-ai-action="create" ${(AI_GENERATION_CONNECTED?AI_AVAILABLE&&hasPhoto:ui.demoAllowed)?'':'disabled'}>✦ ${say('Generate AI artwork','开始生成 AI 作品')} ${icon('arrow',18)}</button>
    ${!AI_GENERATION_CONNECTED&&ui.demoAllowed?'':`<p class="v35-ai-footer-note">${!AI_AVAILABLE||!AI_GENERATION_CONNECTED?t('AI generation is currently unavailable.'):!hasPhoto?say('Upload a photo above to unlock generation.','请先在上方上传照片后开始生成。'):say('Zero upfront print cost · Confirm before charging credit.','免费试玩预览 · 下一步确认后才扣减额度。')}</p>`}
   </footer>
  </aside>
 </div>`;
}

export function aiStyleGalleryContent(state,lang=locale(),activeCategory='all'){
 const groups=aiGroups();
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const byStyle=new Map();
 for(const g of groups){
  for(const item of g.looks){
   if(!byStyle.has(item.style.id)){
    const meta=styleBadgeMeta(item.style);
    byStyle.set(item.style.id,{g,example:item.example,style:item.style,image:item.image,meta});
   }
  }
 }
 const allCards=[...byStyle.values()].sort((a,b)=>a.meta.order-b.meta.order);
 const validCategory=GALLERY_CATEGORIES.some(c=>c.id===activeCategory)?activeCategory:'all';
 const cards=validCategory==='all'?allCards:allCards.filter(card=>card.meta.category===validCategory);
 return `<div class="v35-ai-gallery-shell">
  <header class="v35-ai-gallery-head">
   <div class="v35-ai-gallery-title">
    <h3>${say('All AI Styles','全部 AI 风格')}</h3>
    <span class="v35-ai-gallery-count" aria-hidden="true">${cards.length}</span>
   </div>
   <button type="button" class="v35-ai-gallery-close" data-gallery-close aria-label="${say('Close','关闭')}">×</button>
  </header>
  <div class="v35-ai-gallery-tabs" role="tablist" aria-label="${say('Style categories','风格分类')}">
   ${GALLERY_CATEGORIES.map(cat=>`<button type="button" role="tab" data-gallery-cat="${esc(cat.id)}" aria-pressed="${validCategory===cat.id}" aria-selected="${validCategory===cat.id}">${esc(say(cat.en,cat.zh))}</button>`).join('')}
  </div>
  <div class="v35-ai-gallery-grid">
   ${cards.map(({g,example,style,image,meta})=>{
    const selected=state.aiStyle===style.id;
    const fitCopy=zh?(meta.fitZh||groupLabel(g)):(meta.fit||groupLabel(g));
    const mediaTag=imageTag(image,{alt:'',sizes:'(max-width: 767px) 45vw, 220px'}).replace('<img ',`<img style="object-position:${meta.focus||'center 45%'}" `);
    return `<button type="button" class="v35-ai-gallery-card" data-gallery-pick-example="${esc(example.id)}" data-gallery-pick-style="${esc(style.id)}" data-style-tone="${meta.tone}" aria-pressed="${selected}"><span class="v35-ai-gallery-media">${mediaTag}<em class="v35-look-style-tag">${esc(zh?meta.tagZh:t(meta.tag))}</em></span><div class="v35-ai-gallery-meta"><strong>${esc(localized(style))}</strong><small>${esc(fitCopy)}</small></div><i aria-hidden="true">${icon('check',12)}</i></button>`;
   }).join('')}
  </div>
 </div>`;
}

export function setLookComparison(root,value){
 const number=Number(value),position=Number.isFinite(number)?Math.max(0,Math.min(100,number)):50;
 root?.querySelectorAll('.look-comparison').forEach(b=>b.style.setProperty('--look-reveal',position+'%'));
 const input=root?.querySelector('.look-wipe');if(input){input.value=String(position);input.setAttribute('aria-valuetext',position+'%');}
 return position;
}

export function setLookMode(root,value){
 const mode=value==='effect'?'effect':'compare';
 const board=root?.querySelector('.look-comparison');if(board)board.dataset.lookView=mode;
 const wipe=root?.querySelector('.look-wipe');if(wipe)wipe.hidden=mode==='effect';
 root?.querySelectorAll('[data-look-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lookMode===mode)));
 const note=root?.querySelector('.look-preview-note');
 if(note){
  const isInline=root?.classList.contains('v35-ai-inline-root');
  const zh=locale()==='zh-CN';
  if(isInline){
   note.textContent=mode==='compare'?(zh?'左右拖动对比原图与 AI 风格':'Drag slider to compare original and AI style'):(note.dataset.effectNote||(zh?'右侧选风格并上传照片，一键生成你的专属 AI 手机壳。':'Select a style on the right, then upload your photo to generate your own case.'));
  }else{
   note.textContent=t(mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original');
  }
 }
 return mode;
}

export function updateLookImageState(root){
 const boards=root?.querySelectorAll('.look-comparison');if(!boards?.length)return;
 boards.forEach(board=>{
  const images=[board.querySelector(':scope > img'),...(board.dataset.lookView==='compare'?[board.querySelector('.look-before img')]:[])].filter(Boolean);
  const failed=images.some(img=>img.complete&&!img.naturalWidth),ready=images.every(img=>img.complete&&img.naturalWidth);
  board.dataset.imageState=failed?'failed':ready?'ready':'loading';
  const note=board.querySelector('.look-load-note');if(note){note.hidden=ready;const spinner=note.querySelector('i');if(spinner)spinner.hidden=failed;const label=note.querySelector('span');if(label)label.textContent=t(failed?'This preview could not load. Please choose another look.':'Loading preview…');}
 });
}
