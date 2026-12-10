import {apiError} from './api-error.js';
import {readPass} from './simple-core.js';
import {colorSelection} from './phone-colors.js';
import {esc} from './art.js';
import {registerDesignModels,registerSupplierTemplates} from './phone-templates.js';
import {retryUnavailableRead} from './request-retry.js';

const KEY='popomo-order-access-v1';
export function orderAccessKey(storage=localStorage){
 let key=storage.getItem(KEY);
 if(!/^[0-9a-f]{64}$/.test(key||'')){key=crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');storage.setItem(KEY,key);}
 return key;
}
const ORDER_ERROR_ZH={
 'Your sign-in could not be checked. Please reload and try again.':'无法验证当前登录状态，请刷新页面后重试。',
 'Orders are temporarily unavailable. Your design is saved; please retry.':'订单服务暂时不可用，您的设计已保存，请重试。',
 'Could not save your order.':'无法保存订单，请重试。',
 'This phone model is out of stock or unavailable. Please choose again.':'当前机型暂无库存或暂不可售，请重新选择。',
 'This phone model is unavailable.':'当前机型暂不可用。',
 'This phone model does not match the selected template.':'当前机型与所选模板不匹配。',
 'This template is incomplete or unavailable.':'当前模板信息不完整或暂不可用。',
 'Select an available template for this case style before checkout.':'请在下单前为当前壳体款式选择可用模板。',
 'The selected case style does not match this product.':'所选壳体款式与当前商品不匹配。',
 'This phone color changed or is unavailable. Please preview your design again.':'手机颜色配置已变更或暂不可用，请重新预览设计。',
 'Online payment requires a print price of at least USD 0.50.':'在线支付要求印制金额至少为 0.50 美元。',
 'Unsupported delivery address fields.':'收货地址包含不支持的字段。',
 'Enter recipient, phone, city/state, and street address for courier delivery.':'请填写完整的收件人、电话、城市/省州和街道地址。',
 'Enter a valid delivery phone number.':'请输入有效的收货联系电话。',
 'This store only delivers to United States, Canada, United Kingdom, Australia, and Japan.':'目前仅支持配送至美国、加拿大、英国、澳大利亚和日本。',
 'Could not calculate shipping for this delivery region.':'暂无法计算该配送地区的运费。',
 'Delivery country changed. Confirm shipping before paying.':'配送国家或地区已变更，请确认运费后再支付。',
 'Shipping rate expired. Confirm delivery address to refresh shipping.':'运费报价已过期，请确认收货地址以刷新运费。',
 'Shipping method is unavailable.':'当前配送方式暂不可用。',
};

export function extractOrderError(value){
 if(typeof value==='string')return value.trim()?[value.trim()]:[];
 if(Array.isArray(value))return value.flatMap(extractOrderError);
 if(value&&typeof value==='object')return Object.entries(value).filter(([k])=>k!=='code').flatMap(([,v])=>extractOrderError(v));
 return [];
}

export function localizeOrderError(message,lang=globalThis.document?.documentElement?.lang||'en-US'){
 if(lang!=='zh-CN'||typeof message!=='string')return message;
 if(ORDER_ERROR_ZH[message])return ORDER_ERROR_ZH[message];
 const priceMatch=message.match(/^The order price changed to (.+?)\. Please preview your design again\.$/);
 if(priceMatch)return `订单金额已变更为 ${priceMatch[1]}，请重新预览设计。`;
 return message;
}

export async function orderRequest(path='',{method='GET',body,fetcher=fetch,key=orderAccessKey()}={}){
 if(body?.snapshot?.phoneColor)body={...body,snapshot:{...body.snapshot,phoneColor:colorSelection(body.snapshot.phoneColor)}};
 const multipart=typeof FormData!=='undefined'&&body instanceof FormData;
 const headers={...(!multipart?{'Content-Type':'application/json'}:{}),'X-Order-Key':key};
 if(!['GET','HEAD'].includes(method)){
  const csrf=await fetcher('/api/v1/auth/csrf/',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000)});
  if(!csrf.ok)throw apiError('Your sign-in could not be checked. Please reload and try again.',csrf.status);
  headers['X-CSRFToken']=(await csrf.json()).csrfToken;
 }
 const response=await fetcher('/api/v1/store/orders/'+path,{method,credentials:'same-origin',cache:'no-store',headers,...(body===undefined?{}:{body:multipart?body:JSON.stringify(body)}),signal:AbortSignal.timeout(multipart?120000:30000)});
 let data;try{data=await response.json();}catch{throw apiError('Orders are temporarily unavailable. Your design is saved; please retry.',response.status);}
 if(!response.ok)throw apiError(data,response.status);
 return data;
}
export function savedOrder(data,previous){
 if(data.phone_template)registerSupplierTemplates([data.phone_template]);
 // A historical design may outlive its catalog entry. This registers it for
 // reading saved passes only. New checkout still uses the published catalog.
 if(data.model_name&&data.model_name===data.snapshot?.model)registerDesignModels([data.model_name]);
 const pass=readPass(data.snapshot.code,{...data.snapshot,...(data.case_material?{caseMaterial:data.case_material}:{})});
 return {id:data.reference,...(data.phone_template?{phoneTemplate:data.phone_template}:{}),server:true,progress:data.progress||null,fulfillmentType:data.fulfillment_type||'unspecified',shippingMethod:data.shipping_method||'',trackingNumber:data.tracking_number||'',deliveryAddress:data.delivery_address||{},shippingQuote:data.shipping_quote||{},fulfillment:data.fulfillment||null,refund:data.refund||null,mode:data.mode,status:data.status==='completed'?'collected':data.status,priceCents:Math.round(Number(data.amount)*100),currency:data.currency,revision:data.revision,stationId:data.station_id,customerEmail:data.customer_email,pass,oldCodes:[...new Set([...(previous?.oldCodes||[]),...(previous&&previous.pass.code!==pass.code?[previous.pass.code]:[])])],createdAt:Date.parse(data.created_at),updatedAt:Date.parse(data.updated_at)};
}
// Only local, unsubmitted drafts are normalized. Never rewrite a server order
// or rotate its request key: an interrupted write may already have succeeded.
export function singlePrintDraft(draft){
 if(!draft||draft.editId)return draft;
 const changed=draft.quantity!==undefined&&draft.quantity!==1;
 return {...draft,quantity:1,...(changed?{quantityAdjusted:true}: {})};
}
export function singlePrintNotice(draft,lang='en'){
 if(!draft?.quantityAdjusted)return '';
 return `<p class="delivery-notice" role="status">${lang==='zh-CN'?'原草稿份数已调整为 1 份，设计保持不变。金额按下方当前单份价格重新确认；若此前已提交，原订单金额与状态以服务端为准。':'This draft now contains one print; your design is unchanged. Review the current single-print price below and confirm again. If previously submitted, the server retains the original order amount and status.'}</p>`;
}
export function checkoutAddress(address){
 const {recipient,phone,region,street,postal=''}=address||{};
 return {recipient,phone,region,street,postal};
}
export function checkoutBody(draft,{accepted,email='',account,amount,provider='demo',mode='demo'}){
 const customer=account?.authenticated?account.customer:null;
 if(draft.quantity!==undefined&&draft.quantity!==1)throw Error('Review your single-print draft before checkout.');
 return {quantity:1,request_key:draft.requestKey,fulfillment_type:draft.fulfillmentType||'pickup',payment_provider:provider,payment_mode:mode,accepted,
  ...(draft.fulfillmentType==='courier'?{delivery_address:checkoutAddress(draft.deliveryAddress)}:{}),
  customer_id:customer?.id||null,...(customer?{}:{customer_email:email}),expected_amount:amount,snapshot:draft.pass};
}
export function checkoutEmailField(account,lang='en-US'){
 const zh=lang==='zh-CN';
 if(account?.authenticated&&account.customer)return `<div class="order-email order-email-signed"><span>${zh?'订单通知邮箱':'Order email'}</span><strong translate="no">${esc(account.customer.email)}</strong><small>${zh?'将使用当前登录邮箱接收订单通知与付款凭据。':'Using your signed-in email for support and payment receipts.'}</small></div>`;
 return `<label class="order-email">${zh?'联系邮箱（选填）':'Email (optional)'}<input name="email" type="email" maxlength="254" autocomplete="email" placeholder="you@example.com"><small>${zh?'用于接收订单状态通知、售后服务与付款收据。':'Saved with your order for support and payment receipts.'}</small></label>`;
}

export async function getPaymentConfig(fetcher=fetch,retryOptions,fulfillmentType='pickup'){
 const response=await retryUnavailableRead(()=>fetcher('/api/v1/store/payment-config/'+(fulfillmentType==='courier'?'?fulfillment_type=courier':''),{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(10000)}),retryOptions);
 if(response.status===503)throw apiError('Checkout is temporarily unavailable after 3 retries. Your design is saved. Please try again later.',503);
 if(!response.ok){
  let problem;try{problem=await response.json();}catch{/* Use the status-specific message. */}
  throw apiError(problem??'Payment settings could not be loaded. Please reload and try again.',response.status);
 }
 const data=await response.json();
 if(!['demo','stripe','airwallex','free'].includes(data.provider)||!['demo','test','live'].includes(data.mode)||typeof data.available!=='boolean')throw Error('Invalid payment settings.');
 if(fulfillmentType==='courier'&&(data.fulfillment_type!=='courier'||!data.quote||data.quote.currency!=='USD'||![data.quote.print_amount,data.quote.shipping_amount,data.quote.total_amount].every(value=>/^\d+\.\d{2}$/.test(value))||Math.round(Number(data.quote.print_amount)*100)+Math.round(Number(data.quote.shipping_amount)*100)!==Math.round(Number(data.quote.total_amount)*100)))throw Error('Courier pricing could not be verified.');
 if(data.provider==='free'&&(data.mode!=='test'||data.zero_price_test!==true))throw Error('Invalid payment settings.');
 return data;
}
export function stripeCheckoutUrl(value){
 const url=new URL(value);
 if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com'||url.username||url.password)throw Error('Invalid Stripe checkout address.');
 return url.href;
}

export function mergeOrderProgress(order,data){
 if(data.reference!==order.id)throw Error('Order identity mismatch.');
 return {...order,progress:data.progress||null,fulfillment:data.fulfillment||null,refund:data.refund||null,
  status:data.status==='completed'?'collected':data.status,updatedAt:Date.parse(data.updated_at)};
}

export function providerOrderRoute(order){
 return order?.server&&(/^(stripe|airwallex)_(test|live)$/.test(order.mode||'')||order.mode==='free_test')
  ?'payment?order='+encodeURIComponent(order.id):null;
}
export function requireDisplayedOrder(order,displayedId,hash){
 const [route,query='']=hash.slice(1).split('?');
 if(!order||!displayedId||order.id!==displayedId||route!=='payment'||new URLSearchParams(query).get('order')!==order.id)
  throw Error('Open this order again from My orders, then retry.');
 return order;
}
