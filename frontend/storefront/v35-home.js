import {esc} from './art.js';
const tr=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const curated=[
 ['bloom','play','Dreamy illustration','浪漫插画','Moonlit Clouds','星月云端','./assets/v35/inspiration/0.webp','blush'],
 ['type','simple','Portrait vibe','人像写真','Golden Hour','海风向日葵','./assets/v35/inspiration/1.webp','teal'],
 ['abstract','play','Sticker party','潮玩贴纸','Puppy Pop Party','萌宠贴纸派','./assets/v35/inspiration/2.webp','amber'],
 ['sunset','warm','Scenic art','治愈风景','Lake & Peaks','山湖慢时光','./assets/v35/inspiration/3.webp','sky']
];
const ai={
 pet:{original:'./assets/ai-styles/pets-original.png',result:'./assets/ai-styles/pets-3d.png',en:'Pet 3D Toy',zh:'萌宠 3D 手办'},
 portrait:{original:'./assets/ai-styles/original.png',result:'./assets/ai-styles/anime.png',en:'Anime Portrait',zh:'动漫插画'},
 model3d:{original:'./assets/ai-styles/couples-original.png',result:'./assets/ai-styles/couples-anime.png',en:'Couple Comic',zh:'情侣漫画'},
 travel:{original:'./assets/ai-styles/travel-original.png',result:'./assets/ai-styles/travel-anime.png',en:'Scenic Anime',zh:'治愈风景画'},
 couples:{original:'./assets/ai-styles/couples-original.png',result:'./assets/ai-styles/couples-3d.png',en:'Couples 3D',zh:'情侣 3D 潮玩'}
};
export const homeLooks=Object.fromEntries(Object.entries(ai).map(([k,v])=>[k,{original:v.original,result:v.result,en:v.en,zh:v.zh}]));

export function homeStudio(lang){
 return `<section class="v35-ac-studio">
  <div class="v35-wrap v35-ac-studio-grid">
   <div class="v35-ac-studio-title">
    <p class="v35-kicker">${tr(lang,'A LITTLE MORE YOU,','多一点你的味道，')}</p>
    <h2>${tr(lang,'Your life.<br>Your <em>inspiration.</em>','你的生活，<br>就是最好的<em>灵感。</em>')}</h2>
   </div>
   <p class="v35-ac-studio-copy">${tr(lang,'Upload a snapshot from your camera roll, pick a curated template, or transform your photo with AI—crafted in minutes and printed to last.','从相册选一张照片、挑一款精选模板，或用 AI 为画面换上新风格——几分钟完成设计，持久高清印制。')}</p>
   <a class="v35-how-card" href="#how-it-works">
    <span>${tr(lang,'Watch how it works','查看使用教程')} ↗</span>
    <div class="v35-how-thumb"><img src="./assets/ai-styles/pets-anime.png" alt=""></div>
   </a>
  </div>
 </section>`;
}

export function homeCollection(langOrOpts,filter='all'){
 const lang=typeof langOrOpts==='string'?langOrOpts:(langOrOpts?.lang||'en-US');
 const filters=[['all','All styles','全部款式'],['play','Pop & playful','潮玩活力'],['simple','Clean portrait','极简人像'],['warm','Calm & scenic','治愈风景']];
 const items=filter==='all'?curated:curated.filter(([,f])=>f===filter);
 return `<section class="collection v35-ac-collection" id="home-collection" data-home-collection="${esc(filter)}">
  <div class="v35-wrap">
   <div class="v35-ac-col-head">
    <div class="v35-ac-col-title">
     <p class="v35-col-kicker">✦ ${tr(lang,'CURATED TEMPLATES','精选灵感模板')}</p>
     <h2>${tr(lang,'Need a starting point?<br>Pick a look &amp; <em>make it yours.</em>','没想好怎么搭？<br>挑一款直接<em>换上你的图。</em>')}</h2>
    </div>
    <div class="v35-ac-col-controls">
     <div class="v35-ac-filters" role="group" aria-label="${tr(lang,'Filter templates','筛选模板')}">
      ${filters.map(([k,en,zh])=>`<button type="button" class="v35-filter-pill ${filter===k?'is-active':''}" data-home-filter="${k}" aria-pressed="${filter===k}">${tr(lang,en,zh)}</button>`).join('')}
     </div>
     <a class="v35-col-more" href="#designs">${tr(lang,'All templates','全部作品')} ↗</a>
    </div>
   </div>
   <div class="v35-curated-grid">
    ${items.map(([id,,tagEn,tagZh,titleEn,titleZh,img,tone],idx)=>`<article class="v35-curated-card" data-tone="${tone}">
     <a class="v35-curated-trigger" href="#choose?design=${id}" aria-label="${esc(tr(lang,titleEn,titleZh))}">
      <div class="v35-curated-stage">
       <span class="v35-curated-tag">${esc(tr(lang,tagEn,tagZh))}</span>
       <span class="v35-curated-num">#0${idx+1}</span>
       <div class="v35-demo-phone"><span class="v35-demo-camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span><img src="${img}" alt="${esc(tr(lang,titleEn,titleZh))}" loading="lazy"></div>
      </div>
      <div class="v35-curated-foot">
       <div class="v35-curated-meta">
        <strong>${esc(tr(lang,titleEn,titleZh))}</strong>
        <small>${tr(lang,'Swap photo · Stickers','支持换图 · 自由贴纸')}</small>
       </div>
       <span class="v35-curated-cta">${tr(lang,'Customize','做同款')} →</span>
      </div>
     </a>
    </article>`).join('')}
   </div>
  </div>
 </section>`;
}

export function homeBeforeAfter(lang,lookKey='pet'){
 const current=ai[lookKey]||ai.pet;
 const bannerLooks=['pet','portrait','travel'];
 return `<section class="v35-ac-ai-band">
  <div class="v35-wrap">
   <div class="v35-ac-ai-card" data-ai-home-look="${esc(lookKey)}">
    <div class="v35-ac-ai-copy">
     <p class="v35-kicker">POPOMO AI STUDIO</p>
     <h2>${tr(lang,'A familiar photo.<br>A little <em>extraordinary.</em>','一张熟悉的照片，<br>也能变得<em>惊艳出众。</em>')}</h2>
     <div class="v35-ac-ai-pills" role="group" aria-label="${tr(lang,'Preview AI styles','预览 AI 风格')}">
      ${bannerLooks.map(k=>`<button type="button" class="v35-ai-chip ${k===lookKey?'is-active':''}" data-home-look="${k}" aria-pressed="${k===lookKey}">${tr(lang,ai[k].en,ai[k].zh)}</button>`).join('')}
     </div>
     <a class="v35-btn-prism" href="#choose?source=photo&studio=1" data-action="home-ai">${tr(lang,'AI design studio','AI 创意工作室')} ↗</a>
    </div>
    <div class="v35-ac-ai-visual">
     <figure class="v35-stage-polaroid"><img src="${current.original}" alt="${tr(lang,'Original photo','原图')}" width="160" height="200"><figcaption>${tr(lang,'YOUR PHOTO','你的照片')}</figcaption></figure>
     <span class="v35-ai-spark-arrow" aria-hidden="true">✦</span>
     <div class="v35-ac-ai-case">
      <div class="v35-demo-phone"><span class="v35-demo-camera"><i></i><i></i><i></i></span><img src="${current.result}" alt="${tr(lang,current.en,current.zh)}"></div>
      <span class="v35-ai-magic-pill">✦ ${tr(lang,'A LITTLE AI MAGIC','一点 AI 魔法')}</span>
     </div>
    </div>
   </div>
  </div>
 </section>`;
}

export function handleHomeControl(rootOrEl,maybeEl,maybeLang){
 const el=maybeEl&&maybeEl.dataset?maybeEl:rootOrEl;
 const lang=maybeEl&&maybeEl.dataset?maybeLang:maybeEl;
 const root=(maybeEl&&maybeEl.dataset?rootOrEl:document)||document;
 if(el.dataset.homeLook&&ai[el.dataset.homeLook]){
  const next=ai[el.dataset.homeLook];
  // Update Hero interactive playground stage if present
  const stage=root.querySelector('.v35-playground-stage');
  if(stage){
   const orig=stage.querySelector('[data-home-original]');
   const res=stage.querySelector('[data-home-result]');
   const badge=stage.querySelector('[data-home-look-badge]');
   if(orig)orig.src=next.original;
   if(res){res.src=next.result;res.alt=tr(lang,next.en,next.zh);}
   if(badge)badge.textContent=`✦ ${tr(lang,next.en,next.zh)}`;
   stage.querySelectorAll('[data-home-look]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.homeLook===el.dataset.homeLook)));
   stage.classList.remove('is-swapping');void stage.offsetWidth;stage.classList.add('is-swapping');
  }
  // Update lower AI banner card if present
  const card=root.querySelector('.v35-ac-ai-card');
  if(card){
   card.dataset.aiHomeLook=el.dataset.homeLook;
   const imgs=card.querySelectorAll('.v35-ac-ai-visual img');
   if(imgs[0])imgs[0].src=next.original;
   if(imgs[1]){imgs[1].src=next.result;imgs[1].alt=tr(lang,next.en,next.zh);}
   card.querySelectorAll('[data-home-look]').forEach(b=>{const on=b.dataset.homeLook===el.dataset.homeLook;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
  }
  return true;
 }
 if(el.dataset.homeFilter){
  const sec=root.querySelector('#home-collection')||document.getElementById('home-collection');
  if(sec){sec.outerHTML=homeCollection(lang,el.dataset.homeFilter);}
  return true;
 }
 if(el.hasAttribute('data-home-collection')){
  const sec=root.querySelector('#home-collection')||document.getElementById('home-collection');
  sec?.scrollIntoView({behavior:'smooth',block:'start'});
  return true;
 }
 return false;
}
