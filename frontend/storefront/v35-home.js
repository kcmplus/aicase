import {esc} from './art.js';
const tr=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const curated=[
 ['bloom','play','Playful','活泼','花开在手心','每天绽放一点快乐。','./assets/plan-f/case-in-full-bloom.png'],
 ['type','simple','Minimal','简约','做你自己','用自己的方式表达。','./assets/plan-f/case-monogram-cream.png'],
 ['abstract','play','Playful','活泼','不必被定义','让日常多一点不同。','./assets/plan-f/case-off-script-heart.png'],
 ['sunset','warm','Warm','温暖','慢时光','把柔软的时光带在身边。','./assets/plan-f/case-slow-moments.png']
];
export const homeLooks={
 pet:{en:'Pet pop stickers',zh:'宠物波普贴纸',original:'./assets/ai-styles/pets-original.png',result:'./assets/ai-style-pack/pet-pop-stickers.png'},
 portrait:{en:'Pop star collage',zh:'复古星星拼贴',original:'./assets/ai-styles/original.png',result:'./assets/ai-style-pack/star-collage.png'},
 travel:{en:'Painted miniature',zh:'厚涂微景观',original:'./assets/ai-styles/travel-original.png',result:'./assets/ai-style-pack/impasto-miniature.png'}
};
const caseHardware='<div class="camera" aria-hidden="true"><i></i><i></i><i></i><b></b></div><span class="case-edge" aria-hidden="true"></span>';
export function homeCollection({works=[],preview=()=>'',lang='en-US'}={}){
 void preview;
 const say=(en,zh)=>tr(lang,en,zh),items=curated.filter(([id])=>works.some(work=>work.id===id));
 return `<section class="v35-collection v35-wrap" id="home-collection" tabindex="-1"><div class="v35-collection-toolbar"><div class="v35-collection-heading"><h2>${say('A little inspiration? Right here.','一点灵感？就在这里。')}</h2></div><div class="v35-collection-filters" role="group" aria-label="${say('Filter design styles','筛选设计风格')}">${[['all','All designs','全部设计'],['play','Playful colors','缤纷趣味'],['simple','Everyday minimal','日常简约'],['warm','Soft & warm','柔软温暖']].map(([id,en,zh])=>`<button type="button" data-home-filter="${id}" aria-pressed="${id==='all'}">${say(en,zh)}</button>`).join('')}</div><span class="sr-only" data-home-count role="status" aria-live="polite">${items.length} ${say('curated designs','款精选设计')}</span></div><div class="v35-curated-grid">${items.map(([id,category,en,zh,nameZh,_descZh,img],i)=>{const work=works.find(w=>w.id===id),num=String(i+1).padStart(2,'0'),href=`#choose?${new URLSearchParams(work.source==='ai'?{design:id,from:'home',studio:'1'}:{design:id,from:'home'})}`;return `<article class="v35-curated-card" data-home-category="${category}"><a href="${href}" class="v35-curated-art" aria-label="${esc(say('Create with '+work.name,'使用'+nameZh+'开始创作'))}"><div class="v35-curated-phone"><div class="v35-curated-shell phone-case"><div class="case-art"><img src="${img}" alt="${esc(say(work.name,nameZh))}" loading="lazy" width="170" height="330"></div>${caseHardware}</div></div><div class="v35-curated-foot"><h3><span class="v35-curated-number">${num}</span> ${esc(say(work.name,nameZh))}</h3><span class="v35-curated-arrow" aria-hidden="true">↗</span></div></a></article>`}).join('')}</div></section>`;
}
export function homeAI(lang='en-US'){
 const say=(en,zh)=>tr(lang,en,zh);
 return `<section class="v35-ai"><div class="v35-wrap"><div class="v35-ai-copy"><p class="v35-kicker">${say('POPOMO AI STUDIO','POPOMO AI 工作室')}</p><h2>${say('A familiar photo. A little<br><em>extraordinary.</em>','让熟悉的照片，<br>有点<em>不可思议。</em>')}</h2><div class="v35-ai-tabs" role="group" aria-label="${say('AI style examples','AI 风格示例')}">${Object.entries(homeLooks).map(([id,look])=>`<button type="button" data-home-look="${id}" aria-pressed="${id==='pet'}">${say(look.en,look.zh)}</button>`).join('')}</div><a class="v35-entry v35-primary" data-action="home-ai" href="#choose?source=photo&studio=1">${say('AI design studio','AI 创作设计')} <span aria-hidden="true">↗</span></a></div><div class="v35-ai-visual" aria-label="${say('Example photo and AI style preview','原图和 AI 风格效果示例')}"><figure class="v35-ai-source"><img data-home-original src="${homeLooks.pet.original}" alt="${say('Original example photo','原图示例')}" loading="eager" width="240" height="300"><figcaption>${say('YOUR PHOTO','你的照片')}</figcaption></figure><div class="v35-ai-result"><div class="v35-ai-phone phone-case"><div class="case-art"><img data-home-result src="${homeLooks.pet.result}" alt="${say('Pet pop art example','宠物波普示例')}" width="260" height="470" loading="eager"></div>${caseHardware}</div><span>${say('✦ A LITTLE AI MAGIC','✦ 一点 AI 魔法')}</span></div></div></div></section>`;
}
// These controls only browse public examples; they never generate or upload images.
export function handleHomeControl(root,element,lang='en-US'){
 if(element.hasAttribute('data-home-collection')){
  root.querySelector('#home-collection')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
  root.querySelector('#home-collection')?.focus({preventScroll:true});return;
 }
 if(element.dataset.homeFilter){
  const category=element.dataset.homeFilter;let count=0;
  root.querySelectorAll('[data-home-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button===element)));
  root.querySelectorAll('[data-home-category]').forEach(card=>{card.hidden=category!=='all'&&card.dataset.homeCategory!==category;if(!card.hidden)count++;});
  root.querySelector('[data-home-count]').textContent=count+' '+tr(lang,'curated designs','款精选设计');return;
 }
 const look=homeLooks[element.dataset.homeLook];if(!look)return;
 root.querySelectorAll('[data-home-look]').forEach(button=>button.setAttribute('aria-pressed',String(button===element)));
 root.querySelector('[data-home-original]').src=look.original;
 const result=root.querySelector('[data-home-result]');result.src=look.result;result.alt=tr(lang,look.en+' example',look.zh+'示例');
}
