import React, {useEffect, useMemo, useState} from 'react';
import {AlertCircle, CheckCircle2, FileText, Play, Terminal} from 'lucide-react';
import type {LocalLatexCompiler} from '../types/workspace';
import {isSafeMarkdownUrl} from '../utils/markdownMath';
import {
  parseLatexDocument,
  type LatexBlockNode,
  type LatexInlineNode,
} from '../utils/latexDocumentParser';
import {
  compileWithLocalLatex,
  detectLocalLatexSupport,
  isElectronApp,
  type LocalLatexCompileResult,
  type LocalLatexDetection,
} from '../utils/remoteSync';
import {MathJaxMath} from './MathRenderer';

interface LocalLatexViewProps {
  source: string;
  fontSize?: number;
  strictMode?: boolean;
  compiler?: LocalLatexCompiler;
  preamble?: string;
  isMathOnly?: boolean;
}

function renderLatexInlineNodes(
  nodes: LatexInlineNode[],
  strictMode: boolean,
  keyPrefix: string
): React.ReactNode[] {
  return nodes.map((node, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (node.type) {
      case 'text':
        return <React.Fragment key={key}>{node.value}</React.Fragment>;
      case 'math':
        return (
          <MathJaxMath
            key={key}
            latex={node.latex}
            strictMode={strictMode}
            className="px-0.5"
          />
        );
      case 'bold':
        return (
          <strong key={key} className="font-semibold text-slate-900 dark:text-slate-100">
            {renderLatexInlineNodes(node.children, strictMode, key)}
          </strong>
        );
      case 'italic':
        return (
          <em key={key} className="italic text-slate-800 dark:text-slate-200">
            {renderLatexInlineNodes(node.children, strictMode, key)}
          </em>
        );
      case 'underline':
        return (
          <span key={key} className="underline underline-offset-2">
            {renderLatexInlineNodes(node.children, strictMode, key)}
          </span>
        );
      case 'code':
        return (
          <code
            key={key}
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] text-slate-800 dark:bg-slate-800 dark:text-slate-200"
          >
            {node.value}
          </code>
        );
      case 'cite':
        return (
          <span
            key={key}
            className="mx-0.5 rounded bg-blue-50 px-1 py-0.5 font-mono text-[0.82em] text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
          >
            [{node.keys}]
          </span>
        );
      case 'ref':
        return (
          <span
            key={key}
            className="font-mono text-[0.86em] font-medium text-blue-600 dark:text-blue-400"
          >
            {node.label}
          </span>
        );
      case 'link':
        return isSafeMarkdownUrl(node.href) ? (
          <a
            key={key}
            href={node.href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 underline underline-offset-2 dark:text-blue-400"
          >
            {renderLatexInlineNodes(node.label, strictMode, key)}
          </a>
        ) : (
          <span key={key}>{renderLatexInlineNodes(node.label, strictMode, key)}</span>
        );
      case 'linebreak':
        return <br key={key} />;
    }
  });
}

function alignClass(align: 'left' | 'center' | 'right' | undefined): string {
  if (align === 'center') return 'text-center';
  if (align === 'right') return 'text-right';
  return 'text-left';
}

function renderLatexBlocks(
  blocks: LatexBlockNode[],
  strictMode: boolean,
  keyPrefix: string
): React.ReactNode[] {
  return blocks.map((block, idx) => {
    const key = `${keyPrefix}-${idx}`;
    switch (block.type) {
      case 'titleblock':
        return (
          <header
            key={key}
            className="border-b border-slate-200 pb-4 text-center dark:border-slate-800 space-y-1"
          >
            {block.title && (
              <h1 className="font-serif-academic text-xl font-bold text-slate-900 dark:text-slate-50">
                {block.title}
              </h1>
            )}
            {block.author && (
              <p className="text-xs text-slate-600 dark:text-slate-300">{block.author}</p>
            )}
            {block.date && (
              <p className="text-[11px] text-slate-400 dark:text-slate-500">{block.date}</p>
            )}
          </header>
        );
      case 'heading': {
        const inner = renderLatexInlineNodes(block.children, strictMode, key);
        const prefix = block.numberLabel ? (
          <span className="mr-2 font-mono text-[0.85em] text-slate-500 dark:text-slate-400">
            {block.numberLabel}
          </span>
        ) : null;
        if (block.level === 1) {
          return (
            <h2
              key={key}
              className="font-serif-academic border-b border-slate-200/80 pb-1 pt-3 text-lg font-bold text-slate-900 dark:border-slate-800 dark:text-slate-50"
            >
              {prefix}
              {inner}
            </h2>
          );
        }
        if (block.level === 2) {
          return (
            <h3
              key={key}
              className="font-serif-academic pt-2 text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {prefix}
              {inner}
            </h3>
          );
        }
        return (
          <h4
            key={key}
            className="font-serif-academic pt-1.5 text-sm font-semibold text-slate-800 dark:text-slate-200"
          >
            {prefix}
            {inner}
          </h4>
        );
      }
      case 'paragraph':
        return (
          <p key={key} className="font-serif-academic leading-relaxed">
            {renderLatexInlineNodes(block.children, strictMode, key)}
          </p>
        );
      case 'display-math':
        return (
          <div
            key={key}
            className="my-3 flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60"
          >
            <div className="min-w-0 flex-1 overflow-x-auto">
              <MathJaxMath latex={block.latex} displayMode strictMode={strictMode} />
            </div>
            {typeof block.eqNumber === 'number' && (
              <span className="shrink-0 font-mono text-xs text-slate-500 dark:text-slate-400">
                ({block.eqNumber})
              </span>
            )}
          </div>
        );
      case 'list': {
        const Tag = block.ordered ? 'ol' : 'ul';
        return (
          <Tag
            key={key}
            className={`my-2 space-y-1 pl-6 font-serif-academic ${
              block.ordered ? 'list-decimal' : 'list-disc'
            }`}
          >
            {block.items.map((item, iIdx) => (
              <li key={`${key}-item-${iIdx}`} className="leading-relaxed">
                {renderLatexInlineNodes(item, strictMode, `${key}-item-${iIdx}`)}
              </li>
            ))}
          </Tag>
        );
      }
      case 'tabular':
        return (
          <div
            key={key}
            className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-900/50"
          >
            <table className="w-full border-collapse text-xs">
              <tbody>
                {block.rows.map((row, rIdx) => (
                  <tr
                    key={`${key}-row-${rIdx}`}
                    className={`${
                      rIdx === 0 ? 'bg-slate-50/90 font-semibold dark:bg-slate-900' : ''
                    } ${
                      row.borderBottom
                        ? 'border-b border-slate-300 dark:border-slate-700'
                        : 'border-b border-slate-200/50 dark:border-slate-800/50'
                    }`}
                  >
                    {row.cells.map((cell, cIdx) => (
                      <td
                        key={`${key}-cell-${rIdx}-${cIdx}`}
                        className={`px-3 py-2 text-slate-800 dark:text-slate-200 ${alignClass(
                          block.align[cIdx]
                        )}`}
                      >
                        {renderLatexInlineNodes(cell, strictMode, `${key}-c-${rIdx}-${cIdx}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      case 'callout':
        return (
          <div
            key={key}
            className="my-3 rounded-lg border border-blue-200/80 bg-blue-50/40 p-3.5 dark:border-blue-900/50 dark:bg-blue-950/20 space-y-1.5"
          >
            <div className="font-serif-academic text-xs font-bold text-blue-800 dark:text-blue-300">
              {block.kind}
              {block.title ? ` (${block.title})` : ''}
            </div>
            <div className="space-y-1.5 text-slate-700 dark:text-slate-300">
              {renderLatexBlocks(block.body, strictMode, `${key}-callout`)}
            </div>
          </div>
        );
      case 'blockquote':
        return (
          <blockquote
            key={key}
            className="my-3 rounded-md border border-slate-200/90 bg-slate-50/75 px-4 py-2.5 italic text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300 space-y-1.5"
          >
            {renderLatexBlocks(block.body, strictMode, `${key}-bq`)}
          </blockquote>
        );
      case 'code':
        return (
          <pre
            key={key}
            className="my-3 overflow-x-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-xs text-slate-100 dark:border-slate-800 dark:bg-slate-950"
          >
            <code>{block.code}</code>
          </pre>
        );
      case 'hr':
        return <hr key={key} className="my-4 border-slate-200 dark:border-slate-800" />;
    }
  });
}

export const LocalLatexView: React.FC<LocalLatexViewProps> = ({
  source,
  fontSize = 14,
  strictMode = false,
  compiler = 'auto',
  preamble = '\\usepackage{amsmath,amssymb,amsfonts,physics}',
  isMathOnly = false,
}) => {
  const inElectron = isElectronApp();
  const [detection, setDetection] = useState<LocalLatexDetection | null>(null);
  const [compileResult, setCompileResult] = useState<LocalLatexCompileResult | null>(null);
  const [compiling, setCompiling] = useState(false);
  const [showLog, setShowLog] = useState(false);

  const parsedDoc = useMemo(() => parseLatexDocument(source || ''), [source]);

  useEffect(() => {
    if (!inElectron) return;
    void detectLocalLatexSupport().then(setDetection);
  }, [inElectron]);

  const handleCompileOsTex = async () => {
    setCompiling(true);
    const res = await compileWithLocalLatex({
      code: source,
      compiler,
      preamble,
      isMathOnly,
    });
    setCompileResult(res);
    setCompiling(false);
  };

  return (
    <div className="space-y-3">
      {/* Local Engine Status Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-slate-50/80 px-3 py-1.5 text-[11px] dark:border-slate-800 dark:bg-slate-900/60">
        <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
          <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
          <span className="font-medium">Local LaTeX Engine</span>
          {parsedDoc.macrosCount > 0 && (
            <span className="rounded bg-blue-100/70 px-1.5 py-0.5 font-mono text-[10px] text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
              {parsedDoc.macrosCount} macro{parsedDoc.macrosCount > 1 ? 's' : ''}
            </span>
          )}
          {inElectron && detection?.available ? (
            <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-3 w-3" />
              <span>OS TeX ready ({detection.engines.join(', ')})</span>
            </span>
          ) : (
            <span className="text-slate-400 dark:text-slate-500">
              Built-in LaTeX Compiler{inElectron ? ' (no OS TeX binary found on PATH)' : ''}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {inElectron && detection?.available && (
            <button
              type="button"
              disabled={compiling}
              onClick={handleCompileOsTex}
              className="inline-flex items-center gap-1 rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Play className="h-3 w-3" />
              <span>{compiling ? 'Compiling...' : `Compile (${compiler})`}</span>
            </button>
          )}
          {compileResult?.log && (
            <button
              type="button"
              onClick={() => setShowLog((s) => !s)}
              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <Terminal className="h-3 w-3" />
              <span>{showLog ? 'Hide Log' : 'TeX Log'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Native OS TeX Error Banner */}
      {compileResult && !compileResult.ok && compileResult.error && (
        <div className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50/80 px-3 py-2 text-xs text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{compileResult.error}</span>
        </div>
      )}

      {/* Optional Compiler Log */}
      {showLog && compileResult?.log && (
        <pre className="max-h-48 overflow-auto rounded-md border border-slate-200 bg-slate-950 p-3 font-mono text-[11px] text-slate-200 dark:border-slate-800">
          {compileResult.log}
        </pre>
      )}

      {/* Compiled Native OS TeX Output (when compiled via pdflatex/xelatex/tectonic in AppImage) */}
      {compileResult?.ok && compileResult.pngDataUrls.length > 0 && (
        <div className="space-y-3">
          {compileResult.pngDataUrls.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Compiled LaTeX page ${i + 1}`}
              className="w-full rounded-md border border-slate-200 bg-white shadow-xs dark:border-slate-700"
            />
          ))}
        </div>
      )}

      {compileResult?.ok &&
        compileResult.pngDataUrls.length === 0 &&
        compileResult.pdfDataUrl && (
          <iframe
            title="Compiled Local LaTeX PDF"
            src={compileResult.pdfDataUrl}
            className="h-[540px] w-full rounded-md border border-slate-200 bg-white dark:border-slate-700"
          />
        )}

      {/* Built-in Client LaTeX Document & Equation Compiler Preview */}
      {(!compileResult?.ok ||
        (compileResult.pngDataUrls.length === 0 && !compileResult.pdfDataUrl)) && (
        <div
          className="space-y-3 text-slate-700 dark:text-slate-300"
          style={{fontSize: `${fontSize}px`}}
        >
          {renderLatexBlocks(parsedDoc.blocks, strictMode, 'latex-doc')}
        </div>
      )}
    </div>
  );
};
