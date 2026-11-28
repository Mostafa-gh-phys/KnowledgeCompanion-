import React, {useState} from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  FileText,
  GitBranch,
  HelpCircle,
  Link2,
  MessageSquare,
  Paperclip,
  Plus,
  Sigma,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  Concept,
  ConceptType,
  Equation,
  InspectorTarget,
  PdfDocument,
  RelationshipKind,
  WorkspaceData,
  WorkspaceTabKind,
} from '../types/workspace';
import {KatexMath} from './MathRenderer';
import {LabelChipsEditor} from './LabelChipsEditor';
import {LatexAutocompleteField} from './LatexAutocompleteField';

interface RightInspectorProps {
  data: WorkspaceData;
  target: InspectorTarget;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onUpdateConcept: (id: string, patch: Partial<Concept>) => void;
  onUpdateEquation: (id: string, patch: Partial<Equation>) => void;
  onUpdatePdf: (id: string, patch: Partial<PdfDocument>) => void;
  onJumpToPdfPage?: (pdfId: string, pageNumber: number) => void;
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  data,
  target,
  onSelectInspector,
  onOpenTab,
  onUpdateConcept,
  onUpdateEquation,
  onUpdatePdf,
  onJumpToPdfPage,
}) => {
  const [newRelTarget, setNewRelTarget] = useState('');
  const [newRelKind, setNewRelKind] = useState<RelationshipKind>('depends on');
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newAssumption, setNewAssumption] = useState('');
  const [newSymbolLatex, setNewSymbolLatex] = useState('');
  const [newSymbolMeaning, setNewSymbolMeaning] = useState('');
  const [newSymbolUnits, setNewSymbolUnits] = useState('');
  const [newBookmarkPage, setNewBookmarkPage] = useState('1');
  const [newBookmarkLabel, setNewBookmarkLabel] = useState('');
  const [newAnnotationComment, setNewAnnotationComment] = useState('');
  const [newAnnotationPage, setNewAnnotationPage] = useState('1');

  const renderHeader = (kicker: string, title: string, icon: React.ReactNode) => (
    <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
        {icon}
        <span>{kicker}</span>
      </div>
      <h2 className="font-display mt-0.5 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
    </div>
  );

  if (!target) {
    return (
      <aside
        aria-label="Context inspector"
        className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-theme-surface dark:border-slate-800"
      >
        {renderHeader('Inspector', 'No selection', <Sparkles className="h-3.5 w-3.5" />)}
        <div className="p-4 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Select a concept node, equation, derivation step, or PDF document in the workspace to inspect and edit its structured properties.
        </div>
      </aside>
    );
  }

  // 1. CONCEPT INSPECTOR
  if (target.kind === 'concept') {
    const concept = data.concepts.find((c) => c.id === target.id);
    if (!concept) return null;

    const linkedEquations = data.equations.filter((e) => concept.equationIds.includes(e.id));
    const availableEquations = data.equations.filter((e) => !concept.equationIds.includes(e.id));
    const linkedNotebooks = data.typedNotebooks.filter((n) => concept.notebookIds.includes(n.id));
    const linkedRefs = data.references.filter((r) => concept.referenceIds.includes(r.id));
    const otherConcepts = data.concepts.filter((c) => c.id !== concept.id);

    return (
      <aside
        aria-label="Concept inspector"
        className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-theme-surface dark:border-slate-800"
      >
        {renderHeader('Concept Inspector', concept.title, <Sparkles className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />)}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {/* Title, Type, Description */}
          <section className="space-y-3 p-4">
            <div>
              <label
                htmlFor="inspector-concept-title"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Title
              </label>
              <input
                id="inspector-concept-title"
                type="text"
                value={concept.title}
                onChange={(e) => onUpdateConcept(concept.id, {title: e.target.value})}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <label
                htmlFor="inspector-concept-type"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Type
              </label>
              <select
                id="inspector-concept-type"
                value={concept.type}
                onChange={(e) =>
                  onUpdateConcept(concept.id, {type: e.target.value as ConceptType})
                }
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {(['Definition', 'Theorem', 'Conjecture', 'Phenomenon', 'Technique', 'Operator'] as ConceptType[]).map(
                  (t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  )
                )}
              </select>
            </div>

            <div>
              <span className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Labels
              </span>
              <LabelChipsEditor
                compact
                labels={concept.labels ?? []}
                onChange={(labels) => onUpdateConcept(concept.id, {labels})}
                placeholder="Add label..."
              />
            </div>

            <div>
              <label
                htmlFor="inspector-concept-desc"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Description
              </label>
              <textarea
                id="inspector-concept-desc"
                rows={4}
                value={concept.description}
                onChange={(e) => onUpdateConcept(concept.id, {description: e.target.value})}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs leading-relaxed text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>
          </section>

          {/* Relationships */}
          <section className="space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Link2 className="h-3.5 w-3.5 text-slate-400" />
                <span>Relationships ({concept.relationships.length})</span>
              </h3>
            </div>
            {concept.relationships.length === 0 ? (
              <p className="text-xs text-slate-400">No semantic links yet.</p>
            ) : (
              <ul className="space-y-1.5">
                {concept.relationships.map((rel) => {
                  const related = data.concepts.find((c) => c.id === rel.targetConceptId);
                  return (
                    <li
                      key={rel.id}
                      className="flex items-center justify-between gap-2 rounded-md border border-slate-200/80 bg-slate-50/60 px-2.5 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (related) {
                            onSelectInspector({kind: 'concept', id: related.id});
                          }
                        }}
                        className="min-w-0 flex-1 text-left hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <div className="text-[11px] text-slate-400">{rel.kind}</div>
                        <div className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {related?.title ?? 'Unknown concept'}
                        </div>
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove relationship to ${related?.title ?? 'concept'}`}
                        onClick={() =>
                          onUpdateConcept(concept.id, {
                            relationships: concept.relationships.filter((r) => r.id !== rel.id),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            {otherConcepts.length > 0 && (
              <div className="flex gap-1.5 pt-1">
                <select
                  aria-label="Relationship kind"
                  value={newRelKind}
                  onChange={(e) => setNewRelKind(e.target.value as RelationshipKind)}
                  className="w-28 rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="depends on">depends on</option>
                  <option value="generalizes">generalizes</option>
                  <option value="derives">derives</option>
                  <option value="contrasts with">contrasts with</option>
                  <option value="exemplifies">exemplifies</option>
                </select>
                <select
                  aria-label="Target concept"
                  value={newRelTarget}
                  onChange={(e) => setNewRelTarget(e.target.value)}
                  className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">Link concept...</option>
                  {otherConcepts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  aria-label="Add relationship"
                  disabled={!newRelTarget}
                  onClick={() => {
                    if (!newRelTarget) return;
                    onUpdateConcept(concept.id, {
                      relationships: [
                        ...concept.relationships,
                        {
                          id: `rel-${Date.now()}`,
                          kind: newRelKind,
                          targetConceptId: newRelTarget,
                        },
                      ],
                    });
                    setNewRelTarget('');
                  }}
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-900 text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Equations */}
          <section className="space-y-2.5 p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Sigma className="h-3.5 w-3.5 text-slate-400" />
                <span>Equations ({linkedEquations.length})</span>
              </h3>
              {availableEquations.length > 0 && (
                <select
                  aria-label="Link equation"
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onUpdateConcept(concept.id, {
                      equationIds: [...concept.equationIds, e.target.value],
                    });
                  }}
                  className="max-w-[130px] rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">+ Link eq...</option>
                  {availableEquations.map((eq) => (
                    <option key={eq.id} value={eq.id}>
                      {eq.label} {eq.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {linkedEquations.map((eq) => (
              <div
                key={eq.id}
                className="rounded-md border border-slate-200/80 bg-slate-50/60 p-2.5 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectInspector({kind: 'equation', id: eq.id})}
                    className="truncate text-left text-xs font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {eq.label} · {eq.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Open ${eq.title} tab`}
                    onClick={() => onOpenTab('equation', eq.id, `${eq.label} ${eq.title}`)}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-1.5 overflow-x-auto text-[11px]">
                  <KatexMath latex={eq.latex} strictMode={data.settings.katexStrictMode} />
                </div>
              </div>
            ))}
          </section>

          {/* Notes */}
          <section className="space-y-2 p-4">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">Notes</h3>
            <textarea
              aria-label="Concept inline notes"
              rows={3}
              value={concept.inlineNotes}
              onChange={(e) => onUpdateConcept(concept.id, {inlineNotes: e.target.value})}
              className="w-full rounded-md border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 text-xs leading-relaxed text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:bg-slate-950"
            />
            {linkedNotebooks.length > 0 && (
              <div className="space-y-1">
                {linkedNotebooks.map((nb) => (
                  <button
                    key={nb.id}
                    type="button"
                    onClick={() => onOpenTab('typed-notebook', nb.id, nb.title)}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    <span className="truncate">{nb.title}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Attachments */}
          <section className="space-y-2 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Paperclip className="h-3.5 w-3.5 text-slate-400" />
              <span>Attachments ({concept.attachments.length})</span>
            </h3>
            {concept.attachments.length === 0 ? (
              <p className="text-xs text-slate-400">No attached figures or datasets.</p>
            ) : (
              <ul className="space-y-1.5">
                {concept.attachments.map((att) => (
                  <li
                    key={att.id}
                    className="rounded border border-slate-200/80 px-2.5 py-1.5 text-xs dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between font-medium text-slate-800 dark:text-slate-200">
                      <span className="truncate">{att.name}</span>
                      <span className="font-mono text-[11px] text-slate-400">{att.sizeLabel}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {att.urlOrNote}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* References */}
          <section className="space-y-2 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>References ({linkedRefs.length})</span>
            </h3>
            {linkedRefs.map((ref) => (
              <button
                key={ref.id}
                type="button"
                onClick={() => {
                  if (ref.pdfId) {
                    const pdf = data.pdfs.find((p) => p.id === ref.pdfId);
                    if (pdf) onOpenTab('pdf', pdf.id, pdf.title);
                  } else {
                    onOpenTab('reference', ref.id, ref.citeKey);
                  }
                }}
                className="block w-full rounded border border-slate-200/80 px-2.5 py-1.5 text-left text-xs hover:border-blue-400 dark:border-slate-800"
              >
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  {ref.citeKey} · {ref.year}
                </div>
                <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {ref.title}
                </div>
              </button>
            ))}
          </section>

          {/* Review Questions */}
          <section className="space-y-2.5 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
              <span>Review questions ({concept.reviewQuestions.length})</span>
            </h3>
            <ul className="space-y-2">
              {concept.reviewQuestions.map((rq) => (
                <li
                  key={rq.id}
                  className="rounded-md border border-slate-200/80 bg-slate-50/50 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <p className="font-medium text-slate-800 dark:text-slate-200">{rq.question}</p>
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{rq.answer}</p>
                </li>
              ))}
            </ul>
            <div className="space-y-1.5 pt-1">
              <input
                type="text"
                placeholder="New review question..."
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Expected answer..."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                disabled={!newQuestion.trim() || !newAnswer.trim()}
                onClick={() => {
                  onUpdateConcept(concept.id, {
                    reviewQuestions: [
                      ...concept.reviewQuestions,
                      {
                        id: `rq-${Date.now()}`,
                        question: newQuestion.trim(),
                        answer: newAnswer.trim(),
                        easeFactor: 2.5,
                        intervalDays: 1,
                        repetitions: 0,
                        dueAt: new Date().toISOString(),
                      },
                    ],
                  });
                  setNewQuestion('');
                  setNewAnswer('');
                }}
                className="w-full rounded bg-slate-900 py-1.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                Add review question
              </button>
            </div>
          </section>
        </div>
      </aside>
    );
  }

  // 2. EQUATION INSPECTOR
  if (target.kind === 'equation') {
    const eq = data.equations.find((e) => e.id === target.id);
    if (!eq) return null;

    const linkedDerivations = data.derivations.filter((d) => eq.derivationIds.includes(d.id));
    const availableDerivations = data.derivations.filter((d) => !eq.derivationIds.includes(d.id));
    const linkedConcepts = data.concepts.filter((c) => eq.conceptIds.includes(c.id));
    const availableConcepts = data.concepts.filter((c) => !eq.conceptIds.includes(c.id));
    const linkedRefs = data.references.filter((r) => eq.referenceIds.includes(r.id));

    return (
      <aside
        aria-label="Equation inspector"
        className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-theme-surface dark:border-slate-800"
      >
        {renderHeader('Equation Inspector', `${eq.label} · ${eq.title}`, <Sigma className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />)}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {/* LaTeX source & Preview */}
          <section className="space-y-3 p-4">
            <div>
              <label
                htmlFor="inspector-eq-latex"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                LaTeX source
              </label>
              <LatexAutocompleteField
                id="inspector-eq-latex"
                ariaLabel="LaTeX source"
                rows={4}
                value={eq.latex}
                onChange={(nextLatex) => onUpdateEquation(eq.id, {latex: nextLatex})}
                strictMode={data.settings.katexStrictMode}
                className="mt-1 w-full rounded-md border border-slate-200 bg-slate-50 p-2 font-mono text-xs text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-950"
              />
            </div>

            <div>
              <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Preview
              </div>
              <div className="mt-1 rounded-md border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <KatexMath latex={eq.latex} displayMode strictMode={data.settings.katexStrictMode} />
              </div>
            </div>
          </section>

          {/* Editable Assumptions */}
          <section className="space-y-2 p-4">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Assumptions ({eq.assumptions.length})
            </h3>
            <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
              {eq.assumptions.map((a, idx) => (
                <li
                  key={idx}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    aria-label={`Inspector assumption ${idx + 1}`}
                    value={a}
                    onChange={(e) =>
                      onUpdateEquation(eq.id, {
                        assumptions: eq.assumptions.map((item, i) =>
                          i === idx ? e.target.value : item
                        ),
                      })
                    }
                    className="min-w-0 flex-1 rounded border border-slate-200 bg-slate-50/80 px-2 py-1 text-xs text-slate-800 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
                  />
                  <button
                    type="button"
                    aria-label="Remove assumption"
                    onClick={() =>
                      onUpdateEquation(eq.id, {
                        assumptions: eq.assumptions.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex gap-1.5 pt-1">
              <input
                type="text"
                aria-label="New assumption"
                placeholder="Add assumption..."
                value={newAssumption}
                onChange={(e) => setNewAssumption(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && newAssumption.trim()) {
                    e.preventDefault();
                    onUpdateEquation(eq.id, {
                      assumptions: [...eq.assumptions, newAssumption.trim()],
                    });
                    setNewAssumption('');
                  }
                }}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                aria-label="Add assumption"
                disabled={!newAssumption.trim()}
                onClick={() => {
                  onUpdateEquation(eq.id, {
                    assumptions: [...eq.assumptions, newAssumption.trim()],
                  });
                  setNewAssumption('');
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded bg-slate-900 text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>

          {/* Editable Symbols */}
          <section className="space-y-2 p-4">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Symbols ({eq.symbols.length})
            </h3>
            <div className="space-y-2">
              {eq.symbols.map((sym, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 rounded border border-slate-200/80 bg-slate-50/40 p-2 text-xs dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      <span className="shrink-0">
                        <KatexMath latex={sym.symbol} />
                      </span>
                      <input
                        type="text"
                        aria-label={`Inspector symbol LaTeX ${idx + 1}`}
                        value={sym.symbol}
                        onChange={(e) =>
                          onUpdateEquation(eq.id, {
                            symbols: eq.symbols.map((s, i) =>
                              i === idx ? {...s, symbol: e.target.value} : s
                            ),
                          })
                        }
                        className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </div>
                    <input
                      type="text"
                      aria-label={`Inspector symbol units ${idx + 1}`}
                      value={sym.unitsOrDomain}
                      onChange={(e) =>
                        onUpdateEquation(eq.id, {
                          symbols: eq.symbols.map((s, i) =>
                            i === idx ? {...s, unitsOrDomain: e.target.value} : s
                          ),
                        })
                      }
                      className="w-20 rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                    />
                    <button
                      type="button"
                      aria-label="Remove symbol"
                      onClick={() =>
                        onUpdateEquation(eq.id, {
                          symbols: eq.symbols.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                  <input
                    type="text"
                    aria-label={`Inspector symbol meaning ${idx + 1}`}
                    value={sym.meaning}
                    onChange={(e) =>
                      onUpdateEquation(eq.id, {
                        symbols: eq.symbols.map((s, i) =>
                          i === idx ? {...s, meaning: e.target.value} : s
                        ),
                      })
                    }
                    className="w-full rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1.5 pt-1">
              <input
                type="text"
                aria-label="New symbol LaTeX"
                placeholder="Symbol (LaTeX)"
                value={newSymbolLatex}
                onChange={(e) => setNewSymbolLatex(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                aria-label="New symbol units"
                placeholder="Units/Domain"
                value={newSymbolUnits}
                onChange={(e) => setNewSymbolUnits(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                aria-label="New symbol meaning"
                placeholder="Meaning..."
                value={newSymbolMeaning}
                onChange={(e) => setNewSymbolMeaning(e.target.value)}
                className="col-span-2 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                aria-label="Add symbol"
                disabled={!newSymbolLatex.trim() || !newSymbolMeaning.trim()}
                onClick={() => {
                  onUpdateEquation(eq.id, {
                    symbols: [
                      ...eq.symbols,
                      {
                        symbol: newSymbolLatex.trim(),
                        meaning: newSymbolMeaning.trim(),
                        unitsOrDomain: newSymbolUnits.trim() || 'dimensionless',
                      },
                    ],
                  });
                  setNewSymbolLatex('');
                  setNewSymbolMeaning('');
                  setNewSymbolUnits('');
                }}
                className="col-span-2 rounded bg-slate-900 py-1 text-xs font-medium text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                Add symbol
              </button>
            </div>
          </section>

          {/* Editable Linked Derivations */}
          <section className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <GitBranch className="h-3.5 w-3.5 text-slate-400" />
                <span>Derivations ({linkedDerivations.length})</span>
              </h3>
              {availableDerivations.length > 0 && (
                <select
                  aria-label="Link derivation to equation"
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onUpdateEquation(eq.id, {
                      derivationIds: [...eq.derivationIds, e.target.value],
                    });
                  }}
                  className="max-w-[130px] rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">+ Link deriv...</option>
                  {availableDerivations.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {linkedDerivations.length === 0 ? (
              <p className="text-xs text-slate-400">No linked derivations.</p>
            ) : (
              <div className="space-y-1.5">
                {linkedDerivations.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between gap-1.5 rounded border border-slate-200/80 px-2.5 py-1.5 text-xs dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => onOpenTab('derivation', d.id, d.title)}
                      className="flex min-w-0 flex-1 items-center gap-1 text-left font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <span className="truncate">{d.title}</span>
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Unlink derivation ${d.title}`}
                      onClick={() =>
                        onUpdateEquation(eq.id, {
                          derivationIds: eq.derivationIds.filter((id) => id !== d.id),
                        })
                      }
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Editable Linked Concepts */}
          <section className="space-y-2 p-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                <span>Concepts ({linkedConcepts.length})</span>
              </h3>
              {availableConcepts.length > 0 && (
                <select
                  aria-label="Link concept to equation"
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onUpdateEquation(eq.id, {
                      conceptIds: [...eq.conceptIds, e.target.value],
                    });
                  }}
                  className="max-w-[130px] rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">+ Link concept...</option>
                  {availableConcepts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            {linkedConcepts.length === 0 ? (
              <p className="text-xs text-slate-400">No linked concepts.</p>
            ) : (
              <div className="space-y-1.5">
                {linkedConcepts.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-1.5 rounded border border-slate-200/80 px-2.5 py-1.5 text-xs dark:border-slate-800"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                      className="truncate text-left font-medium text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {c.title}
                    </button>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        aria-label={`Open ${c.title} tab`}
                        onClick={() => onOpenTab('concept', c.id, c.title)}
                        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Unlink concept ${c.title}`}
                        onClick={() =>
                          onUpdateEquation(eq.id, {
                            conceptIds: eq.conceptIds.filter((id) => id !== c.id),
                          })
                        }
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* References */}
          <section className="space-y-2 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>References ({linkedRefs.length})</span>
            </h3>
            {linkedRefs.map((ref) => (
              <button
                key={ref.id}
                type="button"
                onClick={() => onOpenTab('reference', ref.id, ref.citeKey)}
                className="block w-full rounded border border-slate-200/80 px-2.5 py-1.5 text-left text-xs hover:border-blue-400 dark:border-slate-800"
              >
                <div className="font-medium">
                  {ref.citeKey} · {ref.year}
                </div>
                <div className="truncate text-[11px] text-slate-500">{ref.title}</div>
              </button>
            ))}
          </section>
        </div>
      </aside>
    );
  }

  // 3. PDF INSPECTOR
  if (target.kind === 'pdf') {
    const pdf = data.pdfs.find((p) => p.id === target.id);
    if (!pdf) return null;

    const linkedConcepts = data.concepts.filter((c) => pdf.linkedConceptIds.includes(c.id));
    const unlinkedConcepts = data.concepts.filter((c) => !pdf.linkedConceptIds.includes(c.id));

    return (
      <aside
        aria-label="PDF inspector"
        className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-theme-surface dark:border-slate-800"
      >
        {renderHeader('PDF Inspector', pdf.title, <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />)}

        <div className="flex-1 overflow-y-auto divide-y divide-slate-200/80 dark:divide-slate-800/80">
          {/* Document information */}
          <section className="space-y-2 p-4 text-xs">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">
              Document information
            </h3>
            <dl className="grid grid-cols-3 gap-x-2 gap-y-1.5 text-[11px]">
              <dt className="text-slate-400">Authors</dt>
              <dd className="col-span-2 text-slate-800 dark:text-slate-200">{pdf.authors}</dd>
              <dt className="text-slate-400">Venue</dt>
              <dd className="col-span-2 text-slate-800 dark:text-slate-200">
                {pdf.venue} ({pdf.year})
              </dd>
              {pdf.doi && (
                <>
                  <dt className="text-slate-400">DOI</dt>
                  <dd className="col-span-2 truncate font-mono text-slate-700 dark:text-slate-300">
                    {pdf.doi}
                  </dd>
                </>
              )}
              <dt className="text-slate-400">Length</dt>
              <dd className="col-span-2 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                {pdf.pageCount} pages · {pdf.fileSizeLabel}
              </dd>
            </dl>
          </section>

          {/* Annotations */}
          <section className="space-y-2.5 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
              <span>Annotations ({pdf.annotations.length})</span>
            </h3>
            {pdf.annotations.map((ann) => (
              <div
                key={ann.id}
                className="rounded-md border border-slate-200/80 bg-slate-50/70 p-2.5 text-xs dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <button
                    type="button"
                    onClick={() => onJumpToPdfPage?.(pdf.id, ann.pageNumber)}
                    className="font-mono font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    Page {ann.pageNumber}
                  </button>
                  <button
                    type="button"
                    aria-label="Delete annotation"
                    onClick={() =>
                      onUpdatePdf(pdf.id, {
                        annotations: pdf.annotations.filter((a) => a.id !== ann.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
                {ann.quote && (
                  <p className="mt-1 font-serif-academic italic text-[11px] text-slate-500 dark:text-slate-400">
                    “{ann.quote}”
                  </p>
                )}
                <p className="mt-1 text-slate-800 dark:text-slate-200">{ann.comment}</p>
              </div>
            ))}

            <div className="space-y-1.5 pt-1">
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min={1}
                  max={pdf.pageCount}
                  aria-label="Annotation page number"
                  value={newAnnotationPage}
                  onChange={(e) => setNewAnnotationPage(e.target.value)}
                  className="w-16 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  placeholder="Add note on page..."
                  value={newAnnotationComment}
                  onChange={(e) => setNewAnnotationComment(e.target.value)}
                  className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <button
                type="button"
                disabled={!newAnnotationComment.trim()}
                onClick={() => {
                  const pg = Math.max(1, Math.min(pdf.pageCount, Number(newAnnotationPage) || 1));
                  onUpdatePdf(pdf.id, {
                    annotations: [
                      ...pdf.annotations,
                      {
                        id: `ann-${Date.now()}`,
                        pageNumber: pg,
                        quote: '',
                        comment: newAnnotationComment.trim(),
                        color: 'blue',
                        createdAt: new Date().toISOString(),
                      },
                    ],
                  });
                  setNewAnnotationComment('');
                }}
                className="w-full rounded bg-slate-900 py-1.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                Add annotation
              </button>
            </div>
          </section>

          {/* Linked concepts */}
          <section className="space-y-2 p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Sparkles className="h-3.5 w-3.5 text-slate-400" />
                <span>Linked concepts ({linkedConcepts.length})</span>
              </h3>
              {unlinkedConcepts.length > 0 && (
                <select
                  aria-label="Link concept to PDF"
                  value=""
                  onChange={(e) => {
                    if (!e.target.value) return;
                    onUpdatePdf(pdf.id, {
                      linkedConceptIds: [...pdf.linkedConceptIds, e.target.value],
                    });
                  }}
                  className="max-w-[125px] rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  <option value="">+ Link...</option>
                  {unlinkedConcepts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
            <div className="space-y-1.5">
              {linkedConcepts.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded border border-slate-200/80 px-2.5 py-1.5 text-xs dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                    className="truncate text-left font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {c.title}
                  </button>
                  <button
                    type="button"
                    aria-label={`Unlink ${c.title}`}
                    onClick={() =>
                      onUpdatePdf(pdf.id, {
                        linkedConceptIds: pdf.linkedConceptIds.filter((id) => id !== c.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Bookmarks */}
          <section className="space-y-2 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <Bookmark className="h-3.5 w-3.5 text-slate-400" />
              <span>Bookmarks ({pdf.bookmarks.length})</span>
            </h3>
            <ul className="space-y-1.5">
              {pdf.bookmarks.map((bm) => (
                <li
                  key={bm.id}
                  className="flex items-center justify-between gap-2 rounded border border-slate-200/80 px-2.5 py-1.5 text-xs dark:border-slate-800"
                >
                  <button
                    type="button"
                    onClick={() => onJumpToPdfPage?.(pdf.id, bm.pageNumber)}
                    className="min-w-0 flex-1 truncate text-left hover:text-blue-600 dark:hover:text-blue-400"
                  >
                    <span className="font-mono text-[11px] text-slate-400 mr-1.5">
                      p.{bm.pageNumber}
                    </span>
                    <span>{bm.label}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove bookmark ${bm.label}`}
                    onClick={() =>
                      onUpdatePdf(pdf.id, {
                        bookmarks: pdf.bookmarks.filter((b) => b.id !== bm.id),
                      })
                    }
                    className="text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="flex gap-1.5 pt-1">
              <input
                type="number"
                min={1}
                max={pdf.pageCount}
                aria-label="Bookmark page number"
                value={newBookmarkPage}
                onChange={(e) => setNewBookmarkPage(e.target.value)}
                className="w-14 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <input
                type="text"
                placeholder="Bookmark label..."
                value={newBookmarkLabel}
                onChange={(e) => setNewBookmarkLabel(e.target.value)}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                aria-label="Add bookmark"
                disabled={!newBookmarkLabel.trim()}
                onClick={() => {
                  const pg = Math.max(1, Math.min(pdf.pageCount, Number(newBookmarkPage) || 1));
                  onUpdatePdf(pdf.id, {
                    bookmarks: [
                      ...pdf.bookmarks,
                      {
                        id: `bm-${Date.now()}`,
                        pageNumber: pg,
                        label: newBookmarkLabel.trim(),
                      },
                    ],
                  });
                  setNewBookmarkLabel('');
                }}
                className="inline-flex h-7 w-7 items-center justify-center rounded bg-slate-900 text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </section>
        </div>
      </aside>
    );
  }

  // Fallback inspector summary for derivations / notebooks / references
  return (
    <aside
      aria-label="Context inspector"
      className="flex h-full w-80 shrink-0 flex-col border-l border-slate-200 bg-theme-surface dark:border-slate-800"
    >
      {renderHeader('Inspector', 'Linked Entities', <Link2 className="h-3.5 w-3.5 text-blue-600" />)}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
        <p className="text-slate-500 dark:text-slate-400">
          Quick-inspect related concepts and equations in the workspace:
        </p>
        <div className="space-y-1.5">
          {data.concepts.slice(0, 5).map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
              className="flex w-full items-center justify-between rounded border border-slate-200 px-2.5 py-1.5 text-left hover:border-blue-400 dark:border-slate-800"
            >
              <span className="font-medium truncate">{c.title}</span>
              <span className="text-[11px] text-slate-400">{c.type}</span>
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
};
