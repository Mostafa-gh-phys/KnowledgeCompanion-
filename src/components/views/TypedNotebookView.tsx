import React, {useState} from 'react';
import {Columns2, Edit3, Eye, Sigma} from 'lucide-react';
import type {InspectorTarget, TypedNotebook, WorkspaceData} from '../../types/workspace';
import {MarkdownMathView} from '../MathRenderer';

interface TypedNotebookViewProps {
  notebook: TypedNotebook;
  data: WorkspaceData;
  onUpdateNotebook: (id: string, patch: Partial<TypedNotebook>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
}

export const TypedNotebookView: React.FC<TypedNotebookViewProps> = ({
  notebook,
  data,
  onUpdateNotebook,
  onSelectInspector,
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');

  const insertEquationSnippet = (latex: string) => {
    const addition = `\n\n$$\n${latex}\n$$\n`;
    onUpdateNotebook(notebook.id, {content: notebook.content + addition});
  };

  const linkedConcepts = data.concepts.filter((c) =>
    notebook.linkedConceptIds.includes(c.id)
  );

  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#0b0e14]">
      {/* Notebook Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#0e121a]">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Notebook title"
              value={notebook.title}
              onChange={(e) => onUpdateNotebook(notebook.id, {title: e.target.value})}
              className="font-display min-w-0 flex-1 bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
            />
          </div>
          <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap shrink-0">{notebook.folder}</span>
            {linkedConcepts.length > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="truncate">
                  {linkedConcepts.map((c, idx) => (
                    <React.Fragment key={c.id}>
                      {idx > 0 && ', '}
                      <button
                        type="button"
                        onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                        className="text-blue-600 hover:underline dark:text-blue-400"
                      >
                        {c.title}
                      </button>
                    </React.Fragment>
                  ))}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              insertEquationSnippet('\\int d^f q\\, G^+(\\mathbf{q}, \\mathbf{q}; E)')
            }
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Sigma className="h-3.5 w-3.5" />
            <span>Insert LaTeX</span>
          </button>

          <div className="flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('edit')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                viewMode === 'edit'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Edit3 className="h-3 w-3" />
              <span>Source</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                viewMode === 'split'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Columns2 className="h-3 w-3" />
              <span>Split</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('preview')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                viewMode === 'preview'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
            >
              <Eye className="h-3 w-3" />
              <span>Preview</span>
            </button>
          </div>
        </div>
      </div>

      {/* Editor & Rendered LaTeX Preview */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {(viewMode === 'edit' || viewMode === 'split') && (
          <div
            className={`flex flex-col ${
              viewMode === 'split'
                ? 'w-1/2 border-r border-slate-200 dark:border-slate-800'
                : 'w-full'
            }`}
          >
            <textarea
              aria-label="Typed notebook Markdown and LaTeX source"
              value={notebook.content}
              onChange={(e) => onUpdateNotebook(notebook.id, {content: e.target.value})}
              style={{fontSize: `${data.settings.editorFontSize}px`}}
              className="h-full w-full resize-none bg-slate-50/40 p-5 font-mono leading-relaxed text-slate-800 focus:outline-none dark:bg-[#090c12] dark:text-slate-200"
              spellCheck={false}
            />
          </div>
        )}

        {(viewMode === 'preview' || viewMode === 'split') && (
          <div
            className={`overflow-y-auto p-6 ${
              viewMode === 'split' ? 'w-1/2' : 'mx-auto w-full max-w-3xl'
            }`}
          >
            <MarkdownMathView
              content={notebook.content}
              fontSize={data.settings.editorFontSize + 1}
              strictMode={data.settings.katexStrictMode}
            />
          </div>
        )}
      </div>
    </div>
  );
};
