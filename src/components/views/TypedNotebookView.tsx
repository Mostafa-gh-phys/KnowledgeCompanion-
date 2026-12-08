import React, {useEffect, useRef, useState} from 'react';
import {
  Check,
  Columns2,
  Edit3,
  Eye,
  Folder,
  Network,
  Plus,
  Sigma,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import type {
  InspectorTarget,
  TypedNotebook,
  WorkspaceData,
  WorkspaceSettings,
  WorkspaceTabKind,
} from '../../types/workspace';
import {MarkdownMathView} from '../MathRenderer';
import {LocalLatexView} from '../LocalLatexView';
import {extractConceptMentions} from '../../utils/importParsers';
import {EntitySwitcher} from '../EntitySwitcher';
import {LabelChipsEditor} from '../LabelChipsEditor';
import {LatexAutocompleteField} from '../LatexAutocompleteField';

interface TypedNotebookViewProps {
  notebook: TypedNotebook;
  data: WorkspaceData;
  onUpdateNotebook: (id: string, patch: Partial<TypedNotebook>) => void;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onGenerateMapFromNotebook: (notebook: TypedNotebook) => void;
  onCreateConceptFromLabel: (label: string, notebookId: string) => void;
  onRenameConcept: (conceptId: string, newTitle: string) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateNotebook?: () => void;
}

export const TypedNotebookView: React.FC<TypedNotebookViewProps> = ({
  notebook,
  data,
  onUpdateNotebook,
  onUpdateSettings,
  onSelectInspector,
  onGenerateMapFromNotebook,
  onCreateConceptFromLabel,
  onRenameConcept,
  onOpenTab,
  onCreateNotebook,
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [labelEditorOpen, setLabelEditorOpen] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [editingConceptId, setEditingConceptId] = useState<string | null>(null);
  const [editingConceptTitle, setEditingConceptTitle] = useState('');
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

  const commitConceptRename = (conceptId: string) => {
    const clean = editingConceptTitle.trim();
    if (clean) {
      onRenameConcept(conceptId, clean);
    }
    setEditingConceptId(null);
    setEditingConceptTitle('');
  };

  const linkedConcepts = data.concepts.filter((c) =>
    notebook.linkedConceptIds.includes(c.id)
  );
  const detectedInfo = extractConceptMentions(notebook.content, data.concepts);
  const datalistId = `concept-suggestions-${notebook.id}`;

  return (
    <div className="flex h-full flex-col bg-theme-surface">
      {/* Notebook Toolbar */}
      <div className="space-y-2 border-b border-slate-200 bg-theme-surface px-4 py-2.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
            <EntitySwitcher
              entityLabel="Notebook"
              items={data.typedNotebooks.map((nb) => ({
                id: nb.id,
                label: nb.title,
              }))}
              activeId={notebook.id}
              onSelect={(id) => {
                const chosen = data.typedNotebooks.find((n) => n.id === id);
                if (chosen) {
                  onOpenTab('typed-notebook', chosen.id, chosen.title);
                }
              }}
              onCreateNew={onCreateNotebook}
              newButtonLabel="New Note"
            />
            <input
              type="text"
              aria-label="Notebook title"
              value={notebook.title}
              onChange={(e) => onUpdateNotebook(notebook.id, {title: e.target.value})}
              className="font-display min-w-[160px] flex-1 bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
            />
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

            <div
              role="group"
              aria-label="Rendering engine"
              className="flex items-center rounded-md border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onUpdateSettings({latexEngine: 'markdown-katex'})}
                title="Use built-in GFM Markdown + KaTeX renderer"
                className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                  data.settings.latexEngine === 'markdown-katex'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                MD + KaTeX
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({latexEngine: 'local-latex'})}
                title="Use Local LaTeX Engine for LaTeX documents & formulas"
                className={`rounded px-2 py-0.5 text-[11px] font-medium whitespace-nowrap ${
                  data.settings.latexEngine === 'local-latex'
                    ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Local LaTeX
              </button>
            </div>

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

        {/* Folder, Inline Editable Blue Concept Labels, and Note Tags */}
        <div className="flex flex-wrap items-center gap-2 text-[11px]">
          <div className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
            <Folder className="h-3 w-3 text-slate-400" />
            <input
              type="text"
              aria-label="Notebook folder"
              value={notebook.folder}
              onChange={(e) => onUpdateNotebook(notebook.id, {folder: e.target.value})}
              placeholder="Folder..."
              className="w-36 bg-transparent text-[11px] font-medium text-slate-700 focus:outline-none dark:text-slate-200"
              title="Edit notebook folder"
            />
          </div>

          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Concepts:
          </span>

          {linkedConcepts.map((c) =>
            editingConceptId === c.id ? (
              <input
                key={c.id}
                type="text"
                autoFocus
                aria-label={`Rename concept label ${c.title}`}
                value={editingConceptTitle}
                onChange={(e) => setEditingConceptTitle(e.target.value)}
                onBlur={() => commitConceptRename(c.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitConceptRename(c.id);
                  } else if (e.key === 'Escape') {
                    setEditingConceptId(null);
                  }
                }}
                className="w-36 rounded border border-blue-500 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-slate-100"
              />
            ) : (
              <span
                key={c.id}
                className="inline-flex items-center gap-1 rounded-md border border-blue-200 bg-blue-50/70 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
              >
                <button
                  type="button"
                  onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                  className="hover:underline"
                  title="Inspect concept in right panel"
                >
                  {c.title}
                </button>
                <button
                  type="button"
                  aria-label={`Rename concept ${c.title}`}
                  onClick={() => {
                    setEditingConceptId(c.id);
                    setEditingConceptTitle(c.title);
                  }}
                  title="Rename concept label"
                  className="opacity-65 hover:opacity-100"
                >
                  <Edit3 className="h-2.5 w-2.5" />
                </button>
                <button
                  type="button"
                  aria-label={`Unlink concept ${c.title}`}
                  onClick={() => toggleLinkedConcept(c.id)}
                  title="Unlink from this notebook"
                  className="opacity-65 hover:text-rose-600 hover:opacity-100"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            )
          )}

          {/* Always-visible inline form to create or link a concept label */}
          <form
            className="inline-flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (!customLabel.trim()) return;
              onCreateConceptFromLabel(customLabel.trim(), notebook.id);
              setCustomLabel('');
            }}
          >
            <input
              type="text"
              list={datalistId}
              aria-label="Add or link concept label"
              placeholder="+ Concept label..."
              value={customLabel}
              onChange={(e) => setCustomLabel(e.target.value)}
              className="w-32 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <datalist id={datalistId}>
              {data.concepts.map((c) => (
                <option key={c.id} value={c.title} />
              ))}
            </datalist>
            <button
              type="submit"
              aria-label="Create or link concept label"
              disabled={!customLabel.trim()}
              className="inline-flex items-center gap-0.5 rounded bg-blue-600 px-1.5 py-0.5 text-[11px] font-medium text-white hover:bg-blue-700 disabled:opacity-40"
            >
              <Plus className="h-3 w-3" />
              <span>Link</span>
            </button>
          </form>

          <button
            type="button"
            onClick={handleAutoDetectConcepts}
            title="Scan Markdown headings, [[links]], and bold terms to attach matching concepts"
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Sparkles className="h-3 w-3 text-blue-500" />
            <span>Auto-detect</span>
          </button>

          <div className="relative inline-block" ref={popoverRef}>
            <button
              type="button"
              onClick={() => setLabelEditorOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Tag className="h-3 w-3" />
              <span>All concepts</span>
            </button>

            {labelEditorOpen && (
              <div className="absolute left-0 top-6 z-40 w-72 rounded-lg border border-slate-200 bg-white p-3 shadow-lg dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center justify-between pb-2">
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Toggle Project Concepts
                  </span>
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
                        <span
                          className={
                            active
                              ? 'font-medium text-blue-600 dark:text-blue-400'
                              : 'text-slate-700 dark:text-slate-300'
                          }
                        >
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
              </div>
            )}
          </div>

          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">|</span>

          <LabelChipsEditor
            compact
            prefixLabel="Note tags:"
            labels={notebook.tags ?? []}
            onChange={(tags) => onUpdateNotebook(notebook.id, {tags})}
            placeholder="Add tag..."
          />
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
            <LatexAutocompleteField
              ariaLabel="Typed notebook Markdown and LaTeX source"
              value={notebook.content}
              onChange={(nextContent) => onUpdateNotebook(notebook.id, {content: nextContent})}
              style={{fontSize: `${data.settings.editorFontSize}px`}}
              strictMode={data.settings.katexStrictMode}
              enableAutoPair={false}
              wrapperClassName="relative h-full w-full"
              popupPlacement="inside-bottom"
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
            {data.settings.latexEngine === 'local-latex' ? (
              <LocalLatexView
                source={notebook.content}
                fontSize={data.settings.editorFontSize + 1}
                strictMode={data.settings.katexStrictMode}
                compiler={data.settings.localLatexCompiler}
                preamble={data.settings.localLatexPreamble}
              />
            ) : (
              <MarkdownMathView
                content={notebook.content}
                fontSize={data.settings.editorFontSize + 1}
                strictMode={data.settings.katexStrictMode}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

