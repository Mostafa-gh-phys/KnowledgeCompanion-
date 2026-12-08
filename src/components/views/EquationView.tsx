import React from 'react';
import {ArrowUpRight, GitBranch, SlidersHorizontal, Sparkles} from 'lucide-react';
import type {
  Equation,
  InspectorTarget,
  WorkspaceData,
  WorkspaceSettings,
  WorkspaceTabKind,
} from '../../types/workspace';
import {MathJaxMath} from '../MathRenderer';
import {LocalLatexView} from '../LocalLatexView';
import {EntitySwitcher} from '../EntitySwitcher';
import {LatexAutocompleteField} from '../LatexAutocompleteField';

interface EquationViewProps {
  equation: Equation;
  data: WorkspaceData;
  onUpdateEquation: (id: string, patch: Partial<Equation>) => void;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenInspector?: () => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateEquation?: () => void;
}

export const EquationView: React.FC<EquationViewProps> = ({
  equation,
  data,
  onUpdateEquation,
  onUpdateSettings,
  onSelectInspector,
  onOpenInspector,
  onOpenTab,
  onCreateEquation,
}) => {
  const derivations = data.derivations.filter((d) => equation.derivationIds.includes(d.id));
  const concepts = data.concepts.filter((c) => equation.conceptIds.includes(c.id));

  const focusInspector = () => {
    onSelectInspector({kind: 'equation', id: equation.id});
    onOpenInspector?.();
  };

  return (
    <div className="h-full overflow-y-auto bg-theme-surface">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <EntitySwitcher
              entityLabel="Equation"
              items={data.equations.map((eq) => ({
                id: eq.id,
                label: `${eq.label} · ${eq.title}`,
              }))}
              activeId={equation.id}
              onSelect={(id) => {
                const chosen = data.equations.find((e) => e.id === id);
                if (chosen) {
                  onOpenTab('equation', chosen.id, `${chosen.label} ${chosen.title}`);
                  onSelectInspector({kind: 'equation', id: chosen.id});
                }
              }}
              onCreateNew={onCreateEquation}
              newButtonLabel="New Eq"
            />
            <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
              <input
                type="text"
                aria-label="Equation label"
                value={equation.label}
                onChange={(e) => onUpdateEquation(equation.id, {label: e.target.value})}
                className="w-24 rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-mono text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <span>·</span>
              <span>{equation.symbols.length} symbols</span>
              <span>·</span>
              <span>{equation.assumptions.length} assumptions</span>
            </div>
          </div>

          <input
            type="text"
            aria-label="Equation title"
            value={equation.title}
            onChange={(e) => onUpdateEquation(equation.id, {title: e.target.value})}
            className="font-display w-full bg-transparent text-2xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />
        </header>

        {/* Rendered Preview */}
        <section className="rounded-lg border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              Rendered Equation Preview
            </span>
            <div
              role="group"
              aria-label="Equation rendering engine"
              className="flex items-center rounded-md border border-slate-200 bg-white p-0.5 dark:border-slate-700 dark:bg-slate-900"
            >
              <button
                type="button"
                onClick={() => onUpdateSettings({latexEngine: 'markdown-mathjax'})}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  data.settings.latexEngine !== 'local-latex'
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                MD + MathJax 3
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({latexEngine: 'local-latex'})}
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  data.settings.latexEngine === 'local-latex'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
                }`}
              >
                Local LaTeX
              </button>
            </div>
          </div>

          {data.settings.latexEngine === 'local-latex' ? (
            <LocalLatexView
              source={equation.latex}
              strictMode={data.settings.katexStrictMode}
              compiler={data.settings.localLatexCompiler}
              preamble={data.settings.localLatexPreamble}
              isMathOnly
            />
          ) : (
            <MathJaxMath
              latex={equation.latex}
              displayMode
              strictMode={data.settings.katexStrictMode}
            />
          )}
        </section>

        {/* LaTeX Editor with Auto-Completion */}
        <section className="space-y-2">
          <label
            htmlFor="eq-view-latex"
            className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            LaTeX Source
          </label>
          <LatexAutocompleteField
            id="eq-view-latex"
            ariaLabel="LaTeX Source"
            rows={4}
            value={equation.latex}
            onChange={(nextLatex) => onUpdateEquation(equation.id, {latex: nextLatex})}
            strictMode={data.settings.katexStrictMode}
            showHint
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />
        </section>

        {/* Read-only Symbol Dictionary Result */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Symbol Dictionary
            </h3>
            <button
              type="button"
              onClick={focusInspector}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
            >
              <SlidersHorizontal className="h-3 w-3" />
              <span>Edit in Inspector</span>
            </button>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            {equation.symbols.length === 0 ? (
              <div className="px-4 py-3 text-xs text-slate-400 dark:text-slate-500">
                No symbols defined yet. Add symbols in the Equation Inspector.
              </div>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2 font-medium w-32">Symbol</th>
                    <th className="px-3.5 py-2 font-medium">Meaning</th>
                    <th className="px-3.5 py-2 font-medium w-40 text-right">Units / Domain</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                  {equation.symbols.map((s, idx) => (
                    <tr key={idx}>
                      <td className="px-3.5 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        <MathJaxMath latex={s.symbol} strictMode={data.settings.katexStrictMode} />
                      </td>
                      <td className="px-3.5 py-2.5 text-slate-700 dark:text-slate-200">
                        {s.meaning}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {s.unitsOrDomain}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* Read-only Validity Assumptions & Linked Derivations / Concepts */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Validity Assumptions
              </h3>
              <button
                type="button"
                onClick={focusInspector}
                className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Edit
              </button>
            </div>
            {equation.assumptions.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                No assumptions listed.
              </p>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                {equation.assumptions.map((a, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500" />
                    <span className="leading-relaxed">{a}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <GitBranch className="h-3.5 w-3.5 text-slate-400" />
                <span>Linked Derivations & Concepts</span>
              </h3>
              <button
                type="button"
                onClick={focusInspector}
                className="text-[11px] font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                Manage
              </button>
            </div>
            {derivations.length === 0 && concepts.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500">
                No linked derivations or concepts yet. Link them from the Equation Inspector.
              </p>
            ) : (
              <div className="space-y-1.5">
                {derivations.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => onOpenTab('derivation', d.id, d.title)}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs text-blue-600 hover:bg-blue-50/70 dark:text-blue-400 dark:hover:bg-blue-950/30"
                  >
                    <span className="truncate">{d.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ))}
                {concepts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onOpenTab('concept', c.id, c.title);
                      onSelectInspector({kind: 'concept', id: c.id});
                    }}
                    className="flex w-full items-center justify-between rounded px-2 py-1 text-left text-xs text-slate-700 hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                  >
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Sparkles className="h-3 w-3 shrink-0 text-blue-500" />
                      <span className="truncate">{c.title}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
