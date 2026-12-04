import {isPhoto} from './simple-personalize.js';

// Unfinished photos need no purchasable phone model or print-ready pass.
// Store only editing data; never restore order, payment or AI request authority.
export const PHOTO_DRAFT_LIMIT=15;
const fields=['designId','model','caseMaterial','phoneTemplateId','phoneColor','photo','effect','intensity','zoom','x','y','aiStyle','aiExample','artworkLayouts','photoArtwork','keepCollection','photoPlacement','photoOrigin','ai','frame'];
export function createPhotoDraftLibrary(workspace,{now=Date.now,id=()=>crypto.randomUUID(),limit=PHOTO_DRAFT_LIMIT}={}){
 const cap=Number.isInteger(limit)&&limit>0?limit:PHOTO_DRAFT_LIMIT;
 const snapshot=value=>{
  if(value?.source!=='photo'||!isPhoto(value.photo))return null;
  return structuredClone({source:'photo',...Object.fromEntries(fields.filter(key=>Object.hasOwn(value,key)).map(key=>[key,value[key]]))});
 };
 const records=value=>{
  if(!Array.isArray(value))throw Error('Your photo drafts could not be loaded.');
  return value;
 };
 return {
  limit:cap,
  async list(){return records(await workspace.read('photo-drafts')||[]).map(row=>({id:row.id,updatedAt:row.updatedAt,snapshot:snapshot(row.snapshot)})).filter(row=>row.snapshot).sort((a,b)=>b.updatedAt-a.updatedAt);},
  async save(value){
   const copy=snapshot(value);if(!copy)return;
   const serialized=JSON.stringify(copy);
   await workspace.update('photo-drafts',value=>{
    const rows=records(value);
    // Re-entering Studio without editing should not produce duplicate cards.
    if(rows.some(row=>JSON.stringify(row.snapshot)===serialized))return rows;
    const next=[{id:id(),snapshot:copy,updatedAt:now()},...rows].sort((a,b)=>(Number(b?.updatedAt)||0)-(Number(a?.updatedAt)||0));
    return next.slice(0,cap);
   },[]);
  },
  async remove(targetId){await workspace.update('photo-drafts',value=>records(value).filter(row=>row.id!==targetId),[]);},
  async removeMany(ids){const drop=new Set(ids);if(!drop.size)return;await workspace.update('photo-drafts',value=>records(value).filter(row=>!drop.has(row.id)),[]);},
  async clear(){await workspace.write('photo-drafts',[]);},
 };
}
