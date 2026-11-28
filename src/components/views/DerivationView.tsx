import React, {useState} from 'react';
import {CheckCircle2, Edit3, Plus, Sigma, Trash2} from 'lucide-react';
import type {Derivation, DerivationStep, InspectorTarget, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';
import {EntitySwitcher} from '../EntitySwitcher';
import {LatexAutocompleteField} from '../LatexAutocompleteField';

interface DerivationViewProps {
  derivation: Derivation;
  data: WorkspaceData;
  onUpdateDerivation: (id: string, patch: Partial<Derivation>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateDerivation?: () => void;
}

export const DerivationView: React.FC<DerivationViewProps> = ({
  derivation,
  data,
  onUpdateDerivation,
  onSelectInspector,
  onOpenTab,
  onCreateDerivation,
}) => {
  const [selectedStepId, setSelectedStepId] = useState<string>(derivation.steps[0]?.id ?? '');
  const [editingStepId, setEditingStepId] = useState<string | null>(null);

  const updateStep = (stepId: string, patch: Partial<DerivationStep>) => {
    onUpdateDerivation(derivation.id, {
      steps: derivation.steps.map((s) => (s.id === stepId ? {...s, ...patch} : s)),
    });
  };

  const addStep = () => {
    const stepNum = derivation.steps.length + 1;
    const newStep: DerivationStep = {
      id: `step-${Date.now()}`,
      title: `${stepNum}. New Derivation Step`,
      latex: '\\mathcal{L}[\\psi] = 0',
      justification: 'Enter mathematical justification or theorem applied.',
      assumptionNote: 'State regularity or boundary assumptions.',
    };
    onUpdateDerivation(derivation.id, {
      steps: [...derivation.steps, newStep],
    });
    setSelectedStepId(newStep.id);
    setEditingStepId(newStep.id);
  };

  const linkedConcepts = data.concepts.filter((c) => derivation.conceptIds.includes(c.id));

  return (
    <div className="h-full overflow-y-auto bg-theme-surface">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        {/* Header */}
        <header className="border-b border-slate-200 pb-5 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EntitySwitcher
              entityLabel="Derivation"
              items={data.derivations.map((d) => ({
                id: d.id,
                label: d.title,
              }))}
              activeId={derivation.id}
              onSelect={(id) => {
                const chosen = data.derivations.find((d) => d.id === id);
                if (chosen) {
                  onOpenTab('derivation', chosen.id, chosen.title);
                }
              }}
              onCreateNew={onCreateDerivation}
              newButtonLabel="New Derivation"
            />
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <input
                type="text"
                aria-label="Derivation domain"
                value={derivation.domain}
                onChange={(e) => onUpdateDerivation(derivation.id, {domain: e.target.value})}
                className="w-40 rounded border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{derivation.steps.length} steps</span>
              <button
                type="button"
                onClick={addStep}
                className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add step</span>
              </button>
            </div>
          </div>

          <input
            type="text"
            aria-label="Derivation title"
            value={derivation.title}
            onChange={(e) => onUpdateDerivation(derivation.id, {title: e.target.value})}
            className="font-display w-full bg-transparent text-2xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />

          <textarea
            aria-label="Derivation summary"
            rows={2}
            value={derivation.summary}
            onChange={(e) => onUpdateDerivation(derivation.id, {summary: e.target.value})}
            className="w-full resize-none rounded-md bg-transparent text-sm leading-relaxed text-slate-600 focus:bg-slate-50 focus:px-2 focus:py-1 focus:outline-none dark:text-slate-300 dark:focus:bg-slate-900/70"
          />

          {linkedConcepts.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Concepts:</span>
              {linkedConcepts.map((c, idx) => (
                <React.Fragment key={c.id}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <button
                    type="button"
                    onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                    className="font-medium text-blue-600 hover:underline dark:text-blue-400"
                  >
                    {c.title}
                  </button>
                </React.Fragment>
              ))}
            </div>
          )}
        </header>

        {/* Steps List */}
        <div className="space-y-4">
          {derivation.steps.map((step) => {
            const isSelected = selectedStepId === step.id;
            const isEditing = editingStepId === step.id;
            const linkedEq = step.linkedEquationId
              ? data.equations.find((e) => e.id === step.linkedEquationId)
              : undefined;

            return (
              <article
                key={step.id}
                onClick={() => {
                  setSelectedStepId(step.id);
                  if (linkedEq) {
                    onSelectInspector({kind: 'equation', id: linkedEq.id});
                  }
                }}
                className={`rounded-lg border p-4 transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-blue-500/80 bg-blue-50/20 dark:border-blue-500/60 dark:bg-blue-950/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-[#0f141e] dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  {isEditing ? (
                    <input
                      type="text"
                      value={step.title}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateStep(step.id, {title: e.target.value})}
                      className="flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  ) : (
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {step.title}
                    </h3>
                  )}

                  <div className="flex items-center gap-1.5 shrink-0">
                    {linkedEq && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectInspector({kind: 'equation', id: linkedEq.id});
                          onOpenTab('equation', linkedEq.id, `${linkedEq.label} ${linkedEq.title}`);
                        }}
                        className="inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
                      >
                        <Sigma className="h-3 w-3" />
                        <span>{linkedEq.label}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      aria-label={isEditing ? 'Done editing step' : `Edit ${step.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingStepId(isEditing ? null : step.id);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                    >
                      {isEditing ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <Edit3 className="h-3.5 w-3.5" />}
                    </button>

                    {derivation.steps.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Delete ${step.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateDerivation(derivation.id, {
                            steps: derivation.steps.filter((s) => s.id !== step.id),
                          });
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Math Display */}
                <div className="mt-3 rounded-md border border-slate-200/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60">
                  <KatexMath
                    latex={step.latex}
                    displayMode
                    strictMode={data.settings.katexStrictMode}
                  />
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2" onClick={(e) => e.stopPropagation()}>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500">
                        LaTeX expression
                      </label>
                      <LatexAutocompleteField
                        ariaLabel={`Step LaTeX ${step.title}`}
                        rows={2}
                        value={step.latex}
                        onChange={(nextLatex) => updateStep(step.id, {latex: nextLatex})}
                        strictMode={data.settings.katexStrictMode}
                        className="mt-1 w-full rounded border border-slate-300 bg-white p-2 font-mono text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500">
                        Justification
                      </label>
                      <textarea
                        rows={2}
                        value={step.justification}
                        onChange={(e) => updateStep(step.id, {justification: e.target.value})}
                        className="mt-1 w-full rounded border border-slate-300 bg-white p-2 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-medium text-slate-500">
                        Assumptions
                      </label>
                      <input
                        type="text"
                        value={step.assumptionNote ?? ''}
                        onChange={(e) => updateStep(step.id, {assumptionNote: e.target.value})}
                        className="mt-1 w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="mt-3 space-y-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <p>{step.justification}</p>
                    {step.assumptionNote && (
                      <p className="text-[11px] text-slate-400 dark:text-slate-500">
                        Assumption: {step.assumptionNote}
                      </p>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
