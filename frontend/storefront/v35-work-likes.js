// Personal browser preferences, scoped by the existing design workspace
// with automatic localStorage fallback so likes stay interactive even when
// workspace IndexedDB is unavailable or locked. Never publishes a design.
const FALLBACK_KEY='popomo-liked-templates-v1';

function normalize(rows){
 return Array.isArray(rows)?[...new Set(rows.filter(id=>typeof id==='string'))]:[];
}

function readLocal(){
 try{
  const raw=globalThis.localStorage?.getItem(FALLBACK_KEY);
  return raw?normalize(JSON.parse(raw)):[];
 }catch{
  return [];
 }
}

function writeLocal(rows){
 const clean=normalize(rows);
 try{
  globalThis.localStorage?.setItem(FALLBACK_KEY,JSON.stringify(clean));
 }catch{}
 return clean;
}

export function mountWorkLikes(root,{read,update,active=()=>true,onError=()=>{}}={}){
 let closed=false;
 let useFallback=!active()||typeof read!=='function'||typeof update!=='function';
 const buttons=[...root.querySelectorAll('[data-work-like]')];
 const paint=rows=>{
  const liked=new Set(normalize(rows));
  for(const button of buttons){
   const value=liked.has(button.dataset.workLike);
   button.setAttribute('aria-pressed',String(value));
   const counter=button.querySelector('span');
   if(counter)counter.textContent=value?'1':'';
   button.disabled=false;
  }
 };

 // Paint immediately from local fallback so heart buttons are interactive on frame 1.
 paint(readLocal());

 async function click(event){
  const button=event.target.closest('[data-work-like]');
  if(!button||button.disabled||closed)return;
  event.preventDefault();
  const id=button.dataset.workLike;
  const toggle=value=>{
   const all=normalize(value);
   return all.includes(id)?all.filter(item=>item!==id):[...all,id];
  };
  buttons.forEach(item=>item.disabled=true);
  if(!useFallback&&active()&&typeof update==='function'){
   try{
    const rows=await update(toggle);
    const clean=writeLocal(rows);
    if(!closed)paint(clean);
    return;
   }catch{
    useFallback=true;
   }
  }
  try{
   const next=writeLocal(toggle(readLocal()));
   if(!closed)paint(next);
  }catch{
   if(!closed){
    buttons.forEach(item=>item.disabled=false);
    onError();
   }
  }
 }

 root.addEventListener('click',click);
 if(!useFallback){
  Promise.resolve()
   .then(()=>read())
   .then(rows=>{
    if(closed)return;
    const clean=writeLocal(rows);
    paint(clean);
   })
   .catch(()=>{
    useFallback=true;
    if(!closed)paint(readLocal());
   });
 }
 return ()=>{closed=true;root.removeEventListener('click',click);};
}
