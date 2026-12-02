import {esc,icon} from './art.js';
import {locale} from './simple-i18n.js';
import {accountShowcase} from './account-showcase.js';

export async function customerRequest(path='',{method='GET',body,fetcher=fetch}={}){
 const headers={'Content-Type':'application/json'};
 if(!['GET','HEAD'].includes(method)){
  const csrf=await fetcher('/api/v1/auth/csrf/',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000)});
  if(!csrf.ok)throw Error('Sign-in could not be reached. Please try again.');
  headers['X-CSRFToken']=(await csrf.json()).csrfToken;
 }
 const response=await fetcher('/api/v1/store/customer/'+path,{method,headers,credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(25000),...(body===undefined?{}:{body:JSON.stringify(body)})});
 let data;try{data=await response.json();}catch{throw Error('Sign-in could not be reached. Please try again.');}
 if(!response.ok){const error=Error(typeof data.detail==='string'?data.detail:Object.values(data).flat().join(' '));error.status=response.status;throw error;}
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
export const PROTOTYPE_SOCIAL_PROVIDERS=['apple','instagram','tiktok','pinterest'];
const socialIcons={
 google:'<svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.05 46.98 31.9 46.98 24.55Z"/><path fill="#FBBC05" d="M10.53 28.59A14.41 14.41 0 0 1 9.75 24c0-1.59.27-3.13.78-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"/></svg>',
 facebook:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path fill="white" d="M13.5 23.9v-8.4h2.8l.4-3.3h-3.2v-2.1c0-1 .3-1.6 1.6-1.6h1.7v-3a23 23 0 0 0-2.5-.1c-2.5 0-4.2 1.5-4.2 4.3v2.5H7.3v3.3h2.8v8.3z"/></svg>',
 instagram:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="ig" x1="0%" y1="100%" x2="100%" y2="0%"><stop offset="0%" stop-color="#FEDA75"/><stop offset="25%" stop-color="#FA7E1E"/><stop offset="50%" stop-color="#D62976"/><stop offset="75%" stop-color="#962FBF"/><stop offset="100%" stop-color="#4F5BD5"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig)"/><rect x="6.2" y="6.2" width="11.6" height="11.6" rx="3.6" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="2.9" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="17.1" cy="6.9" r="1.1" fill="#fff"/></svg>',
 tiktok:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect width="24" height="24" rx="6" fill="#010101"/><path fill="#25F4EE" d="M14.9 4.1c.4 1.8 1.6 3.2 3.4 3.5v2.7c-1.3 0-2.5-.4-3.5-1.1v5.9c0 3.1-2.5 5.3-5.4 5-2.9-.3-5-2.7-4.7-5.6.3-2.6 2.4-4.5 5-4.5.5 0 1 .1 1.4.2V9.2c-.4-.1-.9-.1-1.4-.1-3.8 0-6.9 3-7 6.8-.1 3.9 3 7.1 6.9 7.1 3.8 0 6.8-3 6.9-6.7V4.1h1.9Z"/><path fill="#FE2C55" d="M16.8 12.1c1 .7 2.2 1.1 3.5 1.1V10.5c-.2 0-.4 0-.6-.1-1.3-.3-2.4-1.2-3-2.4h-1.8v10.2c-.1 2.7-2.3 4.8-5 4.5-1.6-.2-3-1.2-3.8-2.6 1.2.8 2.7 1.1 4.2.9 2.7-.3 4.8-2.5 4.8-5.2v-6.7h1.1Z"/></svg>',
};
socialIcons.apple='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"/></svg>';
socialIcons.pinterest='<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="#E60023"/><path fill="white" d="M12.2 5C8.9 5 7.2 7.2 7.2 9.5c0 1.100.6 2.500 1.600 2.900.2.1.2 0 .3-.2l.2-.8c0-.1 0-.2-.1-.3-.3-.4-.6-1-.6-1.800 0-1.700 1.300-3.300 3.500-3.300 1.900 0 3.200 1.300 3.200 3.100 0 2.100-1 3.600-2.400 3.600-.8 0-1.300-.6-1.100-1.400.2-.9.6-1.900.6-2.500 0-.6-.3-1-.9-1-.8 0-1.400.8-1.400 1.900 0 .7.2 1.100.2 1.100l-.9 3.900c-.3 1.200 0 2.700 0 2.800 0 .1.1.1.2 0 .1-.1 1-1.300 1.300-2.500l.5-1.900c.3.5 1 .9 1.800.9 2.400 0 4-2.200 4-5.100C17.900 7 15.800 5 12.200 5Z"/></svg>';
const socialLabels={google:'Continue with Google',apple:'Continue with Apple',facebook:'Continue with Facebook',instagram:'Continue with Instagram',tiktok:'Continue with TikTok',pinterest:'Continue with Pinterest'};
const PRIMARY_SOCIAL=['google','facebook'],MORE_SOCIAL=['apple','instagram','tiktok','pinterest'];
const socialButton=(p,ui,iconOnly)=>{const prototype=PROTOTYPE_SOCIAL_PROVIDERS.includes(p),label=socialLabels[p]||p;return `<button type="button" class="social-login-button social-login-button--${iconOnly?'icon':'wide'} social-login-button--${p}${prototype?' social-login-button--prototype':''}" data-customer-action="social-${p}"${prototype?' data-social-prototype="1"':''} aria-label="${label}" title="${prototype?prototypeSocialNotice(p):label}" ${ui.busy?'disabled':''}>${socialIcons[p]||''}${iconOnly?'':`<span>${label}</span>`}</button>`;};
const visibleSocial=(account,list)=>list.filter(p=>PROTOTYPE_SOCIAL_PROVIDERS.includes(p)||account.socialProviders?.includes(p));
export function socialMoreButtons(account,ui){
 if(account.authenticated||account.socialPending)return '';
 const more=visibleSocial(account,MORE_SOCIAL);
 if(!more.length)return '';
 return `<div class="account-divider account-divider--more"><span>More ways to sign in</span></div><div class="social-login-icons">${more.map(p=>socialButton(p,ui,true)).join('')}</div>`;
}
export function socialButtons(account,ui){
 if(account.authenticated||account.socialPending)return '';
 const primary=visibleSocial(account,PRIMARY_SOCIAL);
 if(!primary.length)return '';
 return `<div class="social-login-buttons">${primary.map(p=>socialButton(p,ui,false)).join('')}</div><div class="account-divider"><span>or</span></div>`;
}
export function prototypeSocialNotice(provider){
 const names={apple:'Apple',instagram:'Instagram',tiktok:'TikTok',pinterest:'Pinterest'};
 const label=names[provider]||provider;
 return locale()==='zh-CN'?`${label} 登录暂未开放，敬请期待。`:`${label} sign-in is coming soon.`;
}

const creditLabels={opening:'Opening balance',signup:'Signup gift',grant:'Extra credits',generation:'Generation charge',cancel_refund:'Cancellation refund',failure_refund:'Generation refund',refund_expired:'Original period expired · No balance change',subscription:'Plan credits',renewal:'Monthly credits renewed',expiry:'Monthly credits expired'};
function creditActivity(ui){
 const rows=ui.ledger||[];
 return `<section class="account-ledger"><button type="button" class="account-ledger-toggle" data-customer-action="credits-toggle" aria-expanded="${!!ui.ledgerOpen}"><span>${locale()==='zh-CN'?'额度记录':'Credit history'}</span><span aria-hidden="true">${ui.ledgerOpen?'−':'+'}</span></button>${ui.ledgerOpen?`<p class="account-ledger-note">1 credit = 1 AI generation. Balances are shown separately for gifts and monthly credits.</p>${ui.ledgerError?`<p class="account-error" role="alert">${esc(ui.ledgerError)}</p><button class="text-button" data-customer-action="credits-refresh">Refresh activity</button>`:''}${rows.length?`<ul class="credit-entries">${rows.map(row=>`<li><div><strong>${creditLabels[row.kind]||'Credit adjustment'}</strong><small><span>${row.pool==='gift'?'Gift credits':'Monthly credits'}</span> · ${esc(new Date(row.createdAt).toLocaleString(locale()))}</small>${row.renderId?`<small class="credit-ref"><span>Render</span> ${esc(row.renderId)}</small>`:''}</div><div class="credit-entry-amount"><b class="${row.amount>0?'credit-plus':row.amount<0?'credit-minus':''}">${row.amount>0?'+':''}${Number(row.amount)}</b><small><span>Balance</span> ${Number(row.balanceAfter)}</small></div></li>`).join('')}</ul>`:ui.ledgerBusy?'':'<p class="account-ledger-note">No credit activity yet.</p>'}${ui.ledgerBusy?'<p role="status" class="account-ledger-note">Loading activity…</p>':''}${ui.ledgerNext?`<button class="text-button" data-customer-action="credits-more" ${ui.ledgerBusy?'disabled':''}>Load earlier activity</button>`:''}<p class="account-ledger-note">Older balances appear as an opening balance.</p>`:''}</section>`;
}

export function accountStatusPage(unavailable=false){
 const zh=locale()==='zh-CN';
 const title=unavailable?(zh?'暂时无法加载登录方式':'Sign-in options are unavailable'):(zh?'正在加载登录方式…':'Loading sign-in options…');
 const retry=unavailable?`<button type="button" class="button primary" data-action="reload-account">${zh?'重新加载':'Reload'}</button>`:'';
 return `<section class="v35-account-login v35-account-status"><div role="${unavailable?'alert':'status'}"><h1>${title}</h1>${retry}</div></section>`;
}

export function customerPage(account,ui={}){
 if(ui.loading||ui.unavailable)return accountStatusPage(ui.unavailable&&!ui.loading);
 const signedIn=account.authenticated===true,gift=Math.max(0,Number(account.signupCredits)||0);
 const subscription=account.subscription,balance={trial:signedIn?Math.max(0,Number(account.trialRemaining)||0):0,monthly:signedIn&&subscription&&Date.now()<subscription.endsAt?Math.max(0,(Number(subscription.monthlyLimit)||0)-(Number(subscription.used)||0)):0};
 const zh=locale()==='zh-CN',say=(en,cn)=>zh?cn:en;
 const customer=account.customer||{},joined=customer.joinedAt?new Date(customer.joinedAt).toLocaleDateString(locale()):'';
 const feedback=`${ui.success?`<p class="account-sent" role="status">${esc(ui.success)}</p>`:''}${ui.error?`<p class="account-error" role="alert">${esc(ui.error)}</p>`:''}`;
 if(signedIn)return `<section class="account-flow v35-profile-layout"><header class="v35-profile-heading"><p class="v35-kicker">YOUR POPOMO ACCOUNT</p><h1>${say('A little more you.','多一点你的风格。')}</h1><p>${say('Your profile and creative credits, in one place.','个人资料和创作额度，都在这里。')}</p></header><div class="v35-profile-grid"><aside class="account-card v35-account-story v35-profile-identity"><span class="v35-profile-avatar"><img src="./assets/v35/avatar-popomo.svg" alt="${say('Profile avatar','个人头像')}" width="80" height="80"></span><h2 translate="no">${esc(customer.displayName||say('Creative friend','创意伙伴'))}</h2><p class="account-email" translate="no">${esc(customer.email||'')}</p><span class="account-verified">${icon('check',16)} ${say('Email verified','邮箱已验证')}</span><nav aria-label="${say('Account shortcuts','账户快捷入口')}"><a class="button primary" href="#my-designs">${say('My designs','我的设计')} ↗</a><a class="button secondary" href="#orders">${say('My orders','我的订单')} ↗</a></nav><button class="button v35-signout" data-customer-action="logout" ${ui.busy?'disabled':''}>${say('Sign out','退出登录')}</button></aside><div class="v35-profile-content"><section class="account-card v35-profile-credits"><h2>${say('My creative credits','我的创作额度')}</h2><div class="account-balances"><div class="account-balance"><strong>${balance.trial}</strong><span>${say('Gift credits remaining','剩余赠送额度')}</span></div><div class="account-balance"><strong>${balance.monthly}</strong><span>${say('Monthly credits remaining','剩余月度额度')}</span></div></div><p class="account-credit-note">${say('Gift and bonus credits are combined. Failed generations are refunded.','赠送与奖励额度合并计算，生成失败会返还额度。')}</p>${creditActivity(ui)}</section><section class="account-card"><h2>${say('Profile details','个人资料')}</h2><form id="customer-profile-form" class="account-profile"><label for="customer-name">${say('Nickname','昵称')}</label><input id="customer-name" name="displayName" maxlength="60" autocomplete="nickname" placeholder="${say('What should we call you?','我们该怎么称呼你？')}" value="${esc(customer.displayName||'')}" ${ui.busy?'disabled':''}><small>${say('Up to 60 characters','最多 60 个字符')}</small><button class="button primary" type="submit" ${ui.busy?'disabled':''}>${ui.busy?'Please wait…':'Save profile'}</button></form>${feedback}</section><p class="account-joined">${joined?`${say('Joined','加入于')} ${esc(joined)}<br>`:''}${say('AI credits are linked to your account.','AI 额度与你的账户关联。')}</p></div></div></section>`;

 return `<section class="account-flow v35-account-layout v35-account-login ${gift?'has-welcome-gift':''}"><aside class="v35-account-story"><p class="v35-kicker">A LITTLE MORE YOU.</p>${accountShowcase(say)}${gift?`<div class="account-gift"><span class="v35-gift-icon" aria-hidden="true">${icon('spark',28)}</span><div><span>${say('A welcome gift for you','送给你的欢迎礼')}</span><strong>${gift} <span>${say(gift===1?'AI creation':'AI creations','次 AI 创作')}</span></strong><small>${say('On your first sign-up · No subscription','首次注册赠送 · 无需订阅')}</small></div></div>`:''}</aside><div class="v35-account-form account-card"><a class="back-link" href="#home">${say('← Back to home','← 返回首页')}</a><p class="v35-kicker">YOUR POPOMO ACCOUNT</p><h1>${say('Welcome to POPOMO','欢迎来到 POPOMO')}</h1><p class="v35-account-intro">${say('Sign in and keep every little inspiration.','登录，留住每一点灵感。')}</p>${socialButtons(account,ui)}${account.socialPending?'<p class="account-sent" role="status">Verify your email once to finish linking your account.</p>':''}${account.emailEnabled===false?'<p class="account-error" role="status">Email sign-in is temporarily unavailable. Please try again later.</p>':''}<form id="customer-email-form"><label for="customer-email">Email address</label><input id="customer-email" name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@example.com" value="${esc(ui.email||'')}" ${ui.busy||ui.codeSent?'disabled':''}>
 ${ui.codeSent?`<p class="account-sent" role="status">Check your inbox for your six-digit code.</p><label for="customer-code">Verification code</label><input id="customer-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required placeholder="000000" ${ui.busy?'disabled':''}><small>The code expires in 10 minutes. Check spam if it’s missing.</small>`:''}
 <button class="button primary full" type="submit" ${ui.busy||account.emailEnabled===false?'disabled':''}>${ui.busy?'Please wait…':ui.codeSent?'Verify & continue':say('Email me a code','发送验证码到邮箱')} ${ui.busy?'':icon('arrow',18)}</button></form>${ui.codeSent?`<div class="account-secondary"><button class="text-button" data-customer-action="resend" ${ui.busy||account.emailEnabled===false||Date.now()<ui.resendAt?'disabled':''}>Resend code</button><button class="text-button" data-customer-action="change-email" ${ui.busy?'disabled':''}>Use another email</button></div>`:''}${account.socialPending?'<button class="text-button" data-customer-action="cancel-social">Use another sign-in method</button>':''}${feedback}${socialMoreButtons(account,ui)}<p class="account-note">${say('Your account is created on your first sign-in.','首次验证登录后，即会为你创建账户。')}<br>${say('By continuing, you agree to our <a href="./terms.html">Terms</a> and <a href="./privacy.html">Privacy Policy</a>.','继续即表示你同意<a href="./terms.html">服务条款</a>和<a href="./privacy.html">隐私政策</a>。')}</p></div></section>`;
}
