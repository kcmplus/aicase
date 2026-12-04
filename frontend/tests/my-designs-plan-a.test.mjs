import test from 'node:test';
import assert from 'node:assert/strict';
import { createDesignWorkspace, createDesignLibrary, SAVED_DESIGN_SOFT_LIMIT } from '../storefront/design-workspace.js';
import { createPhotoDraftLibrary, PHOTO_DRAFT_LIMIT } from '../storefront/photo-drafts.js';
import { myDesignsPage, normalizeDesigns, filterDesigns, DESIGNS_PAGE_SIZE } from '../storefront/v35-designs.js';

function memoryStorage() {
  const map = new Map();
  return {
    async read(key) { return map.has(key) ? structuredClone(map.get(key)) : undefined; },
    async write(key, val) { map.set(key, structuredClone(val)); },
    async update(key, fn, initial) {
      const cur = map.has(key) ? structuredClone(map.get(key)) : structuredClone(initial);
      const next = fn(cur);
      map.set(key, structuredClone(next));
      return next;
    },
  };
}

test('photoDraftLibrary keeps up to PHOTO_DRAFT_LIMIT newest snapshots and supports removeMany/clear', async () => {
  const ws = createDesignWorkspace({ authenticated: false }, memoryStorage());
  let tick = 100;
  let seq = 0;
  const lib = createPhotoDraftLibrary(ws, { now: () => ++tick, id: () => `draft-${++seq}` });
  assert.equal(PHOTO_DRAFT_LIMIT, 15);

  for (let i = 1; i <= 18; i++) {
    await lib.save({ source: 'photo', photo: `data:image/png;base64,AAA${i}`, model: `iPhone ${i}` });
  }
  const rows = await lib.list();
  assert.equal(rows.length, 15);
  assert.equal(rows[0].snapshot.model, 'iPhone 18');
  assert.equal(rows[14].snapshot.model, 'iPhone 4');

  await lib.removeMany([rows[0].id, rows[1].id]);
  assert.equal((await lib.list()).length, 13);

  await lib.clear();
  assert.equal((await lib.list()).length, 0);
});

test('saved design library preserves designs without hard truncation and supports bulk removeMany', async () => {
  const ws = createDesignWorkspace({ authenticated: true, customer: { id: 7 } }, memoryStorage());
  let tick = 10;
  const lib = createDesignLibrary(ws, { validate: pass => ({ ...pass }), now: () => ++tick });
  assert.equal(SAVED_DESIGN_SOFT_LIMIT, 50);

  for (let i = 1; i <= 52; i++) {
    await lib.save({ code: `c-${i}`, source: 'collection', designId: 'bloom', model: `Model ${i}` });
  }
  const rows = await lib.list();
  assert.equal(rows.length, 52);

  await lib.removeMany(['c-1', 'c-2', 'c-3']);
  assert.equal((await lib.list()).length, 49);
});

test('myDesignsPage supports pagination (12 per page), filter/search, bulk selection, and soft capacity warning', () => {
  const rows = Array.from({ length: 50 }, (_, i) => ({
    id: `s-${i + 1}`,
    updatedAt: 1000 + i,
    pass: {
      model: i % 2 === 0 ? 'iPhone 16 Pro' : 'Samsung S24',
      title: i % 3 === 0 ? 'Lavender Dream' : `Custom Case ${i + 1}`,
      aiStyle: i % 3 === 0 ? 'anime' : '',
    },
  }));
  const photoDrafts = Array.from({ length: 15 }, (_, i) => ({
    id: `d-${i + 1}`,
    updatedAt: 500 + i,
    snapshot: { source: 'photo', photo: 'data:image/png;base64,AAAA', model: 'iPhone 16', designName: `Auto ${i + 1}` },
  }));

  const html = myDesignsPage({ rows, photoDrafts, visibleCount: DESIGNS_PAGE_SIZE });
  assert.equal(DESIGNS_PAGE_SIZE, 12);
  assert.match(html, /65 designs/);
  assert.match(html, /Showing 12 of 65 designs/);
  assert.match(html, /data-action="show-more-designs"/);
  assert.match(html, /data-action="clear-auto-drafts"/);
  assert.match(html, /Browser storage has 50 manually saved designs/);

  const allNormalized = normalizeDesigns({ rows, photoDrafts });
  const aiFiltered = filterDesigns(allNormalized, { filter: 'ai', query: 'lavender' });
  assert.ok(aiFiltered.length > 0 && aiFiltered.every(item => item.isAI));

  const autoFiltered = filterDesigns(allNormalized, { filter: 'auto' });
  assert.equal(autoFiltered.length, 15);

  const bulkHtml = myDesignsPage({
    rows: rows.slice(0, 4),
    photoDrafts: photoDrafts.slice(0, 2),
    selectMode: true,
    selectedIds: ['design:s-1', 'photo-draft:d-1'],
  });
  assert.match(bulkHtml, /data-action="delete-selected-designs"/);
  assert.match(bulkHtml, /<strong>2<\/strong> selected/);
  assert.match(bulkHtml, /is-selected/);
});
