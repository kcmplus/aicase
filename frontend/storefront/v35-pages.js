import {esc} from './art.js';
import {stationIdentity} from './fulfillment-service.js';
import {deviceInfoErrorMessage} from './device-info-service.js';
import {stationScanPrompt} from './station-scanner.js';

const say=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const title=(lang,en,zh,copyEn,copyZh,extra='')=>`<header class="v35-page-heading"><h1>${say(lang,en,zh)}</h1><p>${say(lang,copyEn,copyZh)}</p>${extra}</header>`;
const link=(href,label,primary=false)=>`<a class="v35-entry ${primary?'v35-primary':'v35-tertiary'}" href="${esc(href)}">${label} ↗</a>`;
export {worksPage,workDetailPage,matchingWorks} from './works-center.js';

export function tutorialPage({lang='en-US'}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 const jumpNav=`<nav class="v35-section-links" aria-label="${tr('Tutorial sections','教程章节')}">${[['steps','01','is-pink','Create','开始创作'],['save','02','is-teal','Save & review','保存预览'],['print','03','is-ink','Print & receive','打印自取']].map(([id,num,tone,en,zh])=>`<a href="#how-it-works?section=${id}"><b class="${tone}">${num}</b><span>${tr(en,zh)}</span></a>`).join('')}</nav>`;
 return `<article class="v35-page v35-guide-page">
  <header class="v35-teal-subhero v35-guide-hero">
   <div class="v35-wrap">
    <h1>${tr('Your idea. <em>Your everyday case.</em>','你的灵感，<em>三步随身。</em>')}</h1>
    <p>${tr('From your photo album or an AI spark to a custom printed case in minutes.','从相册照片或 AI 灵感出发，几分钟完成你的专属定制手机壳。')}</p>
    ${jumpNav}
   </div>
  </header>
  <section class="v35-guide-band is-white" id="steps">
   <div class="v35-wrap v35-guide-step">
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-pink"><b>01</b><span>${tr('Create','自由创作')}</span></p>
     <h2>${tr('Pick a base and make it yours.','选择起点，自由创作。')}</h2>
     <p>${tr('Choose a clear photo, select your exact phone model, then move, crop, rotate and scale your design. Add text, frames or stickers and check the camera opening in the live preview.','选择清晰照片和准确机型，自由移动、裁切、旋转或缩放，添加文字、相框与贴纸，并在实时预览中核对镜头开孔。')}</p>
     <div class="v35-guide-options">${link('#choose?source=photo',tr('Your photo','相册照片'),true)}${link('#designs',tr('Templates','精选模板'))}${link('#choose?source=photo&studio=1',tr('AI creation','AI 创作'))}</div>
     <div class="v35-guide-subaction">
      <button class="v35-guide-quick-btn" type="button" data-shell-info="tutorial">${tr('Read the quick guide','查看操作指引')} ↗</button>
     </div>
     <p class="v35-page-note">${tr('AI generation requires sign-in and available credits. The server confirms results and charges.','AI 生成需登录并具有可用额度，结果和计费以服务端为准。')}</p>
    </div>
    <div class="v35-guide-visual v35-mock-card" aria-label="${tr('Interactive studio preview mockup','工作室创作界面示意')}">
     <div class="v35-mock-topbar">
      <div class="v35-mock-pills"><span class="is-ai-active">✦ ${tr('AI Studio','AI 工作室')}</span><span class="is-teal-tab">${tr('Custom Design','自定义设计')}</span></div>
      <span class="v35-mock-model">iPhone 16 Pro</span>
     </div>
     <div class="v35-mock-studio-stage">
      <figure class="v35-mock-polaroid">
       <img src="./assets/v35/pet.webp" alt="${tr('Sample pet photo','萌宠原图示例')}" loading="lazy" width="120" height="140">
       <figcaption>${tr('Your photo','你的原图')}</figcaption>
      </figure>
      <span class="v35-mock-arrow" aria-hidden="true">✦ →</span>
      <div class="v35-mock-phone">
       <img src="./assets/ai-styles/pets-3d.png" alt="${tr('AI styled phone case example','AI 风格手机壳示例')}" width="220" height="400">
       <span class="v35-mock-camera" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
     </div>
     <div class="v35-mock-footer">
      <div class="v35-mock-tools"><span>${tr('Photo','照片')}</span><span>${tr('Frames','相框')}</span><span>${tr('Stickers','贴纸')}</span><span>${tr('Text','文字')}</span></div>
      <span class="v35-mock-cta-chip">${tr('Upload your photo','上传你的照片')}</span>
     </div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-canvas" id="save">
   <div class="v35-wrap v35-guide-step is-reversed">
    <div class="v35-guide-visual v35-mock-card is-elevated" aria-label="${tr('Saved design review mockup','保存与预览确认示意')}">
     <div class="v35-mock-review">
      <div class="v35-mock-phone is-compact">
       <img src="./assets/v35/inspiration/3.webp" alt="${tr('Travel design inspiration on phone case','旅行风格手机壳预览')}" loading="lazy" width="200" height="370">
       <span class="v35-mock-camera" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
      <div class="v35-mock-review-meta">
       <div class="v35-mock-badge-row">
        <span class="v35-mock-status-pill">✓ ${tr('Draft saved','草稿已保存')}</span>
        <span class="v35-mock-source-pill">✦ AI</span>
       </div>
       <strong>${tr('Slow Moments','慢时光')}</strong>
       <ul>
        <li><span>${tr('Model','手机机型')}</span><b>iPhone 16 Pro</b></li>
        <li><span>${tr('Case style','壳体款式')}</span><b>${tr('Magnetic Clear','磁吸防摔款')}</b></li>
        <li><span>${tr('Cutout','镜头检查')}</span><b>${tr('Aligned','已核对')}</b></li>
       </ul>
       <div class="v35-mock-mini-actions"><span class="is-primary">${tr('Order now','去下单')}</span><span class="is-ghost">${tr('Edit','编辑')}</span></div>
      </div>
     </div>
    </div>
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-teal"><b>02</b><span>${tr('Save & review','保存与预览')}</span></p>
     <h2>${tr('Keep your inspiration and review every detail.','保存灵感，确认每个细节。')}</h2>
     <p>${tr('Save and restore your design in this browser whenever you want to tweak it. Before ordering, double-check your exact phone model, case finish and camera cutout alignment.','设计会自动保存在当前浏览器，随时可回到「我的设计」继续编辑或恢复。下单前请核对准确机型、壳体款式与镜头开孔位置。')}</p>
     <p class="v35-page-note">${tr('Local browser drafts are not cloud backups. Keep using the same browser without clearing site data.','本机草稿暂不提供云同步，请保留当前浏览器数据以免丢失未下单草稿。')}</p>
     <div class="v35-guide-options">${link('#my-designs',tr('My designs','我的设计'),true)}${link('#choose',tr('Open editor','打开编辑器'))}</div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-white" id="print">
   <div class="v35-wrap v35-guide-step">
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-ink"><b>03</b><span>${tr('Print & receive','下单与打印')}</span></p>
     <h2>${tr('Love it? Bring it to life.','喜欢了，就把它印出来。')}</h2>
     <p>${tr('Choose nearby kiosk pickup or home delivery at checkout and confirm the price before paying. At a POPOMO station, scan the QR code on its screen, confirm the printer on your phone, and tap Print now.','结算时可选择附近机台自取或配送到家，确认费用后付款。到 POPOMO 打印机前扫描屏幕二维码，在手机上核对设备并点击「立即打印」，几分钟即可取走成品。')}</p>
     <aside class="v35-tip-strip" role="note"><strong>${tr('Good to know','温馨提示')}</strong><p>${tr('Scanning a station QR only selects the printer in front of you. Payment and printing always require confirmation on your phone. Dispensed does not mean collected; check the pickup tray before leaving.','扫描设备二维码仅用于绑定眼前机台，付款与开印均需在你的手机上手动确认；打印完成出货后请及时从取货口领取。')}</p></aside>
     <div class="v35-guide-options">${link('#orders',tr('My orders','我的订单'),true)}${link('#locations',tr('Print locations','打印网点'))}</div>
    </div>
    <div class="v35-guide-visual v35-mock-card v35-print-steps" aria-label="${tr('On-site print and pickup timeline','现场打印与取件步骤示意')}">
     <div class="v35-mock-topbar">
      <span class="v35-mock-status-pill">✦ ${tr('~3 min on-site print','现场约 3 分钟立取')}</span>
      <span class="v35-mock-model">${tr('Pickup · Delivery','自取 · 配送')}</span>
     </div>
     <ol>
      <li><div><strong>${tr('Verify the printer','核实打印设备')}</strong><span>${tr('Scan the QR code on the POPOMO screen to confirm model stock.','扫描设备屏幕二维码，核实所在网点与机型库存。')}</span></div></li>
      <li><div><strong>${tr('Confirm on your phone','手机确认并推单')}</strong><span>${tr('Review your paid order and tap Print now when standing at the kiosk.','到设备前核对已付订单，点击「立即打印」开始制作。')}</span></div></li>
      <li><div><strong>${tr('Follow live status & collect','查看进度并取件')}</strong><span>${tr('Track printing progress in My orders and pick up from the tray.','在「我的订单」实时查看打印进度，完成后从取货口领取。')}</span></div></li>
     </ol>
    </div>
   </div>
  </section>
 </article>`;
}
export function aboutPage({lang='en-US'}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 return `<article class="v35-page v35-about v35-wrap">
  <section class="v35-about-hero">
   <div>
    <h1>${tr('More than a case. A little more you.','不止是手机壳，是你的多一点不同。')}</h1>
    <p>${tr('Memories in your photos. Ideas in your mind. Keep what you love in your everyday style.','照片里的回忆，脑海里的灵感。让喜欢的事物，成为每天随身的风格。')}</p>
    <div class="v35-guide-options">${link('#choose?source=photo',tr('Start my design','开始我的设计'),true)}${link('#about?section=our-story',tr('Meet POPOMO','认识 POPOMO'))}</div>
    <p class="v35-page-note">${tr('One photo · One idea · Your own creation','一张照片 · 一份灵感 · 你的专属创作')}</p>
   </div>
   <div class="v35-about-art">
    <img class="v35-about-main-image" src="./assets/v35/ai-creation-cover.webp" alt="${tr('Creative case inspiration in green and orange','深绿与橙色的创意手机壳灵感')}" width="700" height="700">
    <figure class="v35-about-memory">
     <img src="./assets/v35/pet.webp" alt="${tr('Golden retriever photo example','金毛犬照片示例')}" width="240" height="260">
     <figcaption>${tr('Your moments. Made yours.','你的瞬间，由你定制。')}</figcaption>
    </figure>
    <span class="v35-about-spark" aria-hidden="true">✳</span>
   </div>
  </section>
  <section class="v35-about-story" id="our-story">
   <div>
    <h2>${tr('Everyday things, entirely you.','日常的东西，也可以很像你。')}</h2>
   </div>
   <div>
    <p>${tr('We believe the most interesting designs come from your own life.','我们相信，最有意思的设计，来自你自己的生活。')}</p>
    <p>${tr('A journey, a furry friend, a note to yourself. Start with your photo, a template or an AI idea. Add words and graphics to make every detail yours.','一次旅行、一只毛孩子、一句写给自己的话。从照片、模板或 AI 灵感开始，再添一点文字与个性，让每个细节属于你。')}</p>
    <p class="v35-about-signoff">${tr('Made by you. For you.','由你创作，只属于你。')}</p>
   </div>
  </section>
  <section class="v35-about-contact">
   <h2>${tr('Your next idea starts here.','下一份灵感，来自你。')}</h2>
   <div class="v35-guide-options">
    <button type="button" class="v35-entry v35-primary" data-shell-info="contact">${tr('Contact us','联系我们')} ↗</button>
    <button type="button" class="v35-entry v35-tertiary" data-shell-info="partners">${tr('Partner with us','合作咨询')} ↗</button>
   </div>
  </section>
 </article>`;
}
export function membershipInfoPage({account={},lang='en-US'}={}){
 const tr=(en,zh)=>say(lang,en,zh),subscription=account.subscription;
 const active=account.authenticated&&subscription&&Date.now()<subscription.endsAt;
 const gift=account.authenticated?Math.max(0,Number(account.trialRemaining)||0):0;
 const monthly=active?Math.max(0,(Number(subscription.monthlyLimit)||0)-(Number(subscription.used)||0)):0;
 return `<section class="v35-page v35-membership v35-wrap">${title(lang,'A little more imagination.','多一点想象。','Your actual balance is available in your account.','在账户中查看实际额度。')}<div class="v35-membership-body"><div class="v35-notice" role="status">${tr('Membership purchases are not available here yet. Your existing credits and benefits remain available under their current rules.','会员购买暂未开放，已有额度和权益仍按当前规则使用。')}</div>${account.authenticated?`<div class="v35-credit-balances"><div><strong>${gift}</strong><span>${tr('Gift generations remaining','赠送生成剩余次数')}</span></div><div><strong>${monthly}</strong><span>${tr('Monthly generations remaining','月度生成剩余次数')}</span></div></div>`:`<p class="v35-membership-signin">${tr('Sign in to view your actual credits.','登录后查看实际额度。')}</p>`}<p>${tr('Printing and AI generation are separate. Generation results and credit deductions are confirmed by the server.','打印与 AI 生成分别计费，生成结果和额度扣减由服务端确认。')}</p><div class="v35-guide-options">${link('#account',tr('Account & credit activity','账户与额度流水'),true)}${link('#choose?source=photo&studio=1',tr('Continue designing','继续设计'))}</div></div></section>`;
}
export function locationsPage({lang='en-US',station=null,hasScope=false,error='',busy=false,legacy=false}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 // Only the current successfully verified response may supply a map destination.
 const verified=station?{...station,coordinates:station.coordinates?.coordinate_type==='WGS84'?station.coordinates:null}:null;
 const availability={ready:tr('In-stock models listed below. Availability is checked again before ordering.','以下为当前有库存机型，下单前仍需核实。'),empty:tr('No available models at this station.','该设备暂无可用机型。'),updating:tr('Inventory is being refreshed. Try again shortly.','库存正在更新，请稍后刷新。')};
 return `<section class="v35-page v35-locations v35-wrap">${title(lang,'Your next stop, your new case.','下一站，你的专属手机壳。','Verify the printer in front of you.','请核实你面前的打印设备。')}${legacy?`<aside class="v35-notice">${tr('This older station preview is read-only. Use My orders on your phone for actual order and print confirmation.','旧设备演示入口已改为只读。请在手机「我的订单」查看实际订单并确认打印。')}</aside>`:''}<div class="v35-location-layout"><aside class="v35-location-guide"><h2>${tr('Find your printer.','找到你的打印设备。')}</h2><p>${tr('Nearby search is not available yet. We do not show estimated locations, distances or online status.','附近搜索暂未开放，当前不展示推测位置、距离或在线状态。')}</p>${stationScanPrompt(lang)}<p class="v35-page-note">${tr('Scanning selects device context only. Existing orders keep their target device.','扫码仅选择设备上下文，已有订单保留原目标设备。')}</p><div class="v35-location-links">${link('#kiosk-upload',tr('Send photo to Kiosk (S1)','扫码传图至机台 (S1)'),true)}${link('#orders',tr('My orders','我的订单'))}</div></aside><section class="v35-station-card" aria-label="${tr('Station details','设备资料')}">${verified?`${stationIdentity(verified,{lang})}<p class="v35-result-count" role="status">${esc(availability[verified.inventory?.availability]||tr('Inventory not verified.','库存待核实。'))}</p><ul class="v35-station-models">${(verified.models||[]).map(model=>`<li>${esc(model.brand)} <strong>${esc(model.name)}</strong></li>`).join('')}</ul><p class="v35-page-note">${tr('Station details do not guarantee online status, stock reservation or print calibration.','设备资料不代表在线承诺、库存预留或打印校准完成。')}</p>`:`<div class="v35-empty"><span class="v35-empty-icon" aria-hidden="true">⌖</span><h2>${tr(hasScope?'Station verification required.':'No printer selected.',hasScope?'设备待核实。':'尚未识别设备。')}</h2><p role="status">${esc(hasScope?deviceInfoErrorMessage(error||'connection',lang):tr('Scan the station QR code on the printer screen to see its actual details.','扫描设备屏上的二维码后查看实际资料。'))}</p></div>`}${hasScope?`<button type="button" class="v35-entry v35-tertiary" data-action="refresh-device-info" aria-busy="${busy}" ${busy?'disabled':''}>${busy?tr('Checking station…','正在核实设备…'):tr('Refresh station details','刷新设备信息')}</button>`:''}</section></div></section>`;
}

export function kioskUploadPage({lang='en-US',sessionId='',photo='',fileName='',uploaded=false,busy=false,error=''}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 const cleanSession=String(sessionId||'').trim();
 return `<section class="v35-page v35-s1-page v35-wrap">
  <a class="v35-back" href="#locations">← ${tr('Print locations','打印网点')}</a>
  ${title(lang,'Send your photo straight to the Kiosk.','手机选图，一键推送至机台。','No app download or sign-in required. Pick a photo from your phone album and beam it directly to the POPOMO screen in front of you.','无需下载 App 或登录，从手机相册选图即可直传至眼前的 POPOMO 机台屏幕。')}
  <div class="v35-s1-layout">
   <div class="v35-s1-card">
    <div class="v35-s1-session-bar">
     <label for="kiosk-s1-session">${tr('Kiosk Session ID','机台配对会话 ID')}</label>
     <div class="v35-s1-session-input-row">
      <input id="kiosk-s1-session" type="text" maxlength="32" value="${esc(cleanSession)}" placeholder="${tr('e.g. KCM-8421 (auto-filled by QR)','例如 KCM-8421（扫码自动填入）')}" autocomplete="off">
      <span class="v35-s1-pill ${cleanSession?'is-linked':''}"><i class="v35-s1-dot" aria-hidden="true"></i>${cleanSession?tr('Paired','已配对'):tr('Enter or scan','待输入/扫码')}</span>
     </div>
    </div>
    <input type="file" id="kiosk-s1-file" accept="image/*" hidden>
    ${photo?`<div class="v35-s1-preview"><div class="v35-s1-preview-frame"><img src="${esc(photo)}" alt="${tr('Selected photo for Kiosk','已选待传照片')}"><button type="button" class="v35-s1-repick-btn" data-s1-action="pick">↻ ${tr('Replace photo','更换照片')}</button></div><div class="v35-s1-preview-meta"><strong>${esc(fileName||tr('Selected photo','已选择照片'))}</strong><span>✓ ${tr('Used for this case only · Never published','仅用于本次定制 · 绝不公开')}</span></div></div>`:`<button type="button" class="v35-s1-dropzone" data-s1-action="pick"><span class="v35-s1-drop-icon" aria-hidden="true">📷</span><strong>${tr('Tap to choose a photo from your album','点击从手机相册选图 / 拍照')}</strong><span>${tr('JPG, PNG, HEIC · High resolution recommended','支持 JPG / PNG / HEIC · 建议高清原图')}</span></button>`}
    ${error?`<p class="v35-s1-error" role="alert">${esc(error)}</p>`:''}
    ${uploaded?`<div class="v35-s1-status is-success" role="status"><strong>${tr('Photo staged for Kiosk handoff (UI Ready)','照片已就绪（S1 前端交互已就位）')}</strong><p>${tr('Session','会话')} <code>${esc(cleanSession)}</code> · ${tr('Backend Kiosk session relay API is pending integration; once connected, your photo will appear on the Kiosk screen within 2 seconds.','后端机台会话传图接口待对接；接口上线后 2 秒内将自动推送至机台屏幕。')}</p></div>`:''}
    <div class="v35-s1-actions">
     <button type="button" class="v35-entry v35-primary" data-s1-action="send" ${busy||!photo?'disabled':''}>${busy?tr('Sending…','推送中…'):!photo?tr('Select a photo first','请先选择相册照片'):uploaded?tr('Send again to Kiosk','重新推送至机台'):tr('Confirm & send to Kiosk','确认上传到大屏')} ↗</button>
     ${photo?`<button type="button" class="v35-entry v35-tertiary" data-s1-action="reset">${tr('Clear','清空')}</button>`:''}
    </div>
   </div>
   <aside class="v35-s1-recovery">
    <h2>${tr('In a hurry? Keep designing on your phone.','赶时间？也可以直接在手机上继续做。')}</h2>
    <p>${tr('Even if you step away from the Kiosk, you can continue editing on your phone, try AI styles, and order for nearby pickup or courier delivery anytime.','即使离开机台，你也可以直接把照片带入手机端工作台继续编辑或体验 AI 风格，随时自提或快递下单。')}</p>
    <div class="v35-guide-options">
     ${link('#choose?source=photo',tr('Continue in Phone Studio','在手机端继续设计'),true)}
     ${link('#locations',tr('Verify station QR','核验机台二维码'))}
    </div>
   </aside>
  </div>
 </section>`;
}

// Entity aliases keep the original query (including station and language) and section.
export function publicPageDestination(value){
 const source=new URL(value),routes={'works-center.html':'designs','work-detail.html':'work','how-to.html':'how-it-works','about.html':'about','printers.html':'printers','print-locations.html':'locations','customize.html':'choose','my-designs.html':'my-designs','account.html':'account','checkout.html':'checkout'};
 if(source.pathname.endsWith('/mobile-preview.html')){const target=new URL('./customize.html',source);target.search=source.search;target.hash=source.hash;return target.href;}
 let route=routes[source.pathname.split('/').at(-1)];if(!route)return null;
 if(route==='checkout')route=source.searchParams.get('order')?'payment':source.searchParams.get('view')==='orders'?'orders':'checkout';
 const target=new URL('./',source),params=new URLSearchParams(source.search);
 if(source.hash)params.set('section',source.hash.slice(1));
 target.search=source.search;target.hash=route+(params.size?'?'+params:'');return target.href;
}
