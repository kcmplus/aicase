import {aiGroups} from './ai-examples.js';
import {imageTag} from './image-view.js';
import {localized,locale,t} from './simple-i18n.js';
import {esc,icon} from './art.js';
import {AI_AVAILABLE,credits} from './ai-membership.js';
import {AI_GENERATION_CONNECTED} from './runtime-catalog.js';

// Select the exact saved example/style pair, even when originals are shared.
export function activeLook(state){
 const groups=aiGroups();
 const group=groups.find(g=>g.looks.some(l=>l.example.id===state.aiExample&&l.style.id===state.aiStyle))||groups.find(g=>g.examples.some(e=>e.id===state.aiExample))||groups[0];
 if(!group)return {groups};
 const look=group.looks.find(l=>l.example.id===state.aiExample&&l.style.id===state.aiStyle)||group.looks[0];
 return {groups,group,look,index:group.looks.indexOf(look)};
}

export function lookBrowserContent(state,job,ui={}){
 const {groups,group,look,index}=activeLook(state);if(!look)return '';
 const hasPhoto=state.source==='photo'&&Boolean(state.photo),mode=ui.lookMode==='compare'?'compare':'effect',reveal=Math.max(0,Math.min(100,Number.isFinite(ui.lookCompare)?ui.lookCompare:50));
 return `<header class="look-header"><div class="look-header-main"><h2 id="look-browser-title">AI Studio</h2><div class="v35-mode-switch v35-mode-switch-compact" role="tablist" aria-label="Workspace mode"><button type="button" class="v35-mode-tab" role="tab" aria-selected="true"><span aria-hidden="true">✦</span> ${t('AI Studio')}</button><button type="button" class="v35-mode-tab" role="tab" data-look-action="close" aria-selected="false"><span aria-hidden="true">✎</span> ${t('Custom Design')}</button></div></div><button type="button" class="look-close" data-look-action="close" aria-label="Close AI Studio" autofocus>${icon('close',21)}</button></header>
 <div class="look-body"><h3 class="look-selection-title">${t('Choose a creative category and style')}</h3><div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(localized(g.example))}</button>`).join('')}</div>
 <section class="look-choices" aria-label="Choose your AI look">  <div class="look-filmstrip">${group.looks.map(({example,style,image})=>`<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(localized(example))}">${imageTag(image,{alt:'',sizes:'(max-width: 760px) 96px, 120px'})}<span>${esc(localized(style))}</span><i aria-hidden="true">${icon('check',12)}</i></button>`).join('')}</div>
<div class="look-title-row"><div><span class="look-example-label">${esc(localized(group.example))} · ${group.looks.length} <span>AI looks</span></span><h3>${esc(localized(look.style))}</h3></div><div class="look-arrows"><span>${index+1} / ${group.looks.length}</span><button type="button" data-ai-look-step="-1" aria-label="Previous AI look">${icon('back',17)}</button><button type="button" data-ai-look-step="1" aria-label="Next AI look">${icon('arrow',17)}</button></div></div>
 </section>
 <section class="look-preview" aria-label="Style example preview">
  <div class="look-comparison" data-look-view="${mode}" style="--look-reveal:${reveal}%">
   ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 100vw, 700px',loading:'eager'})}
   <div class="look-before">${imageTag(group.original,{alt:`${t('Original photo')} · ${localized(group.example)}`,sizes:'(max-width: 760px) 100vw, 700px',loading:'eager'})}</div>
<div class="look-preview-top"><div class="look-view-switch" role="group" aria-label="Example view"><button type="button" data-look-mode="effect" aria-pressed="${mode==='effect'}">AI effect</button><button type="button" data-look-mode="compare" aria-pressed="${mode==='compare'}">Compare</button></div><button type="button" class="look-enlarge" data-look-action="zoom" aria-label="Enlarge style example" aria-pressed="false">${icon('scan',18)}</button></div>
   <span class="look-before-label">Original</span><span class="look-after-label">Style example</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
   <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="Compare original and AI example" aria-valuetext="${reveal}%" ${mode==='effect'?'hidden':''}>

   <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
  </div><p class="look-preview-note">${mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original'}</p>
 </section>

 </div><footer class="look-dock"><div class="look-dock-actions"><button type="button" class="look-upload" data-ai-action="upload">${hasPhoto?imageTag(state.photo,{alt:'',sizes:'36px'}):'<span aria-hidden="true">＋</span>'}<span>${hasPhoto?t('Change photo'):t('Upload your photo')}</span></button><button type="button" class="button look-cta" data-ai-action="create" ${AI_GENERATION_CONNECTED?AI_AVAILABLE&&hasPhoto:ui.demoAllowed?'':'disabled'}>${t('Generate AI effect')} ${icon('arrow',18)}</button></div>
  ${!AI_AVAILABLE?`<p class="look-disclaimer" role="status">${t('AI generation is currently unavailable.')}</p>`:!AI_GENERATION_CONNECTED?`<p class="look-disclaimer">${t('Generation starts after confirmation.')}</p>`:`<p class="look-disclaimer">${t('Generation starts after confirmation.')}</p>`}
  ${job?'<a class="look-latest" href="#ai">My latest render →</a>':''}
 </footer>`;
}

function styleBadgeMeta(style){
 const id=String(style?.id||'').toLowerCase();
 if(id.includes('anime')||id.includes('manga')||id.includes('ghibli'))return {tone:'anime',tag:'2D Anime',tagZh:'二次元',hint:'Hand-drawn lines',hintZh:'手绘线条'};
 if(id.includes('cinema')||id.includes('film')||id.includes('photo')||id.includes('real'))return {tone:'cinema',tag:'Film Look',tagZh:'电影质感',hint:'Warm film light',hintZh:'暖光胶片'};
 if(id.includes('3d')||id.includes('clay')||id.includes('toy')||id.includes('pixar')||id.includes('character'))return {tone:'3d',tag:'3D Render',tagZh:'3D 立体',hint:'Soft 3D sculpt',hintZh:'立体柔光'};
 return {tone:'art',tag:'AI Style',tagZh:'AI 风格',hint:'Artistic finish',hintZh:'艺术笔触'};
}

export function inlineAIStudioContent(state,job,account={},ui={}){
 const {groups,group,look,index}=activeLook(state);if(!look)return '';
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const hasPhoto=state.source==='photo'&&Boolean(state.photo);
 const mode=ui.lookMode==='compare'?'compare':'effect';
 const reveal=Math.max(0,Math.min(100,Number.isFinite(ui.lookCompare)?ui.lookCompare:50));
 const c=credits(account),remaining=account?.authenticated?(c.trial+c.monthly):null;
 const activeMeta=styleBadgeMeta(look.style);
 return `<div class="v35-ai-inline-grid">
  <div class="v35-ai-inline-stage">
   <div class="v35-ai-stage-head">
    <div class="look-view-switch" role="group" aria-label="${say('Preview mode','预览模式')}">
     <button type="button" data-look-mode="effect" aria-pressed="${mode==='effect'}">${say('Style preview','风格效果')}</button>
     <button type="button" data-look-mode="compare" aria-pressed="${mode==='compare'}">${say('Compare','前后对比')}</button>
    </div>
    <span class="v35-ai-stage-badge" data-style-tone="${activeMeta.tone}">${esc(localized(look.style))}</span>
   </div>
   <div class="v35-ai-stage-pair">
    ${hasPhoto?`<figure class="v35-ai-user-thumb"><img src="${esc(state.photo)}" alt="${say('Your uploaded photo','你上传的照片')}"><figcaption>${say('Your photo','你的原图')}</figcaption></figure><span class="v35-ai-stage-arrow" aria-hidden="true">✦ →</span>`:''}
    <div class="v35-ai-case-shell">
     <div class="look-comparison" data-look-view="${mode}" data-style-tone="${activeMeta.tone}" style="--look-reveal:${reveal}%">
      ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 80vw, 320px',loading:'eager'})}
      <div class="look-before">${imageTag(group.original,{alt:`${t('Original photo')} · ${localized(group.example)}`,sizes:'(max-width: 760px) 80vw, 320px',loading:'eager'})}</div>
      <div class="v35-ai-case-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
      <span class="look-before-label">${say('Original','原图')}</span><span class="look-after-label">${say('AI style','AI 风格')}</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
      <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="Compare original and AI example" aria-valuetext="${reveal}%" ${mode==='effect'?'hidden':''}>
      <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
     </div>
    </div>
   </div>
   <p class="look-preview-note">${mode==='compare'?say('Drag slider to compare original and AI style','左右拖动对比原图与 AI 风格'):say('Select a style on the right, then upload your photo to generate your own case.','右侧选风格并上传照片，一键生成你的专属 AI 手机壳。')}</p>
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
     <div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(localized(g.example))}</button>`).join('')}</div>
     <div class="v35-ai-style-grid look-filmstrip">${group.looks.map(({example,style,image})=>{const meta=styleBadgeMeta(style);return `<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" data-style-tone="${meta.tone}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(localized(example))}"><span class="v35-look-thumb-media">${imageTag(image,{alt:'',sizes:'120px'})}<em class="v35-look-style-tag">${esc(zh?meta.tagZh:t(meta.tag))}</em></span><span>${esc(localized(style))}</span><small class="v35-look-style-hint">${esc(zh?meta.hintZh:meta.hint)}</small><i aria-hidden="true">${icon('check',12)}</i></button>`;}).join('')}</div>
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
 const visibleGroups=activeCategory==='all'?groups:groups.filter(g=>g.example.id===activeCategory);
 const cards=visibleGroups.flatMap(g=>g.looks.map(({example,style,image})=>({g,example,style,image})));
 return `<div class="v35-ai-gallery-shell">
  <header class="v35-ai-gallery-head">
   <div class="v35-ai-gallery-title">
    <h3>${say('All AI Styles','全部 AI 风格')}</h3>
    <span class="v35-ai-gallery-count" aria-hidden="true">${cards.length}</span>
   </div>
   <button type="button" class="v35-ai-gallery-close" data-gallery-close aria-label="${say('Close','关闭')}">×</button>
  </header>
  <div class="v35-ai-gallery-tabs" role="tablist" aria-label="${say('Style categories','风格分类')}">
   <button type="button" role="tab" data-gallery-cat="all" aria-pressed="${activeCategory==='all'}" aria-selected="${activeCategory==='all'}">${say('All','全部')}</button>
   ${groups.map(g=>`<button type="button" role="tab" data-gallery-cat="${esc(g.example.id)}" aria-pressed="${activeCategory===g.example.id}" aria-selected="${activeCategory===g.example.id}">${esc(localized(g.example))}</button>`).join('')}
  </div>
  <div class="v35-ai-gallery-grid">
   ${cards.map(({g,example,style,image})=>{
    const selected=state.aiExample===example.id&&state.aiStyle===style.id;
    const meta=styleBadgeMeta(style);
    return `<button type="button" class="v35-ai-gallery-card" data-gallery-pick-example="${esc(example.id)}" data-gallery-pick-style="${esc(style.id)}" data-style-tone="${meta.tone}" aria-pressed="${selected}"><span class="v35-ai-gallery-media">${imageTag(image,{alt:'',sizes:'(max-width: 767px) 45vw, 220px'})}<em class="v35-look-style-tag">${esc(zh?meta.tagZh:t(meta.tag))}</em></span><div class="v35-ai-gallery-meta"><strong>${esc(localized(style))}</strong><small>${esc(localized(g.example))}</small></div><i aria-hidden="true">${icon('check',12)}</i></button>`;
   }).join('')}
  </div>
 </div>`;
}

export function setLookComparison(root,value){
 const number=Number(value),position=Number.isFinite(number)?Math.max(0,Math.min(100,number)):50;
 root?.querySelector('.look-comparison')?.style.setProperty('--look-reveal',position+'%');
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
   note.textContent=mode==='compare'?(zh?'左右拖动对比原图与 AI 风格':'Drag slider to compare original and AI style'):(zh?'右侧选风格并上传照片，一键生成你的专属 AI 手机壳。':'Select a style on the right, then upload your photo to generate your own case.');
  }else{
   note.textContent=t(mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original');
  }
 }
 return mode;
}

export function updateLookImageState(root){
 const board=root?.querySelector('.look-comparison');if(!board)return;
 const images=[board.querySelector(':scope > img'),...(board.dataset.lookView==='compare'?[board.querySelector('.look-before img')]:[])].filter(Boolean);
 const failed=images.some(img=>img.complete&&!img.naturalWidth),ready=images.every(img=>img.complete&&img.naturalWidth);
 board.dataset.imageState=failed?'failed':ready?'ready':'loading';
 const note=board.querySelector('.look-load-note');if(note){note.hidden=ready;const spinner=note.querySelector('i');if(spinner)spinner.hidden=failed;const label=note.querySelector('span');if(label)label.textContent=t(failed?'This preview could not load. Please choose another look.':'Loading preview…');}
}
