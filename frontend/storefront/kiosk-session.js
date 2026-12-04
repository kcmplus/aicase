const sessionKey = 'popomo:kiosk-display';

export function kioskSession(page, browser, scopeIds) {
 const url = new URL(page);
 const requested = url.searchParams.get('screen') === 'kiosk';
 const current = scopeIds(url.search);
 let saved = null;
 try { saved = JSON.parse(browser.sessionStorage.getItem(sessionKey)); } catch {}
 if (!requested && !saved) return {active:false, scope:''};

 const identity = scopeIds(new URLSearchParams(saved || {}).toString()) || current;
 if (identity) {
  try { browser.sessionStorage.setItem(sessionKey, JSON.stringify(identity)); } catch {}
  for (const [key, value] of Object.entries(identity)) url.searchParams.set(key, value);
 }
 url.searchParams.set('screen', 'kiosk');
 return {active:true, scope:identity ? new URLSearchParams(identity).toString() : '', url:url.href};
}

export function kioskPaymentAvailable(config, simulated) {
 return Boolean(config?.available && !config.localMock && (
  (['stripe', 'airwallex'].includes(config.provider) && config.mode === 'live') ||
  (simulated && config.provider === 'free' && config.zero_price_test)
 ));
}

export function kioskSteps(route, lang) {
 const zh=lang==='zh-CN';
 const labels=zh?['登录','选机型与设计','核对预览','确认并付款','确认开印与取件']:['Sign in','Model & design','Review','Checkout','Print & collect'];
 const selected=({account:0,choose:1,home:1,review:2,checkout:3,payment:4})[route];
 return `<section class="kiosk-flow v35-wrap" aria-label="${zh?'大屏定制':'Kiosk checkout'}">
  <p>${zh?'关闭交易窗口可回到设备看板。':'Close the checkout window to return to the station display.'}</p>
  ${selected===undefined?'':`<ol>${labels.map((label,index)=>`<li ${selected===index?'aria-current="step"':''}>${label}</li>`).join('')}</ol>`}
 </section>`;
}

