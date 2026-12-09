import {homeLooks} from './v35-home.js';

const positions = ['center', 'right', 'left'];

export function accountShowcase(say) {
 const slides = [
  [say('Good times, to go.', '把喜欢带在手边'), say('Turn a favorite photo into your everyday case.', '把相册里的好时光，做成每天都带在身边的手机壳。'), homeLooks.travel.original],
  [say('Make it yours.', '给日常加点花样'), say('Pick a template you love. Add a few words, a sticker, or both.', '挑一款心动模板，加上你的文字和贴纸。'), './assets/v35/inspiration/4.webp'],
  [say('Pet pic. Pop art.', '让照片有点魔法'), say('Give your pet’s photo a pop-art makeover and put it on a case.', '一张毛孩子的照片，变成专属波普插画。'), homeLooks.pet.result],
 ];
 return `<popomo-account-showcase class="account-showcase" aria-label="${say('Case design examples', '手机壳成品示例')}">
  <div class="account-showcase-stage" role="group" aria-label="${say('Choose a case design', '选择手机壳款式')}">
   ${slides.map(([title, , image], index) => `<button type="button" class="account-showcase-case" data-position="${positions[index]}" aria-label="${title}" aria-pressed="${index === 0}">
    <span class="phone-case"><span class="case-art"><img src="${image}" alt="" width="158" height="311" draggable="false"></span><span class="camera" aria-hidden="true"><i></i><i></i><i></i><b></b></span><span class="case-edge" aria-hidden="true"></span></span>
   </button>`).join('')}
  </div>
  <div class="account-showcase-caption">
   ${slides.map(([title, description], index) => `<div class="account-showcase-slide${index === 0 ? ' is-active' : ''}" aria-hidden="${index !== 0}">
    <h2>${title}</h2>
    <p>${description}</p>
   </div>`).join('')}
  </div>
 </popomo-account-showcase>`;
}

if (typeof customElements !== 'undefined') {
 customElements.define('popomo-account-showcase', class extends HTMLElement {
  connectedCallback() {
   const stage = this.querySelector('.account-showcase-stage');
   const cards = [...stage.querySelectorAll('button')];
   const slides = [...this.querySelectorAll('.account-showcase-slide')];
   const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
   const canHover = matchMedia('(hover: hover)');
   let index = 0;
   let start = null;
   let swiped = false;
   const show = (next) => {
    index = (next + cards.length) % cards.length;
    cards.forEach((card, position) => {
     card.dataset.position = positions[(position - index + cards.length) % cards.length];
     card.setAttribute('aria-pressed', String(position === index));
    });
    slides.forEach((slide, position) => {
     const active = position === index;
     slide.classList.toggle('is-active', active);
     slide.setAttribute('aria-hidden', String(!active));
    });
    clearInterval(this.rotation);
    this.rotation = setInterval(() => {
     if (document.hidden || reducedMotion.matches || start || this.querySelector(':focus-visible')) return;
     if (canHover.matches && stage.matches(':hover')) return;
     show(index + 1);
    }, 3000);
   };
   stage.onclick = (event) => {
    if (swiped && event.detail) return;
    const selected = cards.indexOf(event.target.closest('button'));
    if (selected !== -1) show(selected);
   };
   stage.onkeydown = (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(index + (event.key === 'ArrowLeft' ? -1 : 1));
    cards[index].focus({preventScroll: true});
   };
   stage.onpointerdown = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    swiped = false;
    start = {id: event.pointerId, x: event.clientX, y: event.clientY};
    (event.target.closest('button') || stage).setPointerCapture(event.pointerId);
   };
   stage.onpointerup = (event) => {
    if (start?.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    swiped = Math.abs(dx) > 32 && Math.abs(dx) > Math.abs(dy);
    if (swiped) show(index + (dx < 0 ? 1 : -1));
   };
   stage.onlostpointercapture = (event) => {
    if (start?.id === event.pointerId) start = null;
   };
   show(0);
  }

  disconnectedCallback() {
   clearInterval(this.rotation);
  }
 });
}
