import {apiError} from './api-error.js';
import {esc,icon} from './art.js';
import {addressSummaryLine} from './address-book.js';
import {locale} from './simple-i18n.js';

export const DEFAULT_AVATAR='./assets/v35/avatar-popomo.svg';
const svgDataUri=svg=>'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
export const PRESET_AVATARS=[
 {
  id:'popomo-classic',
  labelEn:'Cream Bear',
  labelZh:'奶油小熊',
  src:DEFAULT_AVATAR
 },
 {
  id:'lavender-cat',
  labelEn:'Lavender Cat',
  labelZh:'薰衣草猫咪',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#F2E9FA"/><path d="M26 120v-10a34 34 0 0 1 68 0v10" fill="#7D4CA5"/><path d="M31 58 28 28l23 14a34 34 0 0 1 18 0l23-14-3 30a31 31 0 0 1-58 0Z" fill="#D9C2EE"/><path d="M34 49 32 34l13 8a24 24 0 0 0-11 7Zm52 0 2-15-13 8a24 24 0 0 1 11 7Z" fill="#F4C7D8"/><circle cx="48" cy="60" r="3.4" fill="#18071A"/><circle cx="72" cy="60" r="3.4" fill="#18071A"/><circle cx="46.8" cy="58.6" r="1.1" fill="#FFF"/><circle cx="70.8" cy="58.6" r="1.1" fill="#FFF"/><ellipse cx="40" cy="67" rx="5" ry="2.6" fill="#F1B7CB"/><ellipse cx="80" cy="67" rx="5" ry="2.6" fill="#F1B7CB"/><path d="M57 65h6l-3 3.5Z" fill="#5C2662"/><path d="M53 72q3.5 3.5 7 0 3.5 3.5 7 0" fill="none" stroke="#5C2662" stroke-width="2.2" stroke-linecap="round"/><path d="M49 91h22" stroke="#F8F1E7" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="91" r="4" fill="#F4C7D8"/></svg>')
 },
 {
  id:'cloud-bunny',
  labelEn:'Cloud Bunny',
  labelZh:'云朵小兔',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#FDF0F6"/><path d="M26 120v-9a34 34 0 0 1 68 0v9" fill="#8B5DB5"/><ellipse cx="45" cy="36" rx="10" ry="22" transform="rotate(-12 45 36)" fill="#FFFFFF"/><ellipse cx="75" cy="36" rx="10" ry="22" transform="rotate(12 75 36)" fill="#FFFFFF"/><ellipse cx="45" cy="37" rx="5" ry="14" transform="rotate(-12 45 37)" fill="#F6C8DB"/><ellipse cx="75" cy="37" rx="5" ry="14" transform="rotate(12 75 37)" fill="#F6C8DB"/><ellipse cx="60" cy="66" rx="27" ry="23" fill="#FFFFFF"/><circle cx="49" cy="64" r="3.2" fill="#18071A"/><circle cx="71" cy="64" r="3.2" fill="#18071A"/><circle cx="47.9" cy="62.8" r="1.1" fill="#FFF"/><circle cx="69.9" cy="62.8" r="1.1" fill="#FFF"/><ellipse cx="40" cy="70" rx="4.8" ry="2.4" fill="#F5B4CA"/><ellipse cx="80" cy="70" rx="4.8" ry="2.4" fill="#F5B4CA"/><ellipse cx="60" cy="69" rx="2.8" ry="2" fill="#E888AC"/><path d="M54 74q3 3 6 0 3 3 6 0" fill="none" stroke="#5C2662" stroke-width="2" stroke-linecap="round"/><path d="M92 26l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z" fill="#C9A5E8"/></svg>')
 },
 {
  id:'sunny-shiba',
  labelEn:'Sunny Shiba',
  labelZh:'暖阳小柴',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#FBF3E4"/><path d="M26 120v-9a34 34 0 0 1 68 0v9" fill="#602B87"/><ellipse cx="60" cy="92" rx="16" ry="9" fill="#FFF8F0"/><path d="M34 45q-3-14 6-16 10-2 15 11Z" fill="#DF9C58"/><path d="M86 45q3-14-6-16-10-2-15 11Z" fill="#DF9C58"/><path d="M37 43q-1.5-8 3.5-9.5 5.5-1 8.5 6.5Z" fill="#F6D4BD"/><path d="M83 43q1.5-8-3.5-9.5-5.5-1-8.5 6.5Z" fill="#F6D4BD"/><path d="M30 62c0-18 13-27 30-27s30 9 30 27c0 16-11 25-30 25s-30-9-30-25Z" fill="#E6A662"/><path d="M30 64c0-5 4-9 10-9 5 0 9 3 13 6 4 3 10 3 14 0 4-3 8-6 13-6 6 0 10 4 10 9 0 15-11 23-30 23S30 79 30 64Z" fill="#FFF8F0"/><ellipse cx="48" cy="49" rx="4.2" ry="2.6" fill="#FFF8F0"/><ellipse cx="72" cy="49" rx="4.2" ry="2.6" fill="#FFF8F0"/><circle cx="47" cy="59" r="3.3" fill="#18071A"/><circle cx="73" cy="59" r="3.3" fill="#18071A"/><circle cx="45.9" cy="57.8" r="1.1" fill="#FFF"/><circle cx="71.9" cy="57.8" r="1.1" fill="#FFF"/><ellipse cx="38" cy="67" rx="4.8" ry="2.4" fill="#F4A8A4"/><ellipse cx="82" cy="67" rx="4.8" ry="2.4" fill="#F4A8A4"/><ellipse cx="60" cy="65.5" rx="3.8" ry="2.6" fill="#3B1E2E"/><path d="M56.5 72.5a3.5 4.2 0 0 0 7 0Z" fill="#F294A8"/><path d="M53.5 71q3.2 3.4 6.5 0 3.3 3.4 6.5 0" fill="none" stroke="#3B1E2E" stroke-width="2.1" stroke-linecap="round"/><path d="M46 90q14 5 28 0" fill="none" stroke="#E8DAF1" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="94" r="3.6" fill="#F5D37E"/></svg>')
 },
 {
  id:'starry-blossom',
  labelEn:'Starry Blossom',
  labelZh:'星光花朵',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#EFE4F8"/><g fill="#C9A5E8"><circle cx="60" cy="34" r="18"/><circle cx="85" cy="52" r="18"/><circle cx="75" cy="81" r="18"/><circle cx="45" cy="81" r="18"/><circle cx="35" cy="52" r="18"/></g><circle cx="60" cy="60" r="20" fill="#FBF3E4"/><circle cx="53" cy="58" r="2.6" fill="#18071A"/><circle cx="67" cy="58" r="2.6" fill="#18071A"/><path d="M54 66q6 5 12 0" fill="none" stroke="#602B87" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="47" cy="63" rx="3.4" ry="2" fill="#F3B8C8"/><ellipse cx="73" cy="63" rx="3.4" ry="2" fill="#F3B8C8"/><path d="M24 27l2 5 5 2-5 2-2 5-2-5-5-2 5-2Zm72 10 1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z" fill="#602B87"/></svg>')
 },
 {
  id:'sunny-peach',
  labelEn:'Sunny Peach',
  labelZh:'蜜桃暖阳',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#FCF1EA"/><path d="M60 28c6-10 17-12 22-7-4 8-12 12-22 10Z" fill="#7FA68A"/><path d="M60 32c-18-8-36 7-34 29 2 22 20 35 34 39 14-4 32-17 34-39 2-22-16-37-34-29Z" fill="#F6B99E"/><path d="M40 42c6-6 14-7 20-4" fill="none" stroke="#FDE5D7" stroke-width="3.2" stroke-linecap="round"/><circle cx="49" cy="62" r="3" fill="#18071A"/><circle cx="71" cy="62" r="3" fill="#18071A"/><path d="M54 71q6 5 12 0" fill="none" stroke="#8C4138" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="41" cy="68" rx="4.6" ry="2.4" fill="#EA9588"/><ellipse cx="79" cy="68" rx="4.6" ry="2.4" fill="#EA9588"/></svg>')
 },
 {
  id:'mint-cloud',
  labelEn:'Mint Cloud',
  labelZh:'薄荷小云',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#E9F6F5"/><path d="M35 80h50a18 18 0 0 0 3-35.7A22 22 0 0 0 46 39a17 17 0 0 0-11 41Z" fill="#FFFFFF"/><circle cx="49" cy="61" r="2.9" fill="#18071A"/><circle cx="71" cy="61" r="2.9" fill="#18071A"/><circle cx="48" cy="59.9" r="1" fill="#FFF"/><circle cx="70" cy="59.9" r="1" fill="#FFF"/><path d="M55 68q5 4.5 10 0" fill="none" stroke="#2D7E80" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="41" cy="66" rx="4.2" ry="2.1" fill="#F4B6C9"/><ellipse cx="79" cy="66" rx="4.2" ry="2.1" fill="#F4B6C9"/><path d="M88 29l1.8 4 4 1.8-4 1.8-1.8 4-1.8-4-4-1.8 4-1.8Z" fill="#5CB6B8"/><circle cx="30" cy="36" r="3" fill="#B5E3E2"/></svg>')
 },
 {
  id:'sweet-berry',
  labelEn:'Sweet Berry',
  labelZh:'甜心草莓',
  src:svgDataUri('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="60" fill="#FFF2F5"/><path d="M60 32c-20 0-32 14-29 34 3 18 17 31 29 33 12-2 26-15 29-33 3-20-9-34-29-34Z" fill="#F27D95"/><path d="M40 36q10-9 20-3 10-6 20 3-6 7-13 5-7 5-7 5s0-5-7-5q-7 2-13-5Z" fill="#7EB38A"/><path d="M60 22v11" stroke="#649670" stroke-width="3.2" stroke-linecap="round"/><circle cx="42" cy="51" r="2" fill="#FFE6EC"/><circle cx="78" cy="51" r="2" fill="#FFE6EC"/><circle cx="47" cy="81" r="2" fill="#FFE6EC"/><circle cx="73" cy="81" r="2" fill="#FFE6EC"/><circle cx="60" cy="88" r="2" fill="#FFE6EC"/><circle cx="49" cy="61" r="3.1" fill="#18071A"/><circle cx="71" cy="61" r="3.1" fill="#18071A"/><circle cx="48" cy="59.9" r="1.1" fill="#FFF"/><circle cx="70" cy="59.9" r="1.1" fill="#FFF"/><ellipse cx="41" cy="68" rx="4.5" ry="2.2" fill="#F7A7B8"/><ellipse cx="79" cy="68" rx="4.5" ry="2.2" fill="#F7A7B8"/><path d="M54 69q6 5 12 0" fill="none" stroke="#6E1D34" stroke-width="2.2" stroke-linecap="round"/></svg>')
 }
];
function safeAvatarSrc(src){
 return typeof src==='string'&&/^(?:\.\/|\/(?!\/)|data:image\/)/.test(src)?src:DEFAULT_AVATAR;
}

export async function customerRequest(path='',{method='GET',body,fetcher=fetch}={}){
 const headers={'Content-Type':'application/json'};
 if(!['GET','HEAD'].includes(method)){
  const csrf=await fetcher('/api/v1/auth/csrf/',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(!csrf.ok)throw apiError('Sign-in could not be reached. Please try again.',csrf.status);
  headers['X-CSRFToken']=(await csrf.json()).csrfToken;
 }
 const response=await fetcher('/api/v1/store/customer/'+path,{method,headers,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000),...(body===undefined?{}:{body:JSON.stringify(body)})});
 let data;try{data=await response.json();}catch{throw apiError('Sign-in could not be reached. Please try again.',response.status);}
 if(!response.ok)throw apiError(data,response.status);
 return data;
}
export const sendEmailCode=email=>customerRequest('send-code/',{method:'POST',body:{email,language:locale()}});
export const verifyEmailCode=(email,code)=>customerRequest('verify/',{method:'POST',body:{email,code,language:locale()}});
export const getCustomerCredits=before=>customerRequest('credits/'+(before?'?before='+encodeURIComponent(before):''));
export const updateCustomerName=displayName=>customerRequest('',{method:'PATCH',body:{displayName}});
export const signOutCustomer=()=>customerRequest('',{method:'DELETE'});
export async function startSocialLogin(provider,{next='choose',search='',fetcher=fetch}={}){
 if(!['google','facebook'].includes(provider))throw Error('This sign-in method is unavailable.');
 const params=new URLSearchParams(search),body={next:next==='ai'?'ai':'choose',language:locale()};
 for(const key of ['device_id','shop_id'])if(/^\d{1,40}$/.test(params.get(key)||''))body[key]=params.get(key);
 const data=await customerRequest('social/'+provider+'/start/',{method:'POST',body,fetcher});
 const url=new URL(data.authorizationUrl);
 if(url.protocol!=='https:'||url.port||url.username||url.password||url.hash||(provider==='google'?(url.hostname!=='accounts.google.com'||url.pathname!=='/o/oauth2/v2/auth'):(url.hostname!=='www.facebook.com'||!/^\/v\d+\.0\/dialog\/oauth$/.test(url.pathname))))throw Error('This sign-in method is unavailable.');
 return url.href;
}
export function socialReturnMessage(result){return {failed:'Sign-in could not be completed. Please try again or use email.',cancelled:'Sign-in was cancelled. You can try again or use email.',verify_email:'Verify your email once to finish linking your account.'}[result]||'';}
const GOOGLE_ICON='<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.05 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.78-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>';
const FACEBOOK_ICON='<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="white" d="M13.5 23.9v-8.4h2.8l.4-3.3h-3.2v-2.1c0-1 .3-1.6 1.6-1.6h1.7v-3a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.5H7.3v3.3h2.8v8.3z"/></svg>';
export function comingSoonSocialButtons(){
 return '';
}

export function socialButtons(account,ui){
 if(account.authenticated||account.socialPending)return '';
 const providers=['google','facebook'].filter(provider=>account.socialProviders?.includes(provider));
 if(!providers.length)return '';
 const zh=locale()==='zh-CN';
 const buttons=providers.map(provider=>{
  const isGoogle=provider==='google';
  const label=isGoogle?(zh?'使用 Google 继续':'Continue with Google'):(zh?'使用 Facebook 继续':'Continue with Facebook');
  return `<button type="button" class="social-login-button" data-social-provider="${provider}" data-customer-action="social-${provider}" ${ui.busy?'disabled':''}>${isGoogle?GOOGLE_ICON:FACEBOOK_ICON}<span>${label}</span></button>`;
 }).join('');
 return `<div class="social-login-options"><div class="social-login-buttons" role="group" aria-label="${zh?'第三方登录':'Social sign-in'}">${buttons}</div></div>`;
}

const creditLabels={
 opening:['Opening balance','期初余额'],
 signup:['Signup gift','注册赠送'],
 grant:['Extra credits','奖励额度'],
 generation:['Generation charge','AI 生成扣减'],
 cancel_refund:['Cancellation refund','取消返还'],
 failure_refund:['Generation refund','生成失败返还'],
 refund_expired:['Original period expired · No balance change','原周期已过期 · 余额不变'],
 subscription:['Plan credits','套餐额度'],
 renewal:['Monthly credits renewed','月度额度续期'],
 expiry:['Monthly credits expired','月度额度到期']
};
function creditActivity(ui,balance={trial:0,monthly:0}){
 if(!ui.ledgerOpen)return '';
 const rows=ui.ledger||[];
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const kindLabel=kind=>(creditLabels[kind]||['Credit adjustment','额度变动'])[zh?1:0];
 const total=balance.trial+balance.monthly;
 const refreshIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>';
 return `<div class="v35-ledger-modal" role="dialog" aria-modal="true" aria-labelledby="v35-ledger-title"><div class="v35-ledger-backdrop" data-customer-action="credits-toggle" aria-hidden="true"></div><div class="v35-ledger-sheet"><header class="v35-ledger-sheet-head"><div><h3 id="v35-ledger-title">${say('Credit history','额度记录')}</h3><p>${say('1 credit = 1 AI generation. Gifts and monthly credits are tracked separately.','1 次额度 = 1 次 AI 生成，赠送额度与月度额度分开统计。')}</p></div><button type="button" class="v35-ledger-close" data-customer-action="credits-toggle" aria-label="${say('Close credit history','关闭额度记录')}">×</button></header><div class="v35-ledger-summary"><div><span>${say('Available total','当前可用')}</span><strong>${total} ${say(total===1?'credit':'credits','次')}</strong></div><button type="button" class="v35-ledger-refresh" data-customer-action="credits-refresh" ${ui.ledgerBusy?'disabled':''}>${refreshIcon}<span>${say('Refresh','刷新')}</span></button></div><div class="v35-ledger-sheet-body">${ui.ledgerError?`<p class="account-error" role="alert">${esc(ui.ledgerError)}</p><button type="button" class="text-button" data-customer-action="credits-refresh">${say('Refresh activity','刷新记录')}</button>`:''}${rows.length?`<ul class="credit-entries">${rows.map(row=>{const plus=row.amount>0,minus=row.amount<0;return `<li><div class="v35-credit-row-main"><span class="v35-credit-dot${plus?' is-plus':minus?' is-minus':''}" aria-hidden="true">${plus?'+':minus?'−':'·'}</span><div><strong>${kindLabel(row.kind)}</strong><small><span>${row.pool==='gift'?say('Gift credits','赠送额度'):say('Monthly credits','月度额度')}</span> · ${esc(new Date(row.createdAt).toLocaleString(locale()))}</small>${row.renderId?`<small class="credit-ref"><span>${say('Render','生成编号')}</span> ${esc(row.renderId)}</small>`:''}</div></div><div class="credit-entry-amount"><b class="${plus?'credit-plus':minus?'credit-minus':''}">${plus?'+':''}${Number(row.amount)}</b><small><span>${say('Balance','余额')}</span> ${Number(row.balanceAfter)}</small></div></li>`;}).join('')}</ul>`:ui.ledgerBusy?'':`<p class="account-ledger-note">${say('No credit activity yet.','暂无额度变动记录。')}</p>`}${ui.ledgerBusy?`<p role="status" class="account-ledger-note">${say('Loading activity…','正在加载记录…')}</p>`:''}${ui.ledgerNext?`<button type="button" class="button secondary v35-ledger-more" data-customer-action="credits-more" ${ui.ledgerBusy?'disabled':''}>${say('Load earlier activity','加载更早记录')}</button>`:''}<p class="account-ledger-note is-foot">${say('Older balances appear as an opening balance.','更早期的历史记录会合并显示为期初余额。')}</p></div></div></div>`;
}

export function accountStatusPage(unavailable=false){
 const zh=locale()==='zh-CN';
 const title=unavailable?(zh?'暂时无法加载登录方式':'Sign-in options are unavailable'):(zh?'正在加载登录方式…':'Loading sign-in options…');
 const iconSvg=unavailable
  ?'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
  :'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';
 const skel=unavailable?'':`<div class="v35-od-progress-bar" aria-hidden="true"></div><div class="v35-account-status-skel" aria-hidden="true"><span class="v35-skel-block v35-skel-pill"></span><span class="v35-skel-block v35-skel-pill"></span></div>`;
 const retry=unavailable?`<button type="button" class="button primary" data-action="reload-account">${zh?'重新加载':'Reload'}</button>`:'';
 return `<section class="v35-account-login v35-account-status" aria-busy="${!unavailable}"><div class="v35-account-status-card" role="${unavailable?'alert':'status'}"><div class="v35-od-empty-icon ${unavailable?'is-error':'is-loading'}" aria-hidden="true">${iconSvg}</div><h1>${title}</h1>${skel}${retry}</div></section>`;
}

export function customerPage(account,ui={}){
 if(ui.loading||ui.unavailable)return accountStatusPage(ui.unavailable&&!ui.loading);
 const signedIn=account.authenticated===true,gift=Math.max(0,Number(account.signupCredits)||0);
 const subscription=account.subscription,balance={trial:signedIn?Math.max(0,Number(account.trialRemaining)||0):0,monthly:signedIn&&subscription&&Date.now()<subscription.endsAt?Math.max(0,(Number(subscription.monthlyLimit)||0)-(Number(subscription.used)||0)):0};
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const customer=account.customer||{},joined=customer.joinedAt?new Date(customer.joinedAt).toLocaleDateString(locale()):'';
 const feedback=`${ui.success?`<p class="account-sent" role="status">${esc(ui.success)}</p>`:''}${ui.error?`<p class="account-error" role="alert">${esc(ui.error)}</p>`:''}`;
 const sparkIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>';
 const calendarIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>';
 const designsIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2.5"/><rect x="9.5" y="5" width="3.5" height="3.5" rx="1"/></svg>';
 const ordersIcon='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h12l1 13H5L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>';
 const signOutIcon='<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>';
 const totalCredits=balance.trial+balance.monthly;
 const linkedProviders=Array.isArray(account.linkedProviders)?account.linkedProviders:Array.isArray(customer.linkedProviders)?customer.linkedProviders:null;
 const activeSocialCatalog=[
  ['google','Google',GOOGLE_ICON],
  ['facebook','Facebook',FACEBOOK_ICON]
 ];
 const linkedCount=linkedProviders?activeSocialCatalog.filter(([id])=>linkedProviders.includes(id)).length:0;
 const socialCountText=linkedProviders===null
  ?say('Syncing…','暂未同步')
  :linkedCount>0
   ?say(`${linkedCount} linked`,`已绑定 ${linkedCount} 个`)
   :say('None linked','暂未绑定');
 const socialSection=`<div class="v35-social-links-box"><div class="v35-social-links-head"><span>${say('Connected accounts','已绑定第三方登录')}</span><small>${socialCountText}</small></div><ul class="v35-social-links-grid">${activeSocialCatalog.map(([id,label,svg])=>{const linked=Boolean(linkedProviders&&linkedProviders.includes(id));const stateLabel=linkedProviders===null?say('Unavailable','待同步'):linked?`${icon('check',13)} ${say('Linked','已绑定')}`:say('Not linked','未绑定');const actionKind=linked?'social-unbind':'social-bind';const actionLabel=linked?say('Unlink','解绑'):say('Bind','绑定');return `<li class="v35-social-link-item${linked?' is-linked':''}"><div class="v35-social-link-left"><span class="v35-social-link-brand">${svg}<strong>${label}</strong></span><span class="v35-social-link-state">${stateLabel}</span></div><button type="button" class="v35-inline-action-btn" data-feature-soon="${actionKind}" data-feature-label="${label}">${actionLabel}</button></li>`;}).join('')}</ul></div>`;
 const addresses=Array.isArray(ui.addresses)?ui.addresses:[];
 const shownAddresses=addresses.slice(0,2);
 const addressCard=`<section class="account-card v35-profile-addresses"><div class="v35-card-head is-compact"><div><h2>${say('Saved addresses','收货地址')}</h2><p class="v35-card-sub">${say('Saved for home delivery.','用于快递到家下单时快速选用。')}</p></div>${addresses.length?`<div class="v35-card-head-actions"><button type="button" class="v35-ledger-open-btn" data-customer-action="manage-addresses">${say(`Manage (${addresses.length})`,`管理全部 (${addresses.length})`)}</button></div>`:''}</div>${shownAddresses.length?`<ul class="v35-address-preview-list">${shownAddresses.map(addr=>`<li class="v35-address-preview-item${addr.isDefault?' is-default':''}"><div class="v35-address-preview-head"><strong>${esc(addr.recipient)}</strong><span>${esc(addr.phone)}</span>${addr.isDefault?`<span class="v35-addr-badge">${say('Default','默认')}</span>`:''}</div><p>${esc(addressSummaryLine(addr))}</p></li>`).join('')}</ul>${addresses.length>2?`<p class="v35-address-more-note">${say(`${addresses.length-2} more saved. Click Manage to view or edit all.`,`还有 ${addresses.length-2} 个地址，点击右上角「管理全部」查看或编辑。`)}</p>`:''}`:`<div class="v35-address-empty"><p>${say('No saved shipping addresses yet.','暂未保存收货地址，提前添加后下单可直接选用。')}</p><button type="button" class="button secondary v35-address-empty-btn" data-customer-action="add-address">＋ ${say('Add shipping address','新增收货地址')}</button></div>`}</section>`;
 const historyIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>';
 const cameraIcon='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
 const avatarSrc=safeAvatarSrc(ui.avatar);
 const editingName=Boolean(ui.editingName);
 if(signedIn)return `<section class="account-flow v35-profile-layout"><header class="v35-profile-heading"><div class="v35-profile-heading-copy"><h1>${zh?'多一点<em>你的风格</em>。':'A little more <em>you</em>.'}</h1><p>${say('Your profile and creative credits, in one place.','个人资料与创作额度，都在这里。')}</p></div><a class="button primary v35-profile-create-cta" href="#choose?source=photo&studio=1">${sparkIcon}<span>${say('Create a case','开始新创作')}</span></a></header><div class="v35-profile-grid"><aside class="account-card v35-account-story v35-profile-identity"><div class="v35-profile-cover" aria-hidden="true"></div><div class="v35-profile-identity-body"><div class="v35-profile-avatar-wrap"><span class="v35-profile-avatar"><img src="${esc(avatarSrc)}" alt="${say('Profile avatar','个人头像')}" width="84" height="84"></span><button type="button" class="v35-avatar-edit-btn" data-customer-action="edit-portrait" aria-label="${say('Change avatar','更换头像')}" title="${say('Change avatar','更换头像')}">${cameraIcon}</button></div><h2 translate="no">${esc(customer.displayName||say('Creative friend','创意伙伴'))}</h2><p class="account-email" translate="no">${esc(customer.email||'')}</p><span class="account-verified">${icon('check',14)} ${say('Email verified','邮箱已验证')}</span><nav class="v35-profile-nav" aria-label="${say('Account shortcuts','账户快捷入口')}"><a class="v35-profile-shortcut" href="#my-designs"><span class="v35-shortcut-icon" aria-hidden="true">${designsIcon}</span><span class="v35-shortcut-text"><strong>${say('My designs','我的设计')}</strong><small>${say('Drafts & saved cases','草稿与已保存作品')}</small></span><span class="v35-shortcut-arrow" aria-hidden="true">↗</span></a><a class="v35-profile-shortcut" href="#orders"><span class="v35-shortcut-icon" aria-hidden="true">${ordersIcon}</span><span class="v35-shortcut-text"><strong>${say('My orders','我的订单')}</strong><small>${say('Print progress & pickup','打印进度与取货')}</small></span><span class="v35-shortcut-arrow" aria-hidden="true">↗</span></a></nav><div class="v35-profile-foot"><p class="account-joined">${joined?`${say('Joined','加入于')} ${esc(joined)} · `:''}${say('AI credits are linked to your account.','AI 额度与你的账户关联。')}</p><button type="button" class="button v35-signout" data-customer-action="logout" ${ui.busy?'disabled':''}>${signOutIcon}<span>${say('Sign out','退出登录')}</span></button></div></div></aside><div class="v35-profile-content"><section class="account-card v35-profile-credits"><div class="v35-card-head"><div><h2>${say('AI credits','我的创作额度')}</h2><p class="account-credit-note">${say('Gift and bonus credits combine. Failed renders are refunded.','赠送与奖励额度合并计算，生成失败自动返还。')}</p></div><div class="v35-card-head-actions"><div class="v35-credit-total" aria-label="${say('Total available credits','当前可用总额度')}"><span class="v35-credit-total-label">${say('Available','当前可用')}</span><strong class="v35-credit-total-val">${totalCredits}</strong></div><button type="button" class="v35-ledger-open-btn" data-customer-action="credits-toggle" aria-expanded="${!!ui.ledgerOpen}">${historyIcon}<span>${say('Credit history','额度记录')}</span></button></div></div><div class="account-balances"><div class="account-balance is-gift"><span class="v35-balance-top"><span class="v35-balance-icon" aria-hidden="true">${sparkIcon}</span><span>${say('Gift credits remaining','剩余赠送额度')}</span></span><div class="v35-balance-figure"><strong>${balance.trial}</strong><small>${say(balance.trial===1?'credit':'credits','次')}</small></div></div><div class="account-balance is-monthly${balance.monthly>0?' has-balance':''}"><span class="v35-balance-top"><span class="v35-balance-icon" aria-hidden="true">${calendarIcon}</span><span>${say('Monthly credits remaining','剩余月度额度')}</span></span><div class="v35-balance-figure"><strong>${balance.monthly}</strong><small>${say(balance.monthly===1?'credit':'credits','次')}</small></div></div></div></section>${addressCard}<section class="account-card v35-profile-details"><div class="v35-card-head is-compact"><div><h2>${say('Profile & sign-in','账号与资料')}</h2><p class="v35-card-sub">${say('Your name, email, and connected accounts.','管理昵称、登录邮箱与第三方登录。')}</p></div></div><dl class="v35-account-meta-list is-top"><div class="v35-meta-name-row"><dt>${say('Display name','昵称')}</dt><dd class="v35-meta-email-cell"${editingName?' hidden':''}><span translate="no">${esc(customer.displayName||say('Not set','未设置'))}</span><button type="button" class="v35-inline-action-btn" data-customer-action="edit-name">${say('Edit','编辑')}</button></dd><form id="customer-profile-form" class="account-profile v35-inline-name-form"${editingName?'':' hidden'}><label class="sr-only" for="customer-name">${say('Nickname','昵称')}</label><div class="v35-profile-input-row"><input id="customer-name" name="displayName" maxlength="60" autocomplete="nickname" placeholder="${say('What should we call you?','我们该怎么称呼你？')}" value="${esc(customer.displayName||'')}" ${ui.busy?'disabled':''}><div class="v35-inline-name-actions"><button class="button primary" type="submit" ${ui.busy?'disabled':''}>${ui.busy?say('Saving…','保存中…'):say('Save','保存')}</button><button class="button secondary v35-inline-cancel-btn" type="button" data-customer-action="cancel-name" ${ui.busy?'disabled':''}>${say('Cancel','取消')}</button></div></div><small>${say('Up to 60 characters','最多 60 个字符')}</small></form></div><div><dt>${say('Sign-in email','登录邮箱')}</dt><dd class="v35-meta-email-cell"><span translate="no">${esc(customer.email||'—')}</span><span class="v35-meta-status">${say('Verified','已验证')}</span><button type="button" class="v35-inline-action-btn" data-feature-soon="change-email">${say('Change','换绑邮箱')}</button></dd></div></dl>${feedback}${socialSection}</section></div></div>${creditActivity(ui,balance)}</section>`;

 const fanItems=[
  ['./assets/plan-f/case-in-full-bloom.png','花开手心'],
  ['./assets/plan-f/case-golden-lavender.png','金毛薰衣草'],
  ['./assets/plan-f/case-satin-bow.png','丝绒蝴蝶结'],
 ];
 const fanCases=`<div class="v35-account-fan v35-fan" data-step="0" data-fan-click-focus="1" role="region" aria-label="${say('Case inspiration examples','手机壳灵感示例')}">${fanItems.map(([src,alt],i)=>`<figure class="v35-fan-case" style="--fan-index:${i}" data-fan-slot="${i}"><div class="v35-v4-clearcase"><div class="v35-v4-case-art"><img src="${src}" alt="${alt}" loading="eager" decoding="sync" draggable="false"><span class="v35-v4-case-gloss" aria-hidden="true"></span><span class="v35-v4-cam-guard" aria-hidden="true"><span class="v35-v4-cam-plate"><i></i><i></i><i></i><b></b><em></em></span></span></div></div></figure>`).join('')}</div>`;
 const giftSpark='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z"/></svg>';
 return `<section class="account-flow v35-account-layout v35-account-login ${gift?'has-welcome-gift':''}"><aside class="v35-account-story"><p class="v35-story-kicker">${say('A little more you.','多一点你的风格。')}</p>${fanCases}<div class="v35-account-story-copy"><h2>${say('Carry what you love.','把喜欢带在手边')}</h2><p>${say('Turn your favorite photos into everyday cases and keep every creation in one place.','把相册里的好时光，做成每天都带在身边的手机壳。')}</p></div>${gift?`<div class="account-gift"><span class="v35-gift-icon" aria-hidden="true">${giftSpark}</span><div><span>${say('A welcome gift for you','送给你的欢迎礼')}</span><strong>${gift} <span>${say(gift===1?'AI creation':'AI creations','次 AI 创作')}</span></strong><small>${say('On your first sign-up · No subscription','首次注册赠送 · 无需订阅')}</small></div></div>`:''}</aside><div class="v35-account-form account-card"><a class="back-link" href="#home">${say('← Back to home','← 返回首页')}</a><p class="v35-account-acct">${say('Your POPOMO account','你的 POPOMO 账号')}</p><h1>${say('Welcome to POPOMO','欢迎来到 POPOMO')}</h1><p class="v35-account-intro">${say('Sign in and keep every little inspiration.','登录，留住每一点灵感。')}</p>${socialButtons(account,ui)}${account.socialPending?`<p class="account-sent" role="status">${say('Verify your email once to finish linking your account.','请验证一次邮箱以完成账号绑定。')}</p>`:''}<form id="customer-email-form"><label for="customer-email">${say('Email address','邮箱地址')}</label><input id="customer-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" value="${esc(ui.email||'')}" ${ui.busy||ui.codeSent?'disabled':''}>
 ${ui.codeSent?`<p class="account-sent" role="status">${say('Check your inbox for your six-digit code.','请查收邮箱中的 6 位验证码。')}</p><label for="customer-code">${say('Verification code','验证码')}</label><input id="customer-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="000000" ${ui.busy?'disabled':''}><small>${say('The code expires in 10 minutes. Check spam if it’s missing.','验证码 10 分钟内有效，如未收到请检查垃圾邮件。')}</small>`:''}
 <button class="button primary full" type="submit" ${ui.busy||account.emailEnabled===false?'disabled':''}>${ui.busy?say('Please wait…','正在处理…'):ui.codeSent?say('Verify & continue','验证并继续'):say('Send code to email','发送验证码到邮箱')} ${ui.busy?'':icon('arrow',18)}</button></form>${account.emailEnabled===false?`<p role="status">${say('Email sign-in is temporarily unavailable.','邮箱登录暂不可用。')}</p>`:''}${ui.codeSent?`<div class="account-secondary"><button class="text-button" data-customer-action="resend" ${ui.busy||account.emailEnabled===false||Date.now()<ui.resendAt?'disabled':''}>${say('Resend code','重新发送')}</button><button class="text-button" data-customer-action="change-email" ${ui.busy?'disabled':''}>${say('Use another email','更换邮箱')}</button></div>`:''}${account.socialPending?`<button class="text-button" data-customer-action="cancel-social">${say('Use another sign-in method','换一种登录方式')}</button>`:''}${feedback}${comingSoonSocialButtons(account,ui)}<p class="account-note">${zh?'首次验证登录后，即会为你创建账户。继续即表示你同意<a href="./terms.html">服务条款</a>和<a href="./privacy.html">隐私政策</a>。':'Your account is created on your first sign-in. By continuing, you agree to our <a href="./terms.html">Terms of Service</a> and <a href="./privacy.html">Privacy Policy</a>.'}</p></div></section>`;
}

async function encodePortraitFile(file){
 if(!file||file.size>15*1024*1024)throw Error('file_too_large');
 const objUrl=URL.createObjectURL(file);
 try{
  const img=new Image();
  img.decoding='async';
  img.src=objUrl;
  await new Promise((resolve,reject)=>{
   if(typeof img.decode==='function')img.decode().then(resolve,reject);
   else{img.onload=resolve;img.onerror=reject;}
  });
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
  if(!w||!h)throw Error('invalid_image');
  const side=Math.min(w,h),sx=(w-side)/2,sy=(h-side)/2;
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=256;
  const ctx=canvas.getContext('2d');
  if(!ctx)throw Error('canvas_unavailable');
  ctx.imageSmoothingEnabled=true;
  ctx.imageSmoothingQuality='high';
  ctx.drawImage(img,sx,sy,side,side,0,0,256,256);
  const webp=canvas.toDataURL('image/webp',0.86);
  if(webp.startsWith('data:image/webp'))return webp;
  return canvas.toDataURL('image/jpeg',0.86);
 }finally{
  URL.revokeObjectURL(objUrl);
 }
}

export function openAvatarDialog({currentAvatar=DEFAULT_AVATAR,lang=locale(),onSave,onReset,onClose}={}){
 const zh=lang==='zh-CN',say=(en,cn)=>zh?cn:en;
 let selected=safeAvatarSrc(currentAvatar);
 let closed=false,busy=false;
 const uploadIcon='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>';
 const dialog=document.createElement('dialog');
 dialog.className='v35-avatar-dialog';
 dialog.setAttribute('aria-labelledby','v35-avatar-dialog-title');
 dialog.innerHTML=`<header class="v35-avatar-dialog-head"><h3 id="v35-avatar-dialog-title">${say('Change avatar','更换头像')}</h3><button type="button" class="v35-avatar-dialog-close" data-portrait-close aria-label="${say('Close','关闭')}">×</button></header><div class="v35-avatar-preview-stage"><img class="v35-avatar-preview-img" src="${esc(selected)}" alt="${say('Avatar preview','头像预览')}" width="88" height="88"></div><div class="v35-avatar-presets" role="group" aria-label="${say('Curated avatars','精选头像')}">${PRESET_AVATARS.map(preset=>`<button type="button" class="v35-avatar-preset-btn" data-portrait-preset="${esc(preset.id)}" aria-pressed="${selected===preset.src}" aria-label="${esc(zh?preset.labelZh:preset.labelEn)}" title="${esc(zh?preset.labelZh:preset.labelEn)}"><img src="${esc(preset.src)}" alt="" width="52" height="52"></button>`).join('')}</div><button type="button" class="v35-avatar-upload-btn" data-portrait-upload>${uploadIcon}<span>${say('Upload from device','从本地相册上传')}</span></button><input type="file" accept="image/jpeg,image/png,image/webp" hidden><p class="account-error v35-avatar-dialog-error" role="alert" hidden></p><p class="v35-avatar-dialog-note">${say('Saved in this browser for your account. Cloud sync is in development.','头像保存在本机账号空间，多端云同步开发中。')}</p><div class="v35-avatar-dialog-actions"><button type="button" class="button primary full" data-portrait-save>${say('Save avatar','完成保存')}</button></div>`;
 const previewImg=dialog.querySelector('.v35-avatar-preview-img');
 const fileInput=dialog.querySelector('input[type="file"]');
 const errorEl=dialog.querySelector('.v35-avatar-dialog-error');
 const presetButtons=[...dialog.querySelectorAll('[data-portrait-preset]')];
 const presetById=new Map(PRESET_AVATARS.map(p=>[p.id,p]));
 const setError=msg=>{
  if(!errorEl)return;
  errorEl.textContent=msg||'';
  errorEl.hidden=!msg;
 };
 const syncSelection=nextSrc=>{
  selected=safeAvatarSrc(nextSrc);
  if(previewImg)previewImg.src=selected;
  for(const btn of presetButtons){
   const preset=presetById.get(btn.dataset.portraitPreset);
   btn.setAttribute('aria-pressed',String(Boolean(preset&&preset.src===selected)));
  }
  setError('');
 };
 const close=()=>{
  if(closed)return;
  closed=true;
  if(dialog.open)dialog.close();
  dialog.remove();
  onClose?.();
 };
 dialog.addEventListener('cancel',event=>{event.preventDefault();close();});
 dialog.addEventListener('click',async event=>{
  if(event.target===dialog){close();return;}
  if(event.target.closest('[data-portrait-close]')){close();return;}
  const presetBtn=event.target.closest('[data-portrait-preset]');
  if(presetBtn){
   const preset=presetById.get(presetBtn.dataset.portraitPreset);
   if(preset)syncSelection(preset.src);
   return;
  }
  if(event.target.closest('[data-portrait-upload]')){
   if(busy||!fileInput)return;
   fileInput.value='';
   fileInput.click();
   return;
  }
  if(event.target.closest('[data-portrait-reset]')){
   if(busy)return;
   syncSelection(DEFAULT_AVATAR);
   if(onReset){
    busy=true;
    try{await onReset();close();}
    catch{setError(say('Could not reset avatar. Please try again.','重置头像失败，请重试。'));}
    finally{busy=false;}
   }
   return;
  }
  if(event.target.closest('[data-portrait-save]')){
   if(busy)return;
   busy=true;
   try{await onSave?.(selected);close();}
   catch{setError(say('Could not save avatar. Please try again.','保存头像失败，请重试。'));}
   finally{busy=false;}
  }
 });
 fileInput?.addEventListener('change',async()=>{
  const file=fileInput.files?.[0];
  if(!file)return;
  if(file.type&&!/^image\/(jpeg|png|webp)$/.test(file.type)){
   setError(say('Please choose a JPG, PNG, or WebP image.','请选择 JPG、PNG 或 WebP 格式图片。'));
   return;
  }
  busy=true;
  setError('');
  try{
   const dataUrl=await encodePortraitFile(file);
   syncSelection(dataUrl);
  }catch{
   setError(say('Could not read that image. Please try another file.','无法读取该图片，请换一张重试。'));
  }finally{
   busy=false;
  }
 });
 document.body.append(dialog);
 dialog.showModal();
 return {close};
}
