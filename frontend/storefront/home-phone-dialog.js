import {openPhoneModelDialog} from './phone-model-dialog.js';
import {esc,phone} from './art.js';
import {phoneBrand} from './phone-catalog.js';
import {caseStylePicker,defaultCaseMaterial} from './case-styles.js';
import {caseMaterialPricing} from './simple-pricing.js';
import {reconcilePhoneColor,phoneColorName} from './phone-colors.js';

// Choices stay local until confirmation. This dialog never creates an order or AI job.
export function openHomePhoneDialog({root,initial={},catalog,refresh,lang='en-US',scoped=false,confirmLabel='',onConfirm}){
 const say=(en,zh)=>lang==='zh-CN'?zh:en;
 const DEFAULT_PREVIEW_COLORS=[
  {code:'natural-titanium',name:'原色钛金属 / Natural Titanium',rgb:{r:184,g:179,b:170},isDefault:true,previewMode:'rgb',resource:null},
  {code:'desert-titanium',name:'沙漠色钛金属 / Desert Titanium',rgb:{r:202,g:180,b:154},isDefault:false,previewMode:'rgb',resource:null},
  {code:'black-titanium',name:'黑色钛金属 / Black Titanium',rgb:{r:44,g:45,b:48},isDefault:false,previewMode:'rgb',resource:null},
  {code:'white-titanium',name:'白色钛金属 / White Titanium',rgb:{r:241,g:239,b:234},isDefault:false,previewMode:'rgb',resource:null},
  {code:'deep-teal',name:'深青色 / Deep Teal',rgb:{r:70,g:136,b:138},isDefault:false,previewMode:'rgb',resource:null},
  {code:'rose-pink',name:'樱花粉 / Rose Pink',rgb:{r:227,g:163,b:186},isDefault:false,previewMode:'rgb',resource:null}
 ];
 const opener=document.activeElement,dialog=document.createElement('dialog');
 dialog.className='v35-home-phone';dialog.setAttribute('aria-labelledby','home-phone-title');
 let draft={model:initial.model||'',caseMaterial:initial.caseMaterial||'standard',phoneColor:initial.phoneColor||null};
 let previewColor=null;
 let brand=catalog().selection(draft.model||catalog().models[0])?.brand||phoneBrand(draft.model||catalog().models[0]),closed=false,refreshing=false,closeModels=()=>{};
 function selection(){
  const {models,status,selection}=catalog();
  if(status!=='ready'||!models.includes(draft.model))return null;
  return selection(draft.model,draft.caseMaterial);
 }
 function draw(focus){
  const {models,status,selection:lookup}=catalog(),brands=[...new Set(models.map(model=>lookup(model)?.brand||phoneBrand(model)))];
  if(!brands.includes(brand))brand=brands[0]||'';
  const record=models.includes(draft.model)?lookup(draft.model):null;
  if(status==='ready'&&!lookup(draft.model,draft.caseMaterial))draft.caseMaterial=defaultCaseMaterial(record);
  const choice=selection(),apiColors=choice?.colors||[];
  draft.phoneColor=reconcilePhoneColor(draft.phoneColor,apiColors).color;
  const useApiColors=apiColors.length>0;
  const displayColors=choice?(useApiColors?apiColors:DEFAULT_PREVIEW_COLORS):[];
  if(useApiColors)previewColor=null;
  else if(choice&&!DEFAULT_PREVIEW_COLORS.some(c=>c.code===previewColor?.code))previewColor=DEFAULT_PREVIEW_COLORS[0];
  else if(!choice)previewColor=null;
  const activeColor=useApiColors?draft.phoneColor:previewColor;
  const ready=Boolean(choice)&&!refreshing;
  const brandModels=models.filter(m=>(lookup(m)?.brand||phoneBrand(m))===brand);
  const previewModel=draft.model||models[0]||'';
  const previewBg=activeColor&&!activeColor.resource?`rgb(${activeColor.rgb.r},${activeColor.rgb.g},${activeColor.rgb.b})`:'#ffffff';
  const previewSvg=typeof phone==='function'&&previewModel?phone({art:'solid',background:previewBg,phoneTemplateId:choice?.templateId,phoneColor:activeColor},previewModel):'';
  const materialText=choice?(draft.caseMaterial==='magnetic'?say('Magnetic','磁吸款'):say('Standard','普通款')):'';
  const footerPricing=choice&&typeof caseMaterialPricing==='function'?caseMaterialPricing({caseMaterial:draft.caseMaterial}):null;
  const footerPrice=footerPricing?.available?footerPricing.effectivePrice:'';
  const colorText=activeColor?phoneColorName(activeColor,lang):'';
  const specLine=[draft.model||say('Select a model','请选择机型'),materialText,colorText].filter(Boolean).join(' · ');
  const footerSummary=!draft.model?say('Choose a model','请选择机型'):!choice?say('Choose case style','请选择款式'):[draft.model,materialText,footerPrice].filter(Boolean).join(' · ');
  const inlineReady=status==='ready'&&brands.length>0;
  dialog.innerHTML=`<header><h2 id="home-phone-title">${say('Choose phone model & finish','选择手机机型与款式')}</h2><button type="button" data-home-close aria-label="${say('Close','关闭')}">×</button></header>
  <div class="v35-home-phone-body v35-home-phone-split">
   <aside class="v35-home-phone-preview" aria-label="${say('Phone back preview','手机背面预览')}">
    <div class="v35-home-phone-stage">${previewSvg||`<div class="v35-home-phone-placeholder">${esc(previewModel||'POPOMO')}</div>`}</div>
    <p class="v35-home-phone-spec">${esc(specLine)}</p>
   </aside>
   <div class="v35-home-phone-form">
    <div class="v35-home-step">
     <p class="v35-home-step-label">1. ${say('Phone model','选择手机机型')}</p>
     <button type="button" class="v35-phone-selects${inlineReady?' sr-only':''}" id="home-phone-model" data-home-model-open aria-haspopup="dialog"><span>${esc(brand||say('Phone','手机'))}</span><span>${esc(draft.model||say('Choose phone model','选择手机机型'))} <i aria-hidden="true">⌄</i></span></button>
     ${inlineReady?`<div class="v35-home-inline-brands" role="group" aria-label="${say('Phone brand','手机品牌')}">${brands.map(b=>`<button type="button" data-home-brand="${esc(b)}" class="${b===brand?'is-active':''}">${esc(b)}</button>`).join('')}</div><div class="v35-home-inline-models" role="group" aria-label="${say('Quick model select','快速选机型')}">${brandModels.map(m=>`<button type="button" data-home-quick-model="${esc(m)}" class="${m===draft.model?'is-active':''}"><span>${esc(m)}</span>${m===draft.model?'<b aria-hidden="true">✓</b>':''}</button>`).join('')}</div>`:''}
    </div>
    ${status!=='ready'||!models.length?`<p role="status">${say('Available models could not be loaded or none are available.','机型暂不可用或暂无可选机型。')} <button type="button" data-home-retry ${refreshing?'disabled':''}>${say(refreshing?'Loading…':'Try again',refreshing?'正在加载…':'重新加载')}</button></p>`:''}
    ${record?`<div class="v35-home-step"><p class="v35-home-step-label">2. ${say('Case style','选择款式')}</p>${caseStylePicker(record,draft.caseMaterial,{lang,scoped}).replaceAll('data-case-material','data-home-material')}</div>`:''}
    ${'' /* 3. 机身颜色暂隐藏，待配齐各机型真机质感素材后再恢复：
    displayColors.length?`<div class="v35-home-step"><p class="v35-home-step-label">3. ${say('Phone body color','机身颜色')}</p><fieldset class="v35-home-colors"><legend class="sr-only">${say('Phone body color','机身颜色')}</legend><div>${displayColors.map(c=>`<button type="button" data-home-color="${esc(c.code)}" aria-label="${esc(phoneColorName(c,lang))}" aria-pressed="${activeColor?.code===c.code}" style="--body-color:rgb(${c.rgb.r},${c.rgb.g},${c.rgb.b})"></button>`).join('')}</div><p aria-live="polite">${esc(phoneColorName(activeColor,lang))}</p></fieldset></div>`:'' */}
   </div>
  </div>
  <footer><span>${esc(footerSummary)}</span><button type="button" class="v35-entry v35-primary" data-home-confirm ${ready?'':'disabled'}>${esc(confirmLabel||say('Start designing','开始设计'))} →</button></footer>`;
  const target=(focus&&dialog.querySelector(focus))||dialog.querySelector('.v35-home-inline-models .is-active')||dialog.querySelector('[data-home-quick-model]')||dialog.querySelector('#home-phone-model:not(:disabled)')||dialog.querySelector('[data-home-close]');
  target?.focus({preventScroll:true});
 }
 function dispose(){if(closed)return;closed=true;closeModels();dialog.close();dialog.remove();document.body.classList.remove('v35-phone-open');if(opener?.isConnected)opener.focus({preventScroll:true});}
 dialog.addEventListener('cancel',event=>{event.preventDefault();dispose();});
 // The editor's document shortcut must not consume a native dialog's Escape.
 dialog.addEventListener('keydown',event=>{if(event.key==='Escape')event.stopPropagation();});
 dialog.addEventListener('click',async event=>{
  event.stopPropagation();
  const el=event.target.closest('button');if(!el||el.disabled)return;
  if(el.hasAttribute('data-home-close'))return dispose();
  if(refreshing)return;
  if(el.hasAttribute('data-home-model-open')){
   closeModels=openPhoneModelDialog({root,selected:draft.model,catalog,refresh,lang,onSelect:model=>{brand=catalog().selection(model)?.brand||phoneBrand(model);if(model!==draft.model)draft={model,caseMaterial:'standard',phoneColor:null};draw('#home-phone-model');}});return;
  }
  if(el.dataset.homeBrand){brand=el.dataset.homeBrand;draw(`[data-home-brand="${brand}"]`);return;}
  if(el.dataset.homeQuickModel){
   const model=el.dataset.homeQuickModel;
   if(catalog().models.includes(model)){brand=catalog().selection(model)?.brand||phoneBrand(model);if(model!==draft.model)draft={model,caseMaterial:'standard',phoneColor:null};draw(`[data-home-quick-model="${model}"]`);}
   return;
  }
  if(el.hasAttribute('data-home-retry')){
   refreshing=true;draw();
   try{await refresh();}finally{refreshing=false;if(!closed)draw('[data-home-retry]');}
   return;
  }
  if(el.dataset.homeMaterial){draft.caseMaterial=el.dataset.homeMaterial;draw(`[data-home-material="${draft.caseMaterial}"]`);}
  if(el.dataset.homeColor){
   const apiColors=selection()?.colors||[];
   if(apiColors.length){const color=apiColors.find(c=>c.code===el.dataset.homeColor);if(color){draft.phoneColor=color;draw(`[data-home-color="${color.code}"]`);}}
   else if(selection()){const color=DEFAULT_PREVIEW_COLORS.find(c=>c.code===el.dataset.homeColor);if(color){previewColor=color;draw(`[data-home-color="${color.code}"]`);}}
  }
  if(el.hasAttribute('data-home-confirm')){
   const choice=selection();
   // Re-read the live catalog: background refreshes may invalidate an open choice.
   if(!choice)return draw();
   const current=reconcilePhoneColor(draft.phoneColor,choice.colors||[]).color;
   if(JSON.stringify(current)!==JSON.stringify(draft.phoneColor)){draft.phoneColor=current;draw();return;}
   const result={...draft,phoneColor:current,phoneTemplateId:choice.templateId};dispose();onConfirm(result);
  }
 });
 root.append(dialog);draw();dialog.showModal();document.body.classList.add('v35-phone-open');(dialog.querySelector('.v35-home-inline-models .is-active')||dialog.querySelector('[data-home-quick-model]')||dialog.querySelector('#home-phone-model'))?.focus();
 return dispose;
}
