import {esc} from './art.js';
import {locale,localize,t} from './simple-i18n.js';

const CANVAS_W = 720;
const CANVAS_H = 1480;

const SWATCHES = [
  {color: '#18071a', label: 'Obsidian Ink', zh: '墨紫黑'},
  {color: '#5c2662', label: 'Berry Plum', zh: '浆果梅'},
  {color: '#602b87', label: 'Velvet Orchid', zh: '丝绒兰紫'},
  {color: '#ffffff', label: 'Pure White', zh: '纯白'},
  {color: '#e8daf1', label: 'Soft Lilac', zh: '柔雾丁香'},
  {color: '#d8a48f', label: 'Warm Blush', zh: '暖杏粉'}
];

const BG_SWATCHES = [
  {color: '#f8f7fd', label: 'Pearl Lavender', zh: '珍珠薰衣草'},
  {color: '#f5ede2', label: 'Warm Cream', zh: '丝缎奶油'},
  {color: '#e8daf1', label: 'Soft Lilac', zh: '柔雾丁香'},
  {color: '#ffffff', label: 'Pure White', zh: '纯白'},
  {color: '#18071a', label: 'Obsidian Ink', zh: '墨紫黑'}
];

const FRAMES = [
  {id: 'none', en: 'No Frame', zh: '无相框'},
  {id: 'polaroid', en: 'Polaroid', zh: '拍立得'},
  {id: 'pop', en: 'Neo-Pop', zh: '波普描边'},
  {id: 'film', en: 'Film Strip', zh: '胶片框'},
  {id: 'stamp', en: 'Postage', zh: '邮票框'}
];

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawFrameOverlay(ctx, frameId) {
  if (!frameId || frameId === 'none') return;
  ctx.save();
  if (frameId === 'polaroid') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CANVAS_W, 92);
    ctx.fillRect(0, 0, 56, CANVAS_H);
    ctx.fillRect(CANVAS_W - 56, 0, 56, CANVAS_H);
    ctx.fillRect(0, CANVAS_H - 250, CANVAS_W, 250);
    ctx.strokeStyle = '#18071a';
    ctx.lineWidth = 8;
    ctx.strokeRect(56, 92, CANVAS_W - 112, CANVAS_H - 342);
    ctx.fillStyle = '#18071a';
    ctx.font = '900 34px "DM Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POPOMO · MADE YOURS', CANVAS_W / 2, CANVAS_H - 112);
  } else if (frameId === 'pop') {
    ctx.strokeStyle = '#602b87';
    ctx.lineWidth = 44;
    ctx.strokeRect(22, 22, CANVAS_W - 44, CANVAS_H - 44);
    ctx.strokeStyle = '#18071a';
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, CANVAS_W - 96, CANVAS_H - 96);
    ctx.fillStyle = '#5c2662';
    drawRoundedRect(ctx, CANVAS_W - 250, CANVAS_H - 116, 184, 54, 27);
    ctx.fill();
    ctx.strokeStyle = '#18071a';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 24px "DM Sans", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦ POPOMO', CANVAS_W - 158, CANVAS_H - 81);
  } else if (frameId === 'film') {
    ctx.fillStyle = '#18071a';
    ctx.fillRect(0, 0, 74, CANVAS_H);
    ctx.fillRect(CANVAS_W - 74, 0, 74, CANVAS_H);
    ctx.fillRect(0, 0, CANVAS_W, 64);
    ctx.fillRect(0, CANVAS_H - 64, CANVAS_W, 64);
    ctx.fillStyle = '#f8f7fd';
    for (let y = 84; y < CANVAS_H - 84; y += 92) {
      drawRoundedRect(ctx, 18, y, 38, 52, 8);
      ctx.fill();
      drawRoundedRect(ctx, CANVAS_W - 56, y, 38, 52, 8);
      ctx.fill();
    }
    ctx.fillStyle = '#e8daf1';
    ctx.font = '800 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('POPOMO FILM 400 · FRAME 01', CANVAS_W / 2, CANVAS_H - 24);
  } else if (frameId === 'stamp') {
    ctx.fillStyle = '#f8f7fd';
    ctx.fillRect(0, 0, CANVAS_W, 64);
    ctx.fillRect(0, CANVAS_H - 64, CANVAS_W, 64);
    ctx.fillRect(0, 0, 64, CANVAS_H);
    ctx.fillRect(CANVAS_W - 64, 0, 64, CANVAS_H);
    ctx.strokeStyle = '#18071a';
    ctx.lineWidth = 6;
    ctx.setLineDash([14, 14]);
    ctx.strokeRect(42, 42, CANVAS_W - 84, CANVAS_H - 84);
    ctx.setLineDash([]);
    ctx.strokeStyle = '#602b87';
    ctx.lineWidth = 8;
    ctx.strokeRect(64, 64, CANVAS_W - 128, CANVAS_H - 128);
  }
  ctx.restore();
}

function drawCoverImage(ctx, img) {
  const scale = Math.max(CANVAS_W / img.width, CANVAS_H / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (CANVAS_W - w) / 2, (CANVAS_H - h) / 2, w, h);
}

export function openDoodleStudio({initialPhoto = '', onApply = () => {}} = {}) {
  document.querySelector('.v35-doodle-dialog')?.remove();
  const zh = locale() === 'zh-CN';
  const tr = (en, cn) => (zh ? cn : en);

  const dialog = document.createElement('dialog');
  dialog.className = 'v35-doodle-dialog';
  dialog.setAttribute('aria-label', tr('Draw & Frame Studio', '画笔涂鸦与相框'));
  dialog.innerHTML = `
    <div class="v35-doodle-shell">
      <header class="v35-doodle-header">
        <div>
          <p class="v35-kicker">${tr('FREEHAND DRAW & FRAME', '画笔涂鸦 · 装饰相框')}</p>
          <h2>${tr('Sketch on your case', '自由手绘与相框叠层')}</h2>
        </div>
        <button type="button" class="v35-doodle-close" data-doodle-close aria-label="${tr('Close', '关闭')}">✕</button>
      </header>
      <div class="v35-doodle-body">
        <div class="v35-doodle-stage">
          <div class="v35-doodle-phone-frame">
            <canvas class="v35-doodle-canvas" width="${CANVAS_W}" height="${CANVAS_H}"></canvas>
            <div class="v35-doodle-camera-guide" aria-hidden="true"><span>${tr('Camera zone', '镜头安全区')}</span></div>
          </div>
        </div>
        <div class="v35-doodle-controls">
          <section class="v35-doodle-group">
            <h3>${tr('Brush Tool', '画笔工具')}</h3>
            <div class="v35-doodle-modes" role="group">
              <button type="button" data-doodle-tool="pen" aria-pressed="true">${tr('Marker', '马克笔')}</button>
              <button type="button" data-doodle-tool="highlighter" aria-pressed="false">${tr('Glow Pen', '荧光笔')}</button>
              <button type="button" data-doodle-tool="eraser" aria-pressed="false">${tr('Eraser', '橡皮擦')}</button>
            </div>
            <label class="v35-doodle-size">
              <span>${tr('Size', '粗细')}</span>
              <input type="range" min="4" max="42" value="14" data-doodle-size>
              <output data-doodle-size-out>14px</output>
            </label>
            <div class="v35-doodle-swatches">
              ${SWATCHES.map((s, i) => `<button type="button" class="v35-swatch" data-doodle-color="${s.color}" aria-pressed="${i === 1}" style="--swatch:${s.color}" title="${esc(tr(s.label, s.zh))}" aria-label="${esc(tr(s.label, s.zh))}"></button>`).join('')}
              <label class="v35-swatch-custom" title="${tr('Custom color', '自定义取色')}">
                <input type="color" value="#5c2662" data-doodle-custom-color aria-label="${tr('Custom brush color', '自定义画笔颜色')}">
                <span>+</span>
              </label>
            </div>
          </section>
          <section class="v35-doodle-group">
            <h3>${tr('Decorative Frame', '装饰相框')}</h3>
            <div class="v35-doodle-frames">
              ${FRAMES.map((f, i) => `<button type="button" data-doodle-frame="${f.id}" aria-pressed="${i === 0}">${zh ? f.zh : f.en}</button>`).join('')}
            </div>
          </section>
          ${initialPhoto ? '' : `<section class="v35-doodle-group">
            <h3>${tr('Canvas Backdrop', '画布底色')}</h3>
            <div class="v35-doodle-swatches">
              ${BG_SWATCHES.map((s, i) => `<button type="button" class="v35-swatch" data-doodle-bg="${s.color}" aria-pressed="${i === 0}" style="--swatch:${s.color}" title="${esc(tr(s.label, s.zh))}" aria-label="${esc(tr(s.label, s.zh))}"></button>`).join('')}
            </div>
          </section>`}
          <div class="v35-doodle-util-row">
            <button type="button" class="button secondary" data-doodle-undo disabled>↶ ${tr('Undo stroke', '撤销一笔')}</button>
            <button type="button" class="button secondary" data-doodle-clear>${tr('Clear ink', '清空涂鸦')}</button>
          </div>
          <div class="v35-doodle-submit-row">
            <button type="button" class="button primary full" data-doodle-apply>${tr('Apply to case', '应用到手机壳')} ↗</button>
          </div>
        </div>
      </div>
    </div>
  `;

  document.body.append(dialog);
  localize(dialog);
  const canvas = dialog.querySelector('.v35-doodle-canvas');
  const ctx = canvas.getContext('2d');
  const strokeLayer = document.createElement('canvas');
  strokeLayer.width = CANVAS_W;
  strokeLayer.height = CANVAS_H;
  const sctx = strokeLayer.getContext('2d');

  let tool = 'pen';
  let brushColor = '#5c2662';
  let brushSize = 14;
  let bgColor = '#f8f7fd';
  let frameId = 'none';
  let bgImage = null;
  let strokes = [];
  let activeStroke = null;

  const undoBtn = dialog.querySelector('[data-doodle-undo]');

  function redrawStrokes() {
    sctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    for (const stroke of strokes) {
      if (!stroke.points.length) continue;
      sctx.save();
      sctx.lineCap = 'round';
      sctx.lineJoin = 'round';
      sctx.lineWidth = stroke.size;
      if (stroke.tool === 'eraser') {
        sctx.globalCompositeOperation = 'destination-out';
        sctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (stroke.tool === 'highlighter') {
        sctx.globalAlpha = 0.42;
        sctx.strokeStyle = stroke.color;
      } else {
        sctx.strokeStyle = stroke.color;
      }
      sctx.beginPath();
      sctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        sctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
      }
      if (stroke.points.length === 1) {
        sctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
      }
      sctx.stroke();
      sctx.restore();
    }
  }

  function compose() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    if (bgImage) drawCoverImage(ctx, bgImage);
    ctx.drawImage(strokeLayer, 0, 0);
    drawFrameOverlay(ctx, frameId);
    undoBtn.disabled = strokes.length === 0;
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_H
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    activeStroke = {
      tool,
      color: brushColor,
      size: tool === 'highlighter' ? brushSize * 1.9 : brushSize,
      points: [pointFromEvent(event)]
    };
    strokes.push(activeStroke);
    redrawStrokes();
    compose();
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!activeStroke) return;
    event.preventDefault();
    activeStroke.points.push(pointFromEvent(event));
    redrawStrokes();
    compose();
  });

  const endStroke = () => { activeStroke = null; };
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-doodle-close]')) { dialog.close(); return; }
    const toolBtn = event.target.closest('[data-doodle-tool]');
    if (toolBtn) {
      tool = toolBtn.dataset.doodleTool;
      dialog.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b === toolBtn)));
      return;
    }
    const colorBtn = event.target.closest('[data-doodle-color]');
    if (colorBtn) {
      brushColor = colorBtn.dataset.doodleColor;
      if (tool === 'eraser') {
        tool = 'pen';
        dialog.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.doodleTool === 'pen')));
      }
      dialog.querySelectorAll('[data-doodle-color]').forEach((b) => b.setAttribute('aria-pressed', String(b === colorBtn)));
      return;
    }
    const bgBtn = event.target.closest('[data-doodle-bg]');
    if (bgBtn) {
      bgColor = bgBtn.dataset.doodleBg;
      dialog.querySelectorAll('[data-doodle-bg]').forEach((b) => b.setAttribute('aria-pressed', String(b === bgBtn)));
      compose();
      return;
    }
    const frameBtn = event.target.closest('[data-doodle-frame]');
    if (frameBtn) {
      frameId = frameBtn.dataset.doodleFrame;
      dialog.querySelectorAll('[data-doodle-frame]').forEach((b) => b.setAttribute('aria-pressed', String(b === frameBtn)));
      compose();
      return;
    }
    if (event.target.closest('[data-doodle-undo]')) {
      strokes.pop();
      redrawStrokes();
      compose();
      return;
    }
    if (event.target.closest('[data-doodle-clear]')) {
      strokes = [];
      redrawStrokes();
      compose();
      return;
    }
    if (event.target.closest('[data-doodle-apply]')) {
      compose();
      let dataUrl = canvas.toDataURL('image/png');
      if (dataUrl.length > 2_500_000) dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onApply(dataUrl);
      dialog.close();
    }
  });

  dialog.querySelector('[data-doodle-size]')?.addEventListener('input', (event) => {
    brushSize = Number(event.target.value) || 14;
    const out = dialog.querySelector('[data-doodle-size-out]');
    if (out) out.textContent = `${brushSize}px`;
  });

  dialog.querySelector('[data-doodle-custom-color]')?.addEventListener('input', (event) => {
    brushColor = event.target.value;
    if (tool === 'eraser') {
      tool = 'pen';
      dialog.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.doodleTool === 'pen')));
    }
    dialog.querySelectorAll('[data-doodle-color]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  });

  dialog.addEventListener('close', () => dialog.remove());

  if (initialPhoto) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { bgImage = img; compose(); };
    img.onerror = () => compose();
    img.src = initialPhoto;
  } else {
    compose();
  }
  dialog.showModal();
}

export function drawPanelContent(zh = false) {
  const tr = (en, cn) => (zh ? cn : en);
  return `<section class="v35-draw-panel">
    <div class="v35-panel-header"><h3>${tr('Freehand draw', '自由画笔')}</h3><span>${tr('Draw directly on case', '直接在左侧手机壳绘制')}</span></div>
    <div class="v35-doodle-modes" role="group" aria-label="${tr('Brush tool', '画笔工具')}">
      <button type="button" data-doodle-tool="pen" aria-pressed="true">${tr('Marker', '马克笔')}</button>
      <button type="button" data-doodle-tool="highlighter" aria-pressed="false">${tr('Glow Pen', '荧光笔')}</button>
      <button type="button" data-doodle-tool="eraser" aria-pressed="false">${tr('Eraser', '橡皮擦')}</button>
    </div>
    <label class="v35-doodle-size">
      <span>${tr('Size', '粗细')}</span>
      <input type="range" min="4" max="42" value="14" data-doodle-size>
      <output data-doodle-size-out>14px</output>
    </label>
    <div class="v35-doodle-swatches" role="group" aria-label="${tr('Brush color', '画笔颜色')}">
      ${SWATCHES.map((s, i) => `<button type="button" class="v35-swatch" data-doodle-color="${s.color}" aria-pressed="${i === 1}" style="--swatch:${s.color}" title="${esc(tr(s.label, s.zh))}" aria-label="${esc(tr(s.label, s.zh))}"></button>`).join('')}
      <label class="v35-swatch-custom" title="${tr('Custom color', '自定义取色')}">
        <input type="color" value="#5c2662" data-doodle-custom-color aria-label="${tr('Custom brush color', '自定义画笔颜色')}">
        <span>+</span>
      </label>
    </div>
    <div class="v35-draw-actions">
      <button type="button" class="button secondary" data-doodle-undo disabled>↶ ${tr('Undo stroke', '撤销一笔')}</button>
      <button type="button" class="button secondary" data-doodle-clear>${tr('Clear ink', '清空涂鸦')}</button>
      <button type="button" class="button primary full" data-doodle-apply>${tr('Apply ink to case', '应用涂鸦到手机壳')} ✓</button>
    </div>
  </section>`;
}

export function mountInlineDrawCanvas(canvas, controlsRoot, {initialPhoto = '', fallbackBg = '#f8f7fd', onApply = () => {}} = {}) {
  if (!canvas || !controlsRoot) return () => {};
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  let tool = 'pen';
  let brushColor = '#5c2662';
  let brushSize = 14;
  let bgImage = null;
  let strokes = [];
  let activeStroke = null;

  if (initialPhoto) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { bgImage = img; };
    img.src = initialPhoto;
  }

  const syncUndo = () => {
    const undoBtn = controlsRoot.querySelector('[data-doodle-undo]');
    if (undoBtn) undoBtn.disabled = strokes.length === 0;
  };

  function redrawStrokes() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    for (const stroke of strokes) {
      if (!stroke.points.length) continue;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.size;
      if (stroke.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
      } else if (stroke.tool === 'highlighter') {
        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = stroke.color;
      } else {
        ctx.strokeStyle = stroke.color;
      }
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        const prev = stroke.points[i - 1];
        const curr = stroke.points[i];
        ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) / 2, (prev.y + curr.y) / 2);
      }
      if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x + 0.1, stroke.points[0].y + 0.1);
      }
      ctx.stroke();
      ctx.restore();
    }
    syncUndo();
  }

  function pointFromEvent(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * CANVAS_W,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * CANVAS_H
    };
  }

  const onPointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    event.preventDefault();
    event.stopPropagation();
    canvas.setPointerCapture?.(event.pointerId);
    activeStroke = {
      tool,
      color: brushColor,
      size: tool === 'highlighter' ? brushSize * 1.9 : brushSize,
      points: [pointFromEvent(event)]
    };
    strokes.push(activeStroke);
    redrawStrokes();
  };

  const onPointerMove = (event) => {
    if (!activeStroke) return;
    event.preventDefault();
    event.stopPropagation();
    activeStroke.points.push(pointFromEvent(event));
    redrawStrokes();
  };

  const endStroke = () => { activeStroke = null; };

  const onControlClick = (event) => {
    const toolBtn = event.target.closest('[data-doodle-tool]');
    if (toolBtn) {
      tool = toolBtn.dataset.doodleTool;
      controlsRoot.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b === toolBtn)));
      return;
    }
    const colorBtn = event.target.closest('[data-doodle-color]');
    if (colorBtn) {
      brushColor = colorBtn.dataset.doodleColor;
      if (tool === 'eraser') {
        tool = 'pen';
        controlsRoot.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.doodleTool === 'pen')));
      }
      controlsRoot.querySelectorAll('[data-doodle-color]').forEach((b) => b.setAttribute('aria-pressed', String(b === colorBtn)));
      return;
    }
    if (event.target.closest('[data-doodle-undo]')) {
      strokes.pop();
      redrawStrokes();
      return;
    }
    if (event.target.closest('[data-doodle-clear]')) {
      strokes = [];
      redrawStrokes();
      return;
    }
    if (event.target.closest('[data-doodle-apply]')) {
      const out = document.createElement('canvas');
      out.width = CANVAS_W;
      out.height = CANVAS_H;
      const octx = out.getContext('2d');
      octx.fillStyle = fallbackBg || '#f8f7fd';
      octx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      if (bgImage) drawCoverImage(octx, bgImage);
      octx.drawImage(canvas, 0, 0);
      let dataUrl = out.toDataURL('image/png');
      if (dataUrl.length > 2_500_000) dataUrl = out.toDataURL('image/jpeg', 0.92);
      onApply(dataUrl);
    }
  };

  const onControlInput = (event) => {
    if (event.target.matches('[data-doodle-size]')) {
      brushSize = Number(event.target.value) || 14;
      const out = controlsRoot.querySelector('[data-doodle-size-out]');
      if (out) out.textContent = `${brushSize}px`;
    } else if (event.target.matches('[data-doodle-custom-color]')) {
      brushColor = event.target.value;
      if (tool === 'eraser') {
        tool = 'pen';
        controlsRoot.querySelectorAll('[data-doodle-tool]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.doodleTool === 'pen')));
      }
      controlsRoot.querySelectorAll('[data-doodle-color]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
    }
  };

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove);
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);
  controlsRoot.addEventListener('click', onControlClick);
  controlsRoot.addEventListener('input', onControlInput);
  syncUndo();

  return () => {
    canvas.removeEventListener('pointerdown', onPointerDown);
    canvas.removeEventListener('pointermove', onPointerMove);
    canvas.removeEventListener('pointerup', endStroke);
    canvas.removeEventListener('pointercancel', endStroke);
    controlsRoot.removeEventListener('click', onControlClick);
    controlsRoot.removeEventListener('input', onControlInput);
  };
}
