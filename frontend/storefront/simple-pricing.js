import {esc} from './art.js';
import {PRINT_PRICE_CENTS,PRINT_PRICE,PRINT_AVAILABLE,money} from './runtime-catalog.js';
export {PRINT_PRICE_CENTS,PRINT_PRICE,PRINT_AVAILABLE,money};

/** Resolve active promo price, crossed-out original price, and savings per case finish. */
export function caseMaterialPricing({price=PRINT_PRICE,cents=PRINT_PRICE_CENTS,available=PRINT_AVAILABLE,caseMaterial='standard'}={}) {
 const material=caseMaterial==='magnetic'?'magnetic':'standard';
 const effectiveCents=(Number.isFinite(cents)&&cents>=0)?cents:1299;
 const effectivePrice=(Number.isFinite(cents)&&cents>=0&&price)?price:money(effectiveCents);
 const origCents=material==='magnetic'?3200:2800;
 const savingsCents=Math.max(0,origCents-effectiveCents);
 const showDeal=Boolean(available)&&effectiveCents>0&&effectiveCents<origCents;
 return {
  material,
  available:Boolean(available),
  effectiveCents,
  effectivePrice,
  origCents,
  origPrice:money(origCents),
  savingsCents,
  savingsPrice:money(savingsCents),
  showDeal,
 };
}

/** Render the launch-offer price badge + sale/original price cluster for editor & checkout docks. */
export function launchPriceCluster({price=PRINT_PRICE,cents=PRINT_PRICE_CENTS,available=PRINT_AVAILABLE,caseMaterial='standard',lang='en-US',compact=false}={}) {
 if(!available)return '';
 const p=caseMaterialPricing({price,cents,available,caseMaterial});
 const zh=lang==='zh-CN';
 if(!p.showDeal)return `<strong class="v35-design-price">${esc(p.effectivePrice)}</strong>`;
 const badge=p.material==='magnetic'?zh?'磁吸限时同价':'MagSafe Promo':zh?'首发特惠':'Launch Deal';
 return `<div class="v35-launch-price${compact?' is-compact':''}"><span class="v35-launch-badge">${badge}</span><div class="v35-launch-price-row"><strong class="v35-design-price">${esc(p.effectivePrice)}</strong><span class="v35-launch-orig">${esc(p.origPrice)}</span></div></div>`;
}
