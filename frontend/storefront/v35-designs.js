import {phoneColorName} from './phone-colors.js';
import {caseMaterialLabel} from './case-styles.js';
import {launchPriceCluster} from './simple-pricing.js';
import {esc} from './art.js';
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
  return `<article class="v35-private-card${selectMode?' is-selectable':''}${isSelected?' is-selected':''}"><div class="v35-private-preview">${row.kind==='design'?preview(row.value):draftPreview(row.value)}<span class="v35-private-badge${row.isPublic?' is-public':row.kind==='photo-draft'?' is-auto':''}">${badgeLabel}</span>${selectMode?`<button type="button" class="v35-private-select-hit" data-action="toggle-select-design" data-select-key="${esc(row.selectKey)}" aria-pressed="${isSelected?'true':'false'}" aria-label="${esc(isSelected?tr('Deselect design','取消选中'):tr('Select design','选中该设计'))}"><span class="v35-private-check" aria-hidden="true">${isSelected?checkIcon:''}</span></button>`:`<div class="v35-private-top-actions"><button type="button" class="v35-private-share-btn" data-action="share-${row.kind}" data-id="${esc(row.id)}" title="${tr('Share design','分享设计')}" aria-label="${tr('Share saved design for ','分享已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${tr('Share','分享')}</button><button type="button" class="v35-private-icon-btn is-danger" data-action="delete-${row.kind}" data-id="${esc(row.id)}" title="${tr('Delete','删除')}" aria-label="${tr('Delete saved design for ','删除已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${trashIcon}</button></div>`}</div><div class="v35-private-body"><div class="v35-private-title-row"><h2>${esc(row.value.title||row.value.designName||(row.value.source==='collection'?COLLECTION_TITLES[row.value.designId]:'')||(row.isAI?tr('AI studio design','AI 灵感设计'):tr('My custom design','我的专属设计')))}</h2><span class="v35-source-pill ${row.isAI?'is-ai':'is-diy'}">${row.isAI?'✦ AI':'DIY'}</span></div><p class="v35-private-meta">${esc(modelText)}${materialText?' · '+esc(materialText):''}${timeText?` · <time datetime="${savedAt.toISOString()}">${esc(timeText)}</time>`:''}</p><div class="v35-private-actions"><button class="button primary" data-action="print-${row.kind}" data-id="${esc(row.id)}">${tr('Order now','去下单')}</button><button class="button secondary" data-action="restore-${row.kind}" data-id="${esc(row.id)}">${tr('Edit','编辑')}</button></div></div></article>`;
 };
 const capacityNotice=rows.length>=softSavedLimit?`<div class="v35-designs-capacity" role="status"><p>${tr(`Browser storage has ${rows.length} manually saved designs. Consider removing unneeded ones or clearing auto-drafts to free local space.`, `本机已主动保存 ${rows.length} 个设计。建议清理不再需要的旧作或清空自动草稿，以释放本机存储空间。`)}</p>${photoDrafts.length?`<button type="button" class="button secondary" data-action="clear-auto-drafts">${tr(`Clear auto-drafts (${photoDrafts.length})`, `清空自动草稿 (${photoDrafts.length})`)}</button>`:''}</div>`:'';
 const bulkBar=selectMode?`<div class="v35-designs-bulkbar" role="region" aria-label="${tr('Bulk actions','批量管理')}"><span class="v35-bulk-status"><strong>${selectedCount}</strong> ${tr('selected','已选')}</span><div class="v35-bulk-actions"><button type="button" class="button secondary" data-action="select-all-designs" ${filtered.length?'':'disabled'}>${tr(`Select all (${filtered.length})`, `全选 (${filtered.length})`)}</button><button type="button" class="button secondary" data-action="clear-selected-designs" ${selectedCount?'':'disabled'}>${tr('Clear','取消选择')}</button><button type="button" class="button primary v35-bulk-delete-btn" data-action="delete-selected-designs" ${selectedCount?'':'disabled'}>${tr(`Delete selected (${selectedCount})`, `删除所选 (${selectedCount})`)}</button></div></div>`:'';
 const addPromptCard=`<a class="v35-private-add-card" href="#choose?source=photo&fresh=1"><span class="v35-private-add-plus" aria-hidden="true">＋</span><strong>${tr('Create another design','新建设计 / 探索 AI 灵感')}</strong><span>${tr('Upload a favorite photo or try AI Studio styles','上传相册照片，或体验 AI 工作室一键生成')}</span></a>`;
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
 const searchIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>';
 const toolbar=!busy&&totalCount?`<div class="v35-designs-toolbar"><div class="v35-designs-tabs" role="group" aria-label="${tr('Filter my designs','筛选我的设计')}">${tabs.map(([id,label,count])=>`<button type="button" data-action="design-filter" data-filter="${id}" aria-pressed="${filter===id?'true':'false'}"><span>${esc(label)}</span><small>${count}</small></button>`).join('')}</div><div class="v35-designs-toolbar-actions"><div class="v35-designs-search">${searchIcon}<input id="v35-my-designs-search" type="search" value="${esc(query)}" placeholder="${tr('Search title or phone model…','搜索标题或手机机型…')}" aria-label="${tr('Search my designs','搜索我的设计')}" autocomplete="off"><button type="button" class="v35-designs-search-clear" data-action="clear-design-search" aria-label="${tr('Clear search','清除搜索')}" ${query?'':'hidden'}>×</button></div>${autoCount&&!selectMode?`<button type="button" class="button secondary v35-clear-auto-btn" data-action="clear-auto-drafts">${tr(`Clear auto-drafts (${autoCount})`, `清空自动草稿 (${autoCount})`)}</button>`:''}</div></div>`:'';
 const bodyHtml=!busy&&totalCount?`<div id="v35-my-designs-body">${myDesignsBodyMarkup({rows,photoDrafts,lang,preview,draftPreview,filter,query,visibleCount,selectMode,selectedIds,autoLimit,softSavedLimit})}</div>`:'';
 return `<section class="v35-page v35-wrap v35-my-designs"><header class="v35-private-heading"><div><div class="v35-private-heading-copy"><p class="v35-page-kicker"><span aria-hidden="true">✦</span> ${tr('Drafts & saved designs','草稿与已存设计')}</p><h1>${tr('My <em>designs</em>','我的<em>设计</em>')}</h1>${busy?`<p class="v35-private-count" role="status">${tr('Loading your designs…','正在读取设计…')}</p>`:totalCount?`<p class="v35-private-count">${countText}</p>`:''}</div><div class="v35-private-head-actions">${!busy&&totalCount>1?`<button type="button" class="button secondary v35-select-mode-btn" data-action="toggle-design-select">${selectMode?tr('Done','完成'):tr('Manage','批量管理')}</button>`:''}<a class="button primary" href="#choose?source=photo&fresh=1">＋ ${tr('New design','新建设计')}</a></div></div></header>${error?`<p class="v35-notice" role="alert">${esc(error)}</p><button class="text-button" data-action="refresh-designs">${tr('Try again','重试')}</button>`:''}${toolbar}${bodyHtml}${!busy&&!error&&!totalCount?`<div class="v35-empty"><h2>${tr('A little inspiration is waiting.','灵感，等你开启。')}</h2><p>${tr('Start a design and keep your drafts here.','开始设计，在这里保存你的草稿。')}</p><div class="v35-empty-actions"><a class="button primary" href="#choose?source=photo&fresh=1">✦ ${tr('Start creating','开始创作')}</a><a class="button secondary" href="#designs">${tr('Browse gallery','逛逛作品中心')} ↗</a></div></div>`:''}</section>`;
}
export function openDesignShareDialog({row,photoDraft=false,previewHtml='',lang='en-US',origin=location.origin+location.pathname,onNotify=()=>{}}={}){
 const value=photoDraft?row?.snapshot:row?.pass;
 if(!value||typeof document==='undefined')return null;
 const tr=(en,zh)=>say(lang,en,zh);
 const modelText=value.model||tr('iPhone 16 Pro','iPhone 16 Pro');
 const titleText=value.title||value.designName||tr('My custom design','我的专属设计');
 const shareUrl=value.source==='collection'&&value.designId?`${origin}#work?design=${encodeURIComponent(value.designId)}`:`${origin}#my-designs?share=${encodeURIComponent(row.id)}`;
 const backdropColor=value.phoneColor?.rgb||'#EAE1FA';
 const qrCells=Array.from({length:49},(_,i)=>{
  const r=Math.floor(i/7),c=i%7,corner=(r<2&&c<2)||(r<2&&c>4)||(r>4&&c<2);
  const hash=(row.id.charCodeAt(i%row.id.length)+r*13+c*7)%3===0;
  return (corner||hash)?`<rect x="${4+c*6}" y="${4+r*6}" width="5" height="5" rx="1" fill="#0F2628"/>`:'';
 }).join('');
 const qrSvg=`<svg viewBox="0 0 50 50" width="54" height="54" aria-hidden="true"><rect width="50" height="50" rx="6" fill="#FFFFFF"/>${qrCells}</svg>`;
 const dialog=document.createElement('dialog');
 dialog.className='v35-share-dialog';
 dialog.setAttribute('aria-labelledby','v35-share-title');
 dialog.innerHTML=`<header class="v35-share-head"><h2 id="v35-share-title">${tr('Share your design','分享你的设计')}</h2><button type="button" class="v35-share-close" data-share-act="close" aria-label="${tr('Close','关闭')}">×</button></header>
 <div class="v35-share-body">
  <div class="v35-share-poster-col">
   <div class="v35-share-poster-card">
    <div class="v35-share-logo">POPOMO<span>.</span></div>
    <div class="v35-share-stage">
     <div class="v35-share-mini-case">${previewHtml}</div>
     <div class="v35-share-mini-wp" style="--wp-bg:${esc(backdropColor)}"><span class="v35-share-wp-clock">09:41</span></div>
    </div>
    <div class="v35-share-caption"><strong>I made<br>this set.</strong><small>${esc(modelText)} · ${tr('Case + Wallpaper Set','壳＋壁纸双件套')}</small></div>
   </div>
   <span class="v35-share-dims">1080 × 1350 · PNG</span>
  </div>
  <div class="v35-share-ctrl-col">
   <section class="v35-share-sec">
    <h3>${tr('1. Share poster image','1. 分享海报图片')}</h3>
    <p>${tr('Save a POPOMO showcase poster locally or reveal a mobile QR code to share with friends.','将带 POPOMO Logo 的海报保存到本地，或生成扫码转发好友。')}</p>
    <div class="v35-share-btn-row">
     <button type="button" class="button primary" data-share-act="save-poster">${tr('Save PNG Poster','保存图片 PNG')}</button>
     <button type="button" class="button secondary" data-share-act="toggle-qr">${tr('Scan QR to share','手机扫码转发好友')}</button>
    </div>
    <div class="v35-share-qr-box" hidden>${qrSvg}<p>${tr('Scan with WeChat or phone camera to preview and share this design.','用手机微信或相机扫码，即可打开链接预览并分享给好友。')}</p></div>
   </section>
   <section class="v35-share-sec is-divider">
    <h3>${tr('2. Share design link','2. 分享作品链接')}</h3>
    <p>${tr('Send friends a direct link to view or remix your case style.','让好友打开作品页查看，并一键复刻同款手机壳。')}</p>
    <label class="v35-share-check"><input type="checkbox" id="v35-share-public-chk" ${value.isPublic||row.isPublic?'checked':''}><span><strong>${tr('Also publish to Works Center (allow remixing)','同时公开发布到「作品中心」（允许他人做同款）')}</strong><small>${tr('Unchecked by default; public publish & cloud short-link API awaits backend integration. Original AI photos stay private.','默认不勾选；公开作品发布与短链服务待后端接口对接，绝不公开您的 AI 原图。')}</small></span></label>
    <button type="button" class="button secondary full" data-share-act="copy-link">${tr('Create & copy share link','创建并复制分享链接')}</button>
    <p class="v35-share-copied" hidden role="status"></p>
   </section>
  </div>
 </div>`;
 const exportPoster=()=>{
  try{
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
   const ctx=canvas.getContext('2d');
   const grad=ctx.createLinearGradient(0,0,1080,1350);
   grad.addColorStop(0,'#F5EEFF');grad.addColorStop(0.55,'#E7D8FC');grad.addColorStop(1,'#F0D9F8');
   ctx.fillStyle=grad;ctx.fillRect(0,0,1080,1350);
   ctx.fillStyle='#0F2628';ctx.font='900 54px sans-serif';ctx.fillText('POPOMO.',90,130);
   ctx.fillStyle='#E44592';ctx.beginPath();ctx.arc(325,122,7,0,Math.PI*2);ctx.fill();
   ctx.fillStyle='#FFFFFF';ctx.strokeStyle='#1C2026';ctx.lineWidth=14;
   ctx.beginPath();ctx.roundRect(330,270,420,760,56);ctx.fill();ctx.stroke();
   ctx.fillStyle='#2AB5B7';ctx.beginPath();ctx.roundRect(368,312,344,676,34);ctx.fill();
   ctx.fillStyle='#0F2628';ctx.font='900 64px sans-serif';ctx.fillText('I made this set.',90,1150);
   ctx.fillStyle='#5B4E75';ctx.font='700 32px sans-serif';ctx.fillText(`${titleText} · ${modelText}`,90,1220);
   const a=document.createElement('a');a.href=canvas.toDataURL('image/png');a.download='popomo-design-poster.png';a.click();
   onNotify(tr('Poster PNG saved.','✓ 海报图片已保存（popomo-design-poster.png）'));
  }catch{onNotify(tr('Could not export poster image.','海报图片生成失败，请重试。'));}
 };
 dialog.addEventListener('click',async e=>{
  if(e.target===dialog){dialog.close();return;}
  const act=e.target.closest('[data-share-act]')?.dataset.shareAct;
  if(!act)return;
  if(act==='close')dialog.close();
  else if(act==='save-poster')exportPoster();
  else if(act==='toggle-qr'){const box=dialog.querySelector('.v35-share-qr-box');if(box)box.hidden=!box.hidden;}
  else if(act==='copy-link'){
   const box=dialog.querySelector('.v35-share-copied');
   try{await navigator.clipboard?.writeText(shareUrl);}catch{}
   if(box){box.hidden=false;box.textContent=tr(`✓ Link copied: ${shareUrl}`,`✓ 链接已复制：${shareUrl}`);}
   onNotify(tr('✓ Share link copied','✓ 分享链接已复制'));
  }
 });
 const closeOnHash=()=>{if(dialog.open)dialog.close();};
 window.addEventListener('hashchange',closeOnHash);
 dialog.addEventListener('close',()=>{window.removeEventListener('hashchange',closeOnHash);dialog.remove();},{once:true});
 document.body.append(dialog);
 dialog.showModal();
 return dialog;
}
export function designSteps(active=1,lang='en-US'){
 const labels=lang==='zh-CN'?['选择机型','编辑设计','预览确认']:['Phone model','Design your case','Review & confirm'];
 return `<nav class="v35-design-steps" aria-label="${say(lang,'Design steps','设计步骤')}"><ol>${labels.map((label,i)=>`<li ${i===active?'aria-current="step"':''} class="${i<active?'complete':''}">${i<active?`<a href="${i===0?'#choose?step=model':'#choose'}">`:'<span>'}<b aria-hidden="true">${i<active?'✓':i+1}</b><span>${label}</span>${i<active?'</a>':'</span>'}</li>`).join('')}</ol></nav>`;
}
export function designReview({pass,preview,lang='en-US',busy=false,saved=false,backToCheckout=false}={}){
 if(!pass)return '';
 const tr=(en,zh)=>say(lang,en,zh);
 const rows=[[tr('Phone model','手机机型'),pass.model],...(pass.caseMaterial?[[tr('Case style','手机壳款式'),caseMaterialLabel(pass.caseMaterial,lang)]]:[]),...(pass.phoneColor?[[tr('Phone body color','机身颜色'),phoneColorName(pass.phoneColor,lang)]]:[]),[tr('Design method','设计方式'),tr('Custom design','自定义设计')],[tr('Quantity','数量'),tr('1 case','1 个手机壳')]];
 return `<section class="v35-design-review v35-review-studio" aria-labelledby="v35-review-title">
  <header class="v35-review-studio-header"><h2>${tr('Design preview','最终设计预览')}</h2><div class="v35-review-steps-hidden">${designSteps(2,lang)}</div><button type="button" class="v35-review-close" data-action="close-design-review" aria-label="${backToCheckout?tr('Back to checkout','返回结算'):tr('Back to editing','返回编辑')}" ${busy?'disabled':''}>×</button></header>
  <div class="v35-review-layout">
   <div class="v35-review-case" data-review-mode="case">
    <div class="v35-a3-view-tabs" role="group" aria-label="${tr('Preview view','预览视图')}"><button type="button" data-review-view="case" aria-pressed="true">${tr('On Case','上壳预览')}</button><button type="button" data-review-view="cutout" aria-pressed="false">${tr('Cutout check','镜头核对')}</button></div>
    <div class="v35-review-phone-stage">${preview(pass)}<div class="v35-cutout-guide" aria-hidden="true"><span>${tr('Camera zone','镜头安全区')}</span></div></div>
    <p class="v35-review-model-caption">${esc(pass.model)}${pass.caseMaterial?' · '+esc(caseMaterialLabel(pass.caseMaterial,lang)):''}</p>
    <p class="v35-a3-case-hint">${tr('Confirm artwork avoids the top-left camera cutout','请确认图案与左上角镜头开孔无遮挡')}</p>
   </div>
   <section class="v35-review-summary">
    <div class="v35-a3-status-row"><span class="v35-a3-status-pill">✓ ${tr('Ready to print','设计已就绪')}</span><h1 id="v35-review-title">${tr('Your custom case is ready.','你的专属手机壳已完成。')}</h1></div>
    <div class="v35-a3-receipt-card v35-review-compact-card">
     <div class="v35-review-mini-thumb" aria-hidden="true">${preview(pass)}</div>
     <dl class="v35-review-compact-dl">${rows.map(([label,value])=>`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
    </div>
    ${backToCheckout?`<div class="v35-a3-checkout-bar"><a class="button primary" href="#checkout">${tr('Back to checkout','返回结算')} →</a></div>`:`${saved?`<p class="v35-notice" role="status">${tr('Draft saved on this browser.','草稿已保存到此浏览器。')} <a href="#my-designs">${tr('My designs →','我的设计 →')}</a></p>`:''}
    <button type="button" class="button full v35-review-edit" data-action="close-design-review" ${busy?'disabled':''}>← ${tr('Back & keep editing','返回继续编辑（微调）')}</button>
    <div class="v35-a3-secondary-row">
     <button type="button" class="button secondary" data-action="save-local-design" ${busy?'disabled':''}>${tr('Save draft','保存草稿到本地')}</button>
     <a class="button secondary" href="#my-designs">${tr('My designs','我的设计')}</a>
    </div>
    <div class="v35-a3-checkout-bar">${launchPriceCluster({caseMaterial:pass.caseMaterial,lang})}<button type="button" class="button primary" data-action="continue-design-checkout" ${busy?'disabled':''}>${tr('Confirm order','确认下单')} →</button></div>`}
   </section>
  </div>
 </section>`;
}
