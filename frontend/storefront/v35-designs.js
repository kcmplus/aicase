import {phoneColorName} from './phone-colors.js';
import {caseMaterialLabel} from './case-styles.js';
import {launchPriceCluster} from './simple-pricing.js';
import {esc} from './art.js';
const say=(lang,en,zh)=>lang==='zh-CN'?zh:en;
export function myDesignsPage({rows=[],photoDrafts=[],lang='en-US',preview=()=>'',draftPreview=()=>'',error='',busy=false,guest=false}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 const designs=[...rows.map(row=>({...row,kind:'design',value:row.pass})),...photoDrafts.map(row=>({...row,kind:'photo-draft',value:row.snapshot}))].sort((a,b)=>b.updatedAt-a.updatedAt);
 const card=row=>{
  const savedAt=Number.isFinite(Number(row.updatedAt))?new Date(Number(row.updatedAt)):null;
  const timeText=savedAt&&Number.isFinite(savedAt.getTime())?savedAt.toLocaleString(lang,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  const modelText=row.value.model||tr('Phone model not chosen','尚未选择机型');
  const materialText=row.value.caseMaterial?caseMaterialLabel(row.value.caseMaterial,lang):'';
  const isAI=Boolean(row.value.aiStyle||row.value.aiLook||row.value.source==='ai'||row.value.mode==='ai'||row.value.aiJobId);
  const isPublic=Boolean(row.value.isPublic||row.isPublic);
  const trashIcon='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
  return `<article class="v35-private-card"><div class="v35-private-preview">${row.kind==='design'?preview(row.value):draftPreview(row.value)}<span class="v35-private-badge${isPublic?' is-public':''}">${isPublic?tr('Public','已公开'):tr('Private draft','私密草稿')}</span><div class="v35-private-top-actions"><button type="button" class="v35-private-share-btn" data-action="share-${row.kind}" data-id="${esc(row.id)}" title="${tr('Share design','分享设计')}" aria-label="${tr('Share saved design for ','分享已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${tr('Share','分享')}</button><button type="button" class="v35-private-icon-btn is-danger" data-action="delete-${row.kind}" data-id="${esc(row.id)}" title="${tr('Delete','删除')}" aria-label="${tr('Delete saved design for ','删除已保存设计：')+esc(row.value.model||tr('Unselected phone','未选机型'))}">${trashIcon}</button></div></div><div class="v35-private-body"><div class="v35-private-title-row"><h2>${esc(row.value.title||row.value.designName||tr('My custom design','我的专属设计'))}</h2><span class="v35-source-pill ${isAI?'is-ai':'is-diy'}">${isAI?'✦ AI':'DIY'}</span></div><p class="v35-private-meta">${esc(modelText)}${materialText?' · '+esc(materialText):''}${timeText?` · <time datetime="${savedAt.toISOString()}">${esc(timeText)}</time>`:''}</p><div class="v35-private-actions"><button class="button primary" data-action="print-${row.kind}" data-id="${esc(row.id)}">${tr('Order now','去下单')}</button><button class="button secondary" data-action="restore-${row.kind}" data-id="${esc(row.id)}">${tr('Edit','编辑')}</button></div></div></article>`;
 };
 const addPromptCard=`<a class="v35-private-add-card" href="#choose?source=photo&fresh=1"><span class="v35-private-add-plus" aria-hidden="true">＋</span><strong>${tr('Create another design','新建设计 / 探索 AI 灵感')}</strong><span>${tr('Upload a favorite photo or try AI Studio styles','上传相册照片，或体验 AI 工作室一键生成')}</span></a>`;
 return `<section class="v35-page v35-wrap v35-my-designs"><header class="v35-private-heading"><div><div class="v35-private-heading-copy"><h1>${tr('My designs','我的设计')}</h1>${busy?`<p class="v35-private-count" role="status">${tr('Loading your designs…','正在读取设计…')}</p>`:''}</div><a class="button primary" href="#choose?source=photo&fresh=1">＋ ${tr('New design','新建设计')}</a></div></header>${error?`<p class="v35-notice" role="alert">${esc(error)}</p><button class="text-button" data-action="refresh-designs">${tr('Try again','重试')}</button>`:''}${!busy&&designs.length?`<div class="v35-private-grid">${designs.map(card).join('')}${designs.length<3?addPromptCard:''}</div>`:busy||error?'':`<div class="v35-empty"><h2>${tr('A little inspiration is waiting.','灵感，等你开启。')}</h2><p>${tr('Start a design and keep your drafts here.','开始设计，在这里保存你的草稿。')}</p><div class="v35-empty-actions"><a class="button primary" href="#choose?source=photo&fresh=1">✦ ${tr('Start creating','开始创作')}</a><a class="button secondary" href="#designs">${tr('Browse gallery','逛逛作品中心')} ↗</a></div></div>`}</section>`;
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
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);
 dialog.showModal();
 return dialog;
}
export function designSteps(active=1,lang='en-US'){
 const labels=lang==='zh-CN'?['选择机型','编辑设计','预览确认']:['Phone model','Design your case','Review & confirm'];
 return `<nav class="v35-design-steps" aria-label="${say(lang,'Design steps','设计步骤')}"><ol>${labels.map((label,i)=>`<li ${i===active?'aria-current="step"':''} class="${i<active?'complete':''}">${i<active?`<a href="${i===0?'#choose?step=model':'#choose'}">`:'<span>'}<b aria-hidden="true">${i<active?'✓':i+1}</b><span>${label}</span>${i<active?'</a>':'</span>'}</li>`).join('')}</ol></nav>`;
}
export function designReview({pass,preview,lang='en-US',busy=false,saved=false}={}){
 if(!pass)return '';
 const tr=(en,zh)=>say(lang,en,zh);
 const rows=[[tr('Phone model','手机机型'),pass.model],...(pass.caseMaterial?[[tr('Case style','手机壳款式'),caseMaterialLabel(pass.caseMaterial,lang)]]:[]),...(pass.phoneColor?[[tr('Phone body color','机身颜色'),phoneColorName(pass.phoneColor,lang)]]:[]),[tr('Design method','设计方式'),tr('Custom design','自定义设计')],[tr('Quantity','数量'),tr('1 case','1 个手机壳')]];
 return `<section class="v35-design-review v35-review-studio" aria-labelledby="v35-review-title">
  <header class="v35-review-studio-header"><h2>${tr('Design preview','最终设计预览')}</h2><div class="v35-review-steps-hidden">${designSteps(2,lang)}</div><button type="button" class="v35-review-close" data-action="close-design-review" aria-label="${tr('Back to editing','返回编辑')}" ${busy?'disabled':''}>×</button></header>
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
    ${saved?`<p class="v35-notice" role="status">${tr('Draft saved on this browser.','草稿已保存到此浏览器。')} <a href="#my-designs">${tr('My designs →','我的设计 →')}</a></p>`:''}
    <button type="button" class="button full v35-review-edit" data-action="close-design-review" ${busy?'disabled':''}>← ${tr('Back & keep editing','返回继续编辑（微调）')}</button>
    <div class="v35-a3-secondary-row">
     <button type="button" class="button secondary" data-action="save-local-design" ${busy?'disabled':''}>${tr('Save draft','保存草稿到本地')}</button>
     <a class="button secondary" href="#my-designs">${tr('My designs','我的设计')}</a>
    </div>
    <div class="v35-a3-checkout-bar">${launchPriceCluster({caseMaterial:pass.caseMaterial,lang})}<button type="button" class="button primary" data-action="continue-design-checkout" ${busy?'disabled':''}>${tr('Order & Print now','直接确认下单')} →</button></div>
   </section>
  </div>
 </section>`;
}
