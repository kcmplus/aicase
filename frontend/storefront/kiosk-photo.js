import { create as createQR } from './vendor/qr.js';
import { importPhoto } from './simple-upload.js';

const endpoint = '/api/v1/store/kiosk-photos/';
const validToken = value => typeof value === 'string' && /^[\w-]{43}$/.test(value);
const headers = token => ({ Authorization: 'Bearer ' + token });

async function request(path, options, unavailable) {
 const response = await fetch(endpoint + path, {
  cache: 'no-store', credentials: 'omit', ...options,
  signal: options.signal
   ? AbortSignal.any([options.signal, AbortSignal.timeout(12000)])
   : AbortSignal.timeout(12000),
 });
 if (!response.ok) throw Error(response.status === 404 ? unavailable : 'Photo transfer service unavailable. Try again.');
 return response;
}

function qrImage(value, caption) {
 const {size, data} = createQR(value, {errorCorrectionLevel:'M'}).modules;
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox', `0 0 ${size+8} ${size+8}`);
 svg.setAttribute('aria-label',caption);
 svg.setAttribute('role','img');
 let drawing='';
 for(let row=0;row<size;row++)for(let col=0;col<size;col++){
  if(data[row*size+col])drawing+=`M${col+4} ${row+4}h1v1h-1z`;
 }
 path.setAttribute('d',drawing);
 svg.append(path);
 return svg;
}

export function openKioskPhotoTransfer({station, lang, onPhoto}) {
 const zh=lang==='zh-CN', say=(en,cn)=>zh?cn:en;
 const unavailable=say('This photo link expired. Open a new code and try again.','传图二维码已过期，请重新生成。');
 const failed=say('Unable to transfer the photo. Close this window and try again.','传图未完成，请关闭后重试。');
 const dialog=document.createElement('dialog');
 dialog.className='kiosk-photo-dialog';
 dialog.setAttribute('aria-labelledby','kiosk-photo-title');
 dialog.innerHTML=`<h2 id="kiosk-photo-title">${say('Upload a photo from your phone','用手机扫码传图')}</h2>
  <p role="status">${say('Generating your QR code…','正在生成传图二维码…')}</p>
  <div class="kiosk-photo-code"></div>
  <div class="kiosk-photo-actions">
   <button type="button" class="button primary" data-action="refresh" hidden>${say('Refresh QR code','刷新二维码')}</button>
   <button type="button" class="button secondary" data-action="close" autofocus>${say('Close','关闭')}</button>
  </div>`;
 const status=dialog.querySelector('[role="status"]');
 const codeBox=dialog.querySelector('.kiosk-photo-code');
 const refreshBtn=dialog.querySelector('[data-action="refresh"]');
 let sessionAbort=null, closed=false;
 let timer, receive='';
 let importing=false;
 function release() {
  if(!receive)return;
  const token=receive;
  receive='';
  void request('receive/',{method:'DELETE',headers:headers(token)},unavailable).catch(()=>{});
 }
 dialog.querySelector('[data-action="close"]').onclick=()=>dialog.close();
 refreshBtn.onclick=()=>{
  refreshBtn.disabled=true;
  startSession();
 };
 dialog.addEventListener('close',()=>{
  closed=true;
  if(sessionAbort)sessionAbort.abort();
  clearTimeout(timer);
  if(!importing)release();
  dialog.remove();
 },{once:true});
 document.body.append(dialog);
 dialog.showModal();

 async function poll(remaining, currentAbort) {
  if (currentAbort.signal.aborted) return;
  if (Date.now()>=remaining) {
   release();
   status.textContent=unavailable;
   refreshBtn.hidden=false;
   refreshBtn.disabled=false;
   return;
  }
  const response=await request('receive/',{headers:headers(receive),signal:currentAbort.signal},unavailable);
  if(response.status===204){
   timer=setTimeout(()=>void poll(remaining, currentAbort).catch(error=>showError(error, currentAbort)),2000);
   return;
  }
  const blob=await response.blob();
  if(currentAbort.signal.aborted)return;
  importing=true;
  try {
   if(!await onPhoto(new File([blob],'phone-photo.jpg',{type:'image/jpeg'})))throw Error(failed);
   dialog.close();
  } finally {
   importing=false;
   release();
  }
 }

 function showError(error, currentAbort) {
  if(currentAbort.signal.aborted)return;
  status.textContent=error.message===unavailable?unavailable:failed;
  refreshBtn.hidden=false;
  refreshBtn.disabled=false;
 }

 function startSession() {
  if(closed)return;
  if(sessionAbort)sessionAbort.abort();
  clearTimeout(timer);
  release();
  const currentAbort=new AbortController();
  sessionAbort=currentAbort;
  refreshBtn.hidden=true;
  refreshBtn.disabled=false;
  codeBox.replaceChildren();
  status.textContent=say('Generating your QR code…','正在生成传图二维码…');
  void (async()=>{
   const response=await request('',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({device_id:station.device_id,shop_id:station.shop_id}),signal:currentAbort.signal,
   },unavailable);
   const session=await response.json();
   if(currentAbort.signal.aborted)return;
   if(!validToken(session.upload)||!validToken(session.receive)||session.expires_in!==300)throw Error(failed);
   receive=session.receive;
   const link=new URL(location.pathname,location.origin);
   link.searchParams.set('lang',lang);
   link.hash='kiosk-upload?transfer='+session.upload;
   codeBox.replaceChildren(qrImage(link.href,say('Scan to upload','扫码上传照片')));
   status.textContent=say('Open your camera and scan. This code expires in 5 minutes.','用手机相机扫码，二维码 5 分钟内有效。');
   await poll(Date.now()+session.expires_in*1000, currentAbort);
  })().catch(error=>showError(error, currentAbort));
 }

 startSession();
}

export async function uploadKioskPhoto(token, original, lang) {
 const unavailable=lang==='zh-CN'?'二维码已失效或已使用，请在大屏重新生成。':'The code expired or was already used. Request a new code on the kiosk.';
 if(!validToken(token))throw Error(unavailable);
 const data=await importPhoto(original);
 const blob=await fetch(data).then(response=>response.blob());
 const form=new FormData();
 form.set('photo',blob,'photo.jpg');
 await request('upload/',{method:'POST',headers:headers(token),body:form},unavailable);
}

