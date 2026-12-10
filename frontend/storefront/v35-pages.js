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
 const flow=[
  [
   'is-pink','01','./assets/v35/guide/guide-ui-1-studio.png',
   tr('POPOMO AI Studio and custom design workspace screenshot','POPOMO AI 工作室与自定义设计界面实拍'),
   tr('Design your case','选图设计'),
   tr('Use AI Studio with your photo, or customize with templates, frames, stickers and text.','用 AI 工作室一键变身，或在自定义设计里搭配模板、相框、贴纸和文字。')
  ],
  [
   'is-teal','02','./assets/v35/guide/guide-ui-2-review.png',
   tr('POPOMO design preview and matching lockscreen wallpaper screen','POPOMO 预览确认与同款壁纸解锁界面实拍'),
   tr('Preview & unlock wallpaper','预览并解锁壁纸'),
   tr('Pick your phone model and Standard or Magnetic finish, check the camera cutout, and unlock a matching lockscreen wallpaper.','选好机型与标准/磁吸款，核对镜头开孔，预览时还能解锁同款高清锁屏壁纸。')
  ],
  [
   'is-ink','03','./assets/v35/guide/guide-ui-3-checkout.png',
   tr('POPOMO checkout screen showing nearby station pickup and ship to home','POPOMO 结算页机台自取与快递到家界面实拍'),
   tr('Pick up or ship to home','自取或快递到家'),
   tr('At checkout, choose nearby printing at a POPOMO station or shipping to a US address.','结算时可选择附近 POPOMO 网点现场打印，或快递到美国收件地址。')
  ]
 ].map(([tone,num,src,alt,head,sub])=>`<li><figure><img src="${src}" alt="${alt}" loading="lazy" width="1280" height="800"><b class="${tone}">${num}</b></figure><div><strong>${head}</strong><span>${sub}</span></div></li>`).join('');
 const stationSteps=[
  ['01',tr('Scan or pick a station','先扫码或选好机台'),tr('Scan the QR code on the POPOMO screen before ordering, or select your station at checkout.','下单前扫描机台屏幕二维码，或在结算页选定目标打印网点。')],
  ['02',tr('Preview & pay','预览确认并付款'),tr('Check your phone model and camera cutout on the preview page, then complete your order.','在预览页核对机型和镜头开孔（可领同款壁纸），确认后完成付款。')],
  ['03',tr('Print from My orders','在「我的订单」开印取壳'),tr('At the printer, open My orders and confirm printing on your phone. Once the printer dispenses your case, collect it from the tray.','到设备前打开手机上的「我的订单」，确认开印。设备出货后，请从取货口取走手机壳。')]
 ].map(([num,head,sub])=>`<li><span class="v35-guide-v2-num">${num}</span><div><strong>${head}</strong><p>${sub}</p></div></li>`).join('');
 const deliverySteps=[
  ['01',tr('Design & pick model','创作并选好机型'),tr('Create in AI Studio or Custom Design, then choose your phone model and Standard or Magnetic case.','在 AI 工作室或自定义设计完成作品，选好机型与标准/磁吸壳体。')],
  ['02',tr('Choose Ship to home','选择「快递到家」'),tr('At checkout, select Ship to home, enter your US shipping address, and review the shipping fee.','结算时选择快递到家，填写美国收件地址，并核对运费。')],
  ['03',tr('Made & shipped to you','制作并发货'),tr('We print and ship your custom case. Check your latest status anytime in My orders.','我们为你制作并寄出，订单状态随时可在「我的订单」查看。')]
 ].map(([num,head,sub])=>`<li><span class="v35-guide-v2-num">${num}</span><div><strong>${head}</strong><p>${sub}</p></div></li>`).join('');
 const faq=[
  [tr('Will scanning a station QR code print or charge automatically?','扫描机台二维码会自动扣款或打印吗？'),tr('Scanning only selects the printer in front of you. Payment and printing always require your confirmation on your phone.','扫码仅用于选择眼前的设备。付款与开始打印都需要你在手机上手动确认。')],
  [tr('How are AI generations counted?','AI 生成次数怎么算？'),tr('Gift and monthly AI generations are counted separately from printing. Sign in to view your actual balance; results and deductions are confirmed by the server.','赠送次数和月度次数与打印分开计费。登录后可在账户中查看实际额度，生成结果和扣减以服务端为准。')],
  [tr('How are my drafts saved?','设计草稿是怎么保存的？'),tr('Drafts are saved automatically in your current browser so you can continue in My designs. They are not cloud backups, so avoid clearing site data before ordering.','草稿会自动保存在当前浏览器中，可在「我的设计」随时继续。草稿暂不提供云同步，下单前请勿清除浏览器数据。'),'save'],
  [tr('My phone model is missing. What should I do?','找不到我的手机型号怎么办？'),tr('Before scanning a station, all published models are shown. After scanning, only models available at that station are listed. If yours is missing, that station may be out of stock—try another station or choose home delivery.','未扫码时显示全部已发布机型；扫码后仅显示该机台有库存的机型。若暂缺，可换一台机台或改选快递到家。')],
  [tr('Can I track my home delivery parcel?','快递到家可以查物流吗？'),tr('Parcel tracking numbers are not shown in-app yet. You can check your latest order status in My orders.','暂未接入实时物流轨迹，订单制作与发货状态请在「我的订单」查看。')]
 ].map(([q,a,id])=>`<details class="v35-faq-item"${id?` id="${id}"`:''}><summary>${q}</summary><p>${a}</p></details>`).join('');
 return `<article class="v35-page v35-guide-page v35-guide-v2">
  <header class="v35-teal-subhero v35-guide-hero v35-guide-v2-hero">
   <div class="v35-wrap v35-guide-v2-head">
    <p class="v35-kicker">${tr('HOW IT WORKS','使用教程')}</p>
    <h1>${tr('Three steps to <em>your own case.</em>','三步做出，<em>你的专属手机壳。</em>')}</h1>
    <p class="v35-guide-v2-lead">${tr('Pick a photo, preview your case, then print at a POPOMO station or get it delivered.','选一张喜欢的照片，实时预览效果，再选择现场自取或快递到家。')}</p>
    <div class="v35-guide-options">${link('#choose?source=photo&studio=1',tr('Start designing','开始设计'),true)}${link('#designs',tr('Browse templates','浏览模板'))}</div>
   </div>
   <div class="v35-wrap v35-guide-v2-overview">
    <ol class="v35-guide-flow">${flow}</ol>
   </div>
  </header>
  <section class="v35-guide-band is-white v35-guide-v2-paths" id="steps" aria-labelledby="v35-guide-paths-title">
   <div class="v35-wrap">
    <div class="v35-guide-v2-section-head">
     <p class="v35-kicker">${tr('TWO WAYS TO COLLECT','两种拿货方式')}</p>
     <h2 id="v35-guide-paths-title">${tr('Choose how you want to get it.','按你的场景，二选一。')}</h2>
    </div>
    <div class="v35-guide-tabs">
     <input class="v35-guide-tab-input" type="radio" name="v35-guide-mode" id="v35-guide-mode-station" checked>
     <input class="v35-guide-tab-input" type="radio" name="v35-guide-mode" id="v35-guide-mode-delivery">
     <div class="v35-guide-tab-bar" role="tablist" aria-label="${tr('Fulfillment method','获取方式')}">
      <label class="v35-guide-tab-btn" for="v35-guide-mode-station">${tr('At a POPOMO station','机台现场自取')}</label>
      <label class="v35-guide-tab-btn" for="v35-guide-mode-delivery">${tr('Delivered to your door','快递送到家')}</label>
     </div>
     <div class="v35-guide-tab-panel is-station" id="print">
      <ol class="v35-guide-v2-steps">${stationSteps}</ol>
      <div class="v35-guide-v2-panel-foot">${link('#locations',tr('Scan station QR code','扫描机台二维码'))}${link('#orders',tr('My orders','我的订单'))}</div>
     </div>
     <div class="v35-guide-tab-panel is-delivery">
      <ol class="v35-guide-v2-steps">${deliverySteps}</ol>
      <div class="v35-guide-v2-panel-foot">${link('#choose?source=photo&studio=1',tr('Start designing for delivery','开始设计并邮寄'))}</div>
     </div>
    </div>
   </div>
  </section>
  <section class="v35-guide-band is-canvas v35-guide-showcase" aria-labelledby="v35-guide-showcase-title">
   <div class="v35-wrap">
    <div class="v35-guide-v2-section-head">
     <p class="v35-kicker">${tr('FROM PHOTO TO FINISHED CASE','从照片到成品')}</p>
     <h2 id="v35-guide-showcase-title">${tr('Made to feel like yours.','每个细节，都如你所见。')}</h2>
    </div>
    <ul class="v35-guide-showcase-grid">
     <li><figure><img src="./assets/v35/guide/guide-step-1-pick.jpg" alt="${tr('Pet photo next to matching custom phone case','宠物拍立得与同款定制手机壳')}" loading="lazy" width="480" height="640"></figure><span>${tr('Your favorite photo','你的专属照片')}</span></li>
     <li><figure><img src="./assets/v35/guide/guide-step-2-order.jpg" alt="${tr('Glossy custom phone case with precision camera cutout','清透亮面定制手机壳与精准镜头开孔')}" loading="lazy" width="480" height="640"></figure><span>${tr('Glossy finish & exact fit','清透亮面 · 精准贴合')}</span></li>
     <li><figure><img src="./assets/v35/guide/guide-step-3-collect.jpg" alt="${tr('Custom phone case inside a cream and lavender gift box','装在精品抽屉礼盒里的定制手机壳')}" loading="lazy" width="480" height="640"></figure><span>${tr('Ready to unbox','精致成品 · 随时开箱')}</span></li>
    </ul>
   </div>
  </section>
  <section class="v35-guide-band is-white v35-guide-faq" id="faq">
   <div class="v35-wrap">
    <h2 class="v35-guide-subtitle">${tr('Good to know','常见问题')}</h2>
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
