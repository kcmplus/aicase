import {aiGroups} from './ai-examples.js';
import {imageTag} from './image-view.js';
import {localized,t} from './simple-i18n.js';
import {esc,icon} from './art.js';
import {AI_AVAILABLE} from './ai-membership.js';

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
 const total=group.looks.length;
 const prevLook=total>1?group.looks[(index-1+total)%total]:null;
 const nextLook=total>2?group.looks[(index+1)%total]:null;
 return `<div class="look-shell">
 <div class="look-panel">
  <header class="look-header">
   <div><h2 id="look-browser-title">AI Studio</h2></div>
   <button type="button" class="look-close" data-look-action="close" aria-label="Close AI Studio" autofocus>${icon('close',20)}</button>
  </header>

  <div class="look-slots">
   <div class="look-slot">
    <div class="look-slot-head"><span>${t('Your photo')} <em>*</em></span><small>${hasPhoto?'1/1':'0/1'}</small></div>
    <button type="button" class="look-upload ${hasPhoto?'is-ready':'is-needed'}" data-ai-action="upload">
     ${hasPhoto?`${imageTag(state.photo,{alt:'',sizes:'96px'})}<span class="look-upload-badge">${t('Change photo')}</span>`:`<span class="look-slot-plus" aria-hidden="true">${icon('upload',20)}</span><span>${t('Upload photo')}</span>`}
    </button>
   </div>
   <div class="look-slot">
    <div class="look-slot-head"><span>${t('Target AI style')}</span><small>1/1</small></div>
    <div class="look-style-slot">
     ${imageTag(look.image,{alt:'',sizes:'72px'})}
     <div class="look-style-meta">
      <strong>${esc(localized(look.style))}</strong>
      <span>${esc(localized(group.example))}</span>
     </div>
    </div>
   </div>
  </div>

  <div class="look-body">
   <h3 class="look-selection-title">${t('Choose a creative category and style')}</h3>
   <div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(localized(g.example))}</button>`).join('')}</div>
   <section class="look-choices" aria-label="Choose your AI look">
    <div class="look-filmstrip">${group.looks.map(({example,style,image})=>`<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(localized(example))}">${imageTag(image,{alt:'',sizes:'(max-width: 760px) 96px, 120px'})}<span>${esc(localized(style))}</span><i aria-hidden="true">${icon('check',12)}</i></button>`).join('')}</div>
    <div class="look-title-row"><div><span class="look-example-label">${esc(localized(group.example))} · ${group.looks.length} <span>AI looks</span></span><h3>${esc(localized(look.style))}</h3></div><div class="look-arrows"><span>${index+1} / ${group.looks.length}</span><button type="button" data-ai-look-step="-1" aria-label="Previous AI look">${icon('back',16)}</button><button type="button" data-ai-look-step="1" aria-label="Next AI look">${icon('arrow',16)}</button></div></div>
   </section>
  </div>

  <footer class="look-dock">
   <button type="button" class="button look-cta" data-ai-action="create" ${AI_AVAILABLE&&hasPhoto?'':'disabled'}>${t('Generate AI effect')} ${icon('arrow',18)}</button>
   ${!AI_AVAILABLE?`<p class="look-disclaimer" role="status">${t('AI generation is currently unavailable.')}</p>`:!hasPhoto?`<p class="look-disclaimer is-needed" role="status">${t('Upload a photo first, then generate.')}</p>`:`<p class="look-disclaimer">${t('Generation starts after confirmation.')}</p>`}
   <div class="v35-preview-links"><button type="button" class="text-button" data-ai-preview="generating">${t('Preview generating')}</button> · <button type="button" class="text-button" data-ai-preview="result">${t('Preview result')}</button></div>
   ${job?'<a class="look-latest" href="#ai">My latest render →</a>':''}
  </footer>
 </div>

 <section class="look-preview" aria-label="Style example preview">
  <div class="look-fan-deck is-single">
   <div class="look-comparison" data-look-view="${mode}" style="--look-reveal:${reveal}%">
    ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 100vw, 480px',loading:'eager'})}
    <div class="look-before">${imageTag(group.original,{alt:`${t('Original photo')} · ${localized(group.example)}`,sizes:'(max-width: 760px) 100vw, 480px',loading:'eager'})}</div>
    <span class="look-card-inset is-hero">${imageTag(group.original,{alt:'',sizes:'64px'})}</span>
    <div class="look-preview-top">
     <div class="look-view-switch" role="group" aria-label="Example view">
      <button type="button" data-look-mode="effect" aria-pressed="${mode==='effect'}">AI effect</button>
      <button type="button" data-look-mode="compare" aria-pressed="${mode==='compare'}">Compare</button>
     </div>
     <button type="button" class="look-enlarge" data-look-action="zoom" aria-label="Enlarge style example" aria-pressed="false">${icon('scan',16)}</button>
    </div>
    <span class="look-before-label">Original</span><span class="look-after-label">Style example</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
    <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="Compare original and AI example" aria-valuetext="${reveal}%" ${mode==='effect'?'hidden':''}>
    <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
   </div>
  </div>
  <div class="look-preview-foot">
   <span class="v35-gen-style-tag">✦ ${esc(localized(look.style))} · ${esc(localized(group.example))}</span>
   <p class="look-preview-note">${mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original'}</p>
  </div>
 </section>
</div>`;
}

export function setLookComparison(root,value){
 const number=Number(value),position=Number.isFinite(number)?Math.max(0,Math.min(100,number)):50;
 root.querySelector('.look-comparison')?.style.setProperty('--look-reveal',position+'%');
 const input=root.querySelector('.look-wipe');if(input){input.value=String(position);input.setAttribute('aria-valuetext',position+'%');}
 return position;
}

export function setLookMode(root,value){
 const mode=value==='effect'?'effect':'compare';
 root.querySelector('.look-comparison').dataset.lookView=mode;
 root.querySelector('.look-wipe').hidden=mode==='effect';
 root.querySelectorAll('[data-look-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lookMode===mode)));
 root.querySelector('.look-preview-note').textContent=t(mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original');
 return mode;
}

export function updateLookImageState(root){
 const board=root?.querySelector('.look-comparison');if(!board)return;
 const images=[board.querySelector(':scope > img'),...(board.dataset.lookView==='compare'?[board.querySelector('.look-before img')]:[])];
 const failed=images.some(img=>img.complete&&!img.naturalWidth),ready=images.every(img=>img.complete&&img.naturalWidth);
 board.dataset.imageState=failed?'failed':ready?'ready':'loading';
 const note=board.querySelector('.look-load-note');note.hidden=ready;note.querySelector('i').hidden=failed;note.querySelector('span').textContent=t(failed?'This preview could not load. Please choose another look.':'Loading preview…');
}

export function aiEmbeddedContent(state,job,ui={}){
 const {groups,group,look,index}=activeLook(state);if(!look)return '';
 const hasPhoto=state.source==='photo'&&Boolean(state.photo),mode=ui.lookMode==='compare'?'compare':'effect',reveal=Math.max(0,Math.min(100,Number.isFinite(ui.lookCompare)?ui.lookCompare:50));
 const total=group.looks.length;
 const prevLook=total>1?group.looks[(index-1+total)%total]:null;
 const nextLook=total>2?group.looks[(index+1)%total]:null;
 return `<div class="look-shell is-embedded">
 <div class="look-panel is-streamlined">
  <div class="look-slots is-stacked">
   <div class="look-slot">
    <div class="look-slot-head"><span>${t('Your photo')} <em>*</em></span><small>${hasPhoto?'1/1':'0/1'}</small></div>
    <button type="button" class="look-upload ${hasPhoto?'is-ready':'is-needed'}" data-ai-action="upload">
     ${hasPhoto?`${imageTag(state.photo,{alt:'',sizes:'96px'})}<span class="look-upload-badge">${t('Change photo')}</span>`:`<span class="look-slot-plus" aria-hidden="true">${icon('upload',20)}</span><span>${t('Upload photo')}</span>`}
    </button>
   </div>
   <div class="look-slot">
    <div class="look-slot-head"><span>${t('Target AI style')}</span><button type="button" class="look-more-styles" data-ai-style-picker="open">${t('More styles')} ›</button></div>
    <div class="look-style-slot">
     ${imageTag(look.image,{alt:'',sizes:'72px'})}
     <div class="look-style-meta">
      <strong>${esc(localized(look.style))}</strong>
      <span>${esc(localized(group.example))} · ${index+1}/${total}</span>
     </div>
    </div>
   </div>
  </div>
  <footer class="look-dock is-embedded-dock">
   <button type="button" class="button look-cta" data-ai-action="create" ${AI_AVAILABLE&&hasPhoto?'':'disabled'}>${t('Generate AI effect')} ${icon('arrow',18)}</button>
   ${!AI_AVAILABLE?`<p class="look-disclaimer" role="status">${t('AI generation is currently unavailable.')}</p>`:`<p class="look-disclaimer">${t('Generation starts after confirmation.')}</p>`}
   <div class="v35-preview-links"><button type="button" class="text-button" data-ai-preview="generating">${t('Preview generating')}</button> · <button type="button" class="text-button" data-ai-preview="result">${t('Preview result')}</button></div>
   ${job?'<a class="look-latest" href="#ai">My latest render →</a>':''}
  </footer>
 </div>

 <section class="look-preview" aria-label="Style example preview">
  <div class="look-fan-deck is-single">
   <div class="look-comparison" data-look-view="${mode}" style="--look-reveal:${reveal}%">
    ${imageTag(look.image,{alt:`${localized(look.style)} · ${localized(look.example)}`,sizes:'(max-width: 760px) 100vw, 480px',loading:'eager'})}
    <div class="look-before">${imageTag(group.original,{alt:`${t('Original photo')} · ${localized(group.example)}`,sizes:'(max-width: 760px) 100vw, 480px',loading:'eager'})}</div>
    <span class="look-card-inset is-hero">${imageTag(group.original,{alt:'',sizes:'64px'})}</span>
    <div class="look-preview-top">
     <div class="look-view-switch" role="group" aria-label="Example view">
      <button type="button" data-look-mode="effect" aria-pressed="${mode==='effect'}">AI effect</button>
      <button type="button" data-look-mode="compare" aria-pressed="${mode==='compare'}">Compare</button>
     </div>
     <button type="button" class="look-enlarge" data-look-action="zoom" aria-label="Enlarge style example" aria-pressed="false">${icon('scan',16)}</button>
    </div>
    <span class="look-before-label">Original</span><span class="look-after-label">Style example</span><span class="look-divider" aria-hidden="true"><span>↔</span></span>
    <input class="look-wipe" type="range" min="0" max="100" value="${reveal}" aria-label="Compare original and AI example" aria-valuetext="${reveal}%" ${mode==='effect'?'hidden':''}>
    <div class="look-load-note" role="status"><i class="studio-spinner" aria-hidden="true"></i><span>Loading preview…</span></div>
   </div>
  </div>
  <div class="look-preview-foot">
   <span class="v35-gen-style-tag">✦ ${esc(localized(look.style))} · ${esc(localized(group.example))}</span>
   <p class="look-preview-note">${mode==='compare'?'Drag across the photo to compare':'Example preview · Select Compare to see the original'}</p>
  </div>
 </section>
</div>`;
}

export function aiStylePickerContent(state){
 const {groups,group,look}=activeLook(state);if(!look)return '';
 return `<div class="v35-dialog-inner"><header class="look-header"><div><h2 id="ai-style-picker-title">${t('Choose a creative category and style')}</h2></div><button type="button" class="look-close" data-ai-style-picker="close" aria-label="Close" autofocus>${icon('close',20)}</button></header>
 <div class="look-subjects" role="group" aria-label="Choose an example photo">${groups.map(g=>`<button type="button" data-ai-group="${esc(g.example.id)}" aria-pressed="${g===group}">${esc(localized(g.example))}</button>`).join('')}</div>
 <div class="look-filmstrip v35-picker-grid">${group.looks.map(({example,style,image})=>`<button type="button" class="look-thumb" data-ai-look-example="${esc(example.id)}" data-ai-look-style="${esc(style.id)}" aria-pressed="${look.example.id===example.id&&look.style.id===style.id}" aria-label="${esc(localized(style))} · ${esc(localized(example))}">${imageTag(image,{alt:'',sizes:'160px'})}<span>${esc(localized(style))}</span><i aria-hidden="true">${icon('check',12)}</i></button>`).join('')}</div></div>`;
}

export function aiEmbeddedJobView(state,job,ui={}){
 if(!job||job.mode!=='live')return '';
 const {groups,group,look}=activeLook(state);
 const styleLabel=localized(look?.style||{name:job.styleName||'AI style'});
 const waiting=['queued','generating'].includes(job.status)||(job.status==='ready'&&!job.resultPhoto);
 const ready=job.status==='ready'&&Boolean(job.resultPhoto)&&!job.imageExpired;
 if(waiting){
  const step1='is-done',step2='is-active';
  return `<div class="look-shell is-embedded is-generating">
   <div class="look-panel is-streamlined">
    <div class="v35-gen-status">
     <span class="v35-gen-pill">✦ ${t(job.status==='queued'?'Queued…':'Generating AI look…')}</span>
     <h2>${t('Bringing your photo to life.')}</h2>
     <ol class="v35-gen-steps">
      <li class="${step1}"><i>✓</i><span>${t('Photo & style received')}</span></li>
      <li class="${step2}"><i></i><span>${t('Crafting your AI artwork…')}</span></li>
      <li><i></i><span>${t('Ready to preview on your case')}</span></li>
     </ol>
     <div class="v35-gen-inputs">
      <div>${imageTag(job.photo,{alt:'',sizes:'48px'})}<span>${t('Your photo')}</span></div>
      <div>${look?imageTag(look.image,{alt:'',sizes:'48px'}):''}<span>${esc(styleLabel)}</span></div>
     </div>
    </div>
    <footer class="look-dock is-embedded-dock">
     ${job.status==='queued'?`<button type="button" class="button v35-btn-outline" data-ai-action="cancel">${t('Cancel & return generation')}</button>`:''}
     ${job.isMockPreview?`<div class="v35-preview-links"><button type="button" class="text-button" data-ai-preview="result">${t('Preview result')} →</button> · <button type="button" class="text-button" data-ai-preview="clear">${t('Exit preview')}</button></div>`:''}
     <p class="look-disclaimer">${t('Your photo is saved. Usually takes a few moments.')}</p>
    </footer>
   </div>
   <section class="look-preview is-generating-stage" aria-label="AI generation progress">
    <div class="v35-gen-visual">
     <div class="v35-gen-card">${imageTag(job.photo,{alt:'',sizes:'260px'})}<span class="v35-gen-beam" aria-hidden="true"></span></div>
     <div class="v35-gen-case-outline" aria-hidden="true"><span class="v35-demo-camera"><i></i><i></i><i></i></span></div>
    </div>
    <span class="v35-gen-style-tag">${esc(styleLabel)}</span>
   </section>
  </div>`;
 }
 if(ready){
  const view=ui.mode||'result';
  return `<div class="look-shell is-embedded is-result" data-ai-view-mode="${esc(view)}">
   <div class="look-panel is-streamlined">
    <div class="v35-res-status">
     <span class="v35-res-pill">✓ ${t('Generation complete')}</span>
     <h2>${t('Your AI artwork is ready.')}</h2>
     <div class="v35-res-summary">
      <div class="v35-res-thumbs">${imageTag(job.photo,{alt:'',sizes:'48px'})}${look?imageTag(look.image,{alt:'',sizes:'48px'}):''}</div>
      <div class="v35-res-meta"><strong>${esc(styleLabel)}</strong><button type="button" class="look-more-styles" data-ai-style-picker="open">${t('More styles')} ›</button></div>
     </div>
    </div>
    <footer class="look-dock is-embedded-dock">
     <button type="button" class="button look-cta" data-ai-action="apply">${t('Use on my case & edit')} ${icon('arrow',18)}</button>
     <div class="v35-res-secondary">
      <button type="button" class="button v35-btn-outline" data-ai-action="retry">${t('Generate again')}</button>
      <button type="button" class="button v35-btn-outline" data-ai-style-picker="open">${t('Change style')}</button>
     </div>
     ${job.isMockPreview?`<div class="v35-preview-links"><button type="button" class="text-button" data-ai-preview="generating">← ${t('Preview generating')}</button> · <button type="button" class="text-button" data-ai-preview="clear">${t('Exit preview')}</button></div>`:''}
     <p class="look-disclaimer">${t('Applies to your case in Custom Design where you can add stickers or text.')}</p>
    </footer>
   </div>
   <section class="look-preview is-result-stage" aria-label="AI result preview">
    <div class="v35-res-tabs" role="tablist">
     <button type="button" role="tab" data-ai-view="result" aria-selected="${view==='result'}">${t('AI result')}</button>
     <button type="button" role="tab" data-ai-view="compare" aria-selected="${view==='compare'}">${t('Compare')}</button>
     <button type="button" role="tab" data-ai-view="case" aria-selected="${view==='case'}">${t('On your case')}</button>
    </div>
    <div class="v35-res-visual">
     ${view==='compare'?`<div class="v35-res-pair"><figure class="v35-stage-polaroid">${imageTag(job.photo,{alt:'',sizes:'140px'})}<figcaption>${t('Original')}</figcaption></figure><span aria-hidden="true">→</span><div class="v35-res-art">${imageTag(job.resultPhoto,{alt:'',sizes:'280px'})}</div></div>`:view==='case'?`<div class="v35-res-case-only"><div class="v35-demo-phone"><span class="v35-demo-camera"><i></i><i></i><i></i></span>${imageTag(job.resultPhoto,{alt:'',sizes:'260px'})}</div></div>`:`<div class="v35-res-pair"><div class="v35-res-art">${imageTag(job.resultPhoto,{alt:'',sizes:'260px'})}<figure class="v35-res-polaroid-mini">${imageTag(job.photo,{alt:'',sizes:'64px'})}<figcaption>${t('Original')}</figcaption></figure></div><div class="v35-demo-phone"><span class="v35-demo-camera"><i></i><i></i><i></i></span>${imageTag(job.resultPhoto,{alt:'',sizes:'200px'})}</div></div>`}
    </div>
   </section>
  </div>`;
 }
 return '';
}
