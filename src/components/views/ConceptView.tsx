import React, {useState} from 'react';
import {ArrowUpRight, BookOpen, GitBranch, HelpCircle, Plus, Sigma, Trash2} from 'lucide-react';
import type {
  Concept,
  ConceptType,
  InspectorTarget,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';
import {EntitySwitcher} from '../EntitySwitcher';
import {LabelChipsEditor} from '../LabelChipsEditor';

interface ConceptViewProps {
  concept: Concept;
  data: WorkspaceData;
  onUpdateConcept: (id: string, patch: Partial<Concept>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateConcept?: () => void;
}

const CONCEPT_TYPES: ConceptType[] = [
  'Definition',
  'Theorem',
  'Conjecture',
  'Phenomenon',
  'Technique',
  'Operator',
];

export const ConceptView: React.FC<ConceptViewProps> = ({
  concept,
  data,
  onUpdateConcept,
  onSelectInspector,
  onOpenTab,
  onCreateConcept,
}) => {
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const equations = data.equations.filter((e) => concept.equationIds.includes(e.id));
  const derivations = data.derivations.filter((d) => d.conceptIds.includes(concept.id));
  const references = data.references.filter((r) => concept.referenceIds.includes(r.id));

  return (
    <div className="h-full overflow-y-auto bg-theme-surface">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-5 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EntitySwitcher
              entityLabel="Concept"
              items={data.concepts.map((c) => ({
                id: c.id,
                label: c.title,
              }))}
              activeId={concept.id}
              onSelect={(id) => {
                const chosen = data.concepts.find((c) => c.id === id);
                if (chosen) {
                  onOpenTab('concept', chosen.id, chosen.title);
                  onSelectInspector({kind: 'concept', id: chosen.id});
                }
              }}
              onCreateNew={onCreateConcept}
              newButtonLabel="New Concept"
            />
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <select
                aria-label="Concept type"
                value={concept.type}
                onChange={(e) =>
                  onUpdateConcept(concept.id, {type: e.target.value as ConceptType})
                }
                className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {CONCEPT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <span aria-hidden="true">·</span>
              <input
                type="text"
                aria-label="Concept domain"
                value={concept.domain}
                onChange={(e) => onUpdateConcept(concept.id, {domain: e.target.value})}
                className="w-40 rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <input
            type="text"
            aria-label="Concept title"
            value={concept.title}
            onChange={(e) => onUpdateConcept(concept.id, {title: e.target.value})}
            className="font-display w-full bg-transparent text-2xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />

          <LabelChipsEditor
            prefixLabel="Labels:"
            labels={concept.labels ?? []}
            onChange={(labels) => onUpdateConcept(concept.id, {labels})}
            placeholder="Add concept label..."
          />

          <textarea
            aria-label="Concept description"
            rows={3}
            value={concept.description}
            onChange={(e) => onUpdateConcept(concept.id, {description: e.target.value})}
            className="w-full resize-none rounded-md bg-transparent text-sm leading-relaxed text-slate-600 focus:bg-slate-50 focus:px-2 focus:py-1 focus:outline-none dark:text-slate-300 dark:focus:bg-slate-900/70"
          />
        </header>

        {/* Core Equations */}
        <section className="space-y-3">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <Sigma className="h-3.5 w-3.5 text-slate-400" />
            <span>Formal Equations ({equations.length})</span>
          </h3>
          {equations.length === 0 ? (
            <p className="text-xs text-slate-400">
              No equations linked yet. Link one from the right inspector panel.
            </p>
          ) : (
            <div className="space-y-3">
              {equations.map((eq) => (
                <div
                  key={eq.id}
                  onClick={() => onSelectInspector({kind: 'equation', id: eq.id})}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-slate-50/50 p-4 transition-colors hover:border-blue-400 dark:border-slate-800 dark:bg-slate-900/40"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900 dark:text-slate-100">
                      {eq.label} · {eq.title}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenTab('equation', eq.id, `${eq.label} ${eq.title}`);
                      }}
                      className="inline-flex items-center gap-1 text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="mt-2">
                    <KatexMath latex={eq.latex} displayMode strictMode={data.settings.katexStrictMode} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Notes */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Synthesis Notes
          </h3>
          <textarea
            aria-label="Synthesis notes"
            rows={4}
            value={concept.inlineNotes}
            onChange={(e) => onUpdateConcept(concept.id, {inlineNotes: e.target.value})}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-sm leading-relaxed text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-100 dark:focus:bg-slate-950"
          />
        </section>

        {/* Derivations & References */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <GitBranch className="h-3.5 w-3.5 text-slate-400" />
              <span>Derivations ({derivations.length})</span>
            </h3>
            {derivations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenTab('derivation', d.id, d.title)}
                className="flex w-full items-center justify-between rounded py-1.5 text-left text-xs text-blue-600 hover:underline dark:text-blue-400"
              >
                <span className="truncate">{d.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            ))}
          </section>

          <section className="space-y-2 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <BookOpen className="h-3.5 w-3.5 text-slate-400" />
              <span>References ({references.length})</span>
            </h3>
            {references.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  if (r.pdfId) {
                    const pdf = data.pdfs.find((p) => p.id === r.pdfId);
                    if (pdf) onOpenTab('pdf', pdf.id, pdf.title);
                  } else {
                    onOpenTab('reference', r.id, r.citeKey);
                  }
                }}
                className="block w-full rounded py-1 text-left text-xs hover:text-blue-600 dark:hover:text-blue-400"
              >
                <span className="font-medium">{r.citeKey}</span> ·{' '}
                <span className="text-slate-500">{r.title}</span>
              </button>
            ))}
          </section>
        </div>

        {/* Editable Active Recall Questions */}
        <section className="space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
            <span>Active Recall Questions ({concept.reviewQuestions.length})</span>
          </h3>
          {concept.reviewQuestions.map((rq, idx) => (
            <div
              key={rq.id}
              className="rounded-lg border border-slate-200 p-3 text-xs space-y-2 dark:border-slate-800"
            >
              <div className="flex items-start gap-2">
                <input
                  type="text"
                  aria-label={`Question ${idx + 1}`}
                  value={rq.question}
                  onChange={(e) =>
                    onUpdateConcept(concept.id, {
                      reviewQuestions: concept.reviewQuestions.map((item) =>
                        item.id === rq.id ? {...item, question: e.target.value} : item
                      ),
                    })
                  }
                  className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 font-medium text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  aria-label={`Delete question ${idx + 1}`}
                  onClick={() =>
                    onUpdateConcept(concept.id, {
                      reviewQuestions: concept.reviewQuestions.filter((item) => item.id !== rq.id),
                    })
                  }
                  className="rounded p-1 text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <textarea
                aria-label={`Answer ${idx + 1}`}
                rows={2}
                value={rq.answer}
                onChange={(e) =>
                  onUpdateConcept(concept.id, {
                    reviewQuestions: concept.reviewQuestions.map((item) =>
                      item.id === rq.id ? {...item, answer: e.target.value} : item
                    ),
                  })
                }
                className="w-full rounded border border-slate-200 bg-slate-50/60 px-2 py-1 text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:focus:bg-slate-950"
              />
            </div>
          ))}

          <div className="rounded-lg border border-dashed border-slate-200 p-3 space-y-2 dark:border-slate-800">
            <input
              type="text"
              placeholder="Add active recall question..."
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              className="w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Expected answer..."
                value={newAnswer}
                onChange={(e) => setNewAnswer(e.target.value)}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
                className="inline-flex items-center gap-1 rounded bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Q&A</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

