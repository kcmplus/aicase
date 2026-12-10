import {esc} from './art.js';
import {caseMaterialPricing} from './simple-pricing.js';
const caseMaterials=['standard','magnetic'];
export const defaultCaseMaterial=record=>caseMaterials.find(material=>record?.styles?.some(style=>style.caseMaterial===material&&style.available===true))||'';
export const caseMaterialLabel=(value,lang='en-US')=>({standard:lang==='zh-CN'?'普通款':'Standard',magnetic:lang==='zh-CN'?'磁吸款':'Magnetic'}[value]||'');
export function caseStylePicker(record,selected,{lang='en-US',scoped=false}={}){
 if(!record)return '';
 const zh=lang==='zh-CN';
 return `<fieldset class="case-style-picker"><legend>${zh?'选择款式':'Choose case style'}</legend><div class="case-style-options">${caseMaterials.map(material=>{
  const style=record.styles?.find(s=>s.caseMaterial===material),enabled=style?.available===true;
  const pricing=enabled?caseMaterialPricing({caseMaterial:material}):null;
  const subcopy=enabled
   ? `${pricing?.available?`<span class="case-style-price"><strong>${esc(pricing.effectivePrice)}</strong>${pricing.showDeal?`<s>${esc(pricing.origPrice)}</s>`:''}</span>`:''}<small>${material==='magnetic'?(zh?'磁吸限时同价':'Same promo price'):(zh?'首发特惠':'Launch deal')}</small>`
   : `<small>${zh?'此网点暂无可用物料':'Unavailable at this station'}</small>`;
  return `<button type="button" data-case-material="${material}" aria-pressed="${selected===material}" ${enabled?'':'disabled'}><strong>${esc(caseMaterialLabel(material,lang))}</strong>${subcopy}</button>`;
 }).join('')}</div>${scoped?`<p class="field-note">${zh?'仅可选择当前网点有库存且可打印的款式。':'Choose a style available for printing at this station.'}</p>`:''}</fieldset>`;
}
