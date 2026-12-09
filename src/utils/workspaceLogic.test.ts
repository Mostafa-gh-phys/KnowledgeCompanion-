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

import {
  decodeUtf8Base64,
  encodeUtf8Base64,
  extractConceptMentions,
  generateConceptMapFromNotebook,
  getPaperDimensions,
  parseBibtexEntries,
  parseRisEntries,
  parseZoteroApiItems,
} from './importParsers';

test('extractConceptMentions and generateConceptMapFromNotebook detect headings and build diagram', () => {
  const nb = SEED_WORKSPACE_DATA.typedNotebooks[0];
  const {matchedConceptIds, detectedLabels} = extractConceptMentions(
    nb.content + '\n\n[[Spectral Form Factor]]',
    SEED_WORKSPACE_DATA.concepts
  );
  assert.ok(matchedConceptIds.includes('concept-gutzwiller-formula'));
  assert.ok(detectedLabels.includes('Spectral Form Factor'));

  const generated = generateConceptMapFromNotebook(
    nb,
    SEED_WORKSPACE_DATA.concepts,
    SEED_WORKSPACE_DATA.equations
  );
  assert.equal(generated.title, 'Mathematical Notes Map');
  assert.ok(generated.nodes.length >= 4);
  assert.ok(generated.edges.length >= 3);
});

test('parseBibtexEntries and parseRisEntries parse multi-entry scientific citations', () => {
  const bib = `@article{Berry1985,
  author = {Michael V. Berry},
  title = {Semiclassical theory of spectral rigidity},
  journal = {Proc. R. Soc. Lond. A},
  year = {1985},
  doi = {10.1098/rspa.1985.0078}
}`;
  const bibRefs = parseBibtexEntries(bib);
  assert.equal(bibRefs.length, 1);
  assert.equal(bibRefs[0].citeKey, 'Berry1985');
  assert.equal(bibRefs[0].year, 1985);

  const ris = `TY  - JOUR
TI  - Periodic Orbits in Billiards
AU  - Sinai, Yakov
JO  - Russian Math Surveys
PY  - 1970
DO  - 10.1070/rm1970
ER  -`;
  const risRefs = parseRisEntries(ris);
  assert.equal(risRefs.length, 1);
  assert.equal(risRefs[0].citeKey, 'Sinai1970');
});

test('parseZoteroApiItems handles Zotero Web API items and ignores attachments', () => {
  const refs = parseZoteroApiItems([
    {key: 'ATT1', data: {key: 'ATT1', itemType: 'attachment', title: 'PDF'}},
    {
      key: 'ABC123',
      data: {
        key: 'ABC123',
        itemType: 'journalArticle',
        title: 'Berry Phase and Chern Numbers',
        creators: [{firstName: 'David', lastName: 'Thouless'}],
        date: '1982-08-09',
        publicationTitle: 'Physical Review Letters',
        DOI: '10.1103/PhysRevLett.49.405',
      },
    },
  ]);
  assert.equal(refs.length, 1);
  assert.equal(refs[0].citeKey, 'Thouless1982');
  assert.equal(refs[0].zoteroKey, 'ABC123');
});

test('UTF-8 Base64 roundtrip and Xournal++ paper dimensions work properly', () => {
  const sample = 'Quantum Chaos · ħ → 0 · Schrödinger ψ(x)';
  assert.equal(decodeUtf8Base64(encodeUtf8Base64(sample)), sample);

  const wide = getPaperDimensions('canvas-wide');
  assert.equal(wide.width, 1600);
  assert.equal(wide.height, 1200);
});

import {
  applyLatexSnippet,
  extractLatexTrigger,
  filterLatexSnippets,
  tryAutoPairLatexDelimiter,
} from './latexAutocomplete';

test('LaTeX autocomplete extracts triggers, ranks matches, inserts snippets with cursor inside braces, and pairs braces', () => {
  const text = 'd(E) = \\fr';
  const trig = extractLatexTrigger(text, text.length);
  assert.deepEqual(trig, {query: '\\fr', startIndex: 7});

  // Escaped backslash should not trigger command autocomplete
  assert.equal(extractLatexTrigger('\\\\', 2), null);

  const matches = filterLatexSnippets('\\fr');
  assert.ok(matches.length > 0);
  assert.equal(matches[0].command, '\\frac');

  const applied = applyLatexSnippet(text, trig!.startIndex, text.length, matches[0]);
  assert.equal(applied.nextValue, 'd(E) = \\frac{}{}');
  // Cursor lands right inside first numerator brace: "d(E) = \frac{" -> length 13
  assert.equal(applied.nextCursorPos, 13);

  const paired = tryAutoPairLatexDelimiter('{', 'x_', 2, 2);
  assert.deepEqual(paired, {nextValue: 'x_{}', nextCursorPos: 3});
});

import {isSafeMarkdownUrl, parseMarkdownWithMath} from './markdownMath';
import {convertLatexToMarkdown, parseLatexDocument} from './latexDocumentParser';
import {extractMarkdownTrigger, filterMarkdownSnippets} from './markdownAutocomplete';

test('GFM Markdown parser supports tables with inline math, code fences, task lists, and safe URLs', () => {
  const md = [
    '| Symbol | Value |',
    '| :--- | ---: |',
    '| $\\hbar_0$ | $a_1 * b_2$ |',
    '',
    '```bash',
    'echo $HOME',
    '```',
    '',
    '- [x] Done task',
    '- [ ] Open task',
  ].join('\n');

  const {tokens, mathMap} = parseMarkdownWithMath(md);
  const tableTok = tokens.find((t) => t.type === 'table');
  assert.ok(tableTok && tableTok.type === 'table');
  assert.equal(tableTok.header.length, 2);
  assert.equal(tableTok.rows.length, 1);
  // Underscores and asterisks inside math must be preserved cleanly in mathMap
  const entries = Array.from(mathMap.values());
  assert.ok(entries.some((e) => e.latex === '\\hbar_0'));
  assert.ok(entries.some((e) => e.latex === 'a_1 * b_2'));
  // $HOME inside code fence must NOT be captured as math
  assert.ok(!entries.some((e) => e.latex.includes('HOME')));

  const listTok = tokens.find((t) => t.type === 'list');
  assert.ok(listTok && listTok.type === 'list');
  assert.equal(listTok.items[0].task, true);
  assert.equal(listTok.items[0].checked, true);
  assert.equal(listTok.items[1].checked, false);

  assert.equal(isSafeMarkdownUrl('https://arxiv.org/abs/2401.00001'), true);
  assert.equal(isSafeMarkdownUrl('javascript:alert(1)'), false);
});

test('LaTeX document parser and convertLatexToMarkdown expand macros and convert sections, equations, and tabular tables', () => {
  const tex = `
% Comment ignored
\\newcommand{\\Tr}{\\operatorname{Tr}}
\\title{Semiclassical Trace}
\\maketitle
\\section{Introduction}
We compute \\textbf{bold} and $\\Tr(\\hat{U})$:
\\begin{equation}
  d(E) = -\\frac{1}{\\pi} \\Im \\Tr G^+(E)
\\end{equation}
\\begin{tabular}{|l|r|}
  \\hline
  Symbol & Units \\\\
  \\hline
  $T_p$ & s \\\\
  \\hline
\\end{tabular}
`;

  const doc = parseLatexDocument(tex);
  assert.equal(doc.macrosCount, 1);
  assert.ok(doc.blocks.some((b) => b.type === 'titleblock' && b.title === 'Semiclassical Trace'));
  const sec = doc.blocks.find((b) => b.type === 'heading');
  assert.ok(sec && sec.type === 'heading' && sec.numberLabel === '1');
  const eq = doc.blocks.find((b) => b.type === 'display-math');
  assert.ok(eq && eq.type === 'display-math' && eq.latex.includes('\\operatorname{Tr}'));
  const tab = doc.blocks.find((b) => b.type === 'tabular');
  assert.ok(tab && tab.type === 'tabular' && tab.rows.length === 2);

  const converted = convertLatexToMarkdown(tex);
  assert.equal(converted.title, 'Semiclassical Trace');
  assert.equal(converted.macrosExpanded, 1);
  assert.equal(converted.equationCount, 1);
  assert.equal(converted.tableCount, 1);
  assert.ok(converted.markdown.includes('# Semiclassical Trace'));
  assert.ok(converted.markdown.includes('**bold**'));
  assert.ok(converted.markdown.includes('$$'));
  assert.ok(converted.markdown.includes('| Symbol | Units |'));
});

import {renderLatexToSvg} from './mathjaxRenderer';
import {
  computeTexDocumentStats,
  extractCustomMacrosAsSnippets,
  tokenizeLatexLine,
} from './latexAutocomplete';

test('MathJax 3 renders display, inline, and physics-package LaTeX expressions to SVG without errors', () => {
  const resDisplay = renderLatexToSvg('\\frac{1}{\\pi \\hbar} \\sum_p T_p', true);
  assert.equal(resDisplay.hasError, false);
  assert.ok(resDisplay.html.includes('<mjx-container'));
  assert.ok(resDisplay.html.includes('jax="SVG"'));
  assert.ok(resDisplay.html.includes('display="true"'));

  const resPhysics = renderLatexToSvg('\\dv{f}{x} + \\ket{\\psi}', false);
  assert.equal(resPhysics.hasError, false);
  assert.ok(resPhysics.html.includes('<svg'));
});

test('TeXcellent editor utilities extract custom macros, match environments, compute stats, and tokenize syntax', () => {
  const src = [
    '\\newcommand{\\Tr}{\\operatorname{Tr}}',
    '\\section{Action Sum}',
    '$$\\Tr K(T)$$',
    '% trace comment',
  ].join('\n');

  const macros = extractCustomMacrosAsSnippets(src);
  assert.equal(macros.length, 1);
  assert.equal(macros[0].command, '\\Tr');

  const envTrig = extractLatexTrigger('\\begin{eq', 9);
  assert.deepEqual(envTrig, {query: '\\begin{eq', startIndex: 0});
  const envMatches = filterLatexSnippets(envTrig!.query, 5, macros);
  assert.equal(envMatches[0].command, '\\begin{equation}');

  const stats = computeTexDocumentStats(src);
  assert.equal(stats.lines, 4);
  assert.equal(stats.macros, 1);
  assert.equal(stats.equations, 1);
  assert.equal(stats.headings.length, 1);
  assert.equal(stats.headings[0].title, 'Action Sum');

  const lineTokens = tokenizeLatexLine('\\begin{equation} $x$ % note');
  assert.ok(lineTokens.some((t) => t.type === 'env' && t.text === '\\begin{equation}'));
  assert.ok(lineTokens.some((t) => t.type === 'math' && t.text === '$'));
  assert.ok(lineTokens.some((t) => t.type === 'comment' && t.text === '% note'));
});

test('Markdown autocomplete detects slash commands, line prefixes, and Concept WikiLinks cleanly', () => {
  // Slash command trigger
  const slashTrig = extractMarkdownTrigger('Summary:\n/tab', 13);
  assert.deepEqual(slashTrig, {mode: 'slash', query: '/tab', startIndex: 9});
  const slashMatches = filterMarkdownSnippets(slashTrig!, 5);
  assert.equal(slashMatches[0].command, '/table');

  // Avoid false slash triggers inside URLs
  assert.equal(extractMarkdownTrigger('https://arxiv.org/abs', 21), null);

  // Line-start prefix trigger for task checklist
  const taskTrig = extractMarkdownTrigger('- [', 3);
  assert.deepEqual(taskTrig, {mode: 'line-prefix', query: '- [', startIndex: 0});
  const taskMatches = filterMarkdownSnippets(taskTrig!, 5);
  assert.ok(taskMatches.some((m) => m.insert.includes('- [ ]')));

  // WikiLink concept autocomplete
  const wikiTrig = extractMarkdownTrigger('See [[Gutz', 10);
  assert.deepEqual(wikiTrig, {mode: 'wikilink', query: 'Gutz', startIndex: 4});
  const wikiMatches = filterMarkdownSnippets(wikiTrig!, 5, [
    'Quantum Chaos',
    'Gutzwiller Trace Formula',
  ]);
  assert.equal(wikiMatches[0].command, '[[Gutzwiller Trace Formula]]');
});


