import React, {useEffect, useMemo, useRef, useState} from 'react';
import {MathJaxMath} from './MathRenderer';
import {
  applyLatexSnippet,
  extractCustomMacrosAsSnippets,
  extractLatexTrigger,
  filterLatexSnippets,
  tryAutoPairLatexDelimiter,
  type LatexSnippet,
} from '../utils/latexAutocomplete';

interface LatexAutocompleteFieldProps {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (nextValue: string) => void;
  rows?: number;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  spellCheck?: boolean;
  strictMode?: boolean;
  /** Enables automatic {} () [] pairing when typing */
  enableAutoPair?: boolean;
  /** Optional subtle hint shown under/above field */
  showHint?: boolean;
  /** Wrapper class for full-height containers */
  wrapperClassName?: string;
  /** Where to anchor the autocomplete dropdown */
  popupPlacement?: 'below' | 'inside-bottom';
  /** Show compact TeXcellent quick-symbol bar above textarea */
  showQuickBar?: boolean;
}

const QUICK_MATH_INSERTS = [
  {label: '\\frac', template: '\\frac{|$0|}{}'},
  {label: '\\sum', template: '\\sum_{|$0|}^{\\infty}'},
  {label: '\\int', template: '\\int_{|$0|}^{} '},
  {label: '\\sqrt', template: '\\sqrt{|$0|}'},
  {label: '\\partial', template: '\\partial '},
  {label: '\\hbar', template: '\\hbar'},
  {label: '\\bra\\ket', template: '\\langle |$0| | \\rangle'},
  {label: '\\exp', template: '\\exp\\left( |$0| \\right)'},
];

export const LatexAutocompleteField: React.FC<LatexAutocompleteFieldProps> = ({
  id,
  ariaLabel,
  value,
  onChange,
  rows = 4,
  placeholder,
  className = '',
  style,
  spellCheck = false,
  strictMode = false,
  enableAutoPair = true,
  showHint = false,
  wrapperClassName = 'relative w-full',
  popupPlacement = 'below',
  showQuickBar = true,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [cursorPos, setCursorPos] = useState<number>(0);
  const [dismissedAtTrigger, setDismissedAtTrigger] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [isFocused, setIsFocused] = useState<boolean>(false);

  const customMacros = useMemo(() => extractCustomMacrosAsSnippets(value), [value]);

  const trigger = isFocused ? extractLatexTrigger(value, cursorPos) : null;
  const triggerKey = trigger ? `${trigger.startIndex}:${trigger.query}` : null;
  const suggestions =
    trigger && triggerKey !== dismissedAtTrigger
      ? filterLatexSnippets(trigger.query, 9, customMacros)
      : [];
  const isOpen = suggestions.length > 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [triggerKey]);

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

  const insertQuickSnippet = (template: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? start;
    const selected = value.slice(start, end);
    const marker = '|$0|';
    const markerIdx = template.indexOf(marker);
    const clean = markerIdx >= 0 ? template.replace(marker, selected) : template;
    const nextPos = markerIdx >= 0 ? start + markerIdx + selected.length : start + clean.length;
    onChange(value.slice(0, start) + clean + value.slice(end));
    setCursorAfterRender(nextPos);
  };

  const acceptSuggestion = (snippet: LatexSnippet) => {
    if (!trigger) return;
    const {nextValue, nextCursorPos} = applyLatexSnippet(
      value,
      trigger.startIndex,
      cursorPos,
      snippet
    );
    setDismissedAtTrigger(null);
    onChange(nextValue);
    setCursorAfterRender(nextCursorPos);
  };

  const syncCursor = () => {
    const el = textareaRef.current;
    if (!el) return;
    setCursorPos(el.selectionStart ?? value.length);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (isOpen) {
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

    if (enableAutoPair && !e.ctrlKey && !e.metaKey && !e.altKey) {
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

  return (
    <div className={wrapperClassName}>
      {showQuickBar && (
        <div className="mb-1.5 flex flex-wrap items-center gap-1">
          {QUICK_MATH_INSERTS.map((q) => (
            <button
              key={q.label}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                insertQuickSnippet(q.template);
              }}
              className="rounded border border-slate-200 bg-theme-surface px-1.5 py-0.5 font-mono text-[10px] text-slate-600 hover:border-blue-400 hover:text-blue-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-500"
            >
              {q.label}
            </button>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        id={id}
        aria-label={ariaLabel}
        aria-autocomplete="list"
        aria-expanded={isOpen}
        rows={rows}
        value={value}
        placeholder={placeholder}
        style={style}
        spellCheck={spellCheck}
        onFocus={(e) => {
          setIsFocused(true);
          setCursorPos(e.currentTarget.selectionStart ?? value.length);
        }}
        onBlur={() => {
          setTimeout(() => setIsFocused(false), 120);
        }}
        onClick={syncCursor}
        onKeyUp={syncCursor}
        onChange={(e) => {
          const nextVal = e.target.value;
          const nextPos = e.target.selectionStart ?? nextVal.length;
          setDismissedAtTrigger(null);
          setCursorPos(nextPos);
          onChange(nextVal);
        }}
        onKeyDown={handleKeyDown}
        className={className}
      />

      {showHint && (
        <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
          <span>
            Type <code className="font-mono">\</code> for LaTeX autocomplete (e.g.{' '}
            <code className="font-mono">\frac</code>, <code className="font-mono">\sum</code>,{' '}
            <code className="font-mono">\hbar</code>)
          </span>
          <span>Tab / Enter to insert</span>
        </div>
      )}

      {isOpen && (
        <div
          role="listbox"
          aria-label="LaTeX autocomplete suggestions"
          className={`absolute z-50 max-h-64 w-full min-w-[260px] max-w-md overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-xl dark:border-slate-700 dark:bg-slate-900 ${
            popupPlacement === 'inside-bottom' ? 'bottom-3 left-4' : 'left-0 top-full mt-1'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-2 py-1 text-[10px] font-medium text-slate-400 dark:border-slate-800 dark:text-slate-500">
            <span>LaTeX Completions ({trigger?.query})</span>
            <span>↑↓ · Tab/Enter · Esc</span>
          </div>
          {suggestions.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={`${item.category}-${item.command}`}
                type="button"
                role="option"
                aria-selected={active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  acceptSuggestion(item);
                }}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                  active
                    ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-200'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-6 w-11 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-100/80 px-1 text-[11px] text-slate-900 dark:bg-slate-800 dark:text-slate-100">
                    <MathJaxMath latex={item.previewLatex} strictMode={strictMode} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate font-mono text-[11px] font-semibold">
                      {item.command}
                    </div>
                    <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                      {item.description}
                    </div>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-400 dark:text-slate-500">
                  {item.category}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
