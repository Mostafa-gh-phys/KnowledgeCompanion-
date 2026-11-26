import React from 'react';
import {ArrowUpRight, GitBranch} from 'lucide-react';
import type {Equation, InspectorTarget, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';

interface EquationViewProps {
  equation: Equation;
  data: WorkspaceData;
  onUpdateEquation: (id: string, patch: Partial<Equation>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const EquationView: React.FC<EquationViewProps> = ({
  equation,
  data,
  onUpdateEquation,
  onSelectInspector,
  onOpenTab,
}) => {
  const derivations = data.derivations.filter((d) => equation.derivationIds.includes(d.id));
  const concepts = data.concepts.filter((c) => equation.conceptIds.includes(c.id));

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0b0e14]">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
            <span>{equation.label}</span>
            <span>·</span>
            <span>{equation.symbols.length} symbols</span>
            <span>·</span>
            <span>{equation.assumptions.length} assumptions</span>
          </div>
          <input
            type="text"
            aria-label="Equation title"
            value={equation.title}
            onChange={(e) => onUpdateEquation(equation.id, {title: e.target.value})}
            className="font-display mt-1.5 w-full bg-transparent text-2xl font-bold tracking-tight text-slate-900 focus:outline-none dark:text-slate-50"
          />
        </header>

        {/* Rendered Preview */}
        <section className="rounded-lg border border-slate-200 bg-slate-50/70 p-6 dark:border-slate-800 dark:bg-slate-900/50">
          <KatexMath
            latex={equation.latex}
            displayMode
            strictMode={data.settings.katexStrictMode}
          />
        </section>

        {/* LaTeX Editor */}
        <section className="space-y-2">
          <label
            htmlFor="eq-view-latex"
            className="block text-xs font-semibold text-slate-800 dark:text-slate-200"
          >
            LaTeX Source
          </label>
          <textarea
            id="eq-view-latex"
            rows={4}
            value={equation.latex}
            onChange={(e) => onUpdateEquation(equation.id, {latex: e.target.value})}
            className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
          />
        </section>

        {/* Symbol Table */}
        <section className="space-y-2">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Symbol Dictionary
          </h3>
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Symbol</th>
                  <th className="px-3 py-2 font-medium">Meaning</th>
                  <th className="px-3 py-2 font-medium text-right">Units / Domain</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {equation.symbols.map((s, idx) => (
                  <tr key={idx}>
                    <td className="px-3 py-2">
                      <KatexMath latex={s.symbol} />
                    </td>
                    <td className="px-3 py-2 text-slate-700 dark:text-slate-300">{s.meaning}</td>
                    <td className="px-3 py-2 text-right font-mono text-[11px] text-slate-500">
                      {s.unitsOrDomain}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Assumptions & Derivations */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Validity Assumptions
            </h3>
            <ul className="mt-2 space-y-1.5 text-xs text-slate-600 dark:text-slate-400">
              {equation.assumptions.map((a, idx) => (
                <li key={idx}>• {a}</li>
              ))}
            </ul>
          </section>

          <section className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <GitBranch className="h-3.5 w-3.5 text-slate-400" />
              <span>Linked Derivations & Concepts</span>
            </h3>
            {derivations.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onOpenTab('derivation', d.id, d.title)}
                className="flex w-full items-center justify-between text-xs text-blue-600 hover:underline dark:text-blue-400"
              >
                <span>{d.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            ))}
            {concepts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onSelectInspector({kind: 'concept', id: c.id})}
                className="block w-full text-left text-xs text-slate-600 hover:text-blue-600 dark:text-slate-400"
              >
                Concept: {c.title}
              </button>
            ))}
          </section>
        </div>
      </div>
    </div>
  );
};
