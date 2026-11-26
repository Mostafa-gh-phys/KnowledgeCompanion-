import React from 'react';
import katex from 'katex';
import {parseTextWithMath} from '../utils/workspaceLogic';

interface KatexBlockProps {
  latex: string;
  displayMode?: boolean;
  strictMode?: boolean;
  className?: string;
}

export const KatexMath: React.FC<KatexBlockProps> = ({
  latex,
  displayMode = false,
  strictMode = false,
  className = '',
}) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex || '\\;', {
        displayMode,
        throwOnError: false,
        strict: strictMode ? 'warn' : 'ignore',
        trust: false,
      });
    } catch {
      return '';
    }
  }, [latex, displayMode, strictMode]);

  if (!html) {
    return (
      <code className={`font-mono text-xs text-rose-600 dark:text-rose-400 ${className}`}>
        {latex}
      </code>
    );
  }

  return (
    <span
      className={`${displayMode ? 'block overflow-x-auto py-1' : 'inline align-baseline'} ${className}`}
      dangerouslySetInnerHTML={{__html: html}}
    />
  );
};

interface MarkdownMathViewProps {
  content: string;
  fontSize?: number;
  strictMode?: boolean;
}

function renderInlineFormatting(text: string, strictMode: boolean): React.ReactNode[] {
  const mathSegments = parseTextWithMath(text);
  const out: React.ReactNode[] = [];

  mathSegments.forEach((seg, segIdx) => {
    if (seg.type === 'inline-math') {
      out.push(
        <KatexMath
          key={`m-${segIdx}`}
          latex={seg.value}
          strictMode={strictMode}
          className="px-0.5"
        />
      );
    } else if (seg.type === 'block-math') {
      out.push(
        <KatexMath key={`bm-${segIdx}`} latex={seg.value} strictMode={strictMode} />
      );
    } else {
      const parts = seg.value.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
      parts.forEach((part, pIdx) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          out.push(
            <strong
              key={`b-${segIdx}-${pIdx}`}
              className="font-semibold text-slate-900 dark:text-slate-100"
            >
              {part.slice(2, -2)}
            </strong>
          );
        } else if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          out.push(
            <code
              key={`c-${segIdx}-${pIdx}`}
              className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.88em] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
            >
              {part.slice(1, -1)}
            </code>
          );
        } else if (part) {
          out.push(<React.Fragment key={`t-${segIdx}-${pIdx}`}>{part}</React.Fragment>);
        }
      });
    }
  });

  return out;
}

/**
 * Splits Markdown content into block-level chunks ($$...$$ display math blocks vs prose blocks)
 * while keeping $inline$ math inside its surrounding paragraph/heading/list line.
 */
function splitDisplayMathBlocks(content: string): Array<{type: 'prose' | 'block-math'; value: string}> {
  const blocks: Array<{type: 'prose' | 'block-math'; value: string}> = [];
  let cursor = 0;

  while (cursor < content.length) {
    const nextOpen = content.indexOf('$$', cursor);
    if (nextOpen === -1) {
      const rest = content.slice(cursor);
      if (rest) blocks.push({type: 'prose', value: rest});
      break;
    }

    const nextClose = content.indexOf('$$', nextOpen + 2);
    if (nextClose === -1) {
      const rest = content.slice(cursor);
      if (rest) blocks.push({type: 'prose', value: rest});
      break;
    }

    if (nextOpen > cursor) {
      blocks.push({type: 'prose', value: content.slice(cursor, nextOpen)});
    }
    blocks.push({type: 'block-math', value: content.slice(nextOpen + 2, nextClose).trim()});
    cursor = nextClose + 2;
  }

  return blocks;
}

export const MarkdownMathView: React.FC<MarkdownMathViewProps> = ({
  content,
  fontSize = 14,
  strictMode = false,
}) => {
  const blocks = splitDisplayMathBlocks(content);

  return (
    <div
      className="space-y-2.5 leading-relaxed text-slate-700 dark:text-slate-300"
      style={{fontSize: `${fontSize}px`}}
    >
      {blocks.map((block, idx) => {
        if (block.type === 'block-math') {
          return (
            <div
              key={idx}
              className="my-3 rounded-md border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <KatexMath latex={block.value} displayMode strictMode={strictMode} />
            </div>
          );
        }

        // Group consecutive non-empty non-heading/non-list lines into paragraphs
        const lines = block.value.split('\n');
        const elements: React.ReactNode[] = [];
        let paragraphBuf: string[] = [];

        const flushParagraph = (keySuffix: number) => {
          if (paragraphBuf.length === 0) return;
          const joined = paragraphBuf.join(' ');
          elements.push(
            <p key={`p-${idx}-${keySuffix}`} className="leading-relaxed">
              {renderInlineFormatting(joined, strictMode)}
            </p>
          );
          paragraphBuf = [];
        };

        lines.forEach((rawLine, lIdx) => {
          const trimmed = rawLine.trim();
          if (!trimmed) {
            flushParagraph(lIdx);
            return;
          }
          if (trimmed.startsWith('### ')) {
            flushParagraph(lIdx);
            elements.push(
              <h3
                key={`h3-${idx}-${lIdx}`}
                className="font-display pt-2 text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {renderInlineFormatting(trimmed.slice(4), strictMode)}
              </h3>
            );
          } else if (trimmed.startsWith('## ')) {
            flushParagraph(lIdx);
            elements.push(
              <h2
                key={`h2-${idx}-${lIdx}`}
                className="font-display border-b border-slate-200/80 pb-1.5 pt-3 text-lg font-semibold text-slate-900 dark:border-slate-800 dark:text-slate-100"
              >
                {renderInlineFormatting(trimmed.slice(3), strictMode)}
              </h2>
            );
          } else if (trimmed.startsWith('# ')) {
            flushParagraph(lIdx);
            elements.push(
              <h1
                key={`h1-${idx}-${lIdx}`}
                className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-slate-50"
              >
                {renderInlineFormatting(trimmed.slice(2), strictMode)}
              </h1>
            );
          } else if (trimmed.startsWith('- ')) {
            flushParagraph(lIdx);
            elements.push(
              <div key={`li-${idx}-${lIdx}`} className="flex items-start gap-2.5 pl-2">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" />
                <p className="flex-1">{renderInlineFormatting(trimmed.slice(2), strictMode)}</p>
              </div>
            );
          } else {
            paragraphBuf.push(trimmed);
          }
        });
        flushParagraph(lines.length);

        return <React.Fragment key={idx}>{elements}</React.Fragment>;
      })}
    </div>
  );
};
