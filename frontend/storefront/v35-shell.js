import {homeAI,handleHomeControl} from './v35-home.js';
import {PRINT_PRICE} from './simple-pricing.js';
// V35 presentation only. Identity, inventory, uploads and orders stay in their services.
const text=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const defaultAvatar='./assets/v35/avatar-popomo.svg';
const safeAvatar=src=>{
 const value=typeof src==='string'?src.trim():'';
 return /^(?:\.\/|\/(?!\/)|data:image\/)/.test(value)?value:defaultAvatar;
};
const supportEmail='13342827869@163.com';
const mark='<img class="v35-logo-img" src="./assets/v35/popomo-logo.png" alt="POPOMO" width="1024" height="195" decoding="async">';
const symbols={user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',spark:'<path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3z"/>'};
const svg=name=>`<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
export function shellHeader({lang='en-US',authenticated=false,language='',route='home',displayName='',avatar=''}={}){
 const say=(en,zh)=>text(lang,en,zh);
 const link=(href,en,zh)=>`<a href="${href}" ${route===href.slice(1).split('?')[0]?'aria-current="page"':''}>${say(en,zh)}</a>`;
 const links=()=>`${link('#home','Home','首页')}${link('#choose?studio=1','Create','开始创作')}${link('#designs','Works center','作品中心')}${link('#how-it-works','How to use','使用教程')}`;
 const trimmedName=String(displayName??'').trim();
 const label=esc(trimmedName||say('Account','我的账号'));
 const accountAvatar=esc(safeAvatar(avatar));
 const accountContent=authenticated
  ?`<img class="v35-account-avatar" src="${accountAvatar}" alt="" width="26" height="26"><span class="v35-account-name" translate="no">${label}</span><svg class="v35-account-caret" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4.5 6.5 3.5 3.5 3.5-3.5"/></svg>`
  :`<span>${say('Sign in','登录')}</span>`;
 const accountTrigger=authenticated
  ?`<button type="button" class="v35-account is-auth" data-shell-account aria-haspopup="menu" aria-expanded="false" aria-controls="v35-account-dropdown"${route==='account'?' aria-current="page"':''} aria-label="${say('Account menu','账号菜单')}">${accountContent}</button>`
  :`<a class="v35-account" href="#account"${route==='account'?' aria-current="page"':''} aria-label="${say('Sign in','登录')}">${accountContent}</a>`;
 const accountSlot=authenticated
  ?`<div class="v35-account-menu">${accountTrigger}<div id="v35-account-dropdown" class="v35-account-dropdown" role="menu" aria-label="${say('Account menu','账号菜单')}"><a role="menuitem" href="#account"${route==='account'?' aria-current="page"':''}>${say('My account','个人中心')}</a><a role="menuitem" href="#my-designs"${route==='my-designs'?' aria-current="page"':''}>${say('My designs','我的设计')}</a><a role="menuitem" href="#orders"${route==='orders'?' aria-current="page"':''}>${say('My orders','我的订单')}</a><hr><button type="button" role="menuitem" class="v35-account-dropdown-signout" data-customer-action="logout">${say('Sign out','退出登录')}</button></div></div>`
  :accountTrigger;
 return `<div class="v35-topbar"><span>${say('Your moments. Made yours.','把每个瞬间，做成你的专属。')}</span><div>${link('#orders','My orders','我的订单')}${link('#my-designs','My designs','我的设计')}${language}</div></div><header class="v35-header"><a class="v35-wordmark" href="#home" aria-label="${say('POPOMO home','POPOMO 首页')}">${mark}</a><nav class="v35-desktop-nav" aria-label="${say('Main navigation','主导航')}">${links()}</nav>${accountSlot}<button class="v35-menu-button" type="button" data-shell-menu aria-controls="v35-menu" aria-expanded="false" aria-label="${say('Open menu','打开菜单')}">${svg('menu')}</button><button class="v35-contact" type="button" data-shell-info="contact">${say('Contact us','联系我们')} ↗</button></header><dialog id="v35-menu" class="v35-menu" aria-labelledby="v35-menu-title"><div class="v35-dialog-head"><h2 id="v35-menu-title" class="v35-wordmark">${mark}</h2><button type="button" data-shell-close aria-label="${say('Close menu','关闭菜单')}"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><nav aria-label="${say('Mobile navigation','手机导航')}">${links()}</nav><div class="v35-menu-bottom"><div class="v35-menu-language"><span>${say('Language','语言')}</span><div class="v35-language-options" role="group" aria-label="${say('Language','语言')}"><button type="button" data-shell-language="zh-CN" aria-pressed="${lang==='zh-CN'}">中文</button><button type="button" data-shell-language="en-US" aria-pressed="${lang==='en-US'}">English</button></div></div><p>${say('A little more you.','多一点你的风格。')}</p></div></dialog>`;
}
export function shellFooter(lang='en-US',home=false){
 const languageAnchor=lang==='zh-CN'?'#zh':'';
 const legalLinks=`<nav class="v35-legal-links" aria-label="${text(lang,'Legal','法律信息')}"><a href="./privacy.html${languageAnchor}">${text(lang,'Privacy Policy','隐私政策')}</a><a href="./terms.html${languageAnchor}">${text(lang,'Terms of Service','服务条款')}</a></nav>`;
 const socials=`<div class="v35-socials"><a href="https://www.facebook.com/share/19dHLK9ieE/?mibextid=wwXIfr" aria-label="POPOMO Facebook" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M14 22v-9h3l.5-4H14V7c0-1.2.3-2 2-2h2V1.5c-.6-.1-1.8-.3-3-.3-3 0-5 1.9-5 5.3V9H7v4h3v9z"/></svg></a><a href="https://www.instagram.com/popomo_customs" aria-label="POPOMO Instagram" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg></a></div>`;
 return `<footer class="v35-footer${home?' v35-home-footer':''}"><div class="v35-footer-brand"><a class="v35-wordmark" href="#home" aria-label="POPOMO">${mark}</a><p>${text(lang,'A little more you.','多一点你的风格。')}</p></div><div class="v35-footer-links"><a href="#orders">${text(lang,'My orders','我的订单')}</a><button type="button" data-shell-info="station">${text(lang,'Print locations','打印网点')}</button>${home?`<button type="button" data-shell-info="partners">${text(lang,'Business partnerships','商务合作')}</button>`:`<button type="button" data-shell-info="contact">${text(lang,'Contact us','联系我们')}</button>`}</div><div class="v35-footer-meta">${socials}${legalLinks}</div></footer>`;
}
export function homePresentation({lang='en-US',busy=false,gallery='',station=''}={}){
 const say=(en,zh)=>text(lang,en,zh);
 const busyAttrs=`aria-busy="${busy}" ${busy?'disabled':''}`;
 const fanCases=[
  ['./assets/plan-f/case-in-full-bloom.png','In Full Bloom floral case','花开手心碎花壳','is-far-left','#choose'],
  ['./assets/plan-f/case-satin-bow.png','Satin Bow silk case','丝绒蝴蝶结壳','is-mid-left','#choose'],
  ['./assets/plan-f/case-golden-lavender.png','Golden Retriever lavender AI case','金毛薰衣草 AI 手机壳','is-center','#choose?source=photo&studio=1'],
  ['./assets/plan-f/case-pastel-clouds.png','Pastel Clouds sunset case','粉紫晚霞云朵壳','is-mid-right','#choose'],
  ['./assets/plan-f/case-monogram-cream.png','Monogram Cream classic case','奶油缎带字母壳','is-far-right','#choose']
 ];
 const fanHtml=fanCases.map(([src,en,zh,pos,href],i)=>`<a class="v35-v4-fan-item v35-fan-case ${pos}" style="--fan-index:${i}" data-fan-slot="${i}" href="${href}" draggable="false" aria-label="${say(en,zh)}"><div class="v35-v4-clearcase"><div class="v35-v4-case-art"><img src="${src}" alt="${say(en,zh)}" ${pos==='is-center'?'fetchpriority="high" ':''}loading="eager" decoding="sync" draggable="false" width="190" height="350"><span class="v35-v4-case-gloss" aria-hidden="true"></span><span class="v35-v4-cam-guard" aria-hidden="true"><span class="v35-v4-cam-plate"><i></i><i></i><i></i><b></b><em></em></span></span></div></div></a>`).join('');
 const fanControls=`<button type="button" class="v35-v4-fan-arrow is-prev" data-shell-fan="-1" aria-label="${say('Previous case','上一款')}">‹</button><button type="button" class="v35-v4-fan-arrow is-next" data-shell-fan="1" aria-label="${say('Next case','下一款')}">›</button>`;
 return `<div class="v35-home" data-home-variant="plan-f"><section class="v35-hero v35-hero-v4" aria-labelledby="v35-hero-title"><div class="v35-wrap"><div class="v35-v4-head"><p class="v35-v4-kicker"><span aria-hidden="true">✦</span> ${say('YOUR IMAGINATION. YOUR CASE.','你的想象，你的专属手机壳。')}</p><h1 id="v35-hero-title">${say('A little imagination.<br>A case like <em>no other.</em>','一点点想象，<br>做出<em>独一无二</em>的壳。')}</h1><p class="v35-intro">${say('Turn your favorite photos, pets, and everyday moments into a glossy custom phone case.','把喜欢的照片、萌宠写真和日常瞬间，做成清透亮面的专属手机壳。')}</p><div class="v35-entries v35-v4-actions" role="group" aria-label="${say('Choose your creative starting point','选择你的创作方式')}"><a class="v35-entry v35-primary" data-action="home-ai" href="#choose?source=photo&studio=1">${svg('spark')}<span>${say('AI design studio','AI 创作设计')}</span></a><button class="v35-entry v35-secondary" type="button" data-action="home-photo" ${busyAttrs}><span>${busy?say('Reading your photo…','正在读取照片…'):say('Upload photo DIY','上传照片 DIY')}</span></button><a class="v35-entry v35-tertiary" href="#home-collection" data-home-collection><span>${say('Curated designs','精选作品')}</span></a></div><p class="v35-v4-deal">${say(`Launch Deal ${PRINT_PRICE} · Matching HD wallpaper included`,`首发特惠 ${PRINT_PRICE} · 附赠同款锁屏壁纸`)}</p></div><div class="v35-v4-fan-stage" aria-label="${say('Custom phone case showcase','专属手机壳展示')}">${fanControls}<div class="v35-v4-fan v35-fan" data-step="0">${fanHtml}</div></div></div><div class="v35-v4-horizon" aria-hidden="true"></div></section>${station}<section class="v35-studio v35-wrap"><div><p class="v35-kicker">${say('A LITTLE MORE YOU.','多一点你的风格')}</p><h2>${say('Your life. Your<br><em>inspiration.</em>','你的生活，<br>就是<em>灵感库。</em>')}</h2></div><div class="v35-studio-body"><p class="v35-small">${say('Designed for your everyday carry. Upload a favorite memory, style it effortlessly, and preview your custom case live in seconds.','为每天随身携带而设计。上传喜欢的一瞬，自由搭配风格，几秒即可实时预览专属手机壳。')}</p><a class="v35-tutorial" href="#how-it-works"><span class="v35-tutorial-image" aria-hidden="true"><span class="v35-tutorial-mini-case"><img src="./assets/plan-f/case-satin-bow.png" alt="" loading="lazy" width="60" height="110"><span class="v35-tutorial-mini-cam"></span></span></span><span>${say('Watch how it works','看看如何创作')} ↗</span></a></div></section>${gallery}${homeAI(lang)}<section class="v35-faq"><div class="v35-wrap"><div><p class="v35-kicker">${say('A FEW THINGS TO KNOW','创作前的小贴士')}</p><h2>${say('A few things before<br>you start.','开始前，<br>你可能想知道。')}</h2></div><div>${[['What kind of photo works best?','用什么照片，效果会更好？','Use a clear original and leave space around your subject. Check the camera cutout when previewing.','建议使用清晰原图，主体周围留有空间，预览时检查镜头开孔是否遮挡。'],['Can I preview before deciding?','可以先看效果，再决定吗？','Yes. Upload a photo and adjust the composition before continuing to your order.','可以。先上传照片调整构图，确认效果后再继续下单。'],['Is my phone model supported?','我的手机型号支持定制吗？','Before scanning, you can design any published model. Scan a station to check its stock and templates. Choose the exact model in your phone settings.','未扫码可设计全部已发布机型；扫码后按该设备的库存和模板筛选。请按手机设置中的准确型号选择。']].map(([en,zh,answer,zhAnswer])=>`<details><summary>${say(en,zh)}</summary><p>${say(answer,zhAnswer)}</p></details>`).join('')}</div></div></section></div>`;
}
export function shellInfo(kind,lang='en-US'){
 const say=(en,zh)=>text(lang,en,zh);
 const contactDetails=`<div class="v35-contact-card"><div class="v35-contact-row"><span>${say('Customer support email','客服支持邮箱')}</span><a class="v35-contact-email" href="mailto:13342827869@163.com?subject=POPOMO%20Support">13342827869@163.com</a></div><div class="v35-contact-row"><span>${say('Social channels','官方社媒')}</span><div class="v35-contact-socials"><a href="https://www.instagram.com/popomo_customs" target="_blank" rel="noopener noreferrer">Instagram · @popomo_customs ↗</a><a href="https://www.facebook.com/share/19dHLK9ieE/?mibextid=wwXIfr" target="_blank" rel="noopener noreferrer">Facebook · POPOMO ↗</a></div></div><p class="v35-contact-tip">${say('Tip: Keep your order number handy when contacting us about printing, pickup, or delivery.','小贴士：咨询打印、取件或配送问题时，请附上你的订单号，方便我们更快协助处理。')}</p></div>`;
 const content={
  ai:[say('AI guide','AI 说明'),say('Choose a photo and an available AI style in the editor. Sign in to view your actual credits. Generation and charges are confirmed by the server; previews here are examples.','在编辑页选择照片和可用 AI 风格，登录后查看实际额度。生成结果和计费由服务端确认，首页图片仅为灵感示例。'),'#choose?source=photo&studio=1',say('Explore AI creation','探索 AI 创作')],
  tutorial:[say('Quick guide','操作指引'),say('Choose a photo, select an available model, and adjust the composition. Review and save your design before ordering. At the printer, scan its station QR code and confirm the paid order on your phone.','选择照片和可用机型，调整构图，预览并保存设计后再下单。到设备前扫描设备屏二维码，在手机上确认已付订单。'),'#how-it-works?section=steps',say('Read all steps','阅读完整教程')],
  about:[say('About POPOMO','关于 POPOMO'),say('Your moments. Made yours. Start with your own photo, explore a design, and make a case that feels like you.','把喜欢，带在身边。从自己的照片和灵感出发，设计专属手机壳。'),'#home',say('Start creating','开始创作')],
  contact:[say('Contact us','联系我们'),say('Need help with a design, order, or pickup station? Reach our support team by email or message us on social media.','在设计、订单或打印网点遇到问题？欢迎通过邮件或官方社媒联系 POPOMO 客服团队。'),'mailto:13342827869@163.com?subject=POPOMO%20Support',say('Send support email','发送客服邮件'),contactDetails],
  partners:[say('Business partnerships','商务合作'),say('For venue partnerships, print station placement or brand collaborations, tell us about your team and what you have in mind.','如需洽谈门店合作、设备投放或品牌联名，欢迎来信介绍你的团队与合作设想。'),`mailto:${supportEmail}?subject=${encodeURIComponent(say('POPOMO Partnership','POPOMO 商务合作'))}&body=${encodeURIComponent(say('Company or brand: \r\nPartnership idea: \r\nContact information: ','公司或品牌：\r\n合作设想：\r\n联系方式：'))}`,say('Send partnership email','发送合作邮件')],
  station:[say('Print locations','打印网点'),say('Nearby search is not available yet. Scan the QR code on the printer screen to verify its actual details. Scanning selects a station; it does not authorize payment or printing.','附近搜索暂未开放。请扫描设备屏上的二维码，核实实际设备资料。扫码仅选择设备，不代表付款或打印授权。'),'#locations',say('View print locations','查看打印网点')]
 };
 return content[kind]||content.contact;
}

function populateOrderSupport(dialog, trigger, lang){
 const say=(en,zh)=>text(lang,en,zh);
 const reference=trigger.dataset.supportOrder;
 const device=trigger.dataset.supportDevice;
 const issues=trigger.dataset.supportFulfillment==='delivery'
  ?[say('Delivery delay','配送延误'),say('Damaged or missing item','商品破损或缺失')]
  :[say('Unable to start printing','无法开始打印'),say('Cannot collect the case','无法取件'),say('Print quality issue','打印成品有瑕疵')];
 issues.push(say('Other order issue','其他订单问题'));
 const box=document.createElement('div');
 box.className='v35-contact-card v35-order-support-card';
 box.innerHTML=`<div class="v35-support-reference"><label class="v35-contact-row"><span>${say('Order number','订单号')}</span><input readonly></label><button class="text-button" type="button">${say('Copy details','复制求助信息')}</button></div>
 <label class="v35-contact-row"><span>${say('What happened?','遇到了什么问题？')}</span><select></select></label>
 <p class="v35-support-copy-status" role="status"></p>
 <textarea class="v35-support-manual-copy" aria-label="${say('Support details to copy','可复制的求助信息')}" rows="3" readonly hidden></textarea>`;
 box.querySelector('input').value=reference;
 const select=box.querySelector('select');
 select.add(new Option(say('Select an issue','选择问题类型'),''));
 for(const issue of issues)select.add(new Option(issue,issue));
 const status=box.querySelector('[role="status"]');
 const manualCopy=box.querySelector('textarea');
 select.addEventListener('change',()=>{
  status.textContent='';
  manualCopy.hidden=true;
 });
 box.querySelector('button').addEventListener('click',async()=>{
  const lines=[say('Order number: ','订单号：')+reference];
  if(device)lines.push(say('Station ID: ','设备编号：')+device);
  if(select.value)lines.push(say('Issue: ','问题类型：')+select.value);
  const details=lines.join('\n');
  try{
   await navigator.clipboard.writeText(details);
   manualCopy.hidden=true;
   status.textContent=say('Details copied. Paste them in your Instagram message.','已复制求助信息，可粘贴到 Instagram 私信。');
  }catch{
   manualCopy.value=details;
   manualCopy.hidden=false;
   manualCopy.focus();
   manualCopy.select();
   status.textContent=say('The details are selected. Copy them, then paste in Instagram.','已选中求助信息，请复制后粘贴到 Instagram 私信。');
  }
 });
 const instagram=document.createElement('a');
 instagram.className='v35-entry v35-primary';
 instagram.href='https://ig.me/m/popomo_customs';
 instagram.target='_blank';
 instagram.rel='noopener noreferrer';
 instagram.textContent=say('Message us on Instagram','Instagram 私信')+' ↗';
 const handle=document.createElement('p');
 handle.className='v35-support-instagram-handle';
 handle.textContent='@popomo_customs';
 dialog.append(box,instagram,handle);
}
// Native dialogs supply focus trapping, Escape and background inertness.
export function mountShell(root,{lang='en-US',onLanguage=()=>{}}={}){
 const menu=root.querySelector('#v35-menu'),opener=root.querySelector('[data-shell-menu]');
 if(!menu)return;
 const languagePicker=root.querySelector('.v35-language-picker');
 const languageButton=root.querySelector('#language');
 const languagePanel=root.querySelector('#v35-language-panel');
 const hasLanguagePopover=Boolean(languagePicker?.contains&&languageButton&&languagePanel&&languagePanel!==opener&&typeof languagePanel.hidden==='boolean');
 const showLanguage=open=>{
  if(!hasLanguagePopover)return;
  languagePanel.hidden=!open;
  languageButton.setAttribute('aria-expanded',String(open));
 };
 const leaveLanguage=event=>{
  const next=event.type==='focusout'?event.relatedTarget:event.target;
  if(hasLanguagePopover&&!languagePanel.hidden&&!languagePicker.contains(next))showLanguage(false);
 };
 const languageKey=event=>{
  if(event.key==='Escape'&&hasLanguagePopover&&!languagePanel.hidden){
   event.preventDefault();showLanguage(false);languageButton.focus({preventScroll:true});
  }
 };
 if(hasLanguagePopover){
  if(typeof document.addEventListener==='function')document.addEventListener('click',leaveLanguage);
  languagePicker.addEventListener('focusout',leaveLanguage);
  languagePicker.addEventListener('keydown',languageKey);
 }
 const accountMenu=root.querySelector('.v35-account-menu');
 const accountButton=root.querySelector('[data-shell-account]');
 const showAccount=open=>{
  if(!accountMenu||!accountButton)return;
  accountMenu.classList.toggle('is-open',open);
  accountButton.setAttribute('aria-expanded',String(open));
 };
 const leaveAccount=event=>{
  if(!accountMenu?.classList.contains('is-open'))return;
  const next=event.type==='focusout'?event.relatedTarget:event.target;
  if(!accountMenu.contains(next))showAccount(false);
 };
 const accountKey=event=>{
  if(event.key==='Escape'&&accountMenu?.classList.contains('is-open')){
   event.preventDefault();showAccount(false);accountButton?.focus({preventScroll:true});
  }
 };
 if(accountMenu&&accountButton){
  if(typeof document.addEventListener==='function')document.addEventListener('click',leaveAccount);
  accountMenu.addEventListener('keydown',accountKey);
 }
 let focusTarget=opener;
 const fan=root.querySelector('.v35-fan');
 const rotateFan=direction=>{
  if(!fan)return;
  const items=[...fan.querySelectorAll('.v35-fan-case')];
  if(!items.length)return;
  const step=((Number(fan.dataset.step)||0)+direction+items.length)%items.length;fan.dataset.step=step;
  for(let i=0;i<items.length;i++){
   const slot=(i-step+items.length)%items.length;
   items[i].style.setProperty('--fan-index',slot);
   items[i].dataset.fanSlot=String(slot);
  }
 };
 let start=null,suppressClick=false;
 const down=e=>{if(e.button!==0||e.target.closest('button'))return;start={x:e.clientX,y:e.clientY};suppressClick=false;};
 const up=e=>{if(!start)return;const x=e.clientX-start.x,y=e.clientY-start.y;start=null;if(Math.abs(x)>32&&Math.abs(x)>Math.abs(y)){rotateFan(x<0?1:-1);suppressClick=true;}};
 const cancel=()=>{start=null;};
 const click=e=>{
  if(suppressClick){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();return;}
  if(fan?.dataset.fanClickFocus==='1'){
   const card=e.target.closest('.v35-fan-case');
   if(!card)return;
   const items=fan.querySelectorAll('.v35-fan-case');
   const slot=Number(card.dataset.fanSlot);
   const center=Math.floor(items.length/2);
   if(Number.isFinite(slot)&&slot!==center){e.preventDefault();rotateFan(slot-center);}
  }
 };
 const drag=e=>e.preventDefault();
 if(fan?.querySelectorAll){fan.addEventListener('pointerdown',down);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);fan.addEventListener('click',click,true);fan.addEventListener('dragstart',drag);}

 const closeMenu=()=>{if(menu.open)menu.close();};
 const reset=()=>{opener.setAttribute('aria-expanded','false');document.body.classList.remove('v35-menu-open');};
 menu.addEventListener('close',()=>{reset();if(focusTarget?.isConnected)focusTarget.focus({preventScroll:true});});
 root.addEventListener('click',handle);
 function handle(event){
  const el=event.target.closest('#language,[data-shell-account],.v35-account-dropdown a,.v35-account-dropdown button,[data-shell-menu],[data-shell-close],[data-shell-info],[data-shell-language],[data-shell-fan],[data-home-filter],[data-home-look],[data-home-collection],#v35-menu a');if(!el)return;
  if(el.matches('[data-home-filter],[data-home-look],[data-home-collection]')){event.preventDefault();handleHomeControl(root,el,lang);}
  else if(el.matches('[data-shell-account]')){event.preventDefault();showLanguage(false);showAccount(!accountMenu?.classList.contains('is-open'));}
  else if(el.matches('.v35-account-dropdown a,.v35-account-dropdown button')){showAccount(false);}
  else if(el.matches('[data-shell-menu]')){showLanguage(false);showAccount(false);menu.showModal();document.body.classList.add('v35-menu-open');opener.setAttribute('aria-expanded','true');menu.querySelector('[data-shell-close]').focus();}
  else if(el.matches('[data-shell-close],#v35-menu a'))closeMenu();
  else if(hasLanguagePopover&&el===languageButton){showAccount(false);showLanguage(languagePanel.hidden);}
  else if(el.dataset.shellLanguage){
   const returnFocus=el.closest?.('#v35-menu')?'[data-shell-menu]':'#language';
   closeMenu();showLanguage(false);onLanguage(el.dataset.shellLanguage,returnFocus);
  }
  else if(el.dataset.shellFan){
   rotateFan(Number(el.dataset.shellFan));
  }else if(el.dataset.shellInfo){
   focusTarget=menu.open?opener:el;closeMenu();
   const orderSupport=el.dataset.shellInfo==='order-support'&&el.dataset.supportOrder;
   const [title,description,href,label,extraHtml]=orderSupport
    ?[text(lang,'Order support','联系售后'),text(lang,'Copy your order details and paste them into an Instagram message.','复制求助信息后，粘贴到 Instagram 私信。')]
    :shellInfo(el.dataset.shellInfo,lang);
   const dialog=document.createElement('dialog');dialog.className='v35-info';dialog.setAttribute('aria-labelledby','v35-info-title');
   dialog.innerHTML=`<div class="v35-dialog-head"><h2 id="v35-info-title"></h2><button type="button" aria-label="${text(lang,'Close','关闭')}">×</button></div><p></p>`;
   dialog.querySelector('h2').textContent=title;dialog.querySelector('p').textContent=description;
   if(extraHtml){const box=document.createElement('div');box.innerHTML=extraHtml;dialog.append(box.firstElementChild);}
   if(orderSupport){dialog.classList.add('v35-order-support-dialog');populateOrderSupport(dialog,el,lang);}
   if(href){const link=document.createElement('a');link.className='v35-entry v35-primary';link.href=href;link.textContent=label+' ↗';if(!href.startsWith('mailto:'))link.addEventListener('click',()=>dialog.close());dialog.append(link);}
   root.append(dialog);dialog.querySelector('button').addEventListener('click',()=>dialog.close());
   dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const {left,right,top,bottom}=dialog.getBoundingClientRect();
    if(event.clientX<left||event.clientX>right||event.clientY<top||event.clientY>bottom)dialog.close();
   });
   dialog.addEventListener('close',()=>{dialog.remove();if(focusTarget?.isConnected)focusTarget.focus({preventScroll:true});},{once:true});dialog.showModal();
  }
 }
 return ()=>{root.removeEventListener('click',handle);if(hasLanguagePopover){if(typeof document.removeEventListener==='function')document.removeEventListener('click',leaveLanguage);languagePicker.removeEventListener('focusout',leaveLanguage);languagePicker.removeEventListener('keydown',languageKey);}if(accountMenu&&accountButton){if(typeof document.removeEventListener==='function')document.removeEventListener('click',leaveAccount);accountMenu.removeEventListener('keydown',accountKey);}if(fan?.querySelectorAll){fan.removeEventListener('pointerdown',down);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);fan.removeEventListener('click',click,true);fan.removeEventListener('dragstart',drag);}reset();};
}
