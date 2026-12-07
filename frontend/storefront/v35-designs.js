import {phoneColorName} from './phone-colors.js';
import {caseMaterialLabel} from './case-styles.js';
import {launchPriceCluster} from './simple-pricing.js';
import {esc} from './art.js';
import {openDesignShare} from './design-sharing.js';
const say=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const COLLECTION_TITLES={bloom:'In Full Bloom',type:'Make It Yours',abstract:'Off Script',sunset:'Slow Moments','minimal-heart':'Simply Yours',citrus:'Sunday Club'};
export const DESIGNS_PAGE_SIZE=12;
export function normalizeDesigns({rows=[],photoDrafts=[]}={}){
 return [
  ...rows.map(row=>({...row,kind:'design',value:row.pass})),
  ...photoDrafts.map(row=>({...row,kind:'photo-draft',value:row.snapshot})),
 ].map(row=>{
  const v=row.value||{};
  const isAI=Boolean(v.ai?.styleId||v.ai?.mode||v.aiStyle||v.aiLook||v.source==='ai'||v.mode==='ai'||v.aiJobId);
  const isPublic=Boolean(v.isPublic||row.isPublic);
  return {...row,isAI,isPublic,selectKey:`${row.kind}:${row.id}`};
 }).sort((a,b)=>(Number(b?.updatedAt)||0)-(Number(a?.updatedAt)||0));
}
export function filterDesigns(designs,{filter='all',query='',lang='en-US'}={}){
 const q=String(query||'').trim().toLowerCase();
 return designs.filter(row=>{
  if(filter==='saved'&&row.kind!=='design')return false;
  if(filter==='auto'&&row.kind!=='photo-draft')return false;
  if(filter==='ai'&&!row.isAI)return false;
  if(filter==='diy'&&row.isAI)return false;
  if(!q)return true;
  const v=row.value||{};
  const artworkTexts=[...(v.addedArtwork||[]),...(v.photoArtwork||[])].map(item=>item?.text).filter(Boolean).join(' ');
  const templateTitle=v.source==='collection'?COLLECTION_TITLES[v.designId]||'':'';
  const haystack=[
   v.title,
   v.designName,
   templateTitle,
   v.designId,
   v.model,
   v.caseMaterial?caseMaterialLabel(v.caseMaterial,lang):'',
   v.phoneColor?phoneColorName(v.phoneColor,lang):'',
   v.aiStyle,
   v.aiLook,
   v.ai?.styleId,
   artworkTexts,
   row.kind==='photo-draft'?'auto draft 自动草稿':'saved draft 已保存',
   row.isAI?'ai':'diy',
  ].filter(Boolean).join(' ').toLowerCase();
  return haystack.includes(q);
 });
}
export function myDesignsBodyMarkup({rows=[],photoDrafts=[],lang='en-US',preview=()=>'',draftPreview=()=>'',filter='all',query='',visibleCount=DESIGNS_PAGE_SIZE,selectMode=false,selectedIds=[],autoLimit=15,softSavedLimit=50}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 const designs=normalizeDesigns({rows,photoDrafts});
 if(!designs.length)return '';
 const filtered=filterDesigns(designs,{filter,query,lang});
 const shown=filtered.slice(0,Math.max(DESIGNS_PAGE_SIZE,Number(visibleCount)||DESIGNS_PAGE_SIZE));
 const selectedSet=selectedIds instanceof Set?selectedIds:new Set(Array.isArray(selectedIds)?selectedIds:[]);
 const selectedCount=filtered.filter(row=>selectedSet.has(row.selectKey)).length;
 const trashIcon='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
 const checkIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
 const card=row=>{
  const savedAt=Number.isFinite(Number(row.updatedAt))?new Date(Number(row.updatedAt)):null;
  const timeText=savedAt&&Number.isFinite(savedAt.getTime())?savedAt.toLocaleString(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  const modelText=row.value.model||tr('Phone model not chosen','尚未选择机型');
  const materialText=row.value.caseMaterial?caseMaterialLabel(row.value.caseMaterial,lang):'';
  const badgeLabel=row.isPublic?tr('Public','已公开'):row.kind==='photo-draft'?tr('Auto-draft','自动草稿'):tr('Saved draft','已保存');
  const isSelected=selectedSet.has(row.selectKey);
  return `<article class="v35-private-card${selectMode?' is-selectable':''}${isSelected?' is-selected':''}"><div class="v35-private-preview">${row.kind==='design'?preview(row.value):draftPreview(row.value)}<span class="v35-private-badge${row.isPublic?' is-public':row.kind==='photo-draft'?' is-auto':''}">${badgeLabel}</span>${selectMode?`<button type="button" class="v35-private-select-hit" data-action="toggle-select-design" data-select-key="${esc(row.selectKey)}" aria-pressed="${isSelected?'true':'false'}" aria-label="${esc(isSelected?tr('Deselect design','取消选中'):tr('Select design','选中该设计'))}"><span class="v35-private-check" aria-hidden="true">${isSelected?checkIcon:''}</span></button>`:`<div class="v35-private-top-actions"><button type="button" class="v35-private-share-btn" data-action="share-${row.kind}" data-id="${esc(row.id)}" title="${tr('Share design','分享设计')}" aria-label="${tr('Share saved design for ','分享已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${tr('Share','分享')}</button><button type="button" class="v35-private-icon-btn is-danger" data-action="delete-${row.kind}" data-id="${esc(row.id)}" title="${tr('Delete','删除')}" aria-label="${tr('Delete saved design for ','删除已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${trashIcon}</button></div>`}</div><div class="v35-private-body"><div class="v35-private-title-row"><h2>${esc(row.value.title||row.value.designName||(row.value.source==='collection'?COLLECTION_TITLES[row.value.designId]:'')||(row.isAI?tr('AI studio design','AI 灵感设计'):tr('My custom design','我的专属设计')))}</h2><span class="v35-source-pill ${row.isAI?'is-ai':'is-diy'}">${row.isAI?'✦ AI':'DIY'}</span></div><p class="v35-private-meta">${esc(modelText)}${materialText?' · '+esc(materialText):''}${timeText?` · <time datetime="${savedAt.toISOString()}">${esc(timeText)}</time>`:''}</p><div class="v35-private-actions"><button class="button primary" data-action="print-${row.kind}" data-id="${esc(row.id)}">${tr('Order now','去下单')}</button><button class="button secondary" data-action="restore-${row.kind}" data-id="${esc(row.id)}">${tr('Edit','编辑')}</button></div><div class="v35-private-subactions"><button type="button" class="v35-private-sublink" data-action="restore-${row.kind}" data-id="${esc(row.id)}">${tr('Switch model / duplicate →','换机型复购 / 复制一份 →')}</button></div></div></article>`;
 };
 const capacityNotice=rows.length>=softSavedLimit?`<div class="v35-designs-capacity" role="status"><p>${tr(`Browser storage has ${rows.length} manually saved designs. Consider removing unneeded ones or clearing auto-drafts to free local space.`, `本机已主动保存 ${rows.length} 个设计。建议清理不再需要的旧作或清空自动草稿，以释放本机存储空间。`)}</p>${photoDrafts.length?`<button type="button" class="button secondary" data-action="clear-auto-drafts">${tr(`Clear auto-drafts (${photoDrafts.length})`, `清空自动草稿 (${photoDrafts.length})`)}</button>`:''}</div>`:'';
 const bulkBar=selectMode?`<div class="v35-designs-bulkbar" role="region" aria-label="${tr('Bulk actions','批量管理')}"><span class="v35-bulk-status"><strong>${selectedCount}</strong> ${tr('selected','已选')}</span><div class="v35-bulk-actions"><button type="button" class="button secondary" data-action="select-all-designs" ${filtered.length?'':'disabled'}>${tr(`Select all (${filtered.length})`, `全选 (${filtered.length})`)}</button><button type="button" class="button secondary" data-action="clear-selected-designs" ${selectedCount?'':'disabled'}>${tr('Clear','取消选择')}</button><button type="button" class="button primary v35-bulk-delete-btn" data-action="delete-selected-designs" ${selectedCount?'':'disabled'}>${tr(`Delete selected (${selectedCount})`, `删除所选 (${selectedCount})`)}</button></div></div>`:'';
 const addPromptCard=`<a class="v35-private-add-card" href="#choose?source=photo&fresh=1&studio=1"><span class="v35-private-add-plus" aria-hidden="true">＋</span><strong>${tr('Create another design','新建设计 / 探索 AI 灵感')}</strong><span>${tr('Upload a favorite photo or try AI Studio styles','上传相册照片，或体验 AI 工作室一键生成')}</span></a>`;
 const emptyFiltered=`<div class="v35-empty v35-designs-filtered-empty"><h2>${tr('No matching designs','没有找到符合条件的设计')}</h2><p>${tr('Try another keyword or clear active filters.','换个关键词搜索，或重置当前筛选条件。')}</p><button type="button" class="button secondary" data-action="reset-design-filters">${tr('Reset filters','重置筛选')}</button></div>`;
 const remaining=Math.max(0,filtered.length-shown.length);
 const pagination=filtered.length?`<div class="v35-designs-pagination">${remaining?`<p class="v35-designs-page-info">${tr(`Showing ${shown.length} of ${filtered.length} designs`, `已显示 ${shown.length} / ${filtered.length} 个设计`)}</p><button type="button" class="button secondary v35-show-more-btn" data-action="show-more-designs">${tr(`Show more (${Math.min(DESIGNS_PAGE_SIZE,remaining)} more)`, `加载更多（还有 ${remaining} 个）`)} ↓</button>`:''}${photoDrafts.length?`<p class="v35-designs-cap-note">${tr(`Auto-drafts automatically retain your ${autoLimit} latest snapshots (${photoDrafts.length}/${autoLimit}); saved designs are never auto-deleted.`, `自动草稿最多保留最近 ${autoLimit} 条快照（${photoDrafts.length}/${autoLimit}），手动保存的作品不会被自动删除。`)}</p>`:''}</div>`:'';
 return `${capacityNotice}${bulkBar}${shown.length?`<div class="v35-private-grid">${shown.map(card).join('')}${!selectMode&&filter==='all'&&!String(query||'').trim()&&filtered.length<3?addPromptCard:''}</div>`:emptyFiltered}${pagination}`;
}
export function myDesignsPage({rows=[],photoDrafts=[],lang='en-US',preview=()=>'',draftPreview=()=>'',error='',busy=false,guest=false,filter='all',query='',visibleCount=DESIGNS_PAGE_SIZE,selectMode=false,selectedIds=[],autoLimit=15,softSavedLimit=50}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 const designs=normalizeDesigns({rows,photoDrafts});
 const totalCount=designs.length;
 const savedCount=rows.length;
 const autoCount=photoDrafts.length;
 const aiCount=designs.filter(d=>d.isAI).length;
 const diyCount=designs.length-aiCount;
 const countText=`${totalCount} ${totalCount===1?tr('design','个设计'):tr('designs','个设计')}${autoCount?` · ${tr(`Auto-drafts ${autoCount}/${autoLimit}`,`自动草稿 ${autoCount}/${autoLimit}`)}`:''}`;
 const tabs=[
  ['all',tr('All','全部'),totalCount],
  ['saved',tr('Saved','已保存'),savedCount],
  ['auto',tr('Auto-drafts','自动草稿'),autoCount],
  ['ai','AI',aiCount],
  ['diy','DIY',diyCount],
 ];
 const visibleTabs=tabs.filter(([id,,count])=>id==='all'||count>0||filter===id);
 const searchIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
 const hasQuery=Boolean(String(query||'').trim());
 const showSearch=totalCount>=6||hasQuery;
 const showToolbar=totalCount>=4||filter!=='all'||hasQuery;
 const searchBox=showSearch?`<div class="v35-designs-search">${searchIcon}<input id="v35-my-designs-search" type="search" value="${esc(query)}" placeholder="${tr('Search title or phone model…','搜索标题或手机机型…')}" aria-label="${tr('Search my designs','搜索我的设计')}" autocomplete="off"><button type="button" class="v35-designs-search-clear" data-action="clear-design-search" aria-label="${tr('Clear search','清除搜索')}" ${query?'':'hidden'}>×</button></div>`:'';
 const toolbarActions=(showSearch||(autoCount&&!selectMode))?`<div class="v35-designs-toolbar-actions">${searchBox}${autoCount&&!selectMode?`<button type="button" class="button secondary v35-clear-auto-btn" data-action="clear-auto-drafts">${tr(`Clear auto-drafts (${autoCount})`, `清空自动草稿 (${autoCount})`)}</button>`:''}</div>`:'';
 const toolbar=!busy&&showToolbar?`<div class="v35-designs-toolbar">${`<div class="v35-designs-tabs" role="group" aria-label="${tr('Filter my designs','筛选我的设计')}">${visibleTabs.map(([id,label,count])=>`<button type="button" data-action="design-filter" data-filter="${id}" aria-pressed="${filter===id?'true':'false'}"><span>${esc(label)}</span><small>${count}</small></button>`).join('')}</div>`}${toolbarActions}</div>`:'';
 const designSkeletons=busy?`<div class="v35-private-grid v35-skeleton-grid" aria-hidden="true">${[0,1,2,3].map(()=>`<article class="v35-private-card is-skeleton"><div class="v35-skel-block v35-skel-preview"></div><div class="v35-private-body"><span class="v35-skel-line is-lg"></span><span class="v35-skel-line is-sm"></span><span class="v35-skel-block v35-skel-pill"></span></div></article>`).join('')}</div>`:'';
 const bodyHtml=busy?designSkeletons:totalCount?`<div id="v35-my-designs-body">${myDesignsBodyMarkup({rows,photoDrafts,lang,preview,draftPreview,filter,query,visibleCount,selectMode,selectedIds,autoLimit,softSavedLimit})}</div>`:'';
 return `<section class="v35-page v35-wrap v35-my-designs" aria-busy="${busy}"><header class="v35-private-heading"><div><div class="v35-private-heading-copy"><p class="v35-page-kicker"><span aria-hidden="true">✦</span> ${tr('Drafts & saved designs','草稿与已存设计')}</p><h1>${tr('My <em>designs</em>','我的<em>设计</em>')}</h1>${busy?`<p class="v35-private-count v35-loading-inline" role="status"><span class="v35-spin-dot" aria-hidden="true"></span><span>${tr('Loading your designs…','正在读取设计…')}</span></p>`:totalCount?`<p class="v35-private-count">${countText}</p>`:''}</div><div class="v35-private-head-actions">${!busy&&totalCount>1?`<button type="button" class="button secondary v35-select-mode-btn" data-action="toggle-design-select">${selectMode?tr('Done','完成'):tr('Manage','批量管理')}</button>`:''}<a class="button primary" href="#choose?source=photo&fresh=1&studio=1">＋ ${tr('New design','新建设计')}</a></div></div></header>${error?`<p class="v35-notice" role="alert">${esc(error)}</p><button class="text-button" data-action="refresh-designs">${tr('Try again','重试')}</button>`:''}${toolbar}${bodyHtml}${!busy&&!error&&!totalCount?`<div class="v35-empty"><h2>${tr('A little inspiration is waiting.','灵感，等你开启。')}</h2><p>${tr('Start a design and keep your drafts here.','开始设计，在这里保存你的草稿。')}</p><div class="v35-empty-actions"><a class="button primary" href="#choose?source=photo&fresh=1&studio=1">✦ ${tr('Start creating','开始创作')}</a><a class="button secondary" href="#designs">${tr('Browse gallery','逛逛作品中心')} ↗</a></div></div>`:''}</section>`;
}
export function openDesignShareDialog({row,photoDraft=false,lang='en-US',opener=null,check=()=>{},onNotify=()=>{}}={}){
 const value=photoDraft?row?.snapshot:row?.pass;
 if(!value||typeof document==='undefined')return null;
 const key=`${photoDraft?'photo-draft':'design'}:${row.id}`;
 return openDesignShare({
  design:value,
  model:value.model||'',
  key,
  lang,
  opener:opener||document.activeElement,
  check,
  onNotify,
 });
}
export function designSteps(active=1,lang='en-US'){
 const labels=lang==='zh-CN'?['选择机型','编辑设计','预览确认']:['Phone model','Design your case','Review & confirm'];
 return `<nav class="v35-design-steps" aria-label="${say(lang,'Design steps','设计步骤')}"><ol>${labels.map((label,i)=>`<li ${i===active?'aria-current="step"':''} class="${i<active?'complete':''}">${i<active?`<a href="${i===0?'#choose?step=model':'#choose'}">`:'<span>'}<b aria-hidden="true">${i<active?'✓':i+1}</b><span>${label}</span>${i<active?'</a>':'</span>'}</li>`).join('')}</ol></nav>`;
}
export function designReview({pass,preview,lang='en-US',busy=false,saved=false,backToCheckout=false}={}){
 if(!pass)return '';
 const tr=(en,zh)=>say(lang,en,zh);
 const rows=[[tr('Phone model','手机机型'),pass.model],...(pass.caseMaterial?[[tr('Case style','手机壳款式'),caseMaterialLabel(pass.caseMaterial,lang)]]:[]),...(pass.phoneColor?[[tr('Phone body color','机身颜色'),phoneColorName(pass.phoneColor,lang)]]:[]),[tr('Design method','设计方式'),tr('Custom design','自定义设计')],[tr('Quantity','数量'),tr('1 case','1 个手机壳')]];
 const caseMarkup=preview(pass);
 const wallpaperArt=pass.photo?`<img src="${esc(pass.photo)}" alt="${tr('Matching lockscreen wallpaper','同款锁屏壁纸')}" loading="eager">`:caseMarkup;
 const sceneArt=pass.photo?`<img src="${esc(pass.photo)}" alt="${tr('Custom case preview','自定义手机壳预览')}" loading="eager"><span class="v35-a3-mockup-cam" aria-hidden="true"><i></i><i></i><i></i></span>`:caseMarkup;
 const slides=[
  {
   caption:tr('Case × Matching Lockscreen (Swipe for more)','壳 × 同款锁屏壁纸（左右滑动看更多效果）'),
   html:`<div class="v35-duo-stage">
    <div class="v35-duo-case">${caseMarkup}</div>
    <div class="v35-duo-wallpaper" aria-hidden="true">
     ${wallpaperArt}
     <div class="v35-duo-lockscreen-hud">
      <span class="v35-duo-island"></span>
      <span class="v35-duo-date">${tr('Mon, Dec 7','12月7日 星期一')}</span>
      <strong class="v35-duo-time">09:41</strong>
     </div>
     <span class="v35-duo-home-bar"></span>
    </div>
   </div>`,
  },
  {
   caption:tr('HD Case Detail · Camera Cutout Check','单壳高清细节 · 镜头安全区核对'),
   html:`<div class="v35-review-phone-stage v35-carousel-single-case">${caseMarkup}<div class="v35-cutout-guide" aria-hidden="true"><span>${tr('Camera zone','镜头安全区')}</span></div></div>`,
  },
 ];
 return `<section class="v35-design-review v35-review-studio" aria-labelledby="v35-review-title">
  <header class="v35-review-studio-header"><h2>${tr('Design preview','最终设计预览')}</h2><div class="v35-review-steps-hidden">${designSteps(2,lang)}</div><button type="button" class="v35-review-close" data-action="close-design-review" aria-label="${backToCheckout?tr('Back to checkout','返回结算'):tr('Back to editing','返回编辑')}" ${busy?'disabled':''}>×</button></header>
  <div class="v35-review-layout">
   <div class="v35-review-case">
    <div class="v35-carousel-stage" data-carousel-index="0">
     <button type="button" class="v35-carousel-arrow v35-carousel-prev" data-carousel-prev aria-label="${tr('Previous preview','上一张预览')}" disabled>‹</button>
     <button type="button" class="v35-carousel-arrow v35-carousel-next" data-carousel-next aria-label="${tr('Next preview','下一张预览')}">›</button>
     <div class="v35-carousel-track" role="region" aria-label="${tr('Case preview gallery','手机壳多视角预览')}">
      ${slides.map((slide,i)=>`<div class="v35-carousel-slide" data-carousel-slide="${i}" data-caption="${esc(slide.caption)}">${slide.html}</div>`).join('')}
     </div>
     <div class="v35-carousel-footer">
      <p class="v35-carousel-caption" data-carousel-caption>${esc(slides[0].caption)}</p>
      <div class="v35-carousel-dots" role="tablist" aria-label="${tr('Preview slides','预览切换')}">
       ${slides.map((slide,i)=>`<button type="button" class="v35-carousel-dot${i===0?' is-active':''}" data-carousel-dot="${i}" aria-label="${esc(slide.caption)}" aria-pressed="${i===0?'true':'false'}"></button>`).join('')}
      </div>
     </div>
    </div>
   </div>
   <section class="v35-review-summary">
    <div class="v35-a3-status-row"><span class="v35-a3-status-pill">✓ ${tr('Ready to print','设计已就绪')}</span><h1 id="v35-review-title">${tr('Your custom case is ready.','你的专属手机壳已完成。')}</h1></div>
    <div class="v35-a3-receipt-card v35-review-compact-card">
     <div class="v35-review-mini-thumb" aria-hidden="true">${caseMarkup}</div>
     <dl class="v35-review-compact-dl">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    </div>
    ${backToCheckout?`<div class="v35-a3-checkout-bar"><a class="button primary full" href="#checkout">${tr('Back to checkout','返回结算')} →</a></div>`:`${saved?`<p class="v35-notice" role="status">${tr('Draft saved on this browser.','草稿已保存到此浏览器。')} <a href="#my-designs">${tr('My designs →','我的设计 →')}</a></p>`:''}
    <div class="v35-a3-actions">
     <button type="button" class="v35-a3-customize-btn v35-review-edit" data-action="close-design-review" ${busy?'disabled':''}>← ${tr('Back to edit','返回继续编辑')}</button>
     <div class="v35-a3-wallpaper-card">
      <div class="v35-a3-wallpaper-copy">
       <strong>🎁 ${tr('Matching HD lockscreen wallpaper','同款高清锁屏壁纸')}</strong>
       <span>${tr('Share with friends to unlock free download','分享给好友即可免费保存')}</span>
      </div>
      <button type="button" class="v35-a3-wallpaper-btn" data-action="share-review-wallpaper" ${busy?'disabled':''}>${tr('Share to unlock ›','去分享解锁 ›')}</button>
     </div>
    </div>
    <div class="v35-a3-checkout-bar">${launchPriceCluster({caseMaterial:pass.caseMaterial,lang})}<button type="button" class="button primary full" data-action="continue-design-checkout" ${busy?'disabled':''}>${tr('Confirm order','确认下单')} →</button></div>
    <div class="v35-a3-text-links">
     <button type="button" class="text-button" data-action="save-local-design" ${busy?'disabled':''}>${tr('Save draft','保存草稿')}</button>
     <span aria-hidden="true">·</span>
     <a class="text-button" href="#my-designs">${tr('My designs','我的设计')}</a>
    </div>`}
   </section>
  </div>
 </section>`;
}

/** Open a styled confirmation dialog before permanently deleting saved designs or drafts. */
export function confirmDesignDelete({title='',message='',confirmLabel='',cancelLabel='',lang='en-US'}={}){
 if(typeof document==='undefined'||typeof document.createElement!=='function')return Promise.resolve(true);
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const finalTitle=title||say('Delete this design?','确认删除这个设计？');
 const finalMsg=message||say('This design will be permanently removed. Existing orders are not affected.','删除后将无法恢复，已创建的订单不受影响。');
 const finalConfirm=confirmLabel||say('Delete','确认删除');
 const finalCancel=cancelLabel||say('Cancel','取消');
 const trashSvg='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
 return new Promise(resolve=>{
  const opener=document.activeElement;
  const dialog=document.createElement('dialog');
  dialog.className='v35-confirm-dialog';
  dialog.setAttribute('role','alertdialog');
  dialog.setAttribute('aria-labelledby','v35-confirm-title');
  dialog.setAttribute('aria-describedby','v35-confirm-desc');
  dialog.innerHTML=`<div class="v35-confirm-body"><div class="v35-confirm-icon" aria-hidden="true">${trashSvg}</div><h3 id="v35-confirm-title">${esc(finalTitle)}</h3><p id="v35-confirm-desc">${esc(finalMsg)}</p><div class="v35-confirm-actions"><button type="button" class="button secondary" data-confirm-cancel>${esc(finalCancel)}</button><button type="button" class="button v35-confirm-danger" data-confirm-ok>${esc(finalConfirm)}</button></div></div>`;
  let settled=false;
  const finish=ok=>{
   if(settled)return;
   settled=true;
   window.removeEventListener('hashchange',onHash);
   if(dialog.open)dialog.close();
   dialog.remove();
   if(!ok&&opener?.isConnected)opener.focus({preventScroll:true});
   resolve(ok);
  };
  const onHash=()=>finish(false);
  dialog.addEventListener('cancel',e=>{e.preventDefault();finish(false);});
  dialog.addEventListener('click',e=>{
   if(e.target===dialog){
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)finish(false);
    return;
   }
   if(e.target.closest('[data-confirm-cancel]')){finish(false);return;}
   if(e.target.closest('[data-confirm-ok]')){finish(true);}
  });
  window.addEventListener('hashchange',onHash);
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector('[data-confirm-cancel]')?.focus({preventScroll:true});
 });
}
