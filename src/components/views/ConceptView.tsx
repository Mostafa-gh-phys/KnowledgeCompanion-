import React from 'react';
import {ArrowUpRight, BookOpen, GitBranch, HelpCircle, Sigma} from 'lucide-react';
import type {Concept, InspectorTarget, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';

interface ConceptViewProps {
  concept: Concept;
  data: WorkspaceData;
  onUpdateConcept: (id: string, patch: Partial<Concept>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const ConceptView: React.FC<ConceptViewProps> = ({
  concept,
  data,
  onUpdateConcept,
  onSelectInspector,
  onOpenTab,
}) => {
  const equations = data.equations.filter((e) => concept.equationIds.includes(e.id));
  const derivations = data.derivations.filter((d) => d.conceptIds.includes(concept.id));
  const references = data.references.filter((r) => concept.referenceIds.includes(r.id));

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0b0e14]">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            <span>{concept.type}</span>
            <span className="mx-2">·</span>
            <span>{concept.domain}</span>
          </div>
          <input
            type="text"
            aria-label="Concept title"
            value={concept.title}
            onChange={(e) => onUpdateConcept(concept.id, {title: e.target.value})}
            className="font-display mt-1.5 w-full bg-transparent text-2xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />
          <textarea
            aria-label="Concept description"
            rows={3}
            value={concept.description}
            onChange={(e) => onUpdateConcept(concept.id, {description: e.target.value})}
            className="mt-2 w-full resize-none bg-transparent text-sm leading-relaxed text-slate-600 focus:outline-none dark:text-slate-300"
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
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 text-sm leading-relaxed text-slate-700 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200"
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

        {/* Review Questions */}
        <section className="space-y-2.5">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            <HelpCircle className="h-3.5 w-3.5 text-slate-400" />
            <span>Active Recall Questions ({concept.reviewQuestions.length})</span>
          </h3>
          {concept.reviewQuestions.map((rq) => (
            <div
              key={rq.id}
              className="rounded-lg border border-slate-200 p-3.5 text-xs dark:border-slate-800"
            >
              <div className="font-medium text-slate-900 dark:text-slate-100">{rq.question}</div>
              <div className="mt-1.5 text-slate-600 dark:text-slate-400">{rq.answer}</div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
};
