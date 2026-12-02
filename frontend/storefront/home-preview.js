import { phone } from './art.js';
import { designFor } from './catalog.js';
import { handleHomeControl, homeLooks } from './v35-home.js';

const imageDescriptions = {
  pet: ['戴红色领巾的金毛犬原照片', '蓝底波普拼贴金毛犬手机壳效果'],
  portrait: ['海边拿着黄花的人像原照片', '海边动漫人像手机壳效果'],
  travel: ['雪山、湖泊与木船的旅行原照片', '雪山湖泊水彩手机壳效果'],
};

const buttons = [...document.querySelectorAll('[data-example]')];
const stage = document.querySelector('.stage');
const source = document.querySelector('#source-image');
const result = document.querySelector('#case-image');
const status = document.querySelector('#look-status');
let current = 0;
let dragStart;

function showExample(index) {
  const next = (index + buttons.length) % buttons.length;
  if (current === next) return;

  const look = buttons[next].dataset.example;
  const example = homeLooks[look];
  const [sourceAlt, resultAlt] = imageDescriptions[look];
  source.src = example.original;
  source.alt = sourceAlt;
  result.src = example.result;
  result.alt = resultAlt;
  stage.dataset.look = look;
  current = next;

  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
  status.textContent = `已显示${example.zh}的原照片与上壳效果。`;
}

buttons.forEach((button, index) => button.addEventListener('click', () => showExample(index)));
for (const button of document.querySelectorAll('[data-direction]')) {
  button.addEventListener('click', () => showExample(current + Number(button.dataset.direction)));
}

stage.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  dragStart = { id: event.pointerId, x: event.clientX, y: event.clientY };
  stage.setPointerCapture(event.pointerId);
});
stage.addEventListener('pointerup', event => {
  if (dragStart?.id !== event.pointerId) return;
  const x = event.clientX - dragStart.x;
  const y = event.clientY - dragStart.y;
  dragStart = undefined;
  if (Math.abs(x) > 35 && Math.abs(x) > Math.abs(y)) showExample(current + (x < 0 ? 1 : -1));
});
stage.addEventListener('lostpointercapture', () => { dragStart = undefined; });

const collection = document.querySelector('#home-collection');
const curated = [
  ['bloom', 'play', '花开在手心'],
  ['type', 'simple', '做你自己'],
  ['abstract', 'play', '不必被定义'],
  ['sunset', 'warm', '慢时光'],
];

collection.querySelector('.collection-grid').innerHTML = curated.map(([id, category, name]) => `
  <article class="template-card" data-home-category="${category}">
    <a href="./work-detail.html?id=${id}&amp;lang=zh-CN">
      <div class="template-art" aria-hidden="true">${phone(designFor(id), 'iPhone 17', '', { loading: 'lazy', sizes: '170px' })}</div>
      <h3>${name}</h3>
    </a>
  </article>
`).join('');

for (const button of collection.querySelectorAll('[data-home-filter]')) {
  button.addEventListener('click', () => handleHomeControl(collection, button, 'zh-CN'));
}
