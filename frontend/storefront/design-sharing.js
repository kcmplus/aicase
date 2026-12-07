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
 const loadWallpaperImg=src=>new Promise(resolve=>{
  if(!src){resolve(null);return;}
  const img=new Image();img.crossOrigin='anonymous';
  img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;
 });
 const wallImg=await loadWallpaperImg(typeof design?.photo==='string'?design.photo:'');
 const roundRectPath=(c,x,y,w,h,r)=>{
  c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
 };
 /* 左侧：定制手机壳 */
 ctx.save();ctx.translate(415,565);ctx.rotate(-.10);
 ctx.shadowColor='rgba(92,38,98,0.28)';ctx.shadowOffsetX=20;ctx.shadowOffsetY=34;ctx.shadowBlur=48;
 const height=740,width=height*phone.width/phone.height;
 ctx.drawImage(phone,-width/2,-height/2,width,height);ctx.restore();
 /* 右前方：同款锁屏壁纸手机 */
 ctx.save();ctx.translate(685,606);ctx.rotate(.07);
 const ww=332,wh=680,wr=56;
 ctx.shadowColor='rgba(24,7,26,0.32)';ctx.shadowOffsetX=18;ctx.shadowOffsetY=32;ctx.shadowBlur=48;
 roundRectPath(ctx,-ww/2,-wh/2,ww,wh,wr);ctx.fillStyle='#18071A';ctx.fill();
 ctx.shadowColor='transparent';
 ctx.save();roundRectPath(ctx,-ww/2+10,-wh/2+10,ww-20,wh-20,wr-8);ctx.clip();
 if(wallImg){
  const iw=wallImg.naturalWidth||wallImg.width,ih=wallImg.naturalHeight||wallImg.height;
  const scale=Math.max((ww-20)/iw,(wh-20)/ih);
  ctx.drawImage(wallImg,-(iw*scale)/2,-(ih*scale)/2,iw*scale,ih*scale);
 }else{
  ctx.drawImage(phone,-ww/2,-wh/2,ww,wh);
 }
 const topFade=ctx.createLinearGradient(0,-wh/2,0,-wh/2+260);
 topFade.addColorStop(0,'rgba(24,7,26,0.46)');topFade.addColorStop(1,'rgba(24,7,26,0)');
 ctx.fillStyle=topFade;ctx.fillRect(-ww/2,-wh/2,ww,260);
 /* 灵动岛 + 09:41 时钟 + 底部横条 */
 roundRectPath(ctx,-44,-wh/2+24,88,24,12);ctx.fillStyle='#09090B';ctx.fill();
 ctx.textAlign='center';ctx.fillStyle='#FFFFFF';
 ctx.font='700 72px "DM Sans",Arial';ctx.fillText('09:41',0,-wh/2+142);
 ctx.font='600 20px "DM Sans",Arial';ctx.fillStyle='rgba(255,255,255,0.9)';ctx.fillText('POPOMO',0,-wh/2+176);
 roundRectPath(ctx,-56,wh/2-28,112,7,4);ctx.fillStyle='rgba(255,255,255,0.86)';ctx.fill();
 ctx.restore();
 ctx.strokeStyle='#18071A';ctx.lineWidth=10;roundRectPath(ctx,-ww/2,-wh/2,ww,wh,wr);ctx.stroke();
 ctx.restore();ctx.textAlign='start';
 ctx.font='italic 800 76px "DM Sans",Arial';ctx.fillStyle='#1A0E24';
 ctx.fillText('POPOM',64,122);ctx.fillStyle='#7C5CFC';
 ctx.fillText('O',64+ctx.measureText('POPOM').width-3,122);
 ctx.font='800 118px "DM Sans",Arial';ctx.fillStyle='#1A0E24';
 ctx.fillText('I made',65,1118);ctx.fillText('this case.',65,1229);
 if(model){ctx.font='36px "DM Sans",Arial';ctx.fillStyle='#5F506D';ctx.fillText(model,71,1290,560);}
 const siteHost=(location.hostname&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')?location.hostname:'popomo.shop';
 ctx.textAlign='right';ctx.font='700 32px "DM Sans",Arial';ctx.fillStyle='#7C5CFC';ctx.fillText(siteHost,1012,1290);ctx.textAlign='start';
 return new Promise((resolve,reject)=>sheet.toBlob(blob=>blob?resolve(blob):reject(Error('PNG export failed.')),'image/png'));
}

function shareUrl(token,lang){
 const url=new URL('./shared-design.html',location.href);
 url.searchParams.set('design',token);
 if(lang)url.searchParams.set('lang',lang);
 return url.href;
}

export const posterFilename='popomo-my-case.png';

export async function sharePoster(file,{url='',text=''}={}){
 if(!navigator.share)return 'unsupported';
 const fallbackUrl=(location.hostname&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')?location.origin:'https://popomo.shop';
 const targetUrl=url||fallbackUrl;
 const shareText=text||'I made this custom case + matching wallpaper with POPOMO ✦';
 const richData={files:[file],title:'POPOMO',text:shareText,url:targetUrl};
 const fileOnly={files:[file]};
 const payload=navigator.canShare?.(richData)?richData:navigator.canShare?.(fileOnly)?fileOnly:null;
 if(!payload)return 'unsupported';
 try{await navigator.share(payload);return 'shared';}
 catch(error){if(error.name==='AbortError')return 'cancelled';return 'unsupported';}
}

export function openDesignShare({design,model,key,lang,opener,check=()=>{},onNotify=()=>{}}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const dialog=document.createElement('dialog');
 dialog.className='v35-sharing-dialog';
 dialog.setAttribute('aria-labelledby','design-sharing-title');
 dialog.innerHTML=`<header class="v35-sharing-head"><h2 id="design-sharing-title">${say('Share your design','分享你的设计')}</h2><form method="dialog"><button class="v35-sharing-close" aria-label="${say('Close','关闭')}" autofocus>${icon('close',20)}</button></form></header>
 <div class="v35-sharing-layout">
  <div class="v35-sharing-preview"><img alt="${say('Your POPOMO share image','你的 POPOMO 分享海报')}" title="${say('Click to enlarge','点击放大预览')}" hidden><p data-loading>${say('Preparing your image…','正在生成分享图片…')}</p><small>${say('Tap image to zoom','点击图片放大')}</small></div>
  <div class="v35-sharing-options">
   <h3>${say('Share an image','分享双件套海报')}</h3><p>${say('Send your POPOMO case + wallpaper poster to friends.','将带 POPOMO Logo 的壳×壁纸双件套海报发给好友。')}</p>
   <div class="v35-sharing-actions"><button class="button primary" type="button" data-share-image disabled style="flex:1">${say('Share with friends','分享给好友')}</button></div>
   <section class="v35-sharing-wallpaper" data-wallpaper-box>
    <h3>🎁 ${say('Matching HD lockscreen wallpaper','同款高清锁屏壁纸')}</h3>
    <p data-wallpaper-hint>${say('Share the poster with friends to unlock free HD download.','点击上方「分享给好友」发出双件套海报，即可解锁免费下载。')}</p>
    <a class="button v35-sharing-wallpaper-btn" data-download-wallpaper download="popomo-wallpaper.png" aria-disabled="true">🔒 ${say('Share to unlock HD wallpaper','分享海报后解锁下载')}</a>
   </section>
   <p class="v35-sharing-feedback" role="status"></p>
  </div>
 </div>`;
 const find=selector=>dialog.querySelector(selector);
 const image=find('img'),loading=find('[data-loading]'),status=find('[role=status]');
 const shareImage=find('[data-share-image]');
 const wallpaperBtn=find('[data-download-wallpaper]'),wallpaperHint=find('[data-wallpaper-hint]');
 let file,objectUrl,wallpaperUnlocked=false;
 const wallpaperSrc=typeof design?.photo==='string'&&design.photo?design.photo:'';
 function unlockWallpaper(){
  if(wallpaperUnlocked)return;
  wallpaperUnlocked=true;
  if(wallpaperBtn){
   wallpaperBtn.href=wallpaperSrc||objectUrl||'#';
   wallpaperBtn.removeAttribute('aria-disabled');
   wallpaperBtn.classList.add('is-unlocked');
   wallpaperBtn.textContent=say('⬇️ Download HD wallpaper','⬇️ 下载高清同款壁纸');
  }
  if(wallpaperHint)wallpaperHint.textContent=say('Unlocked! Tap below to save your matching HD lockscreen wallpaper.','🎉 已解锁！点击下方即可保存同款高清锁屏壁纸。');
 }
 image.addEventListener('click',()=>{
  if(!image.src||image.hidden)return;
  const zoom=document.createElement('div');
  zoom.className='v35-sharing-lightbox';
  zoom.innerHTML=`<img src="${esc(image.src)}" alt="${esc(image.alt)}"><button type="button" class="v35-sharing-lightbox-close" aria-label="${say('Close','关闭')}">×</button>`;
  zoom.addEventListener('click',()=>zoom.remove());
  dialog.append(zoom);
 });
 shareImage.addEventListener('click',async()=>{
  status.textContent='';
  shareImage.disabled=true;
  let targetUrl=(location.hostname&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')?location.origin:'https://popomo.shop';
  try{
   const tok=await manageShare('PUT',key,file);
   if(tok)targetUrl=shareUrl(tok,lang);
  }catch{/* 静默降级为官网链接 */}
  finally{shareImage.disabled=false;}
  const shareText=say(
   'Check out the custom phone case + matching wallpaper I made with POPOMO ✦',
   '快看我用 POPOMO 做的专属手机壳 + 同款壁纸 ✨ 点击看同款：'
  );
  const res=await sharePoster(file,{url:targetUrl,text:shareText});
  if(res==='cancelled'){
   status.textContent=say('Share cancelled. Complete sharing to unlock your HD wallpaper.','已取消分享，完成分享后即可解锁高清同款壁纸。');
   return;
  }
  if(res==='shared'){
   unlockWallpaper();
   status.textContent=say('Shared! Your matching HD wallpaper is unlocked.','🎉 分享成功！同款高清锁屏壁纸已解锁。');
   return;
  }
  /* 桌面浏览器不支持系统分享面板时：自动保存海报 + 复制小红书式作品专属链接 + 3 秒后解锁 */
  if(objectUrl){
   const a=document.createElement('a');a.href=objectUrl;a.download=posterFilename;a.click();
  }
  navigator.clipboard?.writeText(`${shareText} ${targetUrl}`).catch(()=>{});
  status.textContent=say('Poster saved & share link copied! Unlocking your HD wallpaper in 3s…','双件套海报已保存，专属作品链接已复制到剪贴板！3 秒后解锁同款高清壁纸…');
  setTimeout(()=>{if(dialog.open)unlockWallpaper();},3000);
 });
 const closeOnHash=()=>{if(dialog.open)dialog.close();};
 window.addEventListener('hashchange',closeOnHash);
 dialog.addEventListener('close',()=>{
  window.removeEventListener('hashchange',closeOnHash);
  if(objectUrl)URL.revokeObjectURL(objectUrl);
  dialog.remove();if(opener?.isConnected)opener.focus({preventScroll:true});
 },{once:true});
 document.body.append(dialog);dialog.showModal();
 makePoster(design,model).then(blob=>{
  if(!dialog.open)return;
  check();
  file=new File([blob],posterFilename,{type:'image/png'});
  objectUrl=URL.createObjectURL(file);
  image.src=objectUrl;image.hidden=false;loading.hidden=true;
  if(wallpaperUnlocked&&wallpaperBtn&&!wallpaperSrc)wallpaperBtn.href=objectUrl;
  shareImage.disabled=false;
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
