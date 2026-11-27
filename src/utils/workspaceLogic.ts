import type {
  ReviewQuestion,
  WorkspaceData,
  WorkspaceLayout,
  WorkspaceTab,
  WorkspaceTabKind,
} from '../types/workspace';

export interface HistoryStack<T> {
  past: T[];
  present: T;
  future: T[];
}

export const MAX_HISTORY_DEPTH = 40;

export function createHistory<T>(initial: T): HistoryStack<T> {
  return {
    past: [],
    present: initial,
    future: [],
  };
}

export function pushHistory<T>(stack: HistoryStack<T>, nextPresent: T): HistoryStack<T> {
  if (Object.is(stack.present, nextPresent)) {
    return stack;
  }
  const nextPast = [...stack.past, stack.present].slice(-MAX_HISTORY_DEPTH);
  return {
    past: nextPast,
    present: nextPresent,
    future: [],
  };
}

export function undoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.past.length === 0) {
    return stack;
  }
  const previous = stack.past[stack.past.length - 1];
  const nextPast = stack.past.slice(0, -1);
  return {
    past: nextPast,
    present: previous,
    future: [stack.present, ...stack.future],
  };
}

export function redoHistory<T>(stack: HistoryStack<T>): HistoryStack<T> {
  if (stack.future.length === 0) {
    return stack;
  }
  const next = stack.future[0];
  const nextFuture = stack.future.slice(1);
  return {
    past: [...stack.past, stack.present].slice(-MAX_HISTORY_DEPTH),
    present: next,
    future: nextFuture,
  };
}

export interface SearchResultItem {
  id: string;
  kind: WorkspaceTabKind;
  entityId: string;
  title: string;
  subtitle: string;
  score: number;
}

export function searchWorkspaceItems(data: WorkspaceData, rawQuery: string): SearchResultItem[] {
  const query = rawQuery.trim().toLowerCase();
  const candidates: Array<Omit<SearchResultItem, 'score'> & {keywords: string}> = [
    ...data.conceptMaps.map((m) => ({
      id: `concept-map:${m.id}`,
      kind: 'concept-map' as const,
      entityId: m.id,
      title: m.title,
      subtitle: `Concept Map · ${m.nodes.length} nodes`,
      keywords: `${m.title} ${m.description} ${m.nodes.map((n) => n.label).join(' ')}`.toLowerCase(),
    })),
    ...(data.researchMaps ?? []).map((rm) => ({
      id: `research-map:${rm.id}`,
      kind: 'research-map' as const,
      entityId: rm.id,
      title: rm.title,
      subtitle: `Research Map · ${rm.nodes.length} stages`,
      keywords: `${rm.title} ${rm.objective} ${rm.nodes.map((n) => `${n.title} ${n.stage}`).join(' ')}`.toLowerCase(),
    })),
    ...data.concepts.map((c) => ({
      id: `concept:${c.id}`,
      kind: 'concept' as const,
      entityId: c.id,
      title: c.title,
      subtitle: `${c.type} · ${c.domain}`,
      keywords: `${c.title} ${c.type} ${c.domain} ${c.description}`.toLowerCase(),
    })),
    ...data.derivations.map((d) => ({
      id: `derivation:${d.id}`,
      kind: 'derivation' as const,
      entityId: d.id,
      title: d.title,
      subtitle: `Derivation · ${d.steps.length} steps`,
      keywords: `${d.title} ${d.domain} ${d.summary}`.toLowerCase(),
    })),
    ...data.equations.map((e) => ({
      id: `equation:${e.id}`,
      kind: 'equation' as const,
      entityId: e.id,
      title: `${e.label} ${e.title}`,
      subtitle: `Equation · ${e.symbols.length} symbols`,
      keywords: `${e.title} ${e.label} ${e.latex}`.toLowerCase(),
    })),
    ...data.typedNotebooks.map((n) => ({
      id: `typed-notebook:${n.id}`,
      kind: 'typed-notebook' as const,
      entityId: n.id,
      title: n.title,
      subtitle: `Typed Notebook · ${n.folder}`,
      keywords: `${n.title} ${n.folder} ${n.content}`.toLowerCase(),
    })),
    ...data.handwrittenNotebooks.map((h) => ({
      id: `handwritten-notebook:${h.id}`,
      kind: 'handwritten-notebook' as const,
      entityId: h.id,
      title: h.title,
      subtitle: `Handwritten Notebook · ${h.pages.length} pages`,
      keywords: `${h.title} ${h.paperPattern}`.toLowerCase(),
    })),
    ...data.pdfs.map((p) => ({
      id: `pdf:${p.id}`,
      kind: 'pdf' as const,
      entityId: p.id,
      title: p.title,
      subtitle: `PDF · ${p.authors} (${p.year})`,
      keywords: `${p.title} ${p.authors} ${p.venue} ${p.arxivId ?? ''} ${p.abstract}`.toLowerCase(),
    })),
    ...data.references.map((r) => ({
      id: `reference:${r.id}`,
      kind: 'reference' as const,
      entityId: r.id,
      title: r.title,
      subtitle: `Reference · ${r.citeKey}`,
      keywords: `${r.title} ${r.authors} ${r.citeKey} ${r.arxivId ?? ''} ${r.tags.join(' ')}`.toLowerCase(),
    })),
  ];

  if (!query) {
    return candidates.slice(0, 12).map((c) => ({
      id: c.id,
      kind: c.kind,
      entityId: c.entityId,
      title: c.title,
      subtitle: c.subtitle,
      score: 1,
    }));
  }

  const scored: SearchResultItem[] = [];
  for (const item of candidates) {
    const titleLower = item.title.toLowerCase();
    let score = 0;
    if (titleLower === query) score += 100;
    else if (titleLower.startsWith(query)) score += 70;
    else if (titleLower.includes(query)) score += 45;
    else if (item.keywords.includes(query)) score += 20;

    if (score > 0) {
      scored.push({
        id: item.id,
        kind: item.kind,
        entityId: item.entityId,
        title: item.title,
        subtitle: item.subtitle,
        score,
      });
    }
  }

  return scored.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export function scheduleReviewCard(
  card: ReviewQuestion,
  rating: ReviewRating,
  nowDate: Date = new Date()
): ReviewQuestion {
  let {easeFactor, intervalDays, repetitions} = card;

  if (rating === 'again') {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else if (rating === 'hard') {
    repetitions = Math.max(1, repetitions);
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    easeFactor = Math.max(1.3, Number((easeFactor - 0.14).toFixed(2)));
  } else if (rating === 'good') {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  } else if (rating === 'easy') {
    if (repetitions === 0) intervalDays = 4;
    else intervalDays = Math.round(intervalDays * easeFactor * 1.3);
    repetitions += 1;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
  }

  const dueDate = new Date(nowDate.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    ...card,
    easeFactor,
    intervalDays,
    repetitions,
    lastReviewedAt: nowDate.toISOString(),
    dueAt: dueDate.toISOString(),
  };
}

export function openTabInLayout(
  layout: WorkspaceLayout,
  tab: WorkspaceTab,
  targetPane?: 'primary' | 'secondary'
): WorkspaceLayout {
  const existing = layout.tabs.find(
    (t) => t.kind === tab.kind && t.entityId === tab.entityId
  );
  const resolvedTab = existing ?? tab;
  const nextTabs = existing ? layout.tabs : [...layout.tabs, resolvedTab];
  const pane = targetPane ?? layout.activePane;

  if (layout.splitMode !== 'none' && pane === 'secondary') {
    return {
      ...layout,
      tabs: nextTabs,
      secondaryTabId: resolvedTab.id,
      activePane: 'secondary',
    };
  }

  return {
    ...layout,
    tabs: nextTabs,
    activeTabId: resolvedTab.id,
    activePane: 'primary',
  };
}

export function closeTabInLayout(layout: WorkspaceLayout, tabId: string): WorkspaceLayout {
  const idx = layout.tabs.findIndex((t) => t.id === tabId);
  if (idx === -1) return layout;

  const nextTabs = layout.tabs.filter((t) => t.id !== tabId);
  let nextActive = layout.activeTabId;
  let nextSecondary = layout.secondaryTabId;

  if (nextActive === tabId) {
    const fallback = nextTabs[Math.max(0, idx - 1)] ?? nextTabs[0];
    nextActive = fallback ? fallback.id : '';
  }

  if (nextSecondary === tabId) {
    const fallback = nextTabs.find((t) => t.id !== nextActive) ?? nextTabs[0] ?? null;
    nextSecondary = fallback ? fallback.id : null;
  }

  return {
    ...layout,
    tabs: nextTabs,
    activeTabId: nextActive,
    secondaryTabId: nextSecondary,
  };
}

export function toggleSplitModeInLayout(
  layout: WorkspaceLayout,
  mode: 'none' | 'vertical' | 'horizontal'
): WorkspaceLayout {
  if (mode === 'none') {
    return {
      ...layout,
      splitMode: 'none',
      activePane: 'primary',
    };
  }

  let secondary = layout.secondaryTabId;
  if (!secondary || !layout.tabs.some((t) => t.id === secondary)) {
    const alternate = layout.tabs.find((t) => t.id !== layout.activeTabId) ?? layout.tabs[0] ?? null;
    secondary = alternate ? alternate.id : null;
  }

  return {
    ...layout,
    splitMode: mode,
    secondaryTabId: secondary,
  };
}

export type MathSegment =
  | {type: 'text'; value: string}
  | {type: 'inline-math'; value: string}
  | {type: 'block-math'; value: string};

export function parseTextWithMath(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  let cursor = 0;
  const len = input.length;

  const pushText = (text: string) => {
    if (!text) return;
    const prev = segments[segments.length - 1];
    if (prev && prev.type === 'text') {
      prev.value += text;
    } else {
      segments.push({type: 'text', value: text});
    }
  };

  while (cursor < len) {
    if (input[cursor] === '\\' && input[cursor + 1] === '$') {
      pushText('$');
      cursor += 2;
      continue;
    }

    if (input[cursor] === '$' && input[cursor + 1] === '$') {
      const end = input.indexOf('$$', cursor + 2);
      if (end !== -1) {
        const expr = input.slice(cursor + 2, end).trim();
        segments.push({type: 'block-math', value: expr});
        cursor = end + 2;
        continue;
      }
    }

    if (input[cursor] === '$') {
      let end = cursor + 1;
      let found = -1;
      while (end < len) {
        if (input[end] === '\\' && input[end + 1] === '$') {
          end += 2;
          continue;
        }
        if (input[end] === '\n') {
          break;
        }
        if (input[end] === '$') {
          found = end;
          break;
        }
        end += 1;
      }
      if (found !== -1 && found > cursor + 1) {
        const expr = input.slice(cursor + 1, found).trim();
        segments.push({type: 'inline-math', value: expr});
        cursor = found + 1;
        continue;
      }
    }

    pushText(input[cursor]);
    cursor += 1;
  }

  return segments;
}

export function buildBibtexEntry(ref: {
  citeKey: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  arxivId?: string;
  doi?: string;
}): string {
  const lines = [
    `@article{${ref.citeKey},`,
    `  author  = {${ref.authors}},`,
    `  title   = {${ref.title}},`,
    `  journal = {${ref.venue}},`,
    `  year    = {${ref.year}},`,
  ];
  if (ref.doi) lines.push(`  doi     = {${ref.doi}},`);
  if (ref.arxivId) lines.push(`  eprint  = {${ref.arxivId}},`);
  lines.push('}');
  return lines.join('\n');
}
