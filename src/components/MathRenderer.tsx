import React, {useEffect} from 'react';
import type {Token, Tokens} from 'marked';
import {
  isSafeMarkdownUrl,
  isSingleBlockMathToken,
  parseMarkdownWithMath,
  splitPlaceholders,
  type ProtectedMathEntry,
} from '../utils/markdownMath';
import {getMathJaxStyleSheet, renderLatexToSvg} from '../utils/mathjaxRenderer';

let mathJaxCssInjected = false;

function ensureMathJaxStyles(): void {
  if (mathJaxCssInjected || typeof document === 'undefined') return;
  const existing = document.getElementById('learningcompass-mathjax-svg-css');
  if (existing) {
    mathJaxCssInjected = true;
    return;
  }
  const css = getMathJaxStyleSheet();
  if (!css) return;
  const styleEl = document.createElement('style');
  styleEl.id = 'learningcompass-mathjax-svg-css';
  styleEl.textContent = css;
  document.head.appendChild(styleEl);
  mathJaxCssInjected = true;
}

interface MathJaxBlockProps {
  latex: string;
  displayMode?: boolean;
  strictMode?: boolean;
  className?: string;
}

export const MathJaxMath: React.FC<MathJaxBlockProps> = ({
  latex,
  displayMode = false,
  strictMode = false,
  className = '',
}) => {
  useEffect(() => {
    ensureMathJaxStyles();
  }, []);

  const rendered = React.useMemo(
    () => renderLatexToSvg(latex, displayMode, strictMode),
    [latex, displayMode, strictMode]
  );

  if (!rendered.html) {
    return (
      <code className={`font-mono text-xs text-rose-600 dark:text-rose-400 ${className}`}>
        {latex}
      </code>
    );
  }

  return (
    <span
      data-math-engine="mathjax3"
      className={`${
        displayMode ? 'block overflow-x-auto py-1' : 'inline align-baseline'
      } ${className}`}
      dangerouslySetInnerHTML={{__html: rendered.html}}
    />
  );
};

// Compatibility alias for existing internal callers
export const KatexMath = MathJaxMath;

interface MarkdownMathViewProps {
  content: string;
  fontSize?: number;
  strictMode?: boolean;
}

function renderInlineTokens(
  tokens: Token[] | undefined,
  mathMap: Map<string, ProtectedMathEntry>,
  strictMode: boolean,
  keyPrefix: string
): React.ReactNode[] {
  if (!tokens || tokens.length === 0) return [];
  const out: React.ReactNode[] = [];

  tokens.forEach((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (tok.type) {
      case 'text': {
        const textTok = tok as Tokens.Text;
        if (textTok.tokens && textTok.tokens.length > 0) {
          out.push(
            <React.Fragment key={key}>
              {renderInlineTokens(textTok.tokens, mathMap, strictMode, key)}
            </React.Fragment>
          );
        } else {
          const parts = splitPlaceholders(textTok.text, mathMap);
          parts.forEach((part, pIdx) => {
            if (part.type === 'math') {
              out.push(
                <MathJaxMath
                  key={`${key}-m-${pIdx}`}
                  latex={part.entry.latex}
                  displayMode={part.entry.displayMode}
                  strictMode={strictMode}
                  className={part.entry.displayMode ? 'my-1' : 'px-0.5'}
                />
              );
            } else {
              out.push(<React.Fragment key={`${key}-t-${pIdx}`}>{part.value}</React.Fragment>);
            }
          });
        }
        break;
      }
      case 'escape': {
        const escTok = tok as Tokens.Escape;
        out.push(<React.Fragment key={key}>{escTok.text}</React.Fragment>);
        break;
      }
      case 'strong': {
        const strongTok = tok as Tokens.Strong;
        out.push(
          <strong key={key} className="font-semibold text-slate-900 dark:text-slate-100">
            {renderInlineTokens(strongTok.tokens, mathMap, strictMode, key)}
          </strong>
        );
        break;
      }
      case 'em': {
        const emTok = tok as Tokens.Em;
        out.push(
          <em key={key} className="italic text-slate-800 dark:text-slate-200">
            {renderInlineTokens(emTok.tokens, mathMap, strictMode, key)}
          </em>
        );
        break;
      }
      case 'del': {
        const delTok = tok as Tokens.Del;
        out.push(
          <del key={key} className="text-slate-400 line-through dark:text-slate-500">
            {renderInlineTokens(delTok.tokens, mathMap, strictMode, key)}
          </del>
        );
        break;
      }
      case 'codespan': {
        const codeTok = tok as Tokens.Codespan;
        out.push(
          <code
            key={key}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            {codeTok.text}
          </code>
        );
        break;
      }
      case 'link': {
        const linkTok = tok as Tokens.Link;
        if (isSafeMarkdownUrl(linkTok.href)) {
          out.push(
            <a
              key={key}
              href={linkTok.href}
              target={linkTok.href.startsWith('#') ? undefined : '_blank'}
              rel={linkTok.href.startsWith('#') ? undefined : 'noopener noreferrer'}
              title={linkTok.title ?? undefined}
              className="font-medium text-blue-600 underline decoration-blue-400/50 underline-offset-2 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              {renderInlineTokens(linkTok.tokens, mathMap, strictMode, key)}
            </a>
          );
        } else {
          out.push(
            <span key={key}>
              {renderInlineTokens(linkTok.tokens, mathMap, strictMode, key)}
            </span>
          );
        }
        break;
      }
      case 'image': {
        const imgTok = tok as Tokens.Image;
        if (isSafeMarkdownUrl(imgTok.href)) {
          out.push(
            <img
              key={key}
              src={imgTok.href}
              alt={imgTok.text}
              title={imgTok.title ?? undefined}
              referrerPolicy="no-referrer"
              className="my-2 max-w-full rounded-md border border-slate-200 dark:border-slate-700"
            />
          );
        }
        break;
      }
      case 'br': {
        out.push(<br key={key} />);
        break;
      }
      default: {
        if ('raw' in tok && typeof tok.raw === 'string') {
          const parts = splitPlaceholders(tok.raw, mathMap);
          parts.forEach((part, pIdx) => {
            if (part.type === 'math') {
              out.push(
                <MathJaxMath
                  key={`${key}-rawm-${pIdx}`}
                  latex={part.entry.latex}
                  displayMode={part.entry.displayMode}
                  strictMode={strictMode}
                />
              );
            } else {
              out.push(<React.Fragment key={`${key}-raw-${pIdx}`}>{part.value}</React.Fragment>);
            }
          });
        }
      }
    }
  });

  return out;
}

function alignmentClass(align: 'center' | 'left' | 'right' | null | undefined): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  return 'text-left';
}

function renderBlockTokens(
  tokens: Token[],
  mathMap: Map<string, ProtectedMathEntry>,
  strictMode: boolean,
  keyPrefix: string
): React.ReactNode[] {
  const elements: React.ReactNode[] = [];

  tokens.forEach((tok, idx) => {
    const key = `${keyPrefix}-${idx}`;

    const blockMath = isSingleBlockMathToken(tok, mathMap);
    if (blockMath) {
      elements.push(
        <div
          key={key}
          className="my-3 rounded-md border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60"
        >
          <MathJaxMath latex={blockMath.latex} displayMode strictMode={strictMode} />
        </div>
      );
      return;
    }

    switch (tok.type) {
      case 'space':
        break;

      case 'heading': {
        const hTok = tok as Tokens.Heading;
        const inner = renderInlineTokens(hTok.tokens, mathMap, strictMode, key);
        if (hTok.depth === 1) {
          elements.push(
            <h1
              key={key}
              className="font-display pt-1 text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
            >
              {inner}
            </h1>
          );
        } else if (hTok.depth === 2) {
          elements.push(
            <h2
              key={key}
              className="font-display border-b border-slate-200/80 pb-1.5 pt-3 text-lg font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100"
            >
              {inner}
            </h2>
          );
        } else if (hTok.depth === 3) {
          elements.push(
            <h3
              key={key}
              className="font-display pt-2 text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {inner}
            </h3>
          );
        } else {
          elements.push(
            <h4
              key={key}
              className="font-display pt-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200"
            >
              {inner}
            </h4>
          );
        }
        break;
      }

      case 'paragraph': {
        const pTok = tok as Tokens.Paragraph;
        elements.push(
          <p key={key} className="leading-relaxed">
            {renderInlineTokens(pTok.tokens, mathMap, strictMode, key)}
          </p>
        );
        break;
      }

      case 'table': {
        const tTok = tok as Tokens.Table;
        elements.push(
          <div
            key={key}
            className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <table className="w-full border-collapse text-xs">
              <thead className="border-b border-slate-200 bg-slate-50/90 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                <tr>
                  {tTok.header.map((cell, cIdx) => (
                    <th
                      key={`${key}-th-${cIdx}`}
                      className={`px-3 py-2 font-semibold ${alignmentClass(tTok.align[cIdx])}`}
                    >
                      {renderInlineTokens(cell.tokens, mathMap, strictMode, `${key}-th-${cIdx}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {tTok.rows.map((row, rIdx) => (
                  <tr
                    key={`${key}-tr-${rIdx}`}
                    className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30"
                  >
                    {row.map((cell, cIdx) => (
                      <td
                        key={`${key}-td-${rIdx}-${cIdx}`}
                        className={`px-3 py-2 text-slate-700 dark:text-slate-300 ${alignmentClass(
                          tTok.align[cIdx]
                        )}`}
                      >
                        {renderInlineTokens(
                          cell.tokens,
                          mathMap,
                          strictMode,
                          `${key}-td-${rIdx}-${cIdx}`
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        break;
      }

      case 'list': {
        const lTok = tok as Tokens.List;
        const ListTag = lTok.ordered ? 'ol' : 'ul';
        elements.push(
          <ListTag
            key={key}
            start={lTok.ordered && typeof lTok.start === 'number' ? lTok.start : undefined}
            className={`my-2 space-y-1 pl-5 ${
              lTok.ordered ? 'list-decimal' : 'list-disc'
            } marker:text-slate-400 dark:marker:text-slate-500`}
          >
            {lTok.items.map((item, iIdx) => {
              const itemKey = `${key}-li-${iIdx}`;
              const hasTask = Boolean(item.task);
              return (
                <li
                  key={itemKey}
                  className={`leading-relaxed ${hasTask ? 'list-none -ml-4 flex items-start gap-2' : ''}`}
                >
                  {hasTask && (
                    <input
                      type="checkbox"
                      checked={Boolean(item.checked)}
                      readOnly
                      aria-label="Task list checkbox"
                      className="mt-1 h-3.5 w-3.5 rounded accent-blue-600"
                    />
                  )}
                  <div className="min-w-0 flex-1 space-y-1">
                    {renderBlockTokens(item.tokens, mathMap, strictMode, itemKey)}
                  </div>
                </li>
              );
            })}
          </ListTag>
        );
        break;
      }

      case 'blockquote': {
        const bqTok = tok as Tokens.Blockquote;
        elements.push(
          <blockquote
            key={key}
            className="my-3 rounded-md border border-slate-200/90 bg-slate-50/75 px-4 py-2.5 italic text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 space-y-1.5"
          >
            {renderBlockTokens(bqTok.tokens, mathMap, strictMode, key)}
          </blockquote>
        );
        break;
      }

      case 'code': {
        const codeTok = tok as Tokens.Code;
        elements.push(
          <div
            key={key}
            className="my-3 overflow-hidden rounded-lg border border-slate-200 bg-slate-900 text-slate-100 dark:border-slate-800 dark:bg-slate-950"
          >
            {codeTok.lang && (
              <div className="border-b border-slate-800 px-3 py-1 font-mono text-[10px] tracking-wider text-slate-400">
                {codeTok.lang}
              </div>
            )}
            <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed">
              <code>{codeTok.text}</code>
            </pre>
          </div>
        );
        break;
      }

      case 'hr': {
        elements.push(
          <hr key={key} className="my-4 border-slate-200 dark:border-slate-800" />
        );
        break;
      }

      case 'text': {
        const txtTok = tok as Tokens.Text;
        if (txtTok.tokens && txtTok.tokens.length > 0) {
          elements.push(
            <div key={key}>
              {renderInlineTokens(txtTok.tokens, mathMap, strictMode, key)}
            </div>
          );
        } else {
          const parts = splitPlaceholders(txtTok.text, mathMap);
          elements.push(
            <div key={key}>
              {parts.map((part, pIdx) =>
                part.type === 'math' ? (
                  <MathJaxMath
                    key={`${key}-m-${pIdx}`}
                    latex={part.entry.latex}
                    displayMode={part.entry.displayMode}
                    strictMode={strictMode}
                    className={part.entry.displayMode ? 'my-1' : 'px-0.5'}
                  />
                ) : (
                  <React.Fragment key={`${key}-t-${pIdx}`}>{part.value}</React.Fragment>
                )
              )}
            </div>
          );
        }
        break;
      }

      default:
        break;
    }
  });

  return elements;
}

export const MarkdownMathView: React.FC<MarkdownMathViewProps> = ({
  content,
  fontSize = 14,
  strictMode = false,
}) => {
  const {tokens, mathMap} = React.useMemo(
    () => parseMarkdownWithMath(content || ''),
    [content]
  );

  return (
    <div
      data-markdown-renderer="gfm-mathjax3"
      className="space-y-2.5 leading-relaxed text-slate-700 dark:text-slate-300"
      style={{fontSize: `${fontSize}px`}}
    >
      {renderBlockTokens(tokens, mathMap, strictMode, 'md')}
    </div>
  );
};
