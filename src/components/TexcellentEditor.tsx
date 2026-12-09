import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Bold,
  CheckSquare,
  ChevronDown,
  Code2,
  Hash,
  HelpCircle,
  Italic,
  Link2,
  ListTree,
  Quote,
  Replace,
  Search,
  Sigma,
  Table2,
  X,
} from 'lucide-react';
import {
  LATEX_SNIPPETS,
  applyLatexSnippet,
  computeTexDocumentStats,
  extractCustomMacrosAsSnippets,
  extractLatexTrigger,
  filterLatexSnippets,
  tokenizeLatexLine,
  tryAutoPairLatexDelimiter,
  type LatexSnippet,
  type LatexSnippetCategory,
} from '../utils/latexAutocomplete';
import {
  MARKDOWN_HELP_GROUPS,
  MARKDOWN_SNIPPETS,
  extractMarkdownTrigger,
  filterMarkdownSnippets,
  type MarkdownSuggestionItem,
} from '../utils/markdownAutocomplete';
import {MathJaxMath} from './MathRenderer';

interface TexcellentEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  fontSize?: number;
  showLineNumbers?: boolean;
  onToggleLineNumbers?: () => void;
  strictMode?: boolean;
  conceptTitles?: string[];
  ariaLabel?: string;
}

type PaletteTab = LatexSnippetCategory | 'Markdown';

const PALETTE_TABS: PaletteTab[] = [
  'Markdown',
  'Greek',
  'Calculus',
  'Quantum',
  'Operators',
  'Structure',
  'Environments',
];

type UnifiedSuggestion =
  | {kind: 'latex'; key: string; snippet: LatexSnippet}
  | {kind: 'markdown'; key: string; item: MarkdownSuggestionItem};

export const TexcellentEditor: React.FC<TexcellentEditorProps> = ({
  value,
  onChange,
  fontSize = 14,
  showLineNumbers = true,
  onToggleLineNumbers,
  strictMode = false,
  conceptTitles = [],
  ariaLabel = 'Markdown and MathJax source editor',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);

  const [cursorPos, setCursorPos] = useState<number>(0);
  const [isFocused, setIsFocused] = useState<boolean>(false);
  const [dismissedAtTrigger, setDismissedAtTrigger] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  // Editor panels & toggles
  const [paletteOpen, setPaletteOpen] = useState<boolean>(false);
  const [paletteTab, setPaletteTab] = useState<PaletteTab>('Markdown');
  const [helpOpen, setHelpOpen] = useState<boolean>(false);
  const [autoPairEnabled, setAutoPairEnabled] = useState<boolean>(true);
  const [syntaxHighlight, setSyntaxHighlight] = useState<boolean>(true);
  const [outlineOpen, setOutlineOpen] = useState<boolean>(false);
  const [findOpen, setFindOpen] = useState<boolean>(false);
  const [findQuery, setFindQuery] = useState<string>('');
  const [replaceQuery, setReplaceQuery] = useState<string>('');

  const customMacroSnippets = useMemo(
    () => extractCustomMacrosAsSnippets(value),
    [value]
  );

  const docStats = useMemo(() => computeTexDocumentStats(value), [value]);

  const latexTrigger = isFocused ? extractLatexTrigger(value, cursorPos) : null;
  const markdownTrigger =
    isFocused && !latexTrigger ? extractMarkdownTrigger(value, cursorPos) : null;

  const triggerKey = latexTrigger
    ? `tex:${latexTrigger.startIndex}:${latexTrigger.query}`
    : markdownTrigger
      ? `md:${markdownTrigger.mode}:${markdownTrigger.startIndex}:${markdownTrigger.query}`
      : null;

  const suggestions: UnifiedSuggestion[] = useMemo(() => {
    if (!triggerKey || triggerKey === dismissedAtTrigger) return [];
    if (latexTrigger) {
      return filterLatexSnippets(latexTrigger.query, 9, customMacroSnippets).map(
        (snippet) => ({
          kind: 'latex',
          key: `tex-${snippet.category}-${snippet.command}`,
          snippet,
        })
      );
    }
    if (markdownTrigger) {
      return filterMarkdownSnippets(markdownTrigger, 9, conceptTitles).map(
        (item, idx) => ({
          kind: 'markdown',
          key: `md-${item.category}-${item.command}-${idx}`,
          item,
        })
      );
    }
    return [];
  }, [triggerKey, dismissedAtTrigger, latexTrigger, markdownTrigger, customMacroSnippets, conceptTitles]);

  const isAutocompleteOpen = suggestions.length > 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [triggerKey]);

  const cursorMetrics = useMemo(() => {
    const safePos = Math.min(cursorPos, value.length);
    const before = value.slice(0, safePos);
    const linesBefore = before.split('\n');
    return {
      line: linesBefore.length,
      col: (linesBefore[linesBefore.length - 1]?.length ?? 0) + 1,
    };
  }, [value, cursorPos]);

  const highlightedLines = useMemo(() => {
    if (!syntaxHighlight) return [];
    return value.split('\n').map((line) => tokenizeLatexLine(line));
  }, [value, syntaxHighlight]);

  const lineCount = useMemo(() => value.split('\n').length, [value]);

  const findMatchCount = useMemo(() => {
    if (!findQuery) return 0;
    const escaped = findQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return (value.match(new RegExp(escaped, 'g')) ?? []).length;
  }, [value, findQuery]);

  const syncScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (preRef.current) {
      preRef.current.scrollTop = ta.scrollTop;
      preRef.current.scrollLeft = ta.scrollLeft;
    }
    if (gutterRef.current) {
      gutterRef.current.scrollTop = ta.scrollTop;
    }
  };

  const setCursorAfterRender = (pos: number) => {
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (el) {
        el.focus();
        el.setSelectionRange(pos, pos);
        setCursorPos(pos);
      }
    });
  };

  const insertTextAtCursor = (snippetTemplate: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? cursorPos;
    const end = el?.selectionEnd ?? start;
    const selected = value.slice(start, end);
    const marker = '|$0|';
    const markerIdx = snippetTemplate.indexOf(marker);
    const clean = markerIdx >= 0 ? snippetTemplate.replace(marker, selected) : snippetTemplate;
    const nextPos =
      markerIdx >= 0 ? start + markerIdx + selected.length : start + clean.length;

    const nextValue = value.slice(0, start) + clean + value.slice(end);
    onChange(nextValue);
    setCursorAfterRender(nextPos);
  };

  const acceptSuggestion = (choice: UnifiedSuggestion) => {
    if (choice.kind === 'latex' && latexTrigger) {
      const {nextValue, nextCursorPos} = applyLatexSnippet(
        value,
        latexTrigger.startIndex,
        cursorPos,
        choice.snippet
      );
      setDismissedAtTrigger(null);
      onChange(nextValue);
      setCursorAfterRender(nextCursorPos);
      return;
    }

    if (choice.kind === 'markdown' && markdownTrigger) {
      const marker = '|$0|';
      const markerIdx = choice.item.insert.indexOf(marker);
      const cleanInsert =
        markerIdx >= 0
          ? choice.item.insert.replace(marker, '')
          : choice.item.insert;
      const nextValue =
        value.slice(0, markdownTrigger.startIndex) +
        cleanInsert +
        value.slice(cursorPos);
      const nextCursorPos =
        markerIdx >= 0
          ? markdownTrigger.startIndex + markerIdx
          : markdownTrigger.startIndex + cleanInsert.length;
      setDismissedAtTrigger(null);
      onChange(nextValue);
      setCursorAfterRender(nextCursorPos);
    }
  };

  const handleFindNext = () => {
    if (!findQuery) return;
    const el = textareaRef.current;
    const from = el?.selectionEnd ?? 0;
    let idx = value.indexOf(findQuery, from);
    if (idx === -1) idx = value.indexOf(findQuery, 0);
    if (idx !== -1 && el) {
      el.focus();
      el.setSelectionRange(idx, idx + findQuery.length);
      setCursorPos(idx + findQuery.length);
    }
  };

  const handleReplaceAll = () => {
    if (!findQuery) return;
    onChange(value.split(findQuery).join(replaceQuery));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const mod = e.metaKey || e.ctrlKey;

    if (mod && e.key.toLowerCase() === 'f') {
      e.preventDefault();
      setFindOpen((o) => !o);
      return;
    }
    if (mod && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      insertTextAtCursor('**|$0|**');
      return;
    }
    if (mod && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      insertTextAtCursor('*|$0|*');
      return;
    }
    if (mod && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      insertTextAtCursor('[|$0|](https://)');
      return;
    }
    if (mod && e.key.toLowerCase() === 'm') {
      e.preventDefault();
      insertTextAtCursor('$|$0|$');
      return;
    }

    if (isAutocompleteOpen) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        const chosen = suggestions[activeIndex] ?? suggestions[0];
        if (chosen) acceptSuggestion(chosen);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissedAtTrigger(triggerKey);
        return;
      }
    }

    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? start;
      const nextValue = value.slice(0, start) + '  ' + value.slice(end);
      onChange(nextValue);
      setCursorAfterRender(start + 2);
      return;
    }

    if (autoPairEnabled && !mod && !e.altKey) {
      const el = textareaRef.current;
      if (!el) return;
      const start = el.selectionStart ?? 0;
      const end = el.selectionEnd ?? start;
      const paired = tryAutoPairLatexDelimiter(e.key, value, start, end);
      if (paired) {
        e.preventDefault();
        if (paired.nextValue !== value) {
          onChange(paired.nextValue);
        }
        setCursorAfterRender(paired.nextCursorPos);
      }
    }
  };

  const latexPaletteSnippets = useMemo(
    () =>
      paletteTab === 'Markdown'
        ? []
        : LATEX_SNIPPETS.filter((s) => s.category === paletteTab),
    [paletteTab]
  );

  const editorStyle: React.CSSProperties = {
    fontSize: `${fontSize}px`,
    lineHeight: '1.65',
    tabSize: 2,
  };

  return (
    <div
      data-testid="texcellent-editor"
      className="flex h-full min-h-0 flex-col bg-theme-canvas"
    >
      {/* Formatting, Markdown & MathJax Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-slate-200 bg-theme-surface px-3 py-1.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-0.5">
          <button
            type="button"
            onClick={() => insertTextAtCursor('**|$0|**')}
            title="Bold **text** (Ctrl+B)"
            aria-label="Insert bold formatting"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Bold className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('*|$0|*')}
            title="Italic *text* (Ctrl+I)"
            aria-label="Insert italic formatting"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Italic className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\n## |$0|\n')}
            title="Insert Markdown Heading"
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Hash className="h-3.5 w-3.5 text-slate-500" />
            <span>Heading</span>
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\n$$\n|$0|\n$$\n')}
            title="Insert Display MathJax Block"
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Sigma className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
            <span>Math</span>
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\\frac{|$0|}{}')}
            title="Insert Fraction"
            className="inline-flex h-7 items-center rounded px-2 font-mono text-xs text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:text-slate-200 dark:hover:bg-slate-800"
          >
            a/b
          </button>

          <button
            type="button"
            onClick={() =>
              insertTextAtCursor(
                '\n| Quantity | Expression | Units |\n| :--- | :---: | ---: |\n| |$0| | $x$ | dimensionless |\n'
              )
            }
            title="Insert GFM Table"
            className="inline-flex h-7 items-center gap-1 rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 whitespace-nowrap dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Table2 className="h-3.5 w-3.5 text-slate-500" />
            <span>Table</span>
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\n- [ ] |$0|\n- [ ] ')}
            title="Insert Task Checklist"
            aria-label="Insert checklist"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <CheckSquare className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\n> **Note:** |$0|\n')}
            title="Insert Blockquote / Note"
            aria-label="Insert blockquote"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Quote className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('\n```python\n|$0|\n```\n')}
            title="Insert Fenced Code Block"
            aria-label="Insert code block"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Code2 className="h-3.5 w-3.5 text-slate-500" />
          </button>

          <button
            type="button"
            onClick={() => insertTextAtCursor('[|$0|](https://)')}
            title="Insert Link (Ctrl+K)"
            aria-label="Insert hyperlink"
            className="inline-flex h-7 items-center rounded px-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Link2 className="h-3.5 w-3.5 text-slate-500" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-expanded={paletteOpen}
            onClick={() => {
              setPaletteOpen((o) => !o);
              setHelpOpen(false);
            }}
            className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
              paletteOpen
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <span>Symbols</span>
            <ChevronDown className={`h-3 w-3 transition-transform ${paletteOpen ? 'rotate-180' : ''}`} />
          </button>

          <button
            type="button"
            aria-expanded={helpOpen}
            onClick={() => {
              setHelpOpen((o) => !o);
              setPaletteOpen(false);
            }}
            title="Complete Markdown, GFM & MathJax 3 reference"
            className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium whitespace-nowrap transition-colors ${
              helpOpen
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>MD Help</span>
          </button>

          <div className="relative">
            <button
              type="button"
              aria-expanded={outlineOpen}
              onClick={() => setOutlineOpen((o) => !o)}
              title="Document Section Outline"
              className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium whitespace-nowrap ${
                outlineOpen
                  ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              <ListTree className="h-3.5 w-3.5" />
              <span>Outline ({docStats.headings.length})</span>
            </button>

            {outlineOpen && (
              <div className="absolute right-0 top-8 z-40 w-64 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Document Sections
                </div>
                {docStats.headings.length === 0 ? (
                  <div className="px-2 py-2 text-xs text-slate-400">
                    No Markdown headings yet.
                  </div>
                ) : (
                  <div className="max-h-52 overflow-y-auto space-y-0.5">
                    {docStats.headings.map((h, i) => (
                      <button
                        key={`${h.line}-${i}`}
                        type="button"
                        onClick={() => {
                          setOutlineOpen(false);
                          setCursorAfterRender(h.charOffset);
                        }}
                        style={{paddingLeft: `${(h.level - 1) * 10 + 8}px`}}
                        className="flex w-full items-center justify-between gap-2 rounded py-1 pr-2 text-left text-xs text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <span className="truncate">{h.title}</span>
                        <span className="font-mono text-[10px] text-slate-400 tabular-nums">
                          L{h.line}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            aria-pressed={findOpen}
            onClick={() => setFindOpen((o) => !o)}
            title="Find & Replace (Ctrl+F)"
            aria-label="Toggle find and replace"
            className={`inline-flex h-7 items-center gap-1 rounded px-2 text-[11px] font-medium ${
              findOpen
                ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="h-3.5 w-3.5" />
          </button>

          {onToggleLineNumbers && (
            <button
              type="button"
              aria-pressed={showLineNumbers}
              onClick={onToggleLineNumbers}
              title="Toggle line numbers"
              className={`inline-flex h-7 items-center rounded px-2 font-mono text-[11px] ${
                showLineNumbers
                  ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              #
            </button>
          )}

          <button
            type="button"
            aria-pressed={autoPairEnabled}
            onClick={() => setAutoPairEnabled((v) => !v)}
            title="Toggle auto-closing braces & brackets"
            className={`inline-flex h-7 items-center rounded px-2 font-mono text-[11px] ${
              autoPairEnabled
                ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {'{}'}
          </button>

          <button
            type="button"
            aria-pressed={syntaxHighlight}
            onClick={() => setSyntaxHighlight((v) => !v)}
            title="Toggle Markdown & LaTeX syntax highlighting"
            className={`inline-flex h-7 items-center rounded px-2 text-[11px] font-medium ${
              syntaxHighlight
                ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
                : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            Color
          </button>
        </div>
      </div>

      {/* Collapsible Markdown + MathJax Symbol Palette */}
      {paletteOpen && (
        <div className="border-b border-slate-200 bg-theme-sidebar px-3 py-2 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center gap-1">
            {PALETTE_TABS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setPaletteTab(cat)}
                className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                  paletteTab === cat
                    ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-800 dark:text-blue-300'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {paletteTab === 'Markdown' ? (
            <div className="flex max-h-32 flex-wrap gap-1 overflow-y-auto">
              {MARKDOWN_SNIPPETS.map((item) => (
                <button
                  key={item.command}
                  type="button"
                  title={`${item.label} (${item.command}) — ${item.description}`}
                  onClick={() => insertTextAtCursor(item.insert)}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-theme-surface px-2 py-1 text-xs text-slate-800 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-500"
                >
                  <span className="font-mono text-[11px] font-semibold text-blue-700 dark:text-blue-300">
                    {item.syntaxBadge}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="flex max-h-28 flex-wrap gap-1 overflow-y-auto">
              {latexPaletteSnippets.map((item) => (
                <button
                  key={item.command}
                  type="button"
                  title={`${item.command} — ${item.description}`}
                  onClick={() => insertTextAtCursor(item.insert)}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-theme-surface px-2 py-1 text-xs text-slate-800 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-500"
                >
                  <span className="inline-flex min-w-[18px] justify-center text-[11px]">
                    <MathJaxMath latex={item.previewLatex} strictMode={strictMode} />
                  </span>
                  <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                    {item.command}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Interactive Markdown & MathJax Help Reference Panel */}
      {helpOpen && (
        <div
          data-testid="markdown-help-panel"
          className="max-h-72 overflow-y-auto border-b border-slate-200 bg-theme-sidebar px-3 py-2.5 dark:border-slate-800 space-y-2.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Markdown, GFM &amp; MathJax 3 Reference
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Type <code className="font-mono">/</code> for Markdown commands,{' '}
                <code className="font-mono">\</code> for LaTeX math, or{' '}
                <code className="font-mono">[[</code> for project concepts. Click any row to insert.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHelpOpen(false)}
              aria-label="Close Markdown help"
              className="rounded p-1 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {MARKDOWN_HELP_GROUPS.map((grp) => (
              <div
                key={grp.group}
                className="rounded-md border border-slate-200/90 bg-theme-surface p-2 dark:border-slate-800 space-y-1.5"
              >
                <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {grp.group}
                </div>
                <div className="space-y-1">
                  {grp.entries.map((entry) => (
                    <button
                      key={entry.title}
                      type="button"
                      onClick={() => insertTextAtCursor(entry.insert)}
                      className="flex w-full items-start justify-between gap-2 rounded px-1.5 py-1 text-left transition-colors hover:bg-blue-50/70 dark:hover:bg-blue-950/30"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] font-medium text-slate-800 dark:text-slate-100">
                            {entry.title}
                          </span>
                          <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[10px] text-blue-700 dark:bg-slate-800 dark:text-blue-300">
                            {entry.syntax}
                          </code>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400">
                          {entry.note}
                        </div>
                      </div>
                      <span className="shrink-0 text-[10px] font-medium text-blue-600 dark:text-blue-400">
                        Insert
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional Find & Replace Bar */}
      {findOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 bg-theme-sidebar px-3 py-1.5 text-xs dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <Search className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              aria-label="Find in source"
              placeholder="Find..."
              value={findQuery}
              onChange={(e) => setFindQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleFindNext();
                }
              }}
              className="w-36 rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {findQuery ? `${findMatchCount} found` : ''}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Replace className="h-3.5 w-3.5 text-slate-400" />
            <input
              type="text"
              aria-label="Replace with"
              placeholder="Replace..."
              value={replaceQuery}
              onChange={(e) => setReplaceQuery(e.target.value)}
              className="w-36 rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={handleFindNext}
              disabled={!findQuery}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              Next
            </button>
            <button
              type="button"
              onClick={handleReplaceAll}
              disabled={!findQuery}
              className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              Replace All
            </button>
          </div>
          <button
            type="button"
            aria-label="Close find bar"
            onClick={() => setFindOpen(false)}
            className="ml-auto rounded p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Code Surface: Line Gutter + Syntax-Highlighted Overlay + Transparent Caret Textarea */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {showLineNumbers && (
          <div
            ref={gutterRef}
            aria-hidden="true"
            style={editorStyle}
            className="w-12 shrink-0 select-none overflow-hidden border-r border-slate-200/80 bg-theme-sidebar py-4 pr-2.5 text-right font-mono text-slate-400 dark:border-slate-800/80 dark:text-slate-600"
          >
            {Array.from({length: lineCount}, (_, idx) => {
              const ln = idx + 1;
              const isActive = ln === cursorMetrics.line;
              return (
                <div
                  key={ln}
                  className={
                    isActive
                      ? 'font-semibold text-blue-600 dark:text-blue-400'
                      : undefined
                  }
                >
                  {ln}
                </div>
              );
            })}
          </div>
        )}

        <div className="relative min-w-0 flex-1 overflow-hidden">
          {syntaxHighlight && (
            <pre
              ref={preRef}
              aria-hidden="true"
              style={editorStyle}
              className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre-wrap break-words p-4 font-mono text-slate-800 dark:text-slate-200"
            >
              {highlightedLines.map((lineTokens, lIdx) => (
                <div key={lIdx} className="min-h-[1.65em]">
                  {lineTokens.map((tok, tIdx) => {
                    if (tok.type === 'plain') {
                      return <React.Fragment key={tIdx}>{tok.text}</React.Fragment>;
                    }
                    if (tok.type === 'command') {
                      return (
                        <span
                          key={tIdx}
                          className="font-medium text-blue-700 dark:text-blue-400"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'env') {
                      return (
                        <span
                          key={tIdx}
                          className="font-semibold text-indigo-700 dark:text-indigo-300"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'math') {
                      return (
                        <span
                          key={tIdx}
                          className="font-semibold text-emerald-700 dark:text-emerald-400"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'brace') {
                      return (
                        <span
                          key={tIdx}
                          className="text-amber-700 dark:text-amber-400"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'comment') {
                      return (
                        <span
                          key={tIdx}
                          className="italic text-slate-400 dark:text-slate-500"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'md-bold') {
                      return (
                        <span
                          key={tIdx}
                          className="font-semibold text-slate-950 dark:text-white"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'md-code') {
                      return (
                        <span
                          key={tIdx}
                          className="text-violet-700 dark:text-violet-300"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'md-link') {
                      return (
                        <span
                          key={tIdx}
                          className="text-sky-700 dark:text-sky-300"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    if (tok.type === 'md-syntax') {
                      return (
                        <span
                          key={tIdx}
                          className="font-semibold text-amber-700 dark:text-amber-300"
                        >
                          {tok.text}
                        </span>
                      );
                    }
                    return (
                      <span
                        key={tIdx}
                        className="font-semibold text-slate-900 dark:text-slate-50"
                      >
                        {tok.text}
                      </span>
                    );
                  })}
                  {'\n'}
                </div>
              ))}
            </pre>
          )}

          <textarea
            ref={textareaRef}
            aria-label={ariaLabel}
            aria-autocomplete="list"
            aria-expanded={isAutocompleteOpen}
            value={value}
            spellCheck={false}
            style={editorStyle}
            onScroll={syncScroll}
            onFocus={(e) => {
              setIsFocused(true);
              setCursorPos(e.currentTarget.selectionStart ?? value.length);
            }}
            onBlur={() => {
              setTimeout(() => setIsFocused(false), 120);
            }}
            onClick={() => {
              const el = textareaRef.current;
              if (el) setCursorPos(el.selectionStart ?? value.length);
            }}
            onKeyUp={() => {
              const el = textareaRef.current;
              if (el) setCursorPos(el.selectionStart ?? value.length);
            }}
            onChange={(e) => {
              const nextVal = e.target.value;
              const nextPos = e.target.selectionStart ?? nextVal.length;
              setDismissedAtTrigger(null);
              setCursorPos(nextPos);
              onChange(nextVal);
            }}
            onKeyDown={handleKeyDown}
            className={`relative z-10 h-full w-full resize-none overflow-auto whitespace-pre-wrap break-words bg-transparent p-4 font-mono focus:outline-none ${
              syntaxHighlight
                ? 'text-transparent caret-blue-600 selection:bg-blue-500/25 dark:caret-blue-400'
                : 'text-slate-800 dark:text-slate-200'
            }`}
          />

          {/* Unified LaTeX & Markdown Autocomplete Popover */}
          {isAutocompleteOpen && (
            <div
              role="listbox"
              aria-label="Markdown and LaTeX autocomplete suggestions"
              className="absolute bottom-3 left-4 z-50 max-h-64 w-full max-w-md overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-2 py-1 text-[10px] font-medium text-slate-400 dark:border-slate-800 dark:text-slate-500">
                <span>
                  {latexTrigger
                    ? `LaTeX Completions (${latexTrigger.query})`
                    : markdownTrigger?.mode === 'wikilink'
                      ? `Concept WikiLinks (${markdownTrigger.query || 'all'})`
                      : `Markdown Completions (${markdownTrigger?.query ?? ''})`}
                </span>
                <span>↑↓ · Tab/Enter · Esc</span>
              </div>
              {suggestions.map((choice, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={choice.key}
                    type="button"
                    role="option"
                    aria-selected={active}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      acceptSuggestion(choice);
                    }}
                    onMouseEnter={() => setActiveIndex(idx)}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                      active
                        ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                        : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                    }`}
                  >
                    {choice.kind === 'latex' ? (
                      <>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 w-11 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100/80 px-1 text-[11px] text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                            <MathJaxMath latex={choice.snippet.previewLatex} strictMode={strictMode} />
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-mono text-[11px] font-semibold">
                              {choice.snippet.command}
                            </div>
                            <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                              {choice.snippet.description}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {choice.snippet.category}
                        </span>
                      </>
                    ) : (
                      <>
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-6 min-w-[56px] max-w-[84px] shrink-0 items-center justify-center truncate rounded bg-slate-100/80 px-1.5 font-mono text-[10px] font-semibold text-blue-700 dark:bg-slate-800 dark:text-blue-300">
                            {choice.item.syntaxBadge}
                          </span>
                          <div className="min-w-0">
                            <div className="truncate font-mono text-[11px] font-semibold">
                              {choice.item.command}
                            </div>
                            <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                              {choice.item.description}
                            </div>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                          {choice.item.category}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Quiet Typographic Status Bar (Zero-Pill) */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-theme-surface px-3 py-1 font-mono text-[11px] text-slate-500 tabular-nums dark:border-slate-800 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <span>
            Ln {cursorMetrics.line}, Col {cursorMetrics.col}
          </span>
          <span aria-hidden="true">·</span>
          <span>{docStats.lines} lines</span>
          <span aria-hidden="true">·</span>
          <span>{docStats.words} words</span>
          {docStats.equations > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span>{docStats.equations} eqs</span>
            </>
          )}
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span>Type / for Markdown · \ for LaTeX · [[ for concepts</span>
          <span aria-hidden="true">·</span>
          <span>Ctrl+F Find</span>
        </div>
      </div>
    </div>
  );
};
