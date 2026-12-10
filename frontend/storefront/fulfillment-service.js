import {orderRequest} from './order-service.js';
import {makePersonalDesign} from './simple-personalize.js';
import {registerSupplierTemplates} from './phone-templates.js';
import {exportCase} from './print-export.js';
import {esc} from './art.js';
import {stationNavigation} from './station-navigation.js';
import {courierAddressFieldsHtml} from './address-book.js';

export function stationIdentity(device,{lang='en-US',navigation=true}={}){
 const text=value=>typeof value==='string'?value.trim():'';
 const zh=lang==='zh-CN',name=text(device?.name)||(zh?'打印设备':'Print station');
 const location=text(device?.location)||(zh?'位置暂未填写，请核对现场设备。':'Location not provided. Check the station on site.');
 const number=text(device?.number),id=device?.device_id;
 return `<div class="station-identity"><strong class="station-identity-name">${esc(name)}</strong><p class="station-identity-location">${esc(location)}</p><small>${zh?'设备编号':'Device ID'}：${esc(id||'—')}${number&&number!==id?` · ${esc(number)}`:''}</small>${navigation?stationNavigation(device,{lang}):''}</div>`;
}

export async function fulfillmentConfig(fetcher=fetch){
 try{
  const r=await fetcher('/api/v1/store/fulfillment-config/',{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
  const data=await r.json();
  return {enabled:r.ok&&data.enabled===true,release_enabled:r.ok&&data.release_enabled===true,
   ...(r.ok&&data.simulated===true?{simulated:true}:{})};
 }catch{return {enabled:false,release_enabled:false};}
}
export function scanScope(value,base){
 const url=new URL(value,base),origin=new URL(base);
 if(url.origin!==origin.origin||url.pathname!==origin.pathname||url.username||url.password)throw Error('Scan this station’s POPOMO QR code.');
 const data={device_id:url.searchParams.get('device_id'),shop_id:url.searchParams.get('shop_id')};
 if(!Object.values(data).every(v=>/^\d{1,40}$/.test(v||'')))throw Error('Scan this station’s POPOMO QR code.');
 return data;
}
export function scopeIds(scope){
 const params=new URLSearchParams(scope),device_id=params.get('device_id'),shop_id=params.get('shop_id');
 return /^\d{1,40}$/.test(device_id||'')&&/^\d{1,40}$/.test(shop_id||'')?{device_id,shop_id}:null;
}
export function isPickup(order){return order?.fulfillmentType==='pickup';}
export function deliveryLabel(type,lang='en-US'){
 const labels={pickup:['On-site pickup','到网点自取'],courier:['Courier delivery','快递配送'],air:['Air delivery','空运配送'],unspecified:['Delivery method not confirmed','配送方式待确认']};
 return (labels[type]||labels.unspecified)[lang==='zh-CN'?1:0];
}
export function deliveryOptions(selected='pickup',lang='en-US',{pickupDetails='',courierDetails='',shippingHint='',presentation='default',scannedStation=null}={}){
 const zh=lang==='zh-CN';
 if(presentation==='checkout')return `<fieldset class="delivery-options checkout-delivery-options"><legend class="sr-only">${zh?'选择如何拿到手机壳':'Choose how to receive your case'}</legend>
  <div class="v35-checkout-tabbar" role="radiogroup" aria-label="${zh?'取货方式':'Delivery method'}">
   <label class="v35-checkout-tab ${selected==='pickup'?'is-active':''}" data-delivery="pickup"><input type="radio" name="fulfillment_type" value="pickup" ${selected==='pickup'?'checked':''}><span class="v35-tab-icon" aria-hidden="true">⌖</span><span class="v35-tab-copy"><strong>${zh?'附近设备打印':'Nearby printing'}</strong>${scannedStation?`<span class="v35-kiosk-linked-badge">${zh?'已连接现场机台':'Connected to Kiosk'}</span>`:''}<small>${scannedStation?(zh?'付款后直接机台打印':'Print right after pay'):(zh?'免运费 · 3分钟出壳':'Print at Kiosk · Free')}</small></span></label>
   <label class="v35-checkout-tab ${selected==='courier'?'is-active':''}" data-delivery="courier"><input type="radio" name="fulfillment_type" value="courier" ${selected==='courier'?'checked':''}><span class="v35-tab-icon" aria-hidden="true">▱</span><span class="v35-tab-copy"><strong>${zh?'快递配送到家':'Ship to home'}</strong><small>${shippingHint?esc(shippingHint):(zh?'每单固定运费':'Fixed shipping per order')}</small></span></label>
  </div>
  ${selected==='pickup'?`<div id="pickup-station-panel" class="pickup-option-details">${pickupDetails}</div>`:''}
  ${selected==='courier'&&courierDetails?`<div class="courier-option-details">${courierDetails}</div>`:''}
 </fieldset>`;
 return `<fieldset class="delivery-options"><legend>${zh?'选择配送方式':'Delivery method'}</legend>${['pickup','courier'].map(type=>`<label><input type="radio" name="fulfillment_type" value="${type}" ${selected===type?'checked':''}><span>${deliveryLabel(type,lang)}${type==='pickup'?`<small>${zh?'点击查看网点并请求定位，到设备前扫码打印。':'Choose to view stations and request your location. Scan the station when you arrive.'}</small>`:`<small>${zh?'每单固定运费，填写收货信息后付款。':'Fixed shipping per order. Enter your delivery address to continue.'}</small>`}</span></label>${type==='pickup'&&selected==='pickup'?`<div id="pickup-station-panel" class="pickup-option-details">${pickupDetails}</div>`:''}`).join('')}</fieldset>`;
}
// Recipient details remain in the private draft until the customer confirms checkout.
export function courierAddressForm(draft,lang='en-US'){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 return `<form id="courier-address-form" class="checkout-address" novalidate><h3>${say('Delivery address','收货信息')}</h3><p>${say('Saved automatically on this browser for your next order.','填写后自动保存到本机账号地址簿，下次下单可直接选用。')}</p>
  ${courierAddressFieldsHtml(draft.deliveryAddress||{},lang)}
  <button class="button secondary" type="submit">${say('Save address','保存收货地址')}</button><p class="address-status" role="status">${draft.deliveryAddressSaved?say('Address saved.','收货地址已保存。'):''}</p></form>`;
}
export function deliveryStatusPanel(order,{lang='en-US',busy=false}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 const tracking=order.fulfillmentType==='courier'&&(order.shippingMethod||order.trackingNumber)
  ?`<section class="device-fulfillment"><h3>${say('Shipment details','快递物流')}</h3><dl>${order.shippingMethod?`<dt>${say('Shipping service','配送方式 / 承运商')}</dt><dd>${esc(order.shippingMethod)}</dd>`:''}${order.trackingNumber?`<dt>${say('Tracking number','运单号')}</dt><dd translate="no">${esc(order.trackingNumber)}</dd>`:''}</dl></section>`:'';
 if(isPickup(order)||['cancelled','completed','collected'].includes(order.status)||(order.refund&&order.refund.status!=='failed'))return tracking;
 if(order.fulfillmentType==='courier'&&order.shippingQuote?.version===1){
  const a=order.deliveryAddress||{};
  return tracking+`<section class="device-fulfillment v35-od-shipping-box" aria-label="${say('Shipping address','收货信息')}"><h3>${say('Shipping address','收货信息')}</h3><div class="v35-od-shipping-person"><strong>${esc(a.recipient||'—')}</strong><span>${esc(a.phone||'')}</span></div><p class="v35-od-shipping-addr">${esc(a.street||'')}${a.region?`<br>${esc(a.region)}`:''}${a.postal?` · ${esc(a.postal)}`:''}</p><p class="v35-od-shipping-note">${say('Crafted and shipped in 3–5 business days. Shipping details appear here once entered. Contact order support if you need to update your address.','预计 3–5 个工作日制作并寄出。工作人员登记后，可在此查看配送方式和运单号。如需修改地址，请联系售后。')}</p></section>`;
 }
 if(['courier','air'].includes(order.fulfillmentType))return tracking+`<section class="device-fulfillment"><h3>${deliveryLabel(order.fulfillmentType,lang)}</h3><p>${say('This order follows a separate delivery process. Contact support for its fulfillment status.','此订单走独立配送流程，请联系客服确认履约进度。')}</p></section>`;
 if(!['pending','paid'].includes(order.status))return '';
 return `<section class="device-fulfillment"><h3>${deliveryLabel('unspecified',lang)}</h3><p>${order.fulfillment?say('This existing order needs staff review. No new print command will be sent.','此历史订单需要工作人员核对，不会重新下发打印指令。'):say('Confirm how you will receive this order before payment or printing.','付款或打印前，请先确认这笔订单的配送方式。')}</p>${!order.fulfillment&&['pending','paid'].includes(order.status)&&(!order.refund||order.refund.status==='failed')?`<button class="button secondary full" data-action="confirm-pickup" ${busy?'disabled':''}>${say('Confirm on-site pickup','确认设备现场自取')}</button>`:''}</section>`;
}
export function fulfillmentView(order){
 const f=order.fulfillment;
 if(order.refund&&order.refund.status!=='failed')return {state:'refund'};
 if(!isPickup(order))return {state:['courier','air'].includes(order.fulfillmentType)?'delivery':'unspecified'};
 if(!/_(live)$/.test(order.mode)&&order.mode!=='free_test')return {state:'test'};
 if(order.status==='ready')return {state:'delivered'};
 const cloud=f?.cloud_status;
 if(f?.simulated===true&&f.print_confirmed)return {state:'simulation',phase:cloud?.phase||'queued'};
 if(cloud?.phase==='cancelled'||cloud?.status===4)return {state:'station_cancelled'};
 if(Number(cloud?.pay_money)>0&&cloud?.payment_recorded!==true)return {state:'unknown'};
 if(cloud?.phase_verified&&['print_failed','delivery_failed'].includes(cloud?.phase))return {state:'failed'};
 if(f?.release_state==='unknown')return {state:'unknown'};
 if(cloud?.payment_recorded===true){
  if(cloud.phase_verified&&cloud.phase==='dispensed')return {state:'delivered'};
  if(cloud.phase_verified&&['printing','printed','delivering'].includes(cloud.phase))return {state:'printing'};
  return {state:'released'};
 }
 if(f?.print_confirmed)return {state:['claimed','submitted'].includes(f.release_state)?'confirming':'unknown'};
 if(order.status==='printing')return {state:'printing'};
 if(order.status!=='paid'&&order.status!=='pending')return {state:'closed'};
 if(!f)return {state:'unbound'};
 return {state:f.state,canRetry:f.state==='rejected'&&order.status==='paid'&&f.can_retry_dispatch===true,canPrint:order.status==='paid'&&f.can_confirm_print===true&&f.release_available===true,
  releasePending:f.state==='submitted'&&f.release_available!==true};
}
// Keep the reason visible when a station action is unavailable; this is not a
// replacement for server authorization or a reason to retry an uncertain write.
export function stationOrderNotice(order,{lang='en-US'}={}){
 const v=fulfillmentView(order),f=order.fulfillment,zh=lang==='zh-CN';
 if(!f||v.canPrint||v.canRetry||v.releasePending)return '';
 const messages={
  station_cancelled:['This print request was cancelled by the station service. It cannot be printed. Contact staff with your order number.','设备服务已取消此打印请求，无法继续打印。请提供订单号联系工作人员。'],
  unknown:f.print_confirmed||f.release_state==='unknown'
   ?['Your print confirmation is awaiting verification. Contact staff before trying again.','开印确认结果待核实，请联系工作人员，勿重复操作。']
   :['The station has not confirmed whether it received this order. Contact staff with your order number; do not submit it again yet.','设备是否收到此订单尚未核实。请提供订单号联系工作人员，暂勿重复推单。'],
  prepared:['Your design is waiting to be sent to the station. Refresh this order shortly.','设计正在等待发送至设备，请稍后刷新订单。'],
  submitting:['Your design is being sent to the station. Refresh this order shortly; do not submit it again.','设计正在发送至设备，请稍后刷新订单，勿重复推单。'],
  confirming:['Your print confirmation is being checked. Refresh this order shortly; do not confirm again.','正在核实开印确认，请稍后刷新订单，勿重复确认。'],
  released:['Printing has been authorized. Waiting for the station to report progress.','已确认开印，正在等待设备返回进度。'],
  failed:['The station reported a printing or dispensing problem. Contact staff before trying again.','设备报告打印或出货异常，请联系工作人员，勿重复操作。'],
  rejected:['The station did not accept this request. Contact staff before sending it again.','设备未接受此请求，请联系工作人员核实后再发送。'],
  submitted:['This order needs verification before printing. Contact staff with your order number.','此订单需要核实后才能打印，请提供订单号联系工作人员。'],
 };
 const message=messages[v.state];
 return message?`<p class="station-order-notice" role="status">${esc(message[zh?1:0])}</p>`:'';
}
export async function prepareDeviceOrder(order,scope,{save,request=orderRequest,render=exportCase,fetcher=fetch}={}){
 if(!isPickup(order)||(!/^(stripe|airwallex)_live$/.test(order.mode)&&order.mode!=='free_test'))return order;
 const ids=scopeIds(scope)||order.fulfillment&&{device_id:order.fulfillment.device_id,shop_id:order.fulfillment.shop_id};
 if(!ids)return order;
 if(order.fulfillment&&(order.fulfillment.device_id!==ids.device_id||order.fulfillment.shop_id!==ids.shop_id))throw Error('This order has already been sent to another station.');
 let current=order;
 if(current.fulfillment?.state==='rejected'){
  if(!current.fulfillment.can_retry_dispatch)throw Error('The previous submission must be checked before sending again.');
  await request(order.id+'/retry-dispatch/',{method:'POST',body:{confirm:true,submitted_at:current.fulfillment.submitted_at}});
  return save(await request(order.id+'/'));
 }
 if(!current.fulfillment){
  const response=await fetcher('/api/v1/store/phone-models/?'+new URLSearchParams(ids),{cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(10000)});
  if(!response.ok)throw Error('This station’s phone models could not be loaded.');
  const catalog=await response.json(),phone=catalog.models?.find(m=>m.name===order.pass.model);
  const style=order.pass.caseMaterial?phone?.styles?.find(s=>s.caseMaterial===order.pass.caseMaterial&&s.available):null;
  const model=order.pass.caseMaterial?(style?.templateId?{...phone,...style}:null):phone;
  if(!model)throw Error('This station has no stock for your phone model and case style.');
  registerSupplierTemplates(catalog.templates);
  await request(order.id+'/device/',{method:'POST',body:{...ids,inventory_item_id:model.inventoryItemId,accept_template:true}});
  current=await save(await request(order.id+'/'));
 }
 if(current.fulfillment?.state==='draft'){
  const design=makePersonalDesign(current.pass);
  const simulated=current.fulfillment.simulated===true;
  const artwork=await render(design,current.pass.model,simulated?'supplier-print':'supplier-artwork');
  const preview=await render(design,current.pass.model,'preview');
  const files=new FormData();files.append(simulated?'print_image':'artwork_image',artwork.blob,'artwork.png');files.append('preview_image',preview.blob,'preview.png');
  await request(order.id+'/print-files/',{method:'POST',body:files});
  current=await save(await request(order.id+'/'));
 }
 return current;
}
