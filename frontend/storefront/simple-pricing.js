import {esc} from './art.js';
import {PRINT_PRICE_CENTS,PRINT_PRICE,PRINT_AVAILABLE,money} from './runtime-catalog.js';
export {PRINT_PRICE_CENTS,PRINT_PRICE,PRINT_AVAILABLE,money};

/** Render the launch-offer price badge + sale/original price cluster for editor & checkout docks. */
export function launchPriceCluster({price=PRINT_PRICE,cents=PRINT_PRICE_CENTS,available=PRINT_AVAILABLE,caseMaterial='standard',lang='en-US',compact=false}={}) {
 if(!available)return '';
 const effectiveCents=(Number.isFinite(cents)&&cents>0)?cents:1290;
 const effectivePrice=(Number.isFinite(cents)&&cents>0&&price&&price!=='$0.00')?price:money(effectiveCents);
 const origCents=caseMaterial==='magnetic'?3200:2800;
 const showDeal=effectiveCents>0&&effectiveCents<origCents;
 const zh=lang==='zh-CN';
 if(!showDeal)return `<strong class="v35-design-price">${esc(effectivePrice)}</strong>`;
 return `<div class="v35-launch-price${compact?' is-compact':''}"><span class="v35-launch-badge">${zh?'首发特惠':'Launch Deal'}</span><div class="v35-launch-price-row"><strong class="v35-design-price">${esc(effectivePrice)}</strong><span class="v35-launch-orig">${esc(money(origCents))}</span></div></div>`;
}
