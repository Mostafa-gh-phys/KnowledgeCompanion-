import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBibtexEntry,
  closeTabInLayout,
  createHistory,
  openTabInLayout,
  parseTextWithMath,
  pushHistory,
  redoHistory,
  scheduleReviewCard,
  searchWorkspaceItems,
  toggleSplitModeInLayout,
  undoHistory,
} from './workspaceLogic';
import {SEED_LAYOUT, SEED_WORKSPACE_DATA} from '../data/seedWorkspace';

test('undo/redo history preserves states and clears redo stack on new push', () => {
  const h0 = createHistory({count: 1});
  const h1 = pushHistory(h0, {count: 2});
  const h2 = pushHistory(h1, {count: 3});

  assert.equal(h2.present.count, 3);
  assert.equal(h2.past.length, 2);

  const undone = undoHistory(h2);
  assert.equal(undone.present.count, 2);
  assert.equal(undone.future.length, 1);

  const redone = redoHistory(undone);
  assert.equal(redone.present.count, 3);
  assert.equal(redone.future.length, 0);

  const branched = pushHistory(undone, {count: 99});
  assert.equal(branched.present.count, 99);
  assert.equal(branched.future.length, 0);
});

test('searchWorkspaceItems ranks exact and partial matches across entity kinds', () => {
  const results = searchWorkspaceItems(SEED_WORKSPACE_DATA, 'Gutzwiller');
  assert.ok(results.length >= 3);
  assert.ok(results.some((r) => r.kind === 'derivation' && r.title === 'Gutzwiller Derivation'));
  assert.ok(results.some((r) => r.kind === 'concept' && r.title === 'Gutzwiller Trace Formula'));
  assert.ok(results.some((r) => r.kind === 'equation' && r.title.includes('Gutzwiller')));
});

test('scheduleReviewCard updates interval and ease factor per SM-2 ratings', () => {
  const baseCard = SEED_WORKSPACE_DATA.concepts[0].reviewQuestions[0];
  const now = new Date('2026-11-26T12:00:00.000Z');

  const good1 = scheduleReviewCard(baseCard, 'good', now);
  assert.equal(good1.repetitions, 1);
  assert.equal(good1.intervalDays, 1);

  const good2 = scheduleReviewCard(good1, 'good', now);
  assert.equal(good2.repetitions, 2);
  assert.equal(good2.intervalDays, 6);

  const again = scheduleReviewCard(good2, 'again', now);
  assert.equal(again.repetitions, 0);
  assert.equal(again.intervalDays, 1);
  assert.ok(again.easeFactor < good2.easeFactor);
});

test('tab and split-view layout helpers manage primary/secondary panes cleanly', () => {
  const split = toggleSplitModeInLayout(SEED_LAYOUT, 'vertical');
  assert.equal(split.splitMode, 'vertical');
  assert.ok(split.secondaryTabId !== null);

  const opened = openTabInLayout(
    split,
    {
      id: 'tab-concept-bgs',
      kind: 'concept',
      entityId: 'concept-bgs',
      title: 'BGS Conjecture',
    },
    'secondary'
  );
  assert.equal(opened.secondaryTabId, 'tab-concept-bgs');
  assert.equal(opened.activePane, 'secondary');

  const closed = closeTabInLayout(opened, 'tab-concept-bgs');
  assert.ok(!closed.tabs.some((t) => t.id === 'tab-concept-bgs'));
  assert.ok(closed.secondaryTabId !== 'tab-concept-bgs');
});

test('parseTextWithMath separates prose, inline math, block math, and escaped dollars', () => {
  const segments = parseTextWithMath('Price is \\$5 and $E = mc^2$ gives\n$$S = \\int L\\,dt$$');
  assert.deepEqual(segments, [
    {type: 'text', value: 'Price is $5 and '},
    {type: 'inline-math', value: 'E = mc^2'},
    {type: 'text', value: ' gives\n'},
    {type: 'block-math', value: 'S = \\int L\\,dt'},
  ]);
});

test('buildBibtexEntry formats standard BibTeX citation', () => {
  const bib = buildBibtexEntry(SEED_WORKSPACE_DATA.references[0]);
  assert.ok(bib.startsWith('@article{Gutzwiller1971,'));
  assert.ok(bib.includes('doi     = {10.1063/1.1665596}'));
});
