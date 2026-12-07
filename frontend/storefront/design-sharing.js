import {esc,icon} from './art.js';
import {localDatabase} from './local-database.js';
import {renderShareCase} from './print-export.js';

const transact=localDatabase('popomo-share-management','shares');
const tokenPattern=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/;
const shareApi='./api/preview-shares';

function managementKey(designKey,create=false){
 const generated=create?crypto.randomUUID():null;
 return transact(create?'readwrite':'readonly',tx=>new Promise((resolve,reject)=>{
  const store=tx.objectStore('shares'),read=store.get(designKey);
  let key;
  read.onsuccess=()=>{
   key=read.result||generated;
   if(!read.result&&generated)store.put(generated,designKey);
  };
  tx.oncomplete=()=>resolve(key);
  tx.onabort=()=>reject(tx.error);
 }));
}

async function manageShare(method,key,poster){
 const owner=await managementKey(key,method==='PUT');
 if(!owner)return;
 const headers={Authorization:`Bearer ${owner}`};
 if(poster)headers['Content-Type']='image/png';
 const response=await fetch(shareApi,{method,headers,body:poster,cache:'no-store'});
 if(method==='GET'&&response.status===404)return;
 if(!response.ok)throw Error('Share request failed.');
 if(method==='DELETE')return;
 const {id}=await response.json();
 if(typeof id!=='string'||!tokenPattern.test(id))throw Error('Invalid share ID.');
 return id;
}

export function sharedPosterUrl(id){
 return typeof id==='string'&&tokenPattern.test(id)?`${shareApi}/${id}/poster.png`:null;
}

export const revokeDesignShare=key=>manageShare('DELETE',key);

async function makePoster(design,model){
 const [phone]=await Promise.all([
  renderShareCase(design,model),
  document.fonts.load('800 80px "DM Sans"'),
 ]);
 const sheet=document.createElement('canvas');
 sheet.width=1080;sheet.height=1350;
 const ctx=sheet.getContext('2d'),background=ctx.createLinearGradient(0,0,1080,1350);
 background.addColorStop(0,'#F5EEFF');
 background.addColorStop(.54,'#EAE0FA');
 background.addColorStop(1,'#F9F6F0');
 ctx.fillStyle=background;ctx.fillRect(0,0,1080,1350);
 ctx.strokeStyle='rgba(255,255,255,0.72)';ctx.lineWidth=2;
 for(const radius of [346,384]){
  ctx.beginPath();ctx.ellipse(540,578,radius,249,-.25,0,2*Math.PI);ctx.stroke();
 }
 ctx.save();ctx.translate(540,576);ctx.rotate(-.14);
 ctx.shadowColor='rgba(92,38,98,0.28)';ctx.shadowOffsetX=26;ctx.shadowOffsetY=38;ctx.shadowBlur=54;
 const height=790,width=height*phone.width/phone.height;
 ctx.drawImage(phone,-width/2,-height/2,width,height);ctx.restore();
 ctx.font='italic 800 76px "DM Sans",Arial';ctx.fillStyle='#1A0E24';
 ctx.fillText('POPOM',64,122);ctx.fillStyle='#7C5CFC';
 ctx.fillText('O',64+ctx.measureText('POPOM').width-3,122);
 ctx.font='800 118px "DM Sans",Arial';ctx.fillStyle='#1A0E24';
 ctx.fillText('I made',65,1118);ctx.fillText('this case.',65,1229);
 if(model){ctx.font='36px "DM Sans",Arial';ctx.fillStyle='#5F506D';ctx.fillText(model,71,1290,930);}
 return new Promise((resolve,reject)=>sheet.toBlob(blob=>blob?resolve(blob):reject(Error('PNG export failed.')),'image/png'));
}

function shareUrl(token,lang){
 const url=new URL('./shared-design.html',location.href);
 url.searchParams.set('design',token);
 if(lang)url.searchParams.set('lang',lang);
 return url.href;
}

export const posterFilename='popomo-my-case.png';

export async function sharePoster(file){
 const data={files:[file]};
 if(!navigator.share||!navigator.canShare?.(data))return false;
 try{await navigator.share(data);}
 catch(error){if(error.name!=='AbortError')return false;}
 return true;
}

export function openDesignShare({design,model,key,lang,opener,check=()=>{},onNotify=()=>{}}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const dialog=document.createElement('dialog');
 dialog.className='v35-sharing-dialog';
 dialog.setAttribute('aria-labelledby','design-sharing-title');
 dialog.innerHTML=`<header class="v35-sharing-head"><h2 id="design-sharing-title">${say('Share your design','分享你的设计')}</h2><form method="dialog"><button class="v35-sharing-close" aria-label="${say('Close','关闭')}" autofocus>${icon('close',20)}</button></form></header>
 <div class="v35-sharing-layout">
  <div class="v35-sharing-preview"><img alt="${say('Your POPOMO share image','你的 POPOMO 分享海报')}" hidden><p data-loading>${say('Preparing your image…','正在生成分享图片…')}</p><small>1080 × 1350 · PNG</small></div>
  <div class="v35-sharing-options">
   <h3>${say('Share an image','分享图片')}</h3><p>${say('Send your POPOMO poster or save it for later.','将带 POPOMO Logo 的海报发给好友，或保存到本地。')}</p>
   <div class="v35-sharing-actions"><button class="button primary" type="button" data-share-image disabled>${say('Share with friends','分享给好友')}</button><a class="button v35-sharing-outline" data-save-image download="${posterFilename}" aria-disabled="true">${say('Save image','保存图片')}</a></div>
   <section class="v35-sharing-link">
    <h3>${say('Share link','分享链接')}</h3><p>${say('Open a page for this design that friends can view and share.','让好友打开作品页，查看、保存和分享海报。')}</p>
    <button class="button v35-sharing-outline" type="button" data-create-link disabled>${say('Create share link','创建分享链接')}</button>
    <div data-confirm-link hidden><p>${say('Anyone with the link can view the poster. The link expires in 24 hours.','持有链接的人都能查看海报，链接 24 小时内有效。')}</p><div class="v35-sharing-actions"><button class="button v35-sharing-outline" type="button" data-cancel-link>${say('Cancel','取消')}</button><button class="button primary" type="button" data-publish-link>${say('Create link','确认创建')}</button></div></div>
    <div data-active-link hidden><input readonly aria-label="${say('Share link','分享链接')}"><div class="v35-sharing-link-actions"><button class="text-button" type="button" data-copy-link>${say('Copy link','复制链接')}</button><a target="_blank" rel="noopener">${say('View design page','打开作品页')}</a><button class="text-button" type="button" data-revoke-link>${say('Revoke link','撤销链接')}</button></div></div>
   </section>
   <p class="v35-sharing-feedback" role="status"></p>
  </div>
 </div>`;
 const find=selector=>dialog.querySelector(selector);
 const image=find('img'),loading=find('[data-loading]'),status=find('[role=status]');
 const shareImage=find('[data-share-image]'),saveImage=find('[data-save-image]'),create=find('[data-create-link]');
 const confirm=find('[data-confirm-link]'),active=find('[data-active-link]'),publish=find('[data-publish-link]'),revoke=find('[data-revoke-link]');
 const address=active.querySelector('input');
 let file,objectUrl,linkLoaded=false,token;
 const ready=()=>{create.disabled=!linkLoaded||!file;};
 function showLink(value){
  token=value;confirm.hidden=true;
  create.hidden=Boolean(token);active.hidden=!token;
  address.value=token?shareUrl(token,lang):'';
  if(token)active.querySelector('a').href=address.value;
  else active.querySelector('a').removeAttribute('href');
  ready();
 }
 function fail(){
  status.textContent=say('This action could not be completed. Please try again.','操作未完成，请重试。');
 }
 shareImage.addEventListener('click',async()=>{
  status.textContent='';
  if(!await sharePoster(file)){
   status.textContent=say('Save the PNG, then send it from your app.','当前浏览器可先保存 PNG，再从聊天应用发送。');
  }
 });
 create.addEventListener('click',()=>{status.textContent='';create.hidden=true;confirm.hidden=false;find('[data-cancel-link]').focus();});
 find('[data-cancel-link]').addEventListener('click',()=>{showLink(token);create.focus();});
 publish.addEventListener('click',async()=>{
  publish.disabled=true;
  try{check();showLink(await manageShare('PUT',key,file));if(dialog.open)find('[data-copy-link]').focus();}
  catch{fail();}
  finally{publish.disabled=false;}
 });
 find('[data-copy-link]').addEventListener('click',async()=>{
  try{
   await navigator.clipboard.writeText(address.value);
   const msg=say('Link copied.','分享链接已复制。');
   status.textContent=msg;onNotify(msg);
  }catch{address.focus();address.select();status.textContent=say('Link selected for copying.','已选中链接，可手动复制。');}
 });
 revoke.addEventListener('click',async()=>{
  revoke.disabled=true;
  try{check();await revokeDesignShare(key);showLink();if(dialog.open)create.focus();
   const msg=say('Link revoked.','分享链接已撤销。');
   status.textContent=msg;onNotify(msg);}
  catch{fail();}
  finally{revoke.disabled=false;}
 });
 const closeOnHash=()=>{if(dialog.open)dialog.close();};
 window.addEventListener('hashchange',closeOnHash);
 dialog.addEventListener('close',()=>{
  window.removeEventListener('hashchange',closeOnHash);
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});
 },{once:true});
 document.body.append(dialog);dialog.showModal();
 manageShare('GET',key).then(value=>{if(dialog.open){linkLoaded=true;showLink(value);}})
  .catch(()=>{if(dialog.open){linkLoaded=true;ready();fail();}});
 makePoster(design,model).then(blob=>{
  if(!dialog.open)return;
  check();
  file=new File([blob],posterFilename,{type:'image/png'});
  objectUrl=URL.createObjectURL(file);
  image.src=objectUrl;image.hidden=false;loading.hidden=true;
  saveImage.href=objectUrl;saveImage.removeAttribute('aria-disabled');
  shareImage.disabled=false;ready();
 }).catch(()=>{if(dialog.open)loading.textContent=say('Unable to create the image. Reopen to try again.','图片生成失败，请关闭后重试。');});
 return dialog;
}

export function confirmDesignRemoval({model,lang,opener,onConfirm}){
 const say=(en,cn)=>lang==='zh-CN'?cn:en;
 const dialog=document.createElement('dialog');
 dialog.className='v35-sharing-dialog v35-design-delete';
 dialog.setAttribute('aria-labelledby','design-delete-title');
 dialog.setAttribute('aria-describedby','design-delete-info');
 dialog.innerHTML=`<form method="dialog"><span class="v35-delete-mark">${icon('trash',22)}</span><h2 id="design-delete-title">${say('Delete this design?','删除这个设计？')}</h2><p><strong>${say('My custom design','我的专属设计')}</strong>${model?`<br>${esc(model)}`:''}</p><p id="design-delete-info">${say('This removes the design from My designs and disables its share link.','删除后，设计将从「我的设计」移除，已创建的分享链接也会失效。')}</p><div class="v35-sharing-actions"><button class="button v35-sharing-outline" value="cancel" autofocus>${say('Cancel','取消')}</button><button class="button v35-delete-action" value="delete">${say('Delete design','确认删除')}</button></div></form>`;
 dialog.addEventListener('close',()=>{
  dialog.remove();if(opener.isConnected)opener.focus({preventScroll:true});
  if(dialog.returnValue==='delete')onConfirm();
 },{once:true});
 document.body.append(dialog);dialog.showModal();
 return dialog;
}
