import {activeLook,lookBrowserContent} from './ai-look-browser.js';
import {AI_GENERATION_CONNECTED,AI_PROVIDER} from './runtime-catalog.js';
import {imageTag} from './image-view.js';
import {credits,refreshMembership,subscriptionLimit,AI_MONTHLY_PRICE,AI_MONTHLY_LIMIT,AI_TRIAL_LIMIT,AI_AVAILABLE} from './ai-membership.js';
import {PRINT_PRICE,launchPriceCluster,money} from './simple-pricing.js';
import {localized,locale,t} from './simple-i18n.js';
import {aiStyles,jobSample} from './ai-core.js';
import {esc,icon,phone} from './art.js';
import {makePersonalDesign} from './simple-personalize.js';
import {generationEstimate,generationProgressState} from './ai-wait.js';
export const trialOffer=()=>AI_AVAILABLE&&AI_TRIAL_LIMIT?`Verify your email to receive ${AI_TRIAL_LIMIT} welcome generation${AI_TRIAL_LIMIT===1?'':'s'}`:'Sign in to use AI Studio';
export const planSummary=()=>AI_AVAILABLE?`${AI_MONTHLY_PRICE}/month · ${AI_MONTHLY_LIMIT} generations`:'AI plan currently unavailable';
const date=value=>new Date(value).toLocaleDateString(locale());
export function stylePanel(state,job,open=false,account,ui={}){
 const {look}=activeLook(state);
 if(!look)return '<section class="ai-studio-card"><div class="ai-studio-body"><h2>AI Studio</h2><p>No style examples are available right now. Please try again later.</p></div></section>';
 return `<div class="ai-look-entry"><button type="button" class="ai-picker-launch" data-look-action="open" aria-haspopup="dialog"><span class="editor-tool-icon" aria-hidden="true">${icon('spark',18)}</span><span>AI Studio</span><small>${esc(localized(look.style))}</small><span aria-hidden="true">${icon('arrow',16)}</span></button><dialog class="look-browser" aria-labelledby="look-browser-title">${lookBrowserContent(state,job,ui)}</dialog></div>`;
}
export function membershipPanel(value){
 const a=refreshMembership(value),c=credits(a),s=a.subscription;
 if(a.server&&!a.authenticated)return '<div class="membership-summary"><strong>Sign in to claim your welcome generations.</strong><p>One gift per verified account. No subscription required.</p><a class="button primary full" href="#account">Sign in with email →</a></div>';
 return `<div class="membership-summary"><strong>${c.trial?`${c.trial} free trial generation${c.trial===1?'':'s'} available.`:c.active?`${c.monthly} of ${subscriptionLimit(s)} monthly generations left`:'More looks. One simple plan.'}</strong><p>${c.trial?'No subscription needed for your free trial. ':''}${c.active?`Monthly allowance resets ${date(s.endsAt)}.`:planSummary()+'.'}</p><a class="text-button" href="#membership">${c.active?'Manage subscription':'View AI plan'} →</a></div>`;
}
export function membershipPage(value){
 const a=refreshMembership(value),c=credits(a),s=a.subscription;
 if(a.server&&!a.authenticated)return `<section class="flow wrap membership-page"><h1>Your first look is on us.</h1>${membershipPanel(a)}</section>`;
 const price=c.active?money(s.priceCents??990):AI_MONTHLY_PRICE,limit=c.active?subscriptionLimit(s):AI_MONTHLY_LIMIT;
 return `<section class="flow wrap membership-page"><a class="back-link" href="#choose">← Back to your design</a><div class="ai-heading"><p class="eyebrow">AI STUDIO · DEMO PLAN</p><h1>A little more imagination.</h1><p>${trialOffer()}. Subscribe when you want more.</p></div>
 <div class="membership-plan"><p class="eyebrow">AI STUDIO MONTHLY</p><h2>${price}<small> / month</small></h2><p class="plan-count">${limit} AI generations every month</p>${membershipPanel(a)}<ul>${AI_TRIAL_LIMIT?`<li>${AI_TRIAL_LIMIT} welcome generation${AI_TRIAL_LIMIT===1?'':'s'} after email verification, separate from your monthly allowance.</li>`:''}<li>Each new AI render uses 1 generation. Cropping and repositioning are free.</li><li>Unused monthly generations do not roll over.</li><li>Failed renders and queue cancellations return your generation.</li><li>Printing is ${PRINT_PRICE} per print, separate from your subscription.</li></ul>
 ${c.active?`<p class="plan-status">${s.renew&&AI_AVAILABLE?'Renews':'Access ends'} ${date(s.endsAt)}. Your remaining generations are available until then.</p>${AI_AVAILABLE?`<p class="field-note">Next renewal: ${planSummary()}.</p>`:''}<button class="button primary full" data-ai-action="${s.renew?'stop-renewal':'resume-renewal'}" ${!s.renew&&!AI_AVAILABLE?'disabled':''}>${s.renew?'Cancel renewal · Demo':'Resume renewal · Demo'}</button>`:AI_AVAILABLE&&a.demoSubscriptionsAvailable!==false?`<form id="ai-subscription-form"><label class="ai-consent"><input name="accepted" type="checkbox" required><span>I agree to ${AI_MONTHLY_PRICE}/month for ${AI_MONTHLY_LIMIT} generations, renewing monthly until cancelled. This is a simulated subscription with no real charge.</span></label><button class="button primary full">Subscribe for ${AI_MONTHLY_PRICE}/month · Demo</button></form>`:'<p>The AI plan is currently unavailable. Please reload and try again later.</p>'}
 <a class="text-button" href="#ai">Return to my render →</a><p class="ai-demo-note">AI images are generated through the store’s configured image service. Billing is simulated with no real charge. Your AI allowance follows your account across devices.</p></div></section>`;
}
const setupErrors=new Set(['credentials','permission','model','quota','credit_balance_exhausted','project_spend_limit_exceeded','organization_spend_limit_exceeded','organization_usage_limit_exceeded']);
function failureCopy(job){
 if(job.payment==='credit_expired')return ['Your credit period has ended.','The original credit period has expired. Your current balance is unchanged.'];
 if(setupErrors.has(job.errorCode))return ['AI generation is unavailable.','AI generation is temporarily unavailable at this store. You can keep designing with your original photo.'];
 if(job.errorCode==='content_policy')return ['Try a different photo.','This photo or style could not be processed. Choose another combination and give it another go.'];
 if(job.errorCode==='network')return ['The image service could not be reached.','The connection timed out or was interrupted. Your photo is saved. Please try again later.'];
 if(['rate_limit','rate_limit_exceeded','slow_down'].includes(job.errorCode))return ['AI generation is busy right now.','The image service could not accept this request. Please wait a little before trying again.'];
 return ['We couldn’t generate your image.','Your photo and chosen style are saved. Try again when you’re ready.'];
}
function renderJourney(status){
 const step=status==='ready'?2:1;
 return `<ol class="studio-journey" aria-label="AI design steps">${['Choose a look','Generate','Make it yours'].map((name,i)=>`<li class="${i<step?'is-done':i===step?'is-current':''}" ${i===step?'aria-current="step"':''}><span>${i<step?icon('check',12):'0'+(i+1)}</span><span>${name}</span></li>`).join('')}</ol>`;
}
function previewFigure(src,label,caption,kind=''){
 return `<figure class="studio-photo ${kind}"><button type="button" class="studio-photo-frame" data-ai-photo="${kind?'after':'original'}" aria-label="${esc(t('Enlarge photo')+' · '+t(label))}">${imageTag(src,{alt:label,sizes:'(max-width: 700px) 44vw, 330px',loading:'eager'})}<span class="studio-image-label">${label}</span><span class="studio-enlarge" aria-hidden="true">⤢</span></button><figcaption>${caption}</figcaption></figure>`;
}
function photoDialog(job,saved){
 const after=job.status==='ready'?job.resultPhoto:['queued','generating'].includes(job.status)?null:saved.result;
 const label=job.status==='ready'?'Your AI image':'Style reference';
 return `<dialog class="studio-photo-dialog" aria-label="${esc(t('Photo preview'))}"><header><div class="studio-dialog-tabs" role="group" aria-label="${esc(t('Preview view'))}"><button type="button" data-ai-photo-tab="original" aria-pressed="true">Your original photo</button>${after?`<button type="button" data-ai-photo-tab="after" aria-pressed="false">${label}</button>`:''}</div><button type="button" class="studio-dialog-close" data-ai-photo-close aria-label="${esc(t('Close preview'))}" autofocus>×</button></header><figure data-ai-photo-pane="original">${imageTag(job.photo,{alt:'Your original photo',loading:'lazy'})}</figure>${after?`<figure data-ai-photo-pane="after" hidden>${imageTag(after,{alt:label,loading:'lazy'})}</figure>`:''}<p>${job.status==='ready'?'Make it yours with a crop, a word, a little detail.':after?'A style reference, not your final result. Your photo makes it unique.':'Your original photo and selected look are saved.'}</p></dialog>`;
}
function previewBoard(job,saved,ui){
 const ready=job.status==='ready'&&Boolean(job.resultPhoto),active=['queued','generating'].includes(job.status),failed=['failed','cancelled'].includes(job.status);
 const mode=ready&&['pair','compare','case'].includes(ui.mode)?ui.mode:'pair';
 const compare=Math.max(0,Math.min(100,Number.isFinite(Number(ui.compare))?Number(ui.compare):50));
 const original=previewFigure(job.photo,'Your original photo','YOUR ORIGINAL PHOTO');
 const expired=job.imageExpired&&!job.resultPhoto;
 const after=expired?`<figure class="studio-photo"><div class="studio-photo-frame"><div class="studio-making-copy" role="status"><strong>Image retention period ended</strong><p>The saved image has expired. You can create a new look from your original photo.</p></div></div><figcaption>IMAGE EXPIRED</figcaption></figure>`:ready?previewFigure(job.resultPhoto,'Your AI image','YOUR AI RESULT','is-result'):active||job.status==='ready'?`<figure class="studio-photo studio-making"><div class="studio-photo-frame"><div class="studio-orbit" aria-hidden="true"><span></span><span></span>${icon('spark',42)}</div><div class="studio-making-copy" role="status"><strong>${active?'A little magic in progress':'Loading your image…'}</strong><p>${active?'Made from your photo. Made just for you.':'Your result is saved.'}</p></div></div><figcaption>${active?'GENERATING YOUR LOOK':'YOUR AI RESULT'}</figcaption></figure>`:previewFigure(saved.result,'Style reference','STYLE REFERENCE','is-reference');
 const caseDesign=ready?makePersonalDesign({source:'photo',photo:job.resultPhoto,effect:'original',intensity:0,zoom:100,x:50,y:50,addedArtwork:[]}):null;
 return `<section class="studio-preview" aria-label="Your image preview"><div class="studio-preview-toolbar"><span>${icon(ready?'check':'image',15)} ${ready?'Made for you':'The inspiration'}</span>${ready?`<div class="studio-view-switch" role="group" aria-label="Preview view">${[['pair','Side by side'],['compare','Compare'],['case','On your case']].map(([value,label])=>`<button type="button" data-ai-view="${value}" aria-pressed="${mode===value}">${label}</button>`).join('')}</div>`:`<span class="studio-preview-hint">${expired?'IMAGE EXPIRED':failed?'Your choices are saved':active?'Creating your look':'Before we create'}</span>`}</div>
  <div class="studio-pair" data-ai-pane="pair" ${mode!=='pair'?'hidden':''}>${original}${after}</div>
  ${ready?`<div class="studio-compare-pane" data-ai-pane="compare" ${mode!=='compare'?'hidden':''}><div class="studio-compare-image" style="--reveal:${compare}%">${imageTag(job.resultPhoto,{alt:'Your AI result',loading:'eager'})}<div class="studio-compare-original">${imageTag(job.photo,{alt:'Your original photo',loading:'eager'})}</div><span class="studio-compare-divider" aria-hidden="true"><span>↔</span></span><span class="studio-compare-before">Original</span><span class="studio-compare-after">AI result</span></div><label class="studio-compare-control" for="ai-compare-range"><span>Drag to compare</span><input id="ai-compare-range" type="range" min="0" max="100" value="${compare}" aria-label="Original photo visibility" aria-valuetext="${compare}%" data-ai-compare></label></div>
  <div class="studio-case-pane" data-ai-pane="case" ${mode!=='case'?'hidden':''}><span class="studio-case-star" aria-hidden="true">✦</span><div class="studio-case-model">${phone(caseDesign,job.model).replace(/aria-label="[^"]*"/,`aria-label="${esc(job.model+' · '+t('Phone case preview'))}"`).replace('alt="你上传的设计照片"',`alt="${esc(t('Your AI image'))}"`)}</div><div class="studio-case-copy"><strong>${esc(job.model)}</strong><span>Made a little more you.</span></div><p class="studio-case-note">Template preview · Print alignment pending confirmation</p></div>`:''}
  <p class="studio-preview-footer">${icon(ready?'check':'shield',14)} <span>${expired?'Your original photo and selected look are saved.':ready?'Make it yours with a crop, a word, a little detail.':active?'You can leave this page. Your image will be waiting here.':failed?'Your original photo and selected look are saved.':'A style reference, not your final result. Your photo makes it unique.'}</span></p>
 </section>`;
}
function generationProgress(job){
 const zh=locale()==='zh-CN';
 const progress=job?.mode==='preview'&&['queued','generating'].includes(job.status)
  ? {value:job.previewProgress??(job.status==='queued'?18:64),phase:job.status==='queued'?'queue':'generate',title:job.status==='queued'?(zh?'正在排队准备':'Waiting for your turn'):(zh?'正在创作专属作品':'Creating your look'),message:zh?'本地预览模式 · 正在模拟 AI 生成进度，即将展示最终效果。':'Local preview · Simulating AI generation before showing your final preview.',estimated:false}
  : generationProgressState(job);
 if(!progress)return '';
 const done=progress.phase==='ready',loading=progress.phase==='load';
 const stageTitle=progress.title==='Waiting for your turn'&&zh?'正在排队准备':progress.title==='Creating your look'&&zh?'正在创作专属作品':progress.title==='Generation complete'&&zh?'生成完成':progress.title;
 return `<section class="studio-generation-meter ${done?'is-complete':''}" data-ai-progress-card aria-labelledby="ai-progress-title">
  <div class="studio-meter-heading"><div><span class="studio-meter-label">${done?(zh?'生成完成':'Generation complete'):(zh?'预计进度':'Estimated progress')}</span><h2 id="ai-progress-title" data-ai-progress-title>${esc(stageTitle)}</h2></div><strong class="studio-meter-number" data-ai-progress-value translate="no">${progress.value}%</strong></div>
  <div class="studio-meter-track" data-ai-progress role="progressbar" aria-label="${esc(t(done?'Generation complete':'Estimated progress'))}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress.value}" aria-valuetext="${esc(t(stageTitle)+' · '+progress.value+'%')}" aria-describedby="ai-progress-note"><span data-ai-progress-fill style="width:${progress.value}%"></span></div>
  <ol class="studio-meter-steps"><li class="is-done">${icon('check',11)} <span>${zh?'已接收原图':'Photo received'}</span></li><li class="${done||loading?'is-done':'is-current'}">${done||loading?icon('check',11):'<i></i>'} <span>${zh?'AI 创作':'Generate'}</span></li><li class="${done?'is-done':loading?'is-current':''}">${done?icon('check',11):'<i></i>'} <span>${zh?'可上壳预览':'Ready for your case'}</span></li></ol>
  <p class="studio-meter-message" data-ai-wait-message role="status" aria-live="polite" aria-atomic="true">${esc(t(progress.message))}</p>
  <p id="ai-progress-note" class="studio-meter-note">${done?(zh?'打印前可先自由预览与微调。':'Preview it before you print.'):`<span>${zh?'预计约几秒钟':generationEstimate}</span> <span>${zh?'进度为实时估算，生成完成后将自动跳转预览。':'Progress is estimated; completion is confirmed when your image arrives.'}</span>`}</p>
 </section>`;
}
function hdWallpaperCard(src){
 const zh=locale()==='zh-CN';
 return `<aside class="v35-hd-wallpaper-card" aria-label="${zh?'配套高清锁屏壁纸':'Matched HD lockscreen wallpaper'}"><div class="v35-hd-wallpaper-phone"><img src="${esc(src)}" alt="${zh?'高清锁屏壁纸预览':'HD lockscreen wallpaper preview'}" loading="lazy"><span class="v35-hd-wallpaper-clock" aria-hidden="true">09:41</span></div><div class="v35-hd-wallpaper-copy"><p class="v35-kicker">${zh?'配套福利 · 高清壁纸':'BONUS · HD WALLPAPER'}</p><h3>${zh?'同步解锁高清锁屏壁纸':'Matched HD Lockscreen Wallpaper'}</h3><p>${zh?'一键导出 9:19.5 高清锁屏构图，与你的专属手机壳凑成一套。':'Export a crisp 9:19.5 HD lockscreen wallpaper that matches your custom case.'}</p><div class="v35-hd-wallpaper-actions"><button type="button" class="button secondary" data-hd-wallpaper-download="${esc(src)}">${zh?'下载高清壁纸':'Download HD Wallpaper'} ↓</button></div></div></aside>`;
}
export function setA3View(root,value){
 const mode=['case','compare'].includes(value)?value:'case';
 root?.querySelectorAll('[data-a3-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.a3View===mode)));
 root?.querySelectorAll('[data-a3-pane]').forEach(pane=>{pane.hidden=pane.dataset.a3Pane!==mode;});
 return mode;
}
const casePreviewAdjusted=(zoom,x,y)=>zoom!==100||x!==50||y!==50;
export function syncA3CasePreview(root,{zoom=100,x=50,y=50}={}){
 const z=Math.max(100,Math.min(180,Number.isFinite(Number(zoom))?Number(zoom):100));
 const px=Math.max(0,Math.min(100,Number.isFinite(Number(x))?Number(x):50));
 const py=Math.max(0,Math.min(100,Number.isFinite(Number(y))?Number(y):50));
 const artEl=root?.querySelector('.studio-case-model .case-art');
 if(artEl){
  artEl.style.transform=`scale(${z/100})`;
  const img=artEl.querySelector('img');
  if(img)img.style.objectPosition=`${px}% ${py}%`;
 }
 for(const [key,val] of [['zoom',z],['x',px],['y',py]]){
  const input=root?.querySelector(`[data-a3-adjust="${key}"]`);
  if(input&&document.activeElement!==input)input.value=String(Math.round(val));
  const out=root?.querySelector(`[data-a3-adjust-out="${key}"]`);
  if(out)out.textContent=`${Math.round(val)}%`;
 }
 const reset=root?.querySelector('[data-a3-adjust-reset]');
 if(reset)reset.hidden=!casePreviewAdjusted(z,px,py);
 return {caseZoom:z,caseX:px,caseY:py};
}
function renderResultDialog(job,saved,busy,ui){
 const ready=job.status==='ready',hasResult=ready&&Boolean(job.resultPhoto),expired=ready&&job.imageExpired&&!hasResult;
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const title=expired?say('Your saved image has expired.','已保存的图片已过期。'):hasResult?say('Your AI creation','你的 AI 创作结果'):ready?say('Loading your image…','正在加载你的作品…'):say('Creating your new look','AI 正在整图创作');
 const disabled=busy?'disabled':'';
 const viewMode=hasResult&&['case','compare'].includes(ui.mode)?ui.mode:'case';
 const compare=Math.max(0,Math.min(100,Number.isFinite(Number(ui.compare))?Number(ui.compare):50));
 const caseZoom=Math.max(100,Math.min(180,Number.isFinite(Number(ui.caseZoom))?Number(ui.caseZoom):100));
 const caseX=Math.max(0,Math.min(100,Number.isFinite(Number(ui.caseX))?Number(ui.caseX):50));
 const caseY=Math.max(0,Math.min(100,Number.isFinite(Number(ui.caseY))?Number(ui.caseY):50));
 let caseDesign=null;
 if(hasResult){try{caseDesign=makePersonalDesign({source:'photo',photo:job.resultPhoto,effect:'original',intensity:0,zoom:caseZoom,x:caseX,y:caseY,addedArtwork:[]});}catch{caseDesign=null;}}
 const leftStage=expired
  ? `<div class="studio-render-expired" role="status"><h2>Image retention period ended</h2><p>The saved image has expired. You can create a new look from your original photo.</p></div>`
  : hasResult
   ? `<div class="v35-a3-stage">
      <div class="v35-a3-pane" data-a3-pane="case">
       <div class="v35-a3-scene-tabs" role="group" aria-label="${say('Preview scene','预览场景')}">
        <button type="button" data-a3-scene="flip" aria-pressed="${viewMode!=='compare'}">${say('✦ 3D Flip','✦ 3D 翻转')}</button>
        <button type="button" data-a3-scene="cafe" aria-pressed="false">${say('☕ Desk Shot','☕ 桌面实拍')}</button>
        <button type="button" data-a3-scene="hand" aria-pressed="false">${say('✋ In Hand','✋ 手持效果')}</button>
        <button type="button" data-a3-scene="compare" aria-pressed="${viewMode==='compare'}">${say('Compare','前后对比')}</button>
       </div>
       <div class="v35-a3-scene-panel" data-a3-scene-pane="flip" ${viewMode==='compare'?'hidden':''}>
        <div class="v35-a3-flip-scene">
         <div class="v35-a3-flip-card" data-a3-flip-card>
          <div class="v35-a3-flip-face v35-a3-flip-front">
           <div class="studio-case-model" title="${say('Drag to adjust · Pinch or scroll to zoom','拖拽调整位置 · 双指或滚轮缩放')}">${caseDesign?phone(caseDesign,job.model).replace(/aria-label="[^"]*"/,`aria-label="${esc(job.model+' · '+t('Phone case preview'))}"`).replace('alt="你上传的设计照片"',`alt="${esc(t('Your AI image'))}"`):imageTag(job.resultPhoto,{alt:'Your AI image',loading:'eager'})}</div>
          </div>
          <div class="v35-a3-flip-face v35-a3-flip-back" aria-hidden="true">
           <div class="v35-a3-lockscreen">
            ${imageTag(job.resultPhoto,{alt:say('Matching lockscreen wallpaper','同款锁屏壁纸'),loading:'eager'})}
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
        <button type="button" class="v35-a3-flip-btn" data-a3-flip-toggle aria-pressed="false" data-label-front="🔄 ${say('Flip to lockscreen wallpaper','翻转看同款锁屏壁纸')}" data-label-back="🔄 ${say('Flip back to phone case','翻转回背面手机壳')}">🔄 ${say('Flip to lockscreen wallpaper','翻转看同款锁屏壁纸')}</button>
        <button type="button" class="v35-a3-reset-link" data-a3-adjust-reset aria-label="${say('Reset case composition','重置构图')}" ${casePreviewAdjusted(caseZoom,caseX,caseY)?'':'hidden'}>${say('Reset','重置')}</button>
       </div>
       <div class="v35-a3-scene-panel" data-a3-scene-pane="cafe" hidden>
        <div class="v35-a3-scene-card v35-a3-scene-cafe">
         <span class="v35-a3-window-shadow" aria-hidden="true"></span>
         <span class="v35-a3-coffee-cup" aria-hidden="true"></span>
         <div class="v35-a3-cafe-phone">
          ${imageTag(job.resultPhoto,{alt:say('Desk shot mockup','桌面实拍效果'),loading:'eager'})}
          <span class="v35-a3-mockup-cam" aria-hidden="true"><i></i><i></i><i></i></span>
         </div>
        </div>
       </div>
       <div class="v35-a3-scene-panel" data-a3-scene-pane="hand" hidden>
        <div class="v35-a3-scene-card v35-a3-scene-hand">
         <div class="v35-a3-hand-wrap">
          <span class="v35-a3-hand-palm" aria-hidden="true"></span>
          <span class="v35-a3-hand-fingers" aria-hidden="true"><i></i><i></i><i></i></span>
          <div class="v35-a3-hand-phone">
           ${imageTag(job.resultPhoto,{alt:say('In-hand mockup','手持比例效果'),loading:'eager'})}
           <span class="v35-a3-mockup-cam" aria-hidden="true"><i></i><i></i><i></i></span>
          </div>
          <span class="v35-a3-hand-thumb" aria-hidden="true"></span>
         </div>
        </div>
       </div>
       <div class="v35-a3-scene-panel" data-a3-scene-pane="compare" ${viewMode!=='compare'?'hidden':''}>
        <div class="studio-compare-image" style="--reveal:${compare}%">${imageTag(job.resultPhoto,{alt:'Your AI result',loading:'eager'})}<div class="studio-compare-original">${imageTag(job.photo,{alt:'Your original photo',loading:'eager'})}</div><span class="studio-compare-divider" aria-hidden="true"><span>↔</span></span><span class="studio-compare-before">${say('Original','原图')}</span><span class="studio-compare-after">${say('AI result','AI 成品')}</span></div>
        <label class="studio-compare-control" for="ai-compare-range"><span>${say('Drag to compare','拖动对比')}</span><input id="ai-compare-range" type="range" min="0" max="100" value="${compare}" aria-label="Original photo visibility" aria-valuetext="${compare}%" data-ai-compare></label>
       </div>
      </div>
     </div>`
   : `<div class="v35-a2-stage">
      <figure class="v35-a2-orig"><button type="button" class="studio-render-image" data-ai-photo="original" aria-label="${esc(t('Enlarge photo'))}">${imageTag(job.photo,{alt:'Your original photo',sizes:'220px',loading:'eager'})}</button><figcaption>${say('Your photo','你的原图')}</figcaption></figure>
      <span class="v35-a2-arrow" aria-hidden="true">→</span>
      <div class="v35-a2-dashed-case"><span class="v35-a2-spinner" aria-hidden="true"></span><strong>${say('Full-image rendering','整图一次出图')}</strong><small>${esc(localized(saved,'styleName'))}</small></div>
     </div>`;
 return `<section class="studio-flow studio-render-flow" data-render-status="${esc(job.status)}"><dialog class="studio-render-dialog" data-layout="horizontal" open aria-labelledby="studio-render-title">
  <header class="studio-render-header"><h2 id="studio-render-title" tabindex="-1" autofocus>${hasResult?say('AI Creation Result','AI 创作结果'):say('AI Studio','AI 工作室')}</h2><a href="#choose" class="studio-render-close" aria-label="${esc(t('Close AI Studio'))}">${icon('close',22)}</a></header>
  <div class="studio-render-body v35-ai-h-body">
   <div class="v35-ai-h-left">${leftStage}</div>
   <div class="v35-ai-h-right">
    ${hasResult
     ? `<div class="v35-a3-status-row"><span class="v35-a3-status-pill">✓ ${say('Generation complete','生成完成')}</span><strong>${say('Your AI creation is ready.','你的 AI 创作结果已生成。')}</strong></div>
     <div class="v35-a3-receipt-card">
      <div class="v35-a3-receipt-thumbs">${imageTag(job.photo,{alt:'',sizes:'48px'})}<span aria-hidden="true">→</span>${imageTag(job.resultPhoto,{alt:'',sizes:'48px'})}</div>
      <div class="v35-a3-receipt-meta"><strong>${esc(localized(saved,'styleName'))}</strong><span>${esc(job.model||'')}</span></div>
           </div>
     <div class="studio-render-actions v35-a3-actions">
      <button type="button" class="v35-a3-customize-btn" data-ai-action="apply" ${disabled}>${busy&&ui.busyAction==='apply'?say('Opening editor…','正在进入编辑…'):say('Customize in Editor (Crop · Frame · Stickers · Text)','进入二次编辑（裁剪 / 相框 / 贴纸 / 加字）')}</button>
      <p class="v35-a3-trust">${say('Final product matches the preview','成品与预览一致')} · 🎁 ${say('Share to unlock matching HD wallpaper','分享解锁同款高清壁纸')}</p>
     </div>
     <div class="v35-a3-checkout-bar">${launchPriceCluster({caseMaterial:job.caseMaterial,lang:locale()})}<button type="button" class="button primary full studio-render-order" data-ai-action="apply-and-review" ${disabled}>${busy&&ui.busyAction==='apply-and-review'?say('Opening review…','正在打开确认页…'):say('Confirm order','确认下单')} ${icon('arrow',18)}</button></div><div class="v35-a3-text-links"><button type="button" class="text-button" data-ai-action="retry" ${disabled}>${say('Generate again','重新生成')}</button><span aria-hidden="true">·</span><button type="button" class="text-button" data-ai-action="change-style" ${disabled}>${say('Change style','换个风格')}</button><span aria-hidden="true">·</span><button type="button" class="text-button" data-ai-action="replace-photo" ${disabled}>${say('Replace photo','更换原图')}</button></div>`
     : `<p class="v35-kicker">${say('✦ AI STUDIO','✦ AI 创作中')}</p>
     <h1>${title}</h1>
     <p class="studio-render-style">${esc(localized(saved))} / ${esc(localized(saved,'styleName'))}</p>
     ${job.model?`<p class="v35-a3-readonly-model">${say('Model','当前机型')}: <strong>${esc(job.model)}</strong></p>`:''}
     ${!expired?generationProgress(job):''}
     ${expired?`<button type="button" class="button studio-render-apply" data-ai-action="retry" ${disabled}>Create a new look</button>`:job.status==='queued'?`<button type="button" class="text-button studio-render-cancel" data-ai-action="cancel" ${disabled}>Cancel & return generation</button>`:ready?`<button type="button" class="text-button" data-ai-action="refresh" ${disabled}>Reload my image</button>`:''}`}
    ${ui.error?`<p class="studio-inline-error" role="alert">${esc(ui.error)}</p>`:''}
   </div>
  </div></dialog>${photoDialog(job,saved)}</section>`;
}

export function aiPhonePicker(job,busy,models=[],status='ready'){
 const zh=locale()==='zh-CN';
 if(job.status!=='awaiting_confirmation'||job.remoteId||job.submissionAttempted)return '';
 const available=status==='ready'&&models.length>0;
 return `<div class="studio-phone-picker"><label for="ai-phone-model">${zh?'更改手机机型':'Change phone model'}</label><button type="button" id="ai-phone-model" data-action="ai-choose-phone" aria-haspopup="dialog" ${busy?'disabled':''}>${esc(job.model|| (zh?'选择手机机型':'Choose phone model'))} <span aria-hidden="true">⌄</span></button>${!available?`<p role="status">${zh?'暂时没有可选择的机型，请刷新后重试。':'Phone models are unavailable. Refresh to try again.'}</p><button type="button" class="text-button" data-action="refresh-models" ${busy?'disabled':''}>${zh?'刷新机型':'Refresh phone models'}</button>`:''}</div>`;
}

export function aiPage(job,account,busy=false,ui={}){
 if(!job)return `<section class="empty wrap"><p class="eyebrow">AI STUDIO</p><h1>Your photo. A new look.</h1><p>Choose a photo and style, preview the result, then order your print.</p><a class="button primary" href="#choose?source=photo&studio=1">Choose a photo ${icon('arrow',18)}</a><p><a href="#membership">AI Studio · ${planSummary()}</a></p></section>`;
 const saved=jobSample(job),styleName=localized(saved,'styleName'),a=refreshMembership(account),c=credits(a);
 if(job.mode!=='live'&&job.mode!=='preview')return `<section class="flow wrap ai-flow"><a class="back-link" href="#choose?source=photo&studio=1">← Back to your design</a><div class="ai-heading"><p class="eyebrow">AI STUDIO</p><h1>Bring your own photo to life.</h1><p>This saved preview is an old demo sample. Generate a new image from your photo.</p></div><div class="ai-order-card"><div class="ai-upload-receipt">${imageTag(job.photo,{alt:'Your submitted photo',sizes:'100px'})}<h2>${esc(styleName)}</h2></div>${membershipPanel(a)}<button class="button primary full" data-ai-action="retry" ${busy?'disabled':''}>Generate from my photo</button><a class="text-button" href="#choose?source=photo&studio=1">Edit photo or choose another style</a></div></section>`;
 const pending=job.status==='awaiting_confirmation',active=['queued','generating'].includes(job.status),ready=job.status==='ready',failed=job.status==='failed',cancelled=job.status==='cancelled';
 const [failureTitle,failureDescription]=failureCopy(job),buttonDisabled=busy?'disabled':'';
 const expired=ready&&job.imageExpired&&!job.resultPhoto;
 if(active||ready)return renderResultDialog(job,saved,busy,ui);
 const title=expired?'Your saved image has expired.':pending?'A new look. Still you.':active?'Something yours is taking shape.':ready?'Oh, that’s so you.':cancelled?'Your original. Your call.':failureTitle;
 const subtitle=expired?'Your original photo is still here. Create a new look whenever you’re ready.':pending?'Your favorite photo, reimagined for your everyday case.':active?'Good things take a moment. We’ll keep your place.':ready?'A little imagination. A case that’s all your own.':cancelled?'Your photo is still here. Pick up whenever you like.':failureDescription;
 const credit=job.payment==='credit_expired'?'Credit period ended':job.payment==='credit_restored'?'Generation returned':active?'1 generation reserved':ready?'1 generation used':cancelled?'No generation used':c.trial?'Free trial included':'1 generation';
 return `<section class="flow wrap studio-flow" data-render-status="${esc(job.status)}"><div class="studio-topline"><a class="back-link" href="#choose?source=photo&studio=1">${icon('back',16)} Back to your design</a>${renderJourney(job.status)}</div>
  <header class="studio-heading"><p class="eyebrow">A LITTLE MORE YOU · AI STUDIO</p><h1>${title}</h1><p>${subtitle}</p></header>
  ${generationProgress(job)}<div class="studio-workspace">${previewBoard(job,saved,ui)}<aside class="studio-receipt" aria-label="Your AI look"><div class="studio-receipt-heading"><div><p class="eyebrow">YOUR CHOSEN LOOK</p><h2>${esc(styleName)}</h2></div><span class="studio-style-icon" aria-hidden="true">${icon('spark',25)}</span></div><p class="studio-model">${icon('phone',14)} ${esc(job.model)}<span>Personalized with your photo</span></p>${aiPhonePicker(job,busy,ui.phoneModels,ui.stockCatalogStatus)}
   ${failed?`<div class="studio-recovery is-failure" role="alert"><span class="studio-recovery-symbol" aria-hidden="true">${icon('clock',21)}</span><div><span class="studio-failure-label">No image was generated</span><h3>${failureTitle}</h3><p>${failureDescription}</p></div></div>`:''}
   <div class="studio-credit ${failed||cancelled?'is-restored':''}"><span>${icon(job.payment==='credit_restored'?'check':'spark',16)} ${credit}</span>${pending?`<strong>${c.trial?'Free':'1 credit'}</strong>`:job.payment==='credit_restored'?'<strong>No credit used</strong>':''}</div>
   ${pending?`<div class="studio-next"><h3>Ready to make it yours?</h3><p>We’ll create one original image in this style. You can crop and adjust it before printing.</p></div>${a.server&&!a.authenticated?'<div class="studio-controls"><a class="button primary full" href="#account">Sign in with email →</a><p>Sign in to claim your welcome generations.</p></div>':AI_GENERATION_CONNECTED&&AI_AVAILABLE&&(c.trial||c.monthly)?`<div class="studio-controls"><form id="ai-credit-form"><label class="studio-consent"><input type="checkbox" name="accepted" required ${ui.accepted?'checked':''} ${buttonDisabled}><span><strong>${c.trial?'Use my free generation':'Use 1 of my generations'}</strong><small>${AI_PROVIDER==='ai778'?'Your photo will be sent to 七七八 AI (ai778.cc) to create your image.':'Your photo will be sent to OpenAI to create your image.'}</small></span></label>${ui.error?`<p class="studio-inline-error" role="alert">${esc(ui.error)}</p>`:''}<div class="studio-action-bar"><button class="button studio-primary full" ${buttonDisabled}>${busy?'<i class="studio-spinner"></i> Starting your render…':`Generate my look ${icon('spark',18)}`}</button><span>One generation. No printing charge yet.</span></div></form><button type="button" class="text-button studio-quiet" data-ai-action="cancel" ${buttonDisabled}>Keep my original for now</button></div>`:`<div class="studio-callout"><strong>${!AI_GENERATION_CONNECTED?'AI is taking a break.':'Ready for more looks?'}</strong><p>${!AI_GENERATION_CONNECTED?'AI generation is temporarily unavailable at this store. You can keep designing with your original photo.':c.active?`You’ve used all ${subscriptionLimit(a.subscription)} monthly generations. Your allowance resets on ${date(a.subscription.endsAt)}.`:`Subscribe for ${AI_MONTHLY_LIMIT} generations per month.`}</p></div><div class="studio-controls"><a class="button studio-secondary full" href="${AI_GENERATION_CONNECTED?'#membership':'#choose'}">${AI_GENERATION_CONNECTED?'View AI plan':'Back to editing'}</a><button type="button" class="text-button studio-quiet" data-ai-action="cancel" ${buttonDisabled}>Keep my original for now</button></div>`}`:''}
   ${active?`<div class="studio-controls"><div class="studio-action-bar"><a class="button studio-primary full" href="#choose">Keep designing ${icon('arrow',18)}</a><span>We’ll save your result here.</span></div>${job.status==='queued'?`<button type="button" class="text-button studio-quiet" data-ai-action="cancel" ${buttonDisabled}>Cancel & return generation</button>`:''}</div>`:''}
   ${expired?'<div class="studio-next"><h3>Ready for another look?</h3><p>Your previous generation is still recorded. A new image uses a new generation.</p><a class="button studio-primary full" href="#choose?source=photo&studio=1">Create a new look</a></div>':''}
   ${ready&&!expired?`<div class="studio-next"><h3>Your next everyday favorite.</h3><p>Try it on your case, compare it with your original, then make the final touches.</p></div><div class="studio-controls"><div class="studio-action-bar">${job.resultPhoto?`<button type="button" class="button studio-primary full" data-ai-action="apply" ${buttonDisabled}>${busy&&ui.busyAction==='apply'?'<i class="studio-spinner"></i> Applying your look…':'Use this look on my case '+icon('arrow',18)}</button>`:`<button type="button" class="button studio-primary full" data-ai-action="refresh" ${buttonDisabled}>Reload my image</button>`}<span>Crop and position changes are free.</span>${job.imageExpired?'<p class="studio-saved-note">The server copy has expired. Your saved copy on this device is still available.</p>':job.imageExpiresAt?`<p class="studio-saved-note">Server image available until ${esc(new Date(job.imageExpiresAt).toLocaleDateString())}. Keep a copy before it expires.</p>`:''}</div><a class="text-button studio-quiet" href="#choose?source=photo&studio=1">Explore another look</a></div>`:''}
   ${failed||cancelled?`${cancelled?`<div class="studio-recovery"><span class="studio-recovery-symbol" aria-hidden="true">${icon('image',21)}</span><div><h3>Nothing lost. No rush.</h3><p>${job.payment==='credit_expired'?'The original credit period has expired. Your current balance is unchanged.':job.payment==='credit_restored'?'Your generation has been returned.':'No new generation was used.'} <span>Keep your original, or come back for a fresh look.</span></p></div></div>`:'<p class="studio-saved-note">Your original photo and selected look are saved.</p>'}<div class="studio-controls studio-recovery-controls"><div class="studio-action-bar"><a class="button studio-primary full" href="#choose">Back to editing ${icon('arrow',18)}</a><button type="button" class="button studio-secondary full" data-ai-action="retry" ${buttonDisabled}>${busy?'Just a moment…':setupErrors.has(job.errorCode)?'Try again later':'Try again'}</button></div></div>`:''}
   ${ui.error&&!pending?`<p class="studio-inline-error" role="alert">${esc(ui.error)}</p>`:''}
   <div class="studio-receipt-footer"><a href="#membership">${c.trial?`${c.trial} free trial generation${c.trial===1?'':'s'} available.`:c.active?`${c.monthly} of ${subscriptionLimit(a.subscription)} monthly generations left`:'View AI plan'} ${icon('arrow',12)}</a><p>Printing is separate. Preview first, decide later.</p><span class="studio-render-id">Render ${esc(job.id.slice(0,15).toUpperCase())}</span></div>
  </aside></div><p class="studio-bottom-note">${icon('shield',14)} Your photo. Your choice. Nothing prints until you confirm.</p>${photoDialog(job,saved)}
 </section>`;
}
