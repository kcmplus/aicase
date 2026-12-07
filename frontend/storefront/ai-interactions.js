import {generationProgressState} from './ai-wait.js';
import {t} from './simple-i18n.js';

// Update just the preview: changing views and dragging never recreates the image or job.
export function setAIView(root,value){
 const mode=['pair','compare','case'].includes(value)?value:'pair';
 root.querySelectorAll('[data-ai-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.aiView===mode)));
 root.querySelectorAll('[data-ai-pane]').forEach(pane=>{pane.hidden=pane.dataset.aiPane!==mode;});
 return mode;
}
export function setAIComparison(root,value){
 const number=Number(value),position=Number.isFinite(number)?Math.max(0,Math.min(100,number)):50;
 root.querySelector('.studio-compare-image')?.style.setProperty('--reveal',position+'%');
 const input=root.querySelector('[data-ai-compare]');
 if(input){input.value=String(position);input.setAttribute('aria-valuetext',position+'%');}
 return position;
}

// Keep space for the actual dock height, including translated copy and large text.
export function mountAIStudio(root,job,ui={}){
 const flow=root.querySelector('.studio-flow'),dock=flow?.querySelector('.studio-controls');
 if(!flow)return ()=>{};
 const dialog=flow.querySelector('.studio-photo-dialog'),resultDialog=flow.querySelector('.studio-render-dialog');
 if(resultDialog&&resultDialog.dataset.layout!=='horizontal'&&!resultDialog.open)resultDialog.showModal();
 const measure=()=>flow.style.setProperty('--studio-dock-height',`${dock?.getBoundingClientRect().height||0}px`);
 const observer=new ResizeObserver(measure);
 if(dock)observer.observe(dock);
 measure();
 const waitMessage=flow.querySelector('[data-ai-wait-message]');
 const meter=flow.querySelector('[data-ai-progress]'),fill=flow.querySelector('[data-ai-progress-fill]'),value=flow.querySelector('[data-ai-progress-value]'),title=flow.querySelector('[data-ai-progress-title]'),card=flow.querySelector('[data-ai-progress-card]');
 const updateWait=()=>{
  const progress=generationProgressState(job);if(!progress||!meter)return;
  const reconnecting=ui.reconnecting&&progress.estimated;
  const percent=reconnecting?Number(meter.getAttribute('aria-valuenow')):Math.max(Number(meter.getAttribute('aria-valuenow')),progress.value);
  const label=t(reconnecting?'Reconnecting…':progress.title);
  const message=t(reconnecting?'We’re checking your connection. Your request is saved; no need to submit again.':progress.message);
  card.classList.toggle('is-reconnecting',Boolean(reconnecting));
  if(title.textContent!==label)title.textContent=label;
  if(value.textContent!==percent+'%')value.textContent=percent+'%';
  fill.style.width=percent+'%';meter.setAttribute('aria-valuenow',String(percent));meter.setAttribute('aria-valuetext',label+' · '+percent+'%');
  if(waitMessage.textContent!==message)waitMessage.textContent=message;
 };
 let waitTimer;
 if(meter&&generationProgressState(job)){
  updateWait();
  if(generationProgressState(job).estimated)waitTimer=setInterval(updateWait,500);
 }
 const selectPhoto=value=>{
  const tab=value==='after'&&dialog.querySelector('[data-ai-photo-pane="after"]')?'after':'original';
  dialog.querySelectorAll('[data-ai-photo-tab]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.aiPhotoTab===tab)));
  dialog.querySelectorAll('[data-ai-photo-pane]').forEach(pane=>{pane.hidden=pane.dataset.aiPhotoPane!==tab;});
 };
 const click=event=>{
  const sceneBtn=event.target.closest('[data-a3-scene]');
  if(sceneBtn){
   const scene=sceneBtn.dataset.a3Scene||'flip';
   const wasActive=sceneBtn.getAttribute('aria-pressed')==='true';
   flow.querySelectorAll('[data-a3-scene]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.a3Scene===scene)));
   flow.querySelectorAll('[data-a3-scene-pane]').forEach(pane=>{pane.hidden=pane.dataset.a3ScenePane!==scene;});
   if(scene==='flip'&&wasActive){
    const flipBtn=flow.querySelector('[data-a3-flip-toggle]');
    if(flipBtn)flipBtn.click();
   }
   return;
  }
  const flipTrigger=event.target.closest('[data-a3-flip-toggle],[data-a3-flip-card]');
  if(flipTrigger){
   const card=flow.querySelector('[data-a3-flip-card]');
   const flipBtn=flow.querySelector('[data-a3-flip-toggle]');
   if(card){
    const flipped=card.classList.toggle('is-flipped');
    if(flipBtn){
     flipBtn.setAttribute('aria-pressed',String(flipped));
     flipBtn.textContent=flipped?(flipBtn.dataset.labelBack||flipBtn.textContent):(flipBtn.dataset.labelFront||flipBtn.textContent);
    }
    card.querySelector('.v35-a3-flip-front')?.setAttribute('aria-hidden',String(flipped));
    card.querySelector('.v35-a3-flip-back')?.setAttribute('aria-hidden',String(!flipped));
   }
   return;
  }
  const trigger=event.target.closest('[data-ai-photo]');
  if(trigger&&dialog){selectPhoto(trigger.dataset.aiPhoto);if(!dialog.open)dialog.showModal();return;}
  const tab=event.target.closest('[data-ai-photo-tab]');
  if(tab&&dialog){selectPhoto(tab.dataset.aiPhotoTab);return;}
  if(event.target.closest('[data-ai-photo-close]'))dialog?.close();
  if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}
 };
 flow.addEventListener('click',click);
 return ()=>{clearInterval(waitTimer);observer.disconnect();flow.removeEventListener('click',click);if(dialog?.open)dialog.close();if(resultDialog?.open&&resultDialog.dataset.layout!=='horizontal')resultDialog.close();};
}
