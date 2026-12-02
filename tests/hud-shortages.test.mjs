import assert from 'node:assert/strict';
import test from 'node:test';
import { defaultData, defaultSettings, normalize } from '#lib/defaults.ts';
import { hudShortageDisplay } from '#lib/hud-shortages.ts';
import { parseWorkerRows } from '#lib/ocr.ts';
import { READING_TTL } from '#lib/overlay-status.ts';
import { moveTask, taskRule } from '#lib/subtasks.ts';

const geometry = { x: -1920, y: -40, width: 1920, height: 1080, dpi: 144, monitor: 'left' };
const workers = { x: -1746, y: 828, width: 48, height: 208 };
const sample = (rows, capturedAt = 1000) => ({
  counts: parseWorkerRows(rows.slice(0, 4)), workers, geometry, capturedAt
});
const goldTarget = { kind: 'resources', minimum: { gold: 5 } };
const display = (reading, rule = goldTarget, now = 1100, enabled = true) =>
  hudShortageDisplay(reading, rule, now, enabled, 'en');

test('HUD shortages are opt-in for new and existing data', () => {
  assert.equal(defaultSettings().showHudShortages, false);
  const saved = defaultData('en');
  delete saved.settings.showHudShortages;
  assert.equal(normalize(saved).settings.showHudShortages, false);
  saved.settings.showHudShortages = true;
  assert.equal(normalize(saved).settings.showHudShortages, true);
  saved.settings.showHudShortages = 'false';
  assert.equal(normalize(saved).settings.showHudShortages, false);
});

test('a valid live reading shows only positive gaps from the stated resource minimum', () => {
  for (const [gold, needed] of [['3', 2], ['4', 1], ['5', 0], ['6', 0]]) {
    const result = display(sample(['2', '0', gold, '0', '4']));
    assert.deepEqual(result?.cues ?? [], needed ? [{ resource: 'gold', needed }] : []);
  }
  const result = display(sample(['2', '0', '3', '0', '4']), { kind: 'resources', minimum: { gold: 5, food: 6 } });
  assert.deepEqual(result.cues, [{ resource: 'food', needed: 4 }, { resource: 'gold', needed: 2 }]);
  assert.deepEqual(display(sample(['2', '0', '3', '0', ''])).cues, [{ resource: 'gold', needed: 2 }]);
});

test('manual and automatic movement use the newly active task and never borrow a parent minimum', () => {
  const start = { id: 'first', action: '', note: '', villagers: { food: 4, wood: 0, gold: 5, stone: 0 }, advance: goldTarget };
  const build = { steps: [{ ...start, subtasks: [
    { advance: goldTarget },
    { advance: { kind: 'resources', minimum: { wood: 4 } } },
    { advance: { kind: 'manual' } }
  ] }, { ...start, id: 'second', advance: { kind: 'total', count: 17 } }] };
  const reading = sample(['4', '1', '3', '0', '0']);
  let cursor = { step: 0, task: 0 };
  for (const cues of [[{ resource: 'gold', needed: 2 }], [{ resource: 'wood', needed: 3 }], [], []]) {
    const rule = taskRule(build.steps[cursor.step], cursor.task, build.steps[cursor.step - 1]);
    assert.deepEqual(display(reading, rule)?.cues ?? [], cues);
    cursor = moveTask(build, cursor, 1);
  }
  assert.equal(display(reading, { kind: 'transfer', from: 'food', to: 'gold', count: 3 }), null);
});

test('disabled, missing, invalid and expired OCR readings clear hints until a new reading', () => {
  const reading = sample(['2', '0', '3', '0', '4']);
  assert.ok(display(reading));
  assert.equal(display(reading, goldTarget, 1100, false), null);
  assert.equal(display(null), null);
  assert.equal(display(sample(['2', '0', '', '0', '4'])), null);
  assert.equal(display(reading, goldTarget, 999), null);
  assert.equal(display(reading, goldTarget, 1000 + READING_TTL), null);
  assert.ok(display({ ...reading, capturedAt: 5600 }, goldTarget, 5700));
});

test('bounds track physical HUD geometry without covering game counts or the guide', () => {
  const reading = sample(['2', '0', '3', '0', '4']);
  const { bounds } = display(reading);
  assert.equal(bounds.x - (workers.x + workers.width), 27);
  assert.equal(bounds.y, workers.y);
  assert.equal(bounds.height, workers.height);
  assert.ok(bounds.x + bounds.width <= geometry.x + geometry.width);
  assert.equal(display({ ...reading, workers: { ...workers, x: 1 } }), null);
  assert.equal(display({ ...reading, guide: bounds }), null);
});
