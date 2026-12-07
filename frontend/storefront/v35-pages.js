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
 const jumpNav=`<nav class="v35-section-links" aria-label="${tr('Tutorial sections','教程章节')}">${[['steps','01','is-pink','Pick','选图'],['save','02','is-teal','Order','下单'],['print','03','is-ink','Collect','拿货']].map(([id,num,tone,en,zh])=>`<a href="#how-it-works?section=${id}"><b class="${tone}">${num}</b><span>${tr(en,zh)}</span></a>`).join('')}</nav>`;
 const flow=[
  ['is-pink','01','./assets/v35/guide/guide-step-1-pick.webp',tr('A pet photo turning into a phone case design','宠物照片变成手机壳设计'),tr('Pick','选图'),tr('Album, template or AI. Start anywhere.','相册、模板、AI，从哪开始都行。')],
  ['is-teal','02','./assets/v35/guide/guide-step-2-order.webp',tr('Choosing a case colour and confirming the order','选择壳色并确认下单'),tr('Order','下单'),tr('Choose your model, check the price, pay.','选好型号，确认费用，付款。')],
  ['is-ink','03','./assets/v35/guide/guide-step-3-collect.webp',tr('Scanning a printer QR code, or receiving a parcel at home','扫设备二维码取货，或收快递'),tr('Collect','拿货'),tr('Pick it up at a printer, or get it delivered.','到设备前取，或快递到家。')]
 ].map(([tone,num,src,alt,head,sub])=>`<li><figure><img src="${src}" alt="${alt}" loading="lazy" width="480" height="600"><b class="${tone}">${num}</b></figure><div><strong>${head}</strong><span>${sub}</span></div></li>`).join('');
 const assure=[
  [tr('Saved automatically','设计自动保存'),tr('Continue anytime from My designs in this browser.','在本浏览器的「我的设计」随时继续。')],
  [tr('Preview before paying','付款前先预览'),tr('Check the model and camera cutout before you order.','先核对机型和镜头开孔，再下单。')],
  [tr('Scanning never prints alone','扫码不会自动打印'),tr('Payment and printing are confirmed on your phone.','付款与开印都由你在手机上确认。')],
  [tr('Track in My orders','订单页看进度'),tr('See order status in one place.','订单状态都在这一处查看。')]
 ].map(([head,sub])=>`<li><strong>${head}</strong><span>${sub}</span></li>`).join('');
 const faq=[
  [tr('How are AI generations counted?','AI 生成次数怎么算？'),tr('Gift and monthly generations are counted separately from printing. Your actual balance is in your account, and the server confirms results and deductions.','赠送次数和月度次数与打印分开计费，实际额度请在账户中查看，生成结果和扣减以服务端为准。')],
  [tr('How long are designs kept?','设计能保存多久？'),tr('Drafts are kept in this browser only and are not cloud backups. Clearing site data removes drafts that have not been ordered.','草稿只保存在当前浏览器，没有云备份。清除网站数据会丢失尚未下单的草稿。')],
  [tr('My phone model is missing. What now?','找不到我的机型怎么办？'),tr('Without a scanned printer, all published models are listed. After you scan a printer, only models available at that printer are shown. If yours is missing, that printer may be out of stock or updating, so try another printer or check again shortly.','未扫码时显示全部已发布机型；扫码指定设备后，只显示该设备可打印的机型。找不到时，可能是该设备暂无库存或正在更新，请换一台设备或稍后再试。')]
 ].map(([q,a])=>`<details class="v35-faq-item"><summary>${q}</summary><p>${a}</p></details>`).join('');
 return `<article class="v35-page v35-guide-page">
  <header class="v35-teal-subhero v35-guide-hero">
   <div class="v35-wrap v35-guide-hero-grid">
    <div class="v35-guide-hero-copy">
     <h1>${tr('One photo. <em>Your own phone case.</em>','一张照片，<em>变成你的手机壳。</em>')}</h1>
     <p>${tr('Pick a photo, order, then collect it at a printer or have it delivered.','选一张图，下单，到设备前取，或让它寄到家。')}</p>
     <div class="v35-guide-options">${link('#choose?source=photo&studio=1',tr('Start designing','开始设计'),true)}${link('#how-it-works?section=steps',tr('See how it works','看看怎么做'))}</div>
     ${jumpNav}
    </div>
    <figure class="v35-guide-hero-art">
     <img src="./assets/v35/ai-creation-cover.webp" alt="${tr('A photo turning into a custom phone case','照片变成定制手机壳的创意示意')}" width="520" height="520">
    </figure>
   </div>
  </header>
  <section class="v35-guide-band is-white v35-guide-overview" aria-label="${tr('Three steps at a glance','三步总览')}">
   <div class="v35-wrap">
    <ol class="v35-guide-flow">${flow}</ol>
   </div>
  </section>
  <section class="v35-guide-band is-canvas" id="steps">
   <div class="v35-wrap v35-guide-step">
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-pink"><b>01</b><span>${tr('Pick','选图')}</span></p>
     <h2>${tr('Pick a base and make it yours.','选个起点，做成你的。')}</h2>
     <ul class="v35-guide-points">
      <li>${tr('Start from your photo, a template or AI.','相册照片、精选模板、AI 创作，任选一个起点。')}</li>
      <li>${tr('Move and scale it, then add text, frames or stickers.','拖动、缩放，还能加文字、相框和贴纸。')}</li>
      <li>${tr('Check the camera cutout in the live preview.','在实时预览里核对镜头开孔。')}</li>
     </ul>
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
       <img src="./assets/ai-styles/pets-original.png" alt="${tr('Sample pet photo','萌宠原图示例')}" loading="lazy" width="120" height="140">
       <figcaption>${tr('Your photo','你的原图')}</figcaption>
      </figure>
      <span class="v35-mock-arrow" aria-hidden="true">✦ →</span>
      <div class="v35-mock-phone">
       <img src="./assets/ai-style-pack/pet-pop-stickers.png" alt="${tr('AI styled phone case example','AI 风格手机壳示例')}" width="220" height="400">
       <span class="v35-mock-camera" aria-hidden="true"><i></i><i></i><i></i></span>
      </div>
     </div>
     <div class="v35-mock-footer">
      <div class="v35-mock-tools"><span>${tr('Photo','照片')}</span><span>${tr('Frames','相框')}</span><span>${tr('Stickers','贴纸')}</span><span>${tr('Text','文字')}</span></div>
     </div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-white" id="save">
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
      </div>
     </div>
    </div>
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-teal"><b>02</b><span>${tr('Order','下单')}</span></p>
     <h2>${tr('Pick your model, check, order.','选好型号，确认，下单。')}</h2>
     <ul class="v35-guide-points">
      <li>${tr('Pick your exact phone model and case style.','选准确的手机型号和壳体款式。')}</li>
      <li>${tr('Choose on-site pickup or home delivery, check the price, then pay.','选现场自取或快递到家，确认费用后再付款。')}</li>
      <li>${tr('Designs save in this browser, so you can come back from My designs.','设计会自动保存在本浏览器，随时到「我的设计」继续。')}</li>
     </ul>
     <p class="v35-page-note">${tr('Local browser drafts are not cloud backups. Keep using the same browser without clearing site data.','本机草稿暂不提供云同步，请保留当前浏览器数据以免丢失未下单草稿。')}</p>
     <div class="v35-guide-options">${link('#my-designs',tr('My designs','我的设计'),true)}${link('#choose?studio=1',tr('Open editor','打开编辑器'))}</div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-canvas" id="print">
   <div class="v35-wrap v35-guide-step">
    <div class="v35-guide-copy">
     <p class="v35-step-badge is-ink"><b>03</b><span>${tr('Collect','拿货')}</span></p>
     <h2>${tr('Two ways to get it.','两种拿法，二选一。')}</h2>
     <p>${tr('Pick one at checkout: collect it at a POPOMO printer, or have it delivered to your door.','下单时选一种：到 POPOMO 设备前自取，或者快递到家。')}</p>
     <aside class="v35-tip-strip" role="note"><strong>${tr('Good to know','温馨提示')}</strong><p>${tr('Scanning a station QR only selects the printer in front of you. Payment and printing always require confirmation on your phone. Dispensed does not mean collected; check the pickup tray before leaving.','扫描设备二维码仅用于绑定眼前机台，付款与开印均需在你的手机上手动确认；打印完成出货后请及时从取货口领取。')}</p></aside>
     <div class="v35-guide-options">${link('#orders',tr('My orders','我的订单'),true)}${link('#locations',tr('Print locations','打印网点'))}</div>
    </div>
    <div class="v35-guide-visuals">
     <div class="v35-guide-visual v35-mock-card v35-print-steps" aria-label="${tr('On-site print and pickup timeline','现场打印与取件步骤示意')}">
      <div class="v35-mock-topbar">
       <span class="v35-mock-status-pill">✦ ${tr('At a printer','到设备前取')}</span>
       <span class="v35-mock-model">${tr('On-site pickup','现场自取')}</span>
      </div>
      <ol>
       <li><div><strong>${tr('Scan the printer','扫描设备二维码')}</strong><span>${tr('Scan the QR code on the POPOMO screen to select the printer in front of you.','扫描设备屏幕上的二维码，选中眼前的这台设备。')}</span></div></li>
       <li><div><strong>${tr('Confirm on your phone','手机确认并推单')}</strong><span>${tr('Review your paid order and tap Print now when standing at the kiosk.','到设备前核对已付订单，点击「立即打印」开始制作。')}</span></div></li>
       <li><div><strong>${tr('Follow status & collect','查看进度并取件')}</strong><span>${tr('Track progress in My orders and pick up from the tray.','在「我的订单」查看打印进度，完成后从取货口领取。')}</span></div></li>
      </ol>
     </div>
     <div class="v35-guide-visual v35-mock-card is-elevated v35-print-steps" aria-label="${tr('Home delivery steps','快递到家步骤示意')}">
      <div class="v35-mock-topbar">
       <span class="v35-mock-status-pill">✦ ${tr('Delivered to you','寄到你手上')}</span>
       <span class="v35-mock-model">${tr('Home delivery','快递到家')}</span>
      </div>
      <ol>
       <li><div><strong>${tr('Add your address','填写收件信息')}</strong><span>${tr('Enter the recipient and address at checkout. No printer scan needed.','在结算页填写收件人和地址，无需扫描设备。')}</span></div></li>
       <li><div><strong>${tr('Pay, shipping included','付款，费用含运费')}</strong><span>${tr('The total shows print price and shipping before you pay.','付款前会显示打印费用和运费合计。')}</span></div></li>
       <li><div><strong>${tr('We make and ship it','我们制作并发货')}</strong><span>${tr('There is no parcel tracking yet. Check My orders for status.','暂无物流轨迹，订单状态请在「我的订单」查看。')}</span></div></li>
      </ol>
     </div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-white v35-guide-faq" id="faq">
   <div class="v35-wrap">
    <h2 class="v35-guide-subtitle">${tr('Before you start','开始前，先放心')}</h2>
    <ul class="v35-guide-assure">${assure}</ul>
    <div class="v35-faq-list">${faq}</div>
    <div class="v35-guide-cta">${link('#choose?source=photo&studio=1',tr('Start designing my case','开始设计我的手机壳'),true)}</div>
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
    <div class="v35-guide-options">${link('#choose?source=photo&studio=1',tr('Start my design','开始我的设计'),true)}${link('#about?section=our-story',tr('Meet POPOMO','认识 POPOMO'))}</div>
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
    ${link('#choose?source=photo&studio=1',tr('Start designing','开始设计'),true)}
    <button type="button" class="v35-entry v35-tertiary" data-shell-info="contact">${tr('Contact us','联系我们')} ↗</button>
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
 return `<section class="v35-page v35-locations v35-wrap">${title(lang,'Your next stop, your new case.','下一站，你的专属手机壳。','Verify the printer in front of you.','请核实你面前的打印设备。')}${legacy?`<aside class="v35-notice">${tr('This older station preview is read-only. Use My orders on your phone for actual order and print confirmation.','旧设备演示入口已改为只读。请在手机「我的订单」查看实际订单并确认打印。')}</aside>`:''}<div class="v35-location-layout"><aside class="v35-location-guide"><h2>${tr('Find your printer.','找到你的打印设备。')}</h2><p>${tr('Nearby search is not available yet. We do not show estimated locations, distances or online status.','附近搜索暂未开放，当前不展示推测位置、距离或在线状态。')}</p>${stationScanPrompt(lang)}<p class="v35-page-note">${tr('Scanning selects device context only. Existing orders keep their target device.','扫码仅选择设备上下文，已有订单保留原目标设备。')}</p><div class="v35-location-links">${link('#orders',tr('My orders','我的订单'),true)}${link('#choose?source=photo&studio=1',tr('Start designing','开始设计'))}</div></aside><section class="v35-station-card" aria-label="${tr('Station details','设备资料')}">${verified?`${stationIdentity(verified,{lang})}<p class="v35-result-count" role="status">${esc(availability[verified.inventory?.availability]||tr('Inventory not verified.','库存待核实。'))}</p><ul class="v35-station-models">${(verified.models||[]).map(model=>`<li>${esc(model.brand)} <strong>${esc(model.name)}</strong></li>`).join('')}</ul><p class="v35-page-note">${tr('Station details do not guarantee online status, stock reservation or print calibration.','设备资料不代表在线承诺、库存预留或打印校准完成。')}</p>`:`<div class="v35-empty"><span class="v35-empty-icon" aria-hidden="true">⌖</span><h2>${tr(hasScope?'Station verification required.':'No printer selected.',hasScope?'设备待核实。':'尚未识别设备。')}</h2><p role="status">${esc(hasScope?deviceInfoErrorMessage(error||'connection',lang):tr('Scan the station QR code on the printer screen to see its actual details.','扫描设备屏上的二维码后查看实际资料。'))}</p></div>`}${hasScope?`<button type="button" class="v35-entry v35-tertiary" data-action="refresh-device-info" aria-busy="${busy}" ${busy?'disabled':''}>${busy?tr('Checking station…','正在核实设备…'):tr('Refresh station details','刷新设备信息')}</button>`:''}</section></div></section>`;
}

export function kioskUploadPage({lang='en-US',transfer=false,photo='',fileName='',uploaded=false,busy=false,error=''}={}){
 const tr=(en,zh)=>say(lang,en,zh);
 return `<section class="v35-page v35-s1-page v35-wrap">
  ${title(lang,'Upload a photo to the kiosk','扫码传照片到大屏','Choose a photo for the kiosk in front of you.','选择一张照片，传到面前的设备。')}
  <div class="v35-s1-card">
   ${!transfer?`<p role="status">${tr('On the kiosk, tap Upload from phone and scan the QR code.','请在大屏点「手机扫码传图」，再扫描新二维码。')}</p><div class="v35-guide-options">${link('#choose?source=photo&studio=1',tr('Start designing on phone','在手机上开始设计'),true)}${link('#locations',tr('Back to print locations','返回打印网点'))}</div>`:
     uploaded?`<div class="v35-s1-status is-success" role="status"><strong>${tr('Photo uploaded','照片已上传')}</strong><p>${tr('Return to the large screen to continue your design.','请回到大屏继续设计。')}</p></div>`:
     `<input type="file" id="kiosk-s1-file" accept="image/jpeg,image/png,image/webp" hidden>
      ${photo?`<div class="v35-s1-preview"><div class="v35-s1-preview-frame"><img src="${esc(photo)}" alt="${tr('Selected photo','已选照片')}"></div><div class="v35-s1-preview-meta"><strong>${esc(fileName)}</strong></div></div>`:''}
      ${error?`<p class="v35-s1-error" role="alert">${esc(error)}</p>`:''}
      <div class="v35-s1-actions">
       <button type="button" class="v35-entry v35-tertiary" data-s1-action="pick" ${busy?'disabled':''}>${photo?tr('Replace photo','更换照片'):tr('Choose photo','选择照片')}</button>
       <button type="button" class="v35-entry v35-pink-cta" data-s1-action="send" ${busy||!photo?'disabled':''}>${busy?tr('Uploading…','正在上传…'):tr('Upload to kiosk','上传到大屏')}</button>
      </div>`}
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
