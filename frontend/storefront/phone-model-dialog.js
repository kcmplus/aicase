import {esc} from './art.js';
import {phoneBrand} from './phone-catalog.js';

export function phoneModelChoices({models=[],status='ready',brand='',selected='',lang='en-US',busy=false,selection,query=''}={}){
 const say=(en,zh)=>lang==='zh-CN'?zh:en;
 const brandOf=model=>selection?.(model)?.brand||phoneBrand(model);
 const brands=[...new Set(models.map(brandOf).filter(Boolean))],active=brands.includes(brand)?brand:brands[0]||'';
 const messages={loading:say('Loading phone models…','正在加载机型…'),updating:say('Station stock needs updating. Refresh in a moment or ask staff to sync inventory.','设备库存需要更新，请稍后刷新，或联系工作人员同步库存。'),empty:say('No phone models are currently available at this station. Please contact staff.','此设备暂无可用机型，请联系工作人员。')};
 if(status!=='ready'||!models.length)return `<div class="v35-model-empty" role="status"><p>${messages[status]||say('Phone models are unavailable. Please try again.','机型暂不可用，请重新加载。')}</p><button type="button" data-picker-retry ${busy?'disabled':''}>${say(busy?'Loading…':'Try again',busy?'正在加载…':'重新加载')}</button></div>`;
 const q=String(query||'').trim().toLowerCase();
 const visible=q?models.filter(model=>model.toLowerCase().includes(q)||brandOf(model).toLowerCase().includes(q)):models.filter(model=>brandOf(model)===active);
 const listHtml=visible.length
  ?visible.map(model=>`<button type="button" data-picker-model="${esc(model)}" aria-pressed="${model===selected}"><span>${esc(model)}</span>${model===selected?'<b aria-hidden="true">✓</b>':''}</button>`).join('')
  :`<p class="v35-model-search-empty" role="status">${say('No matching models found.','未找到匹配的机型。')}</p>`;
 return `${q?'':`<div class="v35-model-brands" role="group" aria-label="${say('Phone brand','手机品牌')}">${brands.map(b=>`<button type="button" data-picker-brand="${esc(b)}" aria-pressed="${b===active}">${esc(b)}</button>`).join('')}</div>`}<div class="v35-model-list" role="group" aria-label="${say('Phone model','手机机型')}">${listHtml}</div>`;
}

// Shared by homepage, editor and AI confirmation. Catalog order and scope stay intact.
export function openPhoneModelDialog({root,selected='',catalog,refresh,lang='en-US',title='',onSelect}){
 const opener=document.activeElement,dialog=document.createElement('dialog');
 dialog.className='v35-model-dialog';dialog.setAttribute('aria-labelledby','v35-model-title');
 const first=selected||catalog().models[0];
 let brand=catalog().selection?.(first)?.brand||phoneBrand(first),query='',closed=false,busy=false;
 const heading=title||(lang==='zh-CN'?'选择手机机型':'Choose phone model');
 dialog.innerHTML=`<header><h2 id="v35-model-title">${esc(heading)}</h2><button type="button" data-picker-close aria-label="${lang==='zh-CN'?'关闭':'Close'}">×</button></header><div class="v35-model-search"><input type="search" data-picker-search placeholder="${lang==='zh-CN'?'搜索机型，如 16 Pro / S24':'Search model, e.g. 16 Pro / S24'}" aria-label="${lang==='zh-CN'?'搜索手机机型':'Search phone model'}" autocomplete="off"></div><div class="v35-model-body"></div>`;
 const bodyEl=dialog.querySelector('.v35-model-body');
 function draw(focusBrand,keepFocus=false){
  const data=catalog();
  bodyEl.innerHTML=phoneModelChoices({...data,brand,selected,lang,busy,query});
  if(keepFocus)return;
  const target=focusBrand?[...dialog.querySelectorAll('[data-picker-brand]')].find(el=>el.dataset.pickerBrand===focusBrand):dialog.querySelector('[data-picker-model][aria-pressed=true]');
  (target||dialog.querySelector('[data-picker-close]'))?.focus({preventScroll:true});
 }
 function dispose(){if(closed)return;closed=true;dialog.close();dialog.remove();document.body.classList.remove('v35-model-open');if(opener?.isConnected)opener.focus({preventScroll:true});}
 // Keep editing shortcuts inactive while the model sheet owns keyboard focus.
 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.addEventListener('input',event=>{
  if(!event.target.matches('[data-picker-search]'))return;
  query=event.target.value;
  draw(null,true);
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();dispose();});
 dialog.addEventListener('click',async event=>{
  event.stopPropagation();const el=event.target.closest('button');if(!el||el.disabled)return;
  if(el.hasAttribute('data-picker-close'))return dispose();
  if(busy)return;
  if(el.dataset.pickerBrand){brand=el.dataset.pickerBrand;draw(brand);return;}
  if(el.hasAttribute('data-picker-retry')){busy=true;draw();try{await refresh();}finally{busy=false;if(!closed)draw();}return;}
  if(el.dataset.pickerModel){const data=catalog();if(data.status!=='ready'||!data.models.includes(el.dataset.pickerModel)){draw();return;}const model=el.dataset.pickerModel;dispose();onSelect(model);}
 });
 root.append(dialog);draw();dialog.showModal();document.body.classList.add('v35-model-open');
 dialog.querySelector('[data-picker-close]')?.focus({preventScroll:true});
 return dispose;
}
