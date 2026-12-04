import {esc} from './art.js';

export const COUNTRIES=['United States','Canada','United Kingdom','Australia','Singapore','Japan','China','Other'];
export const US_STATES=[['AL','Alabama'],['AK','Alaska'],['AZ','Arizona'],['AR','Arkansas'],['CA','California'],['CO','Colorado'],['CT','Connecticut'],['DE','Delaware'],['DC','District of Columbia'],['FL','Florida'],['GA','Georgia'],['HI','Hawaii'],['ID','Idaho'],['IL','Illinois'],['IN','Indiana'],['IA','Iowa'],['KS','Kansas'],['KY','Kentucky'],['LA','Louisiana'],['ME','Maine'],['MD','Maryland'],['MA','Massachusetts'],['MI','Michigan'],['MN','Minnesota'],['MS','Mississippi'],['MO','Missouri'],['MT','Montana'],['NE','Nebraska'],['NV','Nevada'],['NH','New Hampshire'],['NJ','New Jersey'],['NM','New Mexico'],['NY','New York'],['NC','North Carolina'],['ND','North Dakota'],['OH','Ohio'],['OK','Oklahoma'],['OR','Oregon'],['PA','Pennsylvania'],['RI','Rhode Island'],['SC','South Carolina'],['SD','South Dakota'],['TN','Tennessee'],['TX','Texas'],['UT','Utah'],['VT','Vermont'],['VA','Virginia'],['WA','Washington'],['WV','West Virginia'],['WI','Wisconsin'],['WY','Wyoming']];

/** Extract and validate delivery address fields from a shipping form element. */
export function parseCourierAddress(form){
 const raw=Object.fromEntries([...new FormData(form)].map(([key,value])=>[key,String(value).trim()]));
 const country=raw.country||'United States';
 const stateVal=country==='United States'?(raw.us_state||''):(raw.state_other||'');
 const city=raw.region||'',streetLine=raw.street||'',apt=raw.apt||'';
 const regionParts=[city];
 if(stateVal&&!city.toLowerCase().includes(stateVal.toLowerCase()))regionParts.push(stateVal);
 if(country&&!city.toLowerCase().includes(country.toLowerCase()))regionParts.push(country);
 const address={recipient:raw.recipient||'',phone:raw.phone||'',country,state:stateVal,city,apt,streetLine,region:regionParts.filter(Boolean).join(', '),street:apt?`${streetLine}, ${apt}`:streetLine,postal:raw.postal||''};
 const valid=['recipient','phone','region','street'].every(key=>address[key])&&Boolean(city&&streetLine)&&address.phone.length>=6;
 return {address,valid,setDefault:raw.is_default==='on'};
}

/** Format a compact single-line summary string for a saved delivery address. */
export function addressSummaryLine(a){
 if(!a)return '';
 return [a.street,a.region,a.postal].filter(Boolean).join(', ');
}

/** Render reusable shipping address form fields matching storefront validation rules. */
export function courierAddressFieldsHtml(a={},lang='en-US',{showDefaultOption=false,isDefault=true}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const country=COUNTRIES.includes(a.country)?a.country:'United States';
 const isUS=country==='United States';
 const usState=US_STATES.some(([code])=>code===a.state)?a.state:'CA';
 const field=(name,label,autocomplete,{type='text',max=150,required=true,min=0,placeholder='',val}={})=>`<label>${label}<input name="${name}" type="${type}" autocomplete="shipping ${autocomplete}" maxlength="${max}" ${min?`minlength="${min}"`:''} ${placeholder?`placeholder="${esc(placeholder)}"`:''} ${required?'required':''} value="${esc(val??a[name]??'')}"></label>`;
 return `<div class="address-pair">${field('recipient',say('Recipient (required)','收件人（必填）'),'name',{max:60})}${field('phone',say('Phone (required)','联系电话（必填）'),'tel',{type:'tel',max:24,min:6})}</div>
  <label>${say('Country / Region','国家 / 地区')}<select name="country" autocomplete="shipping country-name">${COUNTRIES.map(c=>`<option value="${esc(c)}" ${country===c?'selected':''}>${esc(c)}</option>`).join('')}</select></label>
  <div class="address-pair">${field('street',say('Street address (required)','街道地址（必填）'),'address-line1',{max:200,val:a.streetLine??a.street??''})}${field('apt',say('Apt / Suite / Unit (optional)','公寓 / 单元（选填）'),'address-line2',{max:60,required:false,val:a.apt??''})}</div>
  <div class="address-us-row">${field('region',say('City (required)','城市（必填）'),'address-level2',{max:100,placeholder:'San Francisco',val:a.city??a.region??''})}<label data-us-state-wrap ${isUS?'':'hidden'}>${say('State','州')}<select name="us_state" autocomplete="shipping address-level1">${US_STATES.map(([code,name])=>`<option value="${code}" ${usState===code?'selected':''}>${code} — ${name}</option>`).join('')}</select></label><label data-other-state-wrap ${isUS?'hidden':''}>${say('State / Province','州 / 省')}<input name="state_other" type="text" autocomplete="shipping address-level1" maxlength="80" value="${esc(isUS?'':(a.state||''))}"></label>${field('postal',say('ZIP / Postal code','邮政编码（选填）'),'postal-code',{max:20,required:false,placeholder:'94105'})}</div>
  ${showDefaultOption?`<label class="v35-addr-default-check"><input type="checkbox" name="is_default" ${isDefault?'checked':''}><span>${say('Set as default delivery address','设为默认收货地址')}</span></label>`:''}`;
}

function normalizeRecord(raw){
 if(!raw||typeof raw!=='object')return null;
 const recipient=String(raw.recipient||'').trim(),phone=String(raw.phone||'').trim(),street=String(raw.street||'').trim(),region=String(raw.region||'').trim();
 if(!recipient||!phone||!street||!region||phone.length<6)return null;
 return {
  id:String(raw.id||''),
  recipient:recipient.slice(0,60),
  phone:phone.slice(0,24),
  country:String(raw.country||'United States').slice(0,80),
  state:String(raw.state||'').slice(0,80),
  city:String(raw.city||region).slice(0,100),
  streetLine:String(raw.streetLine||street).slice(0,200),
  apt:String(raw.apt||'').slice(0,60),
  region:region.slice(0,220),
  street:street.slice(0,260),
  postal:String(raw.postal||'').slice(0,20),
  isDefault:Boolean(raw.isDefault),
  updatedAt:Number.isFinite(raw.updatedAt)?raw.updatedAt:0
 };
}

/** Create per-account private storage manager for saved shipping addresses. */
export function createAddressBook(workspace,{now=Date.now,id=()=>crypto.randomUUID(),max=20}={}){
 const KEY='saved-addresses-v1';
 const sortRows=rows=>[...rows].sort((a,b)=>(b.isDefault?1:0)-(a.isDefault?1:0)||b.updatedAt-a.updatedAt);
 const sanitize=rows=>{
  if(!Array.isArray(rows))return [];
  const valid=[];const seen=new Set();
  for(const row of rows){
   const n=normalizeRecord(row);
   if(!n)continue;
   if(!n.id)n.id='addr-'+id();
   if(seen.has(n.id))continue;
   seen.add(n.id);valid.push(n);
  }
  if(valid.length&&!valid.some(r=>r.isDefault))valid[0].isDefault=true;
  return sortRows(valid).slice(0,max);
 };
 return {
  async list(){
   const rows=await workspace.read(KEY)||[];
   return sanitize(rows);
  },
  async save(input,{setDefault=false,editId=''}={}){
   const candidate=normalizeRecord({...input,id:editId||input?.id||('addr-'+id()),updatedAt:now(),isDefault:Boolean(setDefault||input?.isDefault)});
   if(!candidate)throw Error('Complete your delivery address before saving.');
   let savedRecord=candidate;
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing);
    const matched=editId?current.find(r=>r.id===editId):current.find(r=>r.recipient===candidate.recipient&&r.phone===candidate.phone&&r.street===candidate.street&&r.region===candidate.region);
    const makeDefault=Boolean(setDefault||current.length===0||(matched?.isDefault&&setDefault!==false));
    const record={...candidate,id:matched?matched.id:candidate.id,isDefault:makeDefault,updatedAt:now()};
    savedRecord=record;
    const next=current.filter(r=>r.id!==record.id).map(r=>makeDefault?{...r,isDefault:false}:r);
    return sortRows([record,...next]).slice(0,max);
   },[]);
   return savedRecord;
  },
  async setDefault(targetId){
   let nextRows=[];
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing);
    if(!current.some(r=>r.id===targetId)){nextRows=current;return current;}
    nextRows=sortRows(current.map(r=>({...r,isDefault:r.id===targetId})));
    return nextRows;
   },[]);
   return nextRows;
  },
  async remove(targetId){
   let nextRows=[];
   await workspace.update(KEY,existing=>{
    const current=sanitize(existing).filter(r=>r.id!==targetId);
    if(current.length&&!current.some(r=>r.isDefault))current[0].isDefault=true;
    nextRows=sortRows(current);
    return nextRows;
   },[]);
   return nextRows;
  }
 };
}

/** Open the personal multi-address selection and editing dialog. */
export function openAddressPicker({addresses=[],selectedId='',lang='en-US',initialMode='list',onSelect,onSave,onDelete,onSetDefault,onClose}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const dialog=document.createElement('dialog'),opener=document.activeElement;
 dialog.className='v35-station-picker v35-address-picker';
 dialog.setAttribute('aria-labelledby','address-picker-title');
 let list=Array.isArray(addresses)?[...addresses]:[];
 let activeId=selectedId||(list.find(a=>a.isDefault)||list[0])?.id||'';
 let mode=(initialMode==='form'||!list.length)?'form':'list';
 let editTargetId='';
 let busy=false,errorMsg='';
 let closed=false;

 const render=()=>{
  if(closed)return;
  const editItem=editTargetId?list.find(a=>a.id===editTargetId):null;
  const title=mode==='form'?(editItem?say('Edit delivery address','编辑收货地址'):say('Add delivery address','新增收货地址')):say('Choose delivery address','选择收货地址');
  const eyebrow=say('DELIVERY ADDRESSES','我的收货地址');
  const body=mode==='form'
   ? `<form id="address-book-modal-form" class="checkout-address v35-addr-modal-form">
       ${courierAddressFieldsHtml(editItem||{},lang,{showDefaultOption:true,isDefault:editItem?editItem.isDefault:(!list.length)})}
       <p class="error" data-addr-form-error role="alert" ${errorMsg?'':'hidden'}>${esc(errorMsg)}</p>
       <div class="v35-addr-modal-actions">
        ${list.length?`<button type="button" class="button secondary" data-addr-action="back" ${busy?'disabled':''}>← ${say('Back to list','返回地址列表')}</button>`:''}
        <button type="submit" class="button primary" ${busy?'disabled':''}>${say('Save & use address','保存并使用该地址')}</button>
       </div>
      </form>`
   : `<p class="v35-addr-scope-note">${say('Saved privately on this browser for your current account.','保存在当前账号的本机空间，可直接勾选切换或新增。')}</p>
      ${errorMsg?`<p class="error" role="alert">${esc(errorMsg)}</p>`:''}
      <ul class="pickup-station-list v35-address-list">
       ${list.map(a=>`<li class="pickup-station-row v35-address-item ${a.id===activeId?'is-active':''}" data-addr-id="${esc(a.id)}">
        <div class="v35-addr-item-head">
         <div class="v35-addr-item-who"><strong>${esc(a.recipient)}</strong><span>${esc(a.phone)}</span>${a.isDefault?`<span class="v35-addr-badge">${say('Default','默认')}</span>`:''}</div>
         <button type="button" class="button ${a.id===activeId?'primary':'secondary'} v35-addr-use-btn" data-addr-action="pick" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${a.id===activeId?say('Selected','已选'):say('Use','选择')}</button>
        </div>
        <p class="pickup-row-address">${esc(addressSummaryLine(a))}</p>
        <div class="v35-addr-item-ops">
         ${a.isDefault?'':`<button type="button" class="text-button" data-addr-action="default" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Set as default','设为默认')}</button>`}
         <button type="button" class="text-button" data-addr-action="edit" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Edit','编辑')}</button>
         <button type="button" class="text-button is-danger" data-addr-action="delete" data-addr-id="${esc(a.id)}" ${busy?'disabled':''}>${say('Delete','删除')}</button>
        </div>
       </li>`).join('')}
      </ul>
      <div class="v35-addr-list-foot"><button type="button" class="button primary full" data-addr-action="new" ${busy?'disabled':''}>＋ ${say('Add new address','新增收货地址')}</button></div>`;
  dialog.innerHTML=`<header><div><p>${eyebrow}</p><h2 id="address-picker-title">${title}</h2></div><button type="button" data-close aria-label="${say('Close','关闭')}">×</button></header><div class="station-picker-content v35-addr-modal-body">${body}</div>`;
  dialog.querySelector('[data-close]').onclick=close;
  const countrySelect=dialog.querySelector('select[name="country"]');
  countrySelect?.addEventListener('change',()=>{
   const isUS=countrySelect.value==='United States';
   const usW=dialog.querySelector('[data-us-state-wrap]'),otherW=dialog.querySelector('[data-other-state-wrap]');
   if(usW)usW.hidden=!isUS;if(otherW)otherW.hidden=isUS;
  });
 };

 const close=()=>{
  if(closed)return;
  closed=true;window.removeEventListener('hashchange',close);
  dialog.close();dialog.remove();document.body.classList.remove('station-picker-open');
  onClose?.();if(opener?.isConnected)opener.focus({preventScroll:true});
 };

 dialog.addEventListener('keydown',event=>event.stopPropagation());
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('close',close);
 dialog.addEventListener('click',async event=>{
  if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();return;}
  const btn=event.target.closest('[data-addr-action]');
  if(!btn||busy)return;
  const act=btn.dataset.addrAction,id=btn.dataset.addrId||'';
  errorMsg='';
  if(act==='new'){editTargetId='';mode='form';render();dialog.querySelector('input[name="recipient"]')?.focus({preventScroll:true});return;}
  if(act==='edit'){editTargetId=id;mode='form';render();dialog.querySelector('input[name="recipient"]')?.focus({preventScroll:true});return;}
  if(act==='back'){editTargetId='';mode='list';render();return;}
  if(act==='pick'){
   const picked=list.find(a=>a.id===id);if(!picked)return;
   activeId=picked.id;await onSelect?.(picked);close();return;
  }
  if(act==='default'&&id){
   busy=true;render();
   try{list=await onSetDefault(id);}catch(err){errorMsg=err.message||'Could not update default address.';}
   finally{busy=false;render();}
   return;
  }
  if(act==='delete'&&id){
   busy=true;render();
   try{
    list=await onDelete(id);
    if(activeId===id)activeId=(list.find(a=>a.isDefault)||list[0])?.id||'';
    if(!list.length)mode='form';
   }catch(err){errorMsg=err.message||'Could not delete address.';}
   finally{busy=false;render();}
  }
 });
 dialog.addEventListener('submit',async event=>{
  if(event.target.id!=='address-book-modal-form'||busy)return;
  event.preventDefault();errorMsg='';
  const form=event.target,{address,valid,setDefault}=parseCourierAddress(form);
  if(!valid){
   const msg=say('Complete recipient, phone (6+ digits), city, and street address.','请填写完整收件人、至少 6 位联系电话、城市和街道地址。');
   const errEl=form.querySelector('[data-addr-form-error]');
   if(errEl){errEl.textContent=msg;errEl.hidden=false;}
   form.reportValidity?.();return;
  }
  busy=true;render();
  try{
   const saved=await onSave?.(address,{setDefault,editId:editTargetId});
   close();
   if(saved)await onSelect?.(saved);
  }catch(err){
   errorMsg=err.message||say('Address could not be saved.','收货地址保存失败，请重试。');
   busy=false;render();
  }
 });

 window.addEventListener('hashchange',close);
 document.body.append(dialog);document.body.classList.add('station-picker-open');
 render();dialog.showModal();
 return {close,refresh:(next)=>{list=[...next];render();}};
}
