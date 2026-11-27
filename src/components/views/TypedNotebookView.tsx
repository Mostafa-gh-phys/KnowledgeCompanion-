import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  Columns2,
  Edit3,
  Eye,
  Network,
  Plus,
  Sigma,
  Sparkles,
  Tag,
} from 'lucide-react';
import type {InspectorTarget, TypedNotebook, WorkspaceData} from '../../types/workspace';
import {MarkdownMathView} from '../MathRenderer';
import {extractConceptMentions} from '../../utils/importParsers';

interface TypedNotebookViewProps {
  notebook: TypedNotebook;
  data: WorkspaceData;
  onUpdateNotebook: (id: string, patch: Partial<TypedNotebook>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onGenerateMapFromNotebook: (notebook: TypedNotebook) => void;
  onCreateConceptFromLabel: (label: string, notebookId: string) => void;
}

export const TypedNotebookView: React.FC<TypedNotebookViewProps> = ({
  notebook,
  data,
  onUpdateNotebook,
  onSelectInspector,
  onGenerateMapFromNotebook,
  onCreateConceptFromLabel,
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [labelEditorOpen, setLabelEditorOpen] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setLabelEditorOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const insertEquationSnippet = (latex: string) => {
    const addition = `\n\n$$\n${latex}\n$$\n`;
    onUpdateNotebook(notebook.id, {content: notebook.content + addition});
  };

  const handleAutoDetectConcepts = () => {
    const {matchedConceptIds} = extractConceptMentions(notebook.content, data.concepts);
    const merged = Array.from(new Set([...notebook.linkedConceptIds, ...matchedConceptIds]));
    onUpdateNotebook(notebook.id, {
      linkedConceptIds: merged,
      autoDetectConcepts: true,
    });
  };

  const toggleLinkedConcept = (conceptId: string) => {
    const exists = notebook.linkedConceptIds.includes(conceptId);
    const next = exists
      ? notebook.linkedConceptIds.filter((id) => id !== conceptId)
      : [...notebook.linkedConceptIds, conceptId];
    onUpdateNotebook(notebook.id, {linkedConceptIds: next});
  };

  const linkedConcepts = data.concepts.filter((c) =>
    notebook.linkedConceptIds.includes(c.id)
  );
  const detectedInfo = extractConceptMentions(notebook.content, data.concepts);

  return (
    <div className="flex h-full flex-col bg-theme-surface">
      {/* Notebook Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-theme-surface px-4 py-2 dark:border-slate-800">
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

          {/* Editable Folder & Blue Concept Labels Row */}
          <div className="relative flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <span className="inline-grid items-center">
              <span
                aria-hidden="true"
                className="invisible col-start-1 row-start-1 whitespace-pre text-[11px]"
              >
                {notebook.folder || 'Folder'}
              </span>
              <input
                type="text"
                aria-label="Notebook folder"
                value={notebook.folder}
                onChange={(e) => onUpdateNotebook(notebook.id, {folder: e.target.value})}
                className="col-start-1 row-start-1 w-full min-w-[36px] bg-transparent text-[11px] text-slate-500 hover:text-slate-800 focus:text-slate-900 focus:outline-none dark:text-slate-400 dark:focus:text-slate-100"
                title="Click to rename notebook folder"
              />
            </span>
            <span aria-hidden="true">·</span>

            {linkedConcepts.length > 0 ? (
              <span className="truncate max-w-md">
                {linkedConcepts.map((c, idx) => (
                  <React.Fragment key={c.id}>
                    {idx > 0 && ', '}
                    <button
                      type="button"
                      onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                      className="text-blue-600 hover:underline dark:text-blue-400"
                      title="Click to inspect concept"
                    >
                      {c.title}
                    </button>
                  </React.Fragment>
                ))}
              </span>
            ) : (
              <span className="text-slate-400">No linked concept labels</span>
            )}

            <div className="relative inline-block" ref={popoverRef}>
              <button
                type="button"
                onClick={() => setLabelEditorOpen((o) => !o)}
                className="ml-1 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Tag className="h-3 w-3" />
                <span>Edit labels</span>
              </button>

              {labelEditorOpen && (
                <div className="absolute left-0 top-6 z-40 w-72 rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                  <div className="flex items-center justify-between pb-2">
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                      Linked Concept Labels
                    </span>
                    <button
                      type="button"
                      onClick={handleAutoDetectConcepts}
                      className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 hover:bg-blue-100 dark:bg-blue-950/60 dark:text-blue-300"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Auto-detect</span>
                    </button>
                  </div>

                  <div className="max-h-40 space-y-1 overflow-y-auto border-y border-slate-100 py-2 dark:border-slate-800">
                    {data.concepts.map((c) => {
                      const active = notebook.linkedConceptIds.includes(c.id);
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => toggleLinkedConcept(c.id)}
                          className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          <span className={active ? 'font-medium text-blue-600 dark:text-blue-400' : 'text-slate-700 dark:text-slate-300'}>
                            {c.title}
                          </span>
                          {active && <Check className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />}
                        </button>
                      );
                    })}
                  </div>

                  {detectedInfo.detectedLabels.length > 0 && (
                    <div className="pt-2">
                      <div className="text-[11px] font-medium text-slate-400">
                        Detected from headings & bold text:
                      </div>
                      <div className="mt-1 flex flex-wrap gap-1">
                        {detectedInfo.detectedLabels.slice(0, 5).map((lbl) => (
                          <button
                            key={lbl}
                            type="button"
                            onClick={() => {
                              onCreateConceptFromLabel(lbl, notebook.id);
                              setLabelEditorOpen(false);
                            }}
                            className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-600 hover:border-blue-400 hover:text-blue-600 dark:border-slate-700 dark:text-slate-300"
                            title="Create concept from this label & link"
                          >
                            + {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <form
                    className="mt-2.5 flex gap-1.5"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!customLabel.trim()) return;
                      onCreateConceptFromLabel(customLabel.trim(), notebook.id);
                      setCustomLabel('');
                    }}
                  >
                    <input
                      type="text"
                      placeholder="New concept label..."
                      value={customLabel}
                      onChange={(e) => setCustomLabel(e.target.value)}
                      className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                    />
                    <button
                      type="submit"
                      aria-label="Create concept label"
                      className="inline-flex items-center justify-center rounded bg-blue-600 px-2 py-1 text-xs font-medium text-white hover:bg-blue-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onGenerateMapFromNotebook(notebook)}
            title="Auto-generate a concept diagram from this notebook's concepts, headings, and equations"
            className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 whitespace-nowrap shrink-0 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
          >
            <Network className="h-3.5 w-3.5" />
            <span>Generate Map</span>
          </button>

          <button
            type="button"
            onClick={() =>
              insertEquationSnippet('\\int d^f q\\, G^+(\\mathbf{q}, \\mathbf{q}; E)')
            }
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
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
              className="h-full w-full resize-none bg-theme-canvas p-5 font-mono leading-relaxed text-slate-800 focus:outline-none dark:text-slate-200"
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
