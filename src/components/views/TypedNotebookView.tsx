import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  Check,
  Columns2,
  Edit3,
  Eye,
  FileUp,
  Folder,
  Network,
  Plus,
  Sigma,
  Sparkles,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import type {
  InspectorTarget,
  TypedNotebook,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {MarkdownMathView} from '../MathRenderer';
import {extractConceptMentions} from '../../utils/importParsers';
import {convertLatexToMarkdown} from '../../utils/latexDocumentParser';
import {EntitySwitcher} from '../EntitySwitcher';
import {LabelChipsEditor} from '../LabelChipsEditor';
import {TexcellentEditor} from '../TexcellentEditor';

interface TypedNotebookViewProps {
  notebook: TypedNotebook;
  data: WorkspaceData;
  onUpdateNotebook: (id: string, patch: Partial<TypedNotebook>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onGenerateMapFromNotebook: (notebook: TypedNotebook) => void;
  onCreateConceptFromLabel: (label: string, notebookId: string) => void;
  onRenameConcept: (conceptId: string, newTitle: string) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateNotebook?: () => void;
  onImportLatexNotebook?: (title: string, markdown: string) => void;
}

export const TypedNotebookView: React.FC<TypedNotebookViewProps> = ({
  notebook,
  data,
  onUpdateNotebook,
  onSelectInspector,
  onGenerateMapFromNotebook,
  onCreateConceptFromLabel,
  onRenameConcept,
  onOpenTab,
  onCreateNotebook,
  onImportLatexNotebook,
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [labelEditorOpen, setLabelEditorOpen] = useState(false);
  const [customLabel, setCustomLabel] = useState('');
  const [editingConceptId, setEditingConceptId] = useState<string | null>(null);
  const [editingConceptTitle, setEditingConceptTitle] = useState('');
  const [showLineNumbers, setShowLineNumbers] = useState(data.settings.showLineNumbers);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [texDraft, setTexDraft] = useState('');
  const [texFileTitle, setTexFileTitle] = useState('');
  const [importMode, setImportMode] = useState<'new' | 'append' | 'replace'>('new');
  const popoverRef = useRef<HTMLDivElement>(null);
  const texFileInputRef = useRef<HTMLInputElement>(null);

  const convertedPreview = useMemo(() => {
    if (!texDraft.trim()) return null;
    return convertLatexToMarkdown(texDraft, texFileTitle || undefined);
  }, [texDraft, texFileTitle]);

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
              onClick={() => {
                setTexDraft('');
                setTexFileTitle('');
                setImportModalOpen(true);
              }}
              title="Import a .tex LaTeX document and convert it to Markdown + MathJax 3"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileUp className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Import .tex</span>
            </button>

            <button
              type="button"
              onClick={() =>
                insertEquationSnippet('\\int d^f q\\, G^+(\\mathbf{q}, \\mathbf{q}; E)')
              }
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Sigma className="h-3.5 w-3.5" />
              <span>Insert Math</span>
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
            className={`flex min-h-0 flex-col ${
              viewMode === 'split'
                ? 'w-1/2 border-r border-slate-200 dark:border-slate-800'
                : 'w-full'
            }`}
          >
            <TexcellentEditor
              ariaLabel="Typed notebook Markdown and MathJax source"
              value={notebook.content}
              onChange={(nextContent) => onUpdateNotebook(notebook.id, {content: nextContent})}
              fontSize={data.settings.editorFontSize}
              showLineNumbers={showLineNumbers}
              onToggleLineNumbers={() => setShowLineNumbers((v) => !v)}
              strictMode={data.settings.katexStrictMode}
              conceptTitles={data.concepts.map((c) => c.title)}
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

      {/* Import LaTeX (.tex) Document Modal */}
      {importModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Import LaTeX document"
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-50">
                  Import LaTeX Document (.tex) to Typed Notebook
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Expands <code className="font-mono">\newcommand</code> macros and converts sections, equations, lists, and tabulars into Markdown + MathJax 3.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close import modal"
                onClick={() => setImportModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <input
                    ref={texFileInputRef}
                    type="file"
                    accept=".tex,.latex,.ltx,text/x-tex,text/plain"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setTexFileTitle(file.name.replace(/\.(tex|latex|ltx)$/i, ''));
                      const reader = new FileReader();
                      reader.onload = () => {
                        setTexDraft(String(reader.result ?? ''));
                      };
                      reader.readAsText(file);
                      e.target.value = '';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => texFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    <Upload className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Choose .tex File</span>
                  </button>
                  {texFileTitle && (
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {texFileTitle}.tex
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-800">
                  {(
                    [
                      {id: 'new', label: 'New Notebook'},
                      {id: 'append', label: 'Append Here'},
                      {id: 'replace', label: 'Replace Here'},
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setImportMode(opt.id)}
                      className={`rounded px-2 py-1 font-medium transition-colors ${
                        importMode === opt.id
                          ? 'bg-white text-blue-700 shadow-xs dark:bg-slate-900 dark:text-blue-300'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="tex-import-textarea"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Paste or inspect LaTeX source
                </label>
                <textarea
                  id="tex-import-textarea"
                  aria-label="LaTeX document source to import"
                  rows={10}
                  value={texDraft}
                  onChange={(e) => setTexDraft(e.target.value)}
                  placeholder="\\documentclass{article}\n\\title{My Research Note}\n\\begin{document}\n\\maketitle\n\\section{Overview}\n...\n\\end{document}"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {convertedPreview && (
                <div className="rounded-md border border-blue-200/80 bg-blue-50/50 px-3 py-2 text-xs text-slate-700 dark:border-blue-900/50 dark:bg-blue-950/30 dark:text-slate-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium">
                      Ready: {convertedPreview.title || 'Imported LaTeX Note'}
                    </span>
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {convertedPreview.equationCount} eqs · {convertedPreview.tableCount} tables ·{' '}
                      {convertedPreview.macrosExpanded} macros expanded
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setImportModalOpen(false)}
                className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!convertedPreview}
                onClick={() => {
                  if (!convertedPreview) return;
                  if (importMode === 'new' && onImportLatexNotebook) {
                    onImportLatexNotebook(
                      convertedPreview.title || `Imported Note ${data.typedNotebooks.length + 1}`,
                      convertedPreview.markdown
                    );
                  } else if (importMode === 'append') {
                    const nextContent = notebook.content.trim()
                      ? `${notebook.content.trim()}\n\n${convertedPreview.markdown}`
                      : convertedPreview.markdown;
                    onUpdateNotebook(notebook.id, {content: nextContent});
                  } else {
                    onUpdateNotebook(notebook.id, {
                      title: convertedPreview.title || notebook.title,
                      content: convertedPreview.markdown,
                    });
                  }
                  setImportModalOpen(false);
                }}
                className="rounded-md bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-40"
              >
                Convert &amp; Import
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

