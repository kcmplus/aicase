import {esc,phone} from './art.js';
import {templates} from './catalog.js';

const categories=[
 ['all','All designs','全部设计'],['ai','AI inspiration','AI 灵感'],
 ['nature','Nature','自然'],['travel','Travel','旅行'],['graphic','Graphic','图形'],['cute','Playful','可爱'],
];
// Plan F seamless pastel tiles: lilac #E8DAF1, cream #F5EDE2, peach blush #F9E1DD, stone mist #E9E4E1.
const officialDesigns={
 bloom:{color:'#E8DAF1',model:'iPhone 16 Pro',search:'A little joy, every day. 每天绽放一点快乐'},
 type:{color:'#F5EDE2',model:'iPhone 16 Pro',search:'Statement text. Say it your way. 用自己的方式表达'},
 abstract:{color:'#F9E1DD',model:'iPhone 16 Pro',search:'A different kind of everyday. 让日常多一点不同'},
 sunset:{color:'#E9E4E1',model:'iPhone 16',search:'Take the scenic route. 把柔软的时光带在身边'},
 'minimal-heart':{color:'#F3EDF9',model:'iPhone 16 Pro',search:'Less, with a little love. 少一点装饰，多一点心意'},
 citrus:{color:'#F5EDE2',model:'iPhone 16',search:'Keep the good days close. 把好日子带在身边'},
};
const samples=[
 {id:'ai-scenic-travel',zh:'厚涂立体微景观',en:'Painted Miniature',category:'travel',model:'iPhone 16',color:'#E9E4E1',image:'./assets/ai-style-pack/impasto-miniature.png',aiExample:'travel',aiStyle:'impasto-miniature'},
 {id:'ai-pet-toy',zh:'油画棒宠物肖像',en:'Oil Pastel Pet',category:'cute',model:'iPhone 16 Pro',color:'#F9E1DD',image:'./assets/ai-style-pack/oil-pastel-pet.png',aiExample:'pets',aiStyle:'oil-pastel-pet'},
 {id:'ai-anime-portrait',zh:'复古星星拼贴',en:'Pop Star Collage',category:'nature',model:'iPhone 16 Pro',color:'#E8DAF1',image:'./assets/ai-style-pack/star-collage.png',aiExample:'portrait',aiStyle:'star-collage'},
 {id:'ai-pet-pop',zh:'萌宠波普贴纸',en:'Pet Pop Stickers',category:'graphic',model:'iPhone 16',color:'#F5EDE2',image:'./assets/ai-style-pack/pet-pop-stickers.png',aiExample:'pets',aiStyle:'pet-pop-stickers'},
].map(sample=>({...sample,source:'ai'}));
const saveIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4.8a5.3 5.3 0 0 0-7.5 0L12 5.9l-1.1-1.1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.6-8.7a5.3 5.3 0 0 0-.1-7.5Z"/></svg>';
const searchIcon='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const tr=(lang,en,zh)=>lang==='zh-CN'?zh:en;
const nameFor=(work,lang)=>tr(lang,work.en,work.zh)||work.name;
const categoryFor=id=>categories.find(([key])=>key===id);
const previewName=(model,lang)=>tr(lang,`Preview model: ${model}`,`预览机型：${model}`);

export function worksSample(id){
 return samples.find(item=>item.id===id);
}

function templateWork(work){
 const template=templates.find(item=>item.id===work.id);
 const design=officialDesigns[work.id];
 return {
  ...work, ...template, category:template?.category,
  model:design?.model, color:design?.color||'#F3EDF9',
  search:[work.category,design?.search].filter(Boolean).join(' '),
 };
}

function galleryWorks(works){
 const official=works.map(templateWork);
 return [samples[0],samples[1],...official.slice(1,3),...samples.slice(2),...official.filter((_,index)=>index<1||index>2)];
}

function filterWorks(works,{category='all',query='',model='all',sort='featured',lang='en-US'}={}){
 const needle=query.trim().toLocaleLowerCase();
 const matches=works.filter(work=>{
  const inCategory=category==='all'||(category==='ai'?work.source==='ai':work.category===category);
  const matchesTitle=!needle||[work.name,work.en,work.zh,work.search].join(' ').toLocaleLowerCase().includes(needle);
  return inCategory&&matchesTitle&&(model==='all'||work.model===model);
 });
 return sort==='name'?matches.sort((a,b)=>nameFor(a,lang).localeCompare(nameFor(b,lang),lang)):matches;
}

export function matchingWorks(works,filters){
 return filterWorks(works.map(templateWork),filters);
}

function listFilters(params){
 const category=params.get('category')||'all';
 return {
  category:categoryFor(category)?category:'all',
  query:(params.get('q')||'').trim().slice(0,100),
 };
}

function filterParams({category,query}){
 const result=new URLSearchParams();
 if(category&&category!=='all')result.set('category',category);
 if(query)result.set('q',query);
 return result;
}

export function worksListHref(params){
 const query=filterParams(listFilters(params));
 return '#designs'+(query.size?`?${query}`:'');
}

function editHref(work){
 const params={design:work.id,from:'works',studio:work.source==='ai'?'1':'0'};
 return `#choose?${new URLSearchParams(params)}`;
}

function artwork(work,preview){
 return work.image?phone({image:work.image},work.model,'',{loading:'lazy',sizes:'(max-width: 650px) 110px, 180px'}):preview(work.id,work.model);
}

function workCard(work,{preview,lang,index=0}){
 const name=nameFor(work,lang);
 const studio=esc(editHref(work));
 const editorLabel=work.source==='ai'?tr(lang,'Open in AI Studio: ','打开 AI 工作室：'):tr(lang,'Open in Custom Design: ','打开自定义设计：');
 const author=work.author||'POPOMO';
 return `<article class="works-center-card" style="--work-color:${work.color}">
  <div class="works-center-media">
   ${work.source==='ai'?'<span class="works-center-ai">✦ AI</span>':''}
   <a href="${studio}" aria-label="${esc(editorLabel+name)}"><div aria-hidden="true">${artwork(work,preview)}</div></a>
  </div>
  <div class="works-center-card-body">
   <h2><a href="${studio}"><span class="works-center-index" aria-hidden="true">${String(index+1).padStart(2,'0')}</span> ${esc(name)}</a></h2>
   <div class="works-center-card-meta">
    <span class="works-center-author"><span aria-hidden="true">${esc(author.slice(0,1).toUpperCase())}</span>${esc(author)}</span>
    ${work.model?`<span class="works-center-model" title="${esc(previewName(work.model,lang))}">· ${esc(work.model)}</span>`:''}
   </div>
   <div class="works-center-card-actions">
    <a class="works-center-remix" href="${studio}">${tr(lang,'Make similar','做同款')} ↗</a>
    <button type="button" class="works-center-save" data-work-like="${esc(work.id)}" aria-pressed="false" aria-label="${esc(tr(lang,'Save ','收藏 ')+name)}" title="${tr(lang,'Saved in this browser','仅保存在当前浏览器')}">${saveIcon}</button>
   </div>
  </div>
 </article>`;
}

export function worksResultsMarkup({works=[],preview=()=>'',lang='en-US',filters={category:'all',query:''}}={}){
 const gallery=galleryWorks(works);
 const matches=filterWorks(gallery,{...filters,lang});
 return {
  matches,
  html:`<p class="sr-only" role="status">${matches.length} ${tr(lang,matches.length===1?'design':'designs','款设计')}</p>
   ${matches.length?`<section class="works-center-grid" aria-label="${tr(lang,'Design templates','设计模板')}">${matches.map((work,index)=>workCard(work,{preview,lang,index})).join('')}</section>`:`
    <div class="works-center-empty">
     <h2>${tr(lang,'No matching designs.','没有匹配的设计。')}</h2>
     <p>${tr(lang,'Try a different category or search keyword.','试试其他分类或更换搜索关键词。')}</p>
     <a href="#designs">${tr(lang,'View all designs','查看全部设计')} ↗</a>
    </div>`}`
 };
}

export function worksPage({works=[],preview=()=>'',lang='en-US',params=new URLSearchParams()}={}){
 const filters=listFilters(params);
 const {html}=worksResultsMarkup({works,preview,lang,filters});
 return `<section class="works-center-page">
  <header class="v35-teal-subhero works-center-hero">
   <div class="v35-wrap works-center-heading">
    <p class="works-center-kicker"><span aria-hidden="true">✦</span> ${tr(lang,'Works center · Templates & AI samples','作品中心 · 精选模板与 AI 样片')}</p>
    <h1>${tr(lang,'Explore ideas.<br>Find a case <em>made yours.</em>','探索灵感，<br>找到<em>专属于你</em>的壳。')}</h1>
    <p>${tr(lang,'Browse soft-toned POPOMO templates and AI sample cases, ready to customize for your phone.','浏览 POPOMO 柔和配色模板与 AI 样片，选好即可为你的手机定制。')}</p>
    <div class="works-center-hero-actions">
     <a class="works-center-create" href="#choose?source=photo&studio=1"><span aria-hidden="true">+</span> ${tr(lang,'Create your own','自己设计')}</a>
     <a class="works-center-library" href="#my-designs">${tr(lang,'My designs','我的设计')} <span aria-hidden="true">→</span></a>
    </div>
   </div>
  </header>
  <div class="works-center v35-wrap">
   <div class="works-center-toolbar">
    <nav class="works-center-categories" aria-label="${tr(lang,'Filter designs by category','按分类筛选设计')}">
     ${categories.map(([id,en,zh])=>`<a${id==='ai'?' class="is-ai"':''} data-work-category="${id}" href="${esc(worksListHref(filterParams({...filters,category:id})))}"${filters.category===id?' aria-current="true"':''}>${id==='ai'?'✦ ':''}${tr(lang,en,zh)}</a>`).join('')}
    </nav>
    <form id="works-center-filters" class="works-center-search-form" role="search">
     <input type="hidden" name="category" value="${esc(filters.category)}">
     <span class="works-center-search-icon" aria-hidden="true">${searchIcon}</span>
     <input id="works-center-search" class="works-center-search-input" type="search" name="q" value="${esc(filters.query)}" placeholder="${tr(lang,'Search designs, styles…','搜索作品、风格或关键词…')}" aria-label="${tr(lang,'Search designs','搜索作品')}" autocomplete="off">
     <button type="button" class="works-center-search-clear" data-action="clear-works-search" aria-label="${tr(lang,'Clear search','清空搜索')}" ${filters.query?'':'hidden'}>×</button>
    </form>
   </div>
   <div id="works-center-results">${html}</div>
  </div>
 </section>`;
}

export function workDetailPage({works=[],preview=()=>'',lang='en-US',params=new URLSearchParams()}={}){
 const id=(params.get('id')||'').replace(/^popomo-/,'');
 const gallery=galleryWorks(works);
 const work=gallery.find(item=>item.id===id);
 const back=esc(worksListHref(params));
 const category=categoryFor(work?.category);
 const kind=work?.source==='ai'?tr(lang,'POPOMO · AI sample','POPOMO · AI 样片'):tr(lang,'POPOMO · Design template','POPOMO · 设计模板');
 return `<section class="works-center works-center-detail v35-wrap">
  <a class="works-center-back" href="${back}">← ${tr(lang,'Works center','作品中心')}</a>
  ${work?`<div class="works-center-feature">
   <div class="works-center-feature-media" style="--work-color:${work.color}">${artwork(work,preview)}</div>
   <div class="works-center-feature-copy">
    <h1>${esc(nameFor(work,lang))}</h1>
    <p class="works-center-meta-line">${kind}${category?` · ${tr(lang,category[1],category[2])}`:''}</p>
    <p>${tr(lang,'Start with this design, then add your own text, pictures or stickers.','用这款作品开始设计，再加上你自己的文字、照片或贴纸。')}</p>
    <a class="works-center-primary-cta" href="${esc(editHref(work))}">${tr(lang,'Make similar','做同款')} ↗</a>
    <p class="works-center-preview-note">${tr(lang,'Choose your phone model in the editor before ordering.','下单前请在编辑器选择你的手机机型。')}</p>
   </div>
  </div>`:`<div class="works-center-empty"><h1>${tr(lang,'Design not found.','未找到这款设计。')}</h1><a href="${back}">${tr(lang,'View all designs','查看全部设计')} ↗</a></div>`}
 </section>`;
}
