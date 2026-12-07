import {registerImageVariants} from './image-view.js';
// Bundled defaults support standalone rule tests and legacy saved renders.
// The browser loads the server catalog before offering new orders.
export const bundledStyles=[
 {id:'split-illustration',category:'story',name:'Split photo illustration',name_zh:'分割照片朴素插画',tag:'Split Art',description:'Real photography on top transitioning into Korean naive flat illustration below.',description_zh:'上半保留真实摄影，下半转为韩式朴素平面插画对照。',image:'./assets/ai-style-pack/split-illustration.png'},
 {id:'minimal-healing',category:'story',name:'Minimal white healing',name_zh:'极简白底治愈海报',tag:'Minimal',description:'Clean warm-white breathing room with tiny black line-art characters around your subject.',description_zh:'大面积暖白留白衬托真实主体，点缀微型手绘黑线小人互动。',image:'./assets/ai-style-pack/minimal-healing.png'},
 {id:'star-collage',category:'collage',name:'Pop star collage',name_zh:'复古人像星星拼贴',tag:'Star Collage',description:'Black-and-white photo cutouts, paper edges and bright screen-printed stars.',description_zh:'黑白人物剪贴、纸边与明亮星芒，形成复古杂志拼贴。',image:'./assets/ai-style-pack/star-collage.png'},
 {id:'vinyl-sleeve',category:'craft',name:'Vintage record sleeve',name_zh:'复古专辑封面',tag:'Film Sleeve',description:'A nostalgic duotone portrait with faded ink and gently worn record-sleeve texture.',description_zh:'双色人像、褪色油墨与唱片纸套磨损质感。',image:'./assets/ai-style-pack/vinyl-sleeve.png'},
 {id:'silver-relief',category:'craft',name:'Metal relief emboss',name_zh:'真实金属压印效果',tag:'Metal Relief',description:'A recognizable subject sculpted in softly brushed silver with tactile relief.',description_zh:'将照片转为拉丝银色浅浮雕，保留可辨认的立体轮廓。',image:'./assets/ai-style-pack/silver-relief.png'},
 {id:'block-print',category:'craft',name:'Carved stamp print',name_zh:'印章风格转绘',tag:'Stamp Print',description:'Carved lines, limited-color ink and textured paper turn scenery into a collectible print.',description_zh:'手刻线条、套色油墨与纸纹，把照片变成手工版画印章。',image:'./assets/ai-style-pack/block-print.png'},
 {id:'impasto-miniature',category:'craft',name:'Painted miniature',name_zh:'立体厚涂微景观',tag:'Impasto 3D',description:'A tiny landscape built from thick paint, palette-knife ridges and soft dimensional shadows.',description_zh:'用厚重颜料、刮刀肌理和柔和阴影构成立体小世界。',image:'./assets/ai-style-pack/impasto-miniature.png'},
 {id:'sticky-note',category:'collage',name:'Sticky note collage',name_zh:'便利贴解构海报',tag:'Sticky Note',description:'Your photo deconstructed into tactile square paper tiles, tape and soft shadows.',description_zh:'将照片拆分为轻微错位的便利贴方格拼图，搭配纸胶带与暖白纸底。',image:'./assets/ai-style-pack/sticky-note.png'},
 {id:'photo-story',category:'story',name:'Photo story collage',name_zh:'照片故事拼贴',tag:'Photo Story',description:'Realistic photo above paired with an enlarged ink silhouette and playful tiny figures below.',description_zh:'上半保留写实摄影，下半化作简笔剪影与黑线小人的趣味互动。',image:'./assets/ai-style-pack/photo-story.png'},
 {id:'surreal-print',category:'story',name:'Surreal print exhibition',name_zh:'超现实印刷海报',tag:'Exhibition',description:'Quiet cinematic photography dissolving into archival paper and delicate screen-print ripples.',description_zh:'保留上方电影感影像，下方衔接米白旧纸、丝网锚点与抽象波纹轨迹。',image:'./assets/ai-style-pack/surreal-print.png'},
 {id:'photo-poem',category:'collage',name:'Collage photo poem',name_zh:'拼贴摄影诗海报',tag:'Photo Poem',description:'Torn-paper photographic fragments layered with translucent botanical paper art.',description_zh:'不规则撕纸照片分层重叠，搭配半透明纸艺轮廓呈现文艺情绪。',image:'./assets/ai-style-pack/photo-poem.png'},
 {id:'pet-pop-stickers',category:'collage',name:'Pet pop stickers',name_zh:'宠物复古波普贴纸',tag:'Pop Stickers',description:'Your pet becomes a lively collage of photo stickers, bold dots and hand-drawn stars.',description_zh:'同一只宠物的照片贴纸搭配波点、星星与鲜明色块。',image:'./assets/ai-style-pack/pet-pop-stickers.png'},
 {id:'oil-pastel-pet',category:'craft',name:'Oil pastel portrait',name_zh:'油画棒宠物插画',tag:'Oil Pastel',description:'Soft waxy strokes and layered pastel color give your companion a warm handmade portrait.',description_zh:'柔软蜡质笔触与叠色颗粒，绘出温暖的宠物肖像。',image:'./assets/ai-style-pack/oil-pastel-pet.png'},
 {id:'geometric-paper',category:'collage',name:'Geometric paper cut',name_zh:'几何拼贴海报',tag:'Geometric',description:'Cut-paper shapes and delicate print texture turn a shared memory into a bold graphic composition.',description_zh:'几何纸片、剪裁边缘与印刷肌理，把照片变为鲜明图形。',image:'./assets/ai-style-pack/geometric-paper.png'},
];
export const bundledExamples=[
 {
  id:'portrait',name:'Portrait',name_zh:'人像',subject:'Seaside portrait',subject_zh:'海边雏菊人像',
  original:'./assets/ai-styles/original.png',origin:'popomo-portrait-v1',
  results:{
   'star-collage':'./assets/ai-style-pack/star-collage.png',
   'vinyl-sleeve':'./assets/ai-style-pack/vinyl-sleeve.png',
   'silver-relief':'./assets/ai-style-pack/silver-relief.png',
   'surreal-print':'./assets/ai-style-pack/surreal-print.png',
  },
 },
 {
  id:'pets',name:'Pets',name_zh:'宠物',subject:'A little best friend',subject_zh:'红领巾金毛伙伴',
  original:'./assets/ai-styles/pets-original.png',origin:'popomo-pets-v1',
  results:{
   'pet-pop-stickers':'./assets/ai-style-pack/pet-pop-stickers.png',
  },
 },
 {
  id:'cat',name:'Cat',name_zh:'猫咪',subject:'Orange tabby',subject_zh:'阳光橘白小猫',
  original:'./assets/ai-styles/cat-original.png',origin:'popomo-cat-v1',
  results:{
   'oil-pastel-pet':'./assets/ai-style-pack/oil-pastel-pet.png',
  },
 },
 {
  id:'couples',name:'Couples',name_zh:'情侣',subject:'Better together',subject_zh:'海岸双人合照',
  original:'./assets/ai-styles/couples-original.png',origin:'popomo-couples-v1',
  results:{
   'photo-poem':'./assets/ai-style-pack/photo-poem.png',
   'geometric-paper':'./assets/ai-style-pack/geometric-paper.png',
  },
 },
 {
  id:'travel',name:'Travel',name_zh:'旅行',subject:'Somewhere worth keeping',subject_zh:'雪山木船湖景',
  original:'./assets/ai-styles/travel-original.png',origin:'popomo-travel-v1',
  results:{
   'block-print':'./assets/ai-style-pack/block-print.png',
   'impasto-miniature':'./assets/ai-style-pack/impasto-miniature.png',
  },
 },
 {
  id:'street',name:'Cafe street',name_zh:'街角咖啡馆',subject:'Sunlit cafe alley',subject_zh:'薄荷街角与单车',
  original:'./assets/ai-styles/street-original.png',origin:'popomo-street-v1',
  results:{
   'split-illustration':'./assets/ai-style-pack/split-illustration.png',
  },
 },
 {
  id:'still-life',name:'Still life',name_zh:'静物',subject:'Everyday tabletop',subject_zh:'咖啡、相机与洋甘菊',
  original:'./assets/ai-styles/still-life-original.png',origin:'popomo-still-life-v1',
  results:{
   'minimal-healing':'./assets/ai-style-pack/minimal-healing.png',
   'photo-story':'./assets/ai-style-pack/photo-story.png',
  },
 },
 {
  id:'bouquet',name:'Bouquet',name_zh:'鲜花花束',subject:'Fresh floral bouquet',subject_zh:'郁金香与洋甘菊花束',
  original:'./assets/ai-styles/bouquet-original.png',origin:'popomo-bouquet-v1',
  results:{
   'sticky-note':'./assets/ai-style-pack/sticky-note.png',
  },
 },
];
export const aiStyles=structuredClone(bundledStyles),aiExamples=structuredClone(bundledExamples);
export let PRINT_PRICE_CENTS=1299,PRINT_PRICE='$12.99',PRINT_AVAILABLE=true;
export let AI_MONTHLY_CENTS=990,AI_MONTHLY_PRICE='$9.90',AI_MONTHLY_LIMIT=20,AI_TRIAL_LIMIT=1,AI_AVAILABLE=true;
export let catalogStatus='demo';
export let AI_GENERATION_CONNECTED=false;
export let AI_PROVIDER='openai';
export const money=cents=>'$'+(cents/100).toFixed(2);
export const safeAssetPath=value=>typeof value==='string'&&/^\.?\/(?:assets|media)\/[a-zA-Z0-9_/-]+\.(?:svg|png|jpg|jpeg|webp)$/.test(value);
const code=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(value);
const label=value=>typeof value==='string'&&value.length>0&&value.length<=500;
const quota=value=>Number.isInteger(value)&&value>=0&&value<=2147483647;
function plan(data,kind){
 const plans=data.filter(p=>p.kind===kind&&p.active!==false);
 if(plans.length>1)throw Error('Multiple active plans');
 if(!plans.length)return null;
 const p=plans[0];
 if(p.currency!=='USD'||!/^\d{1,6}(?:\.\d{1,2})?$/.test(String(p.price))||!quota(p.monthly_credits)||!quota(p.trial_credits)||(kind==='ai_monthly'&&p.monthly_credits<1))throw Error('Invalid plan');
 return {...p,cents:Math.round(Number(p.price)*100)};
}
export function applyCatalog(data){
 if(data?.version!==2||!['plans','ai_styles','ai_examples'].every(key=>Array.isArray(data[key])))throw Error('Invalid catalog');
 const print=plan(data.plans,'print'),ai=plan(data.plans,'ai_monthly');
 const signupCredits=data.signupCredits??ai?.trial_credits??0;
 if(!quota(signupCredits))throw Error('Invalid signup credits');
 const styles=data.ai_styles.map(s=>{
  if(!code(s.code)||!label(s.name)||!safeAssetPath(s.image_path))throw Error('Invalid AI style');
  return {id:s.code,category:typeof s.category==='string'?s.category:'',name:s.name,name_zh:typeof s.name_zh==='string'?s.name_zh:'',description:s.description||'',description_zh:typeof s.description_zh==='string'?s.description_zh:'',image:s.image_path,tag:'AI style'};
 });
 if(new Set(styles.map(s=>s.id)).size!==styles.length)throw Error('Duplicate style');
 const examples=data.ai_examples.map(e=>{
  if(!code(e.code)||!label(e.name)||!label(e.subject)||!safeAssetPath(e.original_path)||!Array.isArray(e.results))throw Error('Invalid AI example');
  const results=Object.create(null);
  for(const r of e.results){
   if(!styles.some(s=>s.id===r.style_code)||!safeAssetPath(r.image_path)||Object.hasOwn(results,r.style_code))throw Error('Invalid AI result');
   results[r.style_code]=r.image_path;
  }
  return {id:e.code,name:e.name,name_zh:typeof e.name_zh==='string'?e.name_zh:'',subject:e.subject,subject_zh:typeof e.subject_zh==='string'?e.subject_zh:'',original:e.original_path,origin:`popomo-${e.code}-v1`,results};
 }).filter(e=>Object.keys(e.results).length);
 if(new Set(examples.map(e=>e.id)).size!==examples.length)throw Error('Duplicate example');
 registerImageVariants(data.image_variants);
 AI_PROVIDER=data.ai_provider==='ai778'?'ai778':'openai';
 AI_GENERATION_CONNECTED=data.ai_generation_connected===true;
 PRINT_AVAILABLE=!!print;PRINT_PRICE_CENTS=print?.cents??0;PRINT_PRICE=print?money(print.cents):'Unavailable';
 AI_AVAILABLE=!!ai;AI_MONTHLY_CENTS=ai?.cents??0;AI_MONTHLY_PRICE=ai?money(ai.cents):'Unavailable';AI_MONTHLY_LIMIT=ai?.monthly_credits??0;AI_TRIAL_LIMIT=signupCredits;
 aiStyles.splice(0,aiStyles.length,...styles);aiExamples.splice(0,aiExamples.length,...examples);catalogStatus='ready';
}
export function unavailableCatalog(){
 AI_GENERATION_CONNECTED=false;
 PRINT_AVAILABLE=false;AI_AVAILABLE=false;PRINT_PRICE='Unavailable';AI_MONTHLY_PRICE='Unavailable';AI_TRIAL_LIMIT=0;
 aiStyles.splice(0);aiExamples.splice(0);catalogStatus='unavailable';
}
export async function loadCatalog(fetcher=globalThis.fetch){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),5000);
 try{const response=await fetcher('/api/v1/catalog/',{cache:'no-store',credentials:'omit',signal:controller.signal});if(!response.ok)throw Error('Catalog unavailable');applyCatalog(await response.json());return true;}
 catch{unavailableCatalog();return false;}
 finally{clearTimeout(timer);}
}
