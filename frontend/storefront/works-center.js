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
 {id:'ai-scenic-travel',zh:'山湖漫游',en:'Mountain Lake',category:'travel',model:'iPhone 16',color:'#E9E4E1',image:'./assets/ai-styles/travel-anime.png'},
 {id:'ai-pet-toy',zh:'3D 元气萌宠',en:'3D Pet Portrait',category:'cute',model:'iPhone 16 Pro',color:'#F9E1DD',image:'./assets/ai-styles/pets-3d.png'},
 {id:'ai-anime-portrait',zh:'春日动漫人像',en:'Spring Anime Portrait',category:'nature',model:'iPhone 16 Pro',color:'#E8DAF1',image:'./assets/ai-styles/anime.png'},
 {id:'ai-pet-pop',zh:'萌宠波普拼贴',en:'Pet Pop Collage',category:'graphic',model:'iPhone 16',color:'#F5EDE2',image:'./assets/ai-style-pack/pet-pop-stickers.png'},
].map(sample=>({...sample,source:'ai'}));
const saveIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 4.8a5.3 5.3 0 0 0-7.5 0L12 5.9l-1.1-1.1a5.3 5.3 0 0 0-7.5 7.5L12 21l8.6-8.7a5.3 5.3 0 0 0-.1-7.5Z"/></svg>';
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
  model:params.get('model')||'all',
  sort:params.get('sort')==='name'?'name':'featured',
  query:(params.get('q')||'').trim().slice(0,100),
 };
}

function filterParams({category,model,sort,query}){
 const result=new URLSearchParams();
 if(category&&category!=='all')result.set('category',category);
 if(model&&model!=='all')result.set('model',model);
 if(sort==='name')result.set('sort',sort);
 if(query)result.set('q',query);
 return result;
}

export function worksListHref(params){
 const query=filterParams(listFilters(params));
 return '#designs'+(query.size?`?${query}`:'');
}

function workDetailHref(work,filters){
 const params=filterParams(filters);
 const result=new URLSearchParams({id:work.id});
 for(const [key,value] of params)result.set(key,value);
 return `#work?${result}`;
}

function editHref(work){
 return `#choose?${new URLSearchParams({design:work.id,from:'works'})}`;
}

function artwork(work,preview){
 return work.image?phone({image:work.image},work.model,'',{loading:'lazy',sizes:'(max-width: 650px) 110px, 180px'}):preview(work.id,work.model);
}

function workCard(work,{preview,lang,filters,index=0}){
 const name=nameFor(work,lang);
 const detail=esc(workDetailHref(work,filters));
 const author=work.author||'POPOMO';
 return `<article class="works-center-card" style="--work-color:${work.color}">
  <div class="works-center-media">
   ${work.source==='ai'?'<span class="works-center-ai">✦ AI</span>':''}
   <a href="${detail}" aria-label="${esc(tr(lang,'View design: ','查看设计：')+name)}"><div aria-hidden="true">${artwork(work,preview)}</div></a>
  </div>
  <div class="works-center-card-body">
   <h2><a href="${detail}"><span class="works-center-index" aria-hidden="true">${String(index+1).padStart(2,'0')}</span> ${esc(name)}</a></h2>
   <div class="works-center-card-meta">
    <span class="works-center-author"><span aria-hidden="true">${esc(author.slice(0,1).toUpperCase())}</span>${esc(author)}</span>
    ${work.model?`<span class="works-center-model" title="${esc(previewName(work.model,lang))}">· ${esc(work.model)}</span>`:''}
   </div>
   <div class="works-center-card-actions">
    <a class="works-center-remix" href="${esc(editHref(work))}">${tr(lang,'Make similar','做同款')} ↗</a>
    <button type="button" class="works-center-save" data-work-like="${esc(work.id)}" aria-pressed="false" aria-label="${esc(tr(lang,'Save ','收藏 ')+name)}" title="${tr(lang,'Saved in this browser','仅保存在当前浏览器')}">${saveIcon}</button>
   </div>
  </div>
 </article>`;
}

export function worksPage({works=[],preview=()=>'',lang='en-US',params=new URLSearchParams()}={}){
 const gallery=galleryWorks(works);
 const filters=listFilters(params);
 const models=[...new Set(gallery.map(work=>work.model).filter(Boolean))];
 if(!models.includes(filters.model))filters.model='all';
 const matches=filterWorks(gallery,{...filters,lang});
 const option=(value,label,selected)=>`<option value="${esc(value)}"${value===selected?' selected':''}>${esc(label)}</option>`;
 return `<section class="works-center-page">
  <header class="v35-teal-subhero works-center-hero">
   <div class="v35-wrap works-center-heading">
    <p class="works-center-kicker"><span aria-hidden="true">✦</span> ${tr(lang,'Works center · Templates & AI samples','作品中心 · 精选模板与 AI 样片')}</p>
    <h1>${tr(lang,'Explore ideas.<br>Find a case <em>made yours.</em>','探索灵感，<br>找到<em>专属于你</em>的壳。')}</h1>
    <p>${tr(lang,'Browse soft-toned POPOMO templates and AI sample cases, ready to customize for your phone.','浏览 POPOMO 柔和配色模板与 AI 样片，选好即可为你的手机定制。')}</p>
    <div class="works-center-hero-actions">
     <a class="works-center-create" href="#choose?source=photo"><span aria-hidden="true">+</span> ${tr(lang,'Create your own','自己设计')}</a>
     <a class="works-center-library" href="#my-designs">${tr(lang,'My designs','我的设计')} <span aria-hidden="true">→</span></a>
    </div>
   </div>
  </header>
  <div class="works-center v35-wrap">
   <div class="works-center-toolbar">
    <nav class="works-center-categories" aria-label="${tr(lang,'Filter designs by category','按分类筛选设计')}">
     ${categories.map(([id,en,zh])=>`<a${id==='ai'?' class="is-ai"':''} href="${esc(worksListHref(filterParams({...filters,category:id})))}"${filters.category===id?' aria-current="true"':''}>${id==='ai'?'✦ ':''}${tr(lang,en,zh)}</a>`).join('')}
    </nav>
    <form id="works-center-filters" class="works-center-options">
     <input type="hidden" name="category" value="${esc(filters.category)}">
     ${filters.query?`<input type="hidden" name="q" value="${esc(filters.query)}">`:''}
     <select name="model" aria-label="${tr(lang,'Filter by preview model','按预览机型筛选')}">
      ${option('all',tr(lang,'All models','全部机型'),filters.model)}
      ${models.map(model=>option(model,model,filters.model)).join('')}
     </select>
     <select name="sort" aria-label="${tr(lang,'Sort designs','作品排序')}">
      ${option('featured',tr(lang,'Featured first','精选优先'),filters.sort)}
      ${option('name',tr(lang,'By name','按名称'),filters.sort)}
     </select>
    </form>
   </div>
   <p class="sr-only" role="status">${matches.length} ${tr(lang,matches.length===1?'design':'designs','款设计')}</p>
   ${matches.length?`<section class="works-center-grid" aria-label="${tr(lang,'Design templates','设计模板')}">${matches.map((work,index)=>workCard(work,{preview,lang,filters,index})).join('')}</section>`:`
    <div class="works-center-empty">
     <h2>${tr(lang,'No matching designs.','没有匹配的设计。')}</h2>
     <p>${tr(lang,'Try a different category or preview model.','试试其他分类或预览机型。')}</p>
     <a href="#designs">${tr(lang,'View all designs','查看全部设计')} ↗</a>
    </div>`}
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
