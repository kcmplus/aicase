import {esc,icon} from './art.js';
import {caseMaterialLabel} from './case-styles.js';
import {deliveryLabel} from './fulfillment-service.js';
import {progressPaymentText,stationOrderEnding} from './order-progress.js';
import {PRINT_PRICE} from './simple-pricing.js';

export function orderListPage({rows=[],loading=false,error='',page=1,hasMore=false,filter='all',search='',counts=null,lang='en-US',station='',statusLabel,designName}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const action=(id,label,kind='text-button')=>`<button class="${kind}" data-action="view-order" data-id="${esc(id)}">${label}</button>`;
 const card=o=>{
  const date=new Date(o.created_at),validDate=Number.isFinite(date.getTime());
  const label=o.refund||o.status==='cancelled'?statusLabel(o.status,o.refund):['printed','delivering','dispensed'].includes(o.progress?.code)?say('Printed','已打印'):o.progress?.payment==='free'?say('Paid','已支付'):o.progress?progressPaymentText(o.progress,lang):statusLabel(o.status);
  const amount=Number(o.amount),price=Number.isFinite(amount)&&/^[A-Z]{3}$/.test(o.currency)?new Intl.NumberFormat(zh?'zh-CN':'en-US',{style:'currency',currency:o.currency}).format(amount):'—';
  const title=designName?.(o)||say('My custom design','我的专属设计');
  const printer=o.fulfillment_type==='pickup'&&['paid','printing','ready','completed'].includes(o.status)&&!o.refund&&['paid','free'].includes(o.progress?.payment);
  const boundPrinter=Boolean(o.progress?.device?.device_id);
  const isPrinted=['printed','delivering','dispensed'].includes(o.progress?.code);
  const isCompleted=!o.refund&&o.status!=='cancelled'&&(o.status==='completed'||isPrinted);
  const isPendingPay=o.status==='pending'&&!o.refund;
  const isAwaitingScan=printer&&!isPrinted;
  const isDelivery=o.fulfillment_type!=='pickup'&&!o.refund&&o.status!=='cancelled';
  const test=''; // 测试订单标签暂注释：o.mode==='free_test'?say('No-charge test · No real charge','0 元免付联调 · 无实际扣款'):/^(demo|stripe_test|airwallex_test)$/.test(o.mode||'')?say('Test order · No real charge','测试订单 · 无实际扣款'):'';
  const statusTone=o.refund||o.status==='cancelled'?' is-error':o.status==='pending'?' is-pending':'';
  const scanHint=isAwaitingScan?`<p class="order-scan-hint">${say('Open "My orders" on your phone at the station to scan & print.','到店后请用手机打开「我的订单」，扫码放行打印。')}</p>`:'';
  const etaHint=isDelivery?`<p class="order-eta-hint">${say('Estimated delivery: 3–5 business days','预计 3–5 个工作日送达')}</p>`:'';
  const primaryAction=isPendingPay
   ?action(o.reference,say('Pay now →','去付款 →'),'button primary order-primary-cta')
   :isAwaitingScan
    ?`<button class="button primary order-primary-cta" data-action="view-order" data-order-section="${boundPrinter?'printer':'nearby'}" data-id="${esc(o.reference)}">${say('Scan to print →','扫码开印 →')}</button>`
    :isCompleted
     ?`<a class="button primary order-primary-cta" href="#choose?source=photo&fresh=1&studio=1">${say('Order again →','再来一单 →')}</a>`
     :'';
  const copyLabel=say('Copy','复制'),copiedLabel=say('Copied','已复制');
  const copyBtn=`<button type="button" class="order-copy-btn" data-copy-ref="${esc(o.reference)}" onclick="var b=this,r=b.dataset.copyRef||'';if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(r).catch(function(){});}b.textContent='${copiedLabel}';b.classList.add('is-copied');clearTimeout(b._ct);b._ct=setTimeout(function(){b.textContent='${copyLabel}';b.classList.remove('is-copied');},1600);" aria-label="${esc(say('Copy order number ','复制订单编号 ')+o.reference)}">${copyLabel}</button>`;
  return `<article class="order-row"><header class="order-card-header"><span class="order-ref-wrap"><span class="order-ref-label">${say('Order','订单编号')}</span><span class="order-ref-line"><strong>${esc(o.reference)}</strong>${copyBtn}</span></span><span class="order-status-badge${statusTone}">${esc(label)}</span></header><div class="order-card-content"><button class="order-cover" data-order-preview="${esc(o.reference)}" data-action="view-order" data-id="${esc(o.reference)}" aria-label="${esc(say('View design','查看设计')+' · '+title)}"><span class="order-cover-placeholder" aria-hidden="true">▯</span></button><div class="order-card-info"><h2>${esc(title)}</h2>${stationOrderEnding(o.progress,lang)}<p>${esc(o.model_name)}${o.case_material?' · '+esc(caseMaterialLabel(o.case_material,lang)):''}</p><span class="order-delivery-tag">${icon(o.fulfillment_type==='pickup'?'box':'bag',14)} ${o.fulfillment_type==='pickup'?say('Device printing','设备打印'):deliveryLabel(o.fulfillment_type,lang)}</span><time ${validDate?`datetime="${date.toISOString()}"`:''}>${say('Created','创建时间')} ${validDate?date.toLocaleString(lang):'—'}</time>${etaHint}${scanHint}${test?`<small class="order-test-note">${test}</small>`:''}</div><div class="order-card-actions"><strong aria-label="${esc(o.currency+' '+(Number.isFinite(amount)?amount.toFixed(2):'—'))}">${esc(price)}</strong><div class="order-card-action-group">${action(o.reference,say('Order details ↗','订单详情 ↗'),'button secondary order-detail-btn')}${primaryAction}</div></div></div></article>`;
 };
 const totalOrders=Number.isSafeInteger(counts?.all)?counts.all:rows.length;
 const showSearch=totalOrders>=5||Boolean(String(search||'').trim());
 const searchForm=showSearch?`<form class="orders-search" id="orders-search-form" role="search"><button type="submit" aria-label="${say('Search orders','搜索订单')}" ${loading?'disabled':''}>${icon('search',19)}</button><input type="search" name="q" id="order-search" maxlength="120" placeholder="${say('Search orders or phone models','搜索订单编号或机型')}" aria-label="${say('Search orders or phone models','搜索订单编号或机型')}" value="${esc(search)}" ${loading?'disabled':''}></form>`:'';
 const isFilteredEmpty=Boolean(search||filter!=='all');
 const empty=`<div class="orders-empty"><h2>${isFilteredEmpty?say('No matching orders','暂无相关订单'):say('No orders yet','还没有订单')}</h2><p>${isFilteredEmpty?say('Try another search or order status.','试试其他关键词或订单状态。'):say('Design your first custom phone case in minutes with AI or your own photo.','用照片或 AI 灵感，几分钟做出你的第一个专属手机壳。')}</p><div class="v35-empty-actions"><a class="button primary orders-empty-cta" href="#choose?source=photo&fresh=1&studio=1">${say(`✦ Create my first AI case (Launch ${PRINT_PRICE}) →`,`✦ 制作我的第一个 AI 手机壳（首发 ${PRINT_PRICE}）→`)}</a><a class="button secondary" href="#my-designs">${say('My designs','我的设计')} ↗</a></div></div>`;
 const skeletonCards=`<div class="v35-skeleton-list" aria-hidden="true">${[0,1,2].map(()=>`<article class="order-row is-skeleton"><header class="order-card-header"><span class="v35-skel-line" style="width:148px"></span><span class="v35-skel-line" style="width:68px"></span></header><div class="order-card-content"><span class="v35-skel-block v35-skel-thumb"></span><div class="v35-skel-stack"><span class="v35-skel-line is-lg"></span><span class="v35-skel-line is-md"></span><span class="v35-skel-line is-sm"></span></div><div class="order-card-actions"><span class="v35-skel-block v35-skel-pill" style="width:108px"></span></div></div></article>`).join('')}</div>`;
 return `<section class="flow wrap v35-orders" aria-busy="${loading}">${station}<div class="orders-heading"><p class="v35-page-kicker"><span aria-hidden="true">✦</span> ${say('Orders & printing','订单与取货')}</p><h1>${say('My <em>orders</em>','我的<em>订单</em>')}</h1><p>${say('Every creation has a story to keep.','每一份设计，都有自己的记录。')}</p></div><div class="orders-toolbar"><div class="orders-tabs" role="group" aria-label="${say('Order status','订单状态')}">${[['all','All','全部'],['pending','Unpaid','待支付'],['paid','Paid','已支付'],['printed','Printed','已打印']].map(([key,en,cn])=>`<button data-action="filter-orders" data-filter="${key}" aria-pressed="${filter===key}" ${loading?'disabled':''}>${say(en,cn)}${Number.isSafeInteger(counts?.[key])?` <small>${counts[key]}</small>`:''}</button>`).join('')}</div><div class="orders-toolbar-actions">${searchForm}<button type="button" class="orders-refresh-btn" data-action="refresh-orders" ${loading?'disabled':''}>${say('Refresh ↻','刷新 ↻')}</button></div></div><div id="orders-results" aria-live="polite">${loading?`<p class="v35-order-notice v35-loading-banner" role="status">${say('Loading your orders…','正在加载订单…')}</p>${skeletonCards}`:error?`<p class="error" role="alert">${esc(error)}</p>`:rows.length?`<div class="order-list">${rows.map(card).join('')}</div>`:empty}</div>${!loading&&!error?`<nav class="pass-actions" aria-label="${say('Order pages','订单分页')}">${page>1?`<button class="text-button" data-action="orders-page" data-page="${page-1}">← ${say('Previous','上一页')}</button>`:''}${hasMore?`<button class="text-button" data-action="orders-page" data-page="${page+1}">${say('Next','下一页')} →</button>`:''}</nav>`:''}</section>`;
}

// Fetch private design details only for visible thumbnails through the existing
// authenticated order API. Never put original photos into a public list payload.
export function mountOrderPreviews(root,{load,preview,active=()=>true,lang='en-US'}){
 let stopped=false,busy=false;const queue=[];
 const observer=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){observer.unobserve(entry.target);queue.push(entry.target);}void next();},{rootMargin:'80px'});
 async function next(){
  if(busy||stopped)return;busy=true;
  while(queue.length&&!stopped){const node=queue.shift();if(!node.isConnected||!active())continue;
   try{const order=await load(node.dataset.orderPreview);if(stopped||!node.isConnected||!active())continue;node.innerHTML=preview(order.pass);node.dataset.previewReady='true';}
   catch{if(!stopped&&node.isConnected)node.innerHTML=`<span class="order-preview-unavailable">${lang==='zh-CN'?'查看设计':'View design'}</span>`;}
  }busy=false;
 }
 root.querySelectorAll('[data-order-preview]').forEach(node=>observer.observe(node));
 return ()=>{stopped=true;observer.disconnect();queue.length=0;};
}
