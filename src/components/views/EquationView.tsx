import React, {useState} from 'react';
import {ArrowUpRight, GitBranch, Plus, Trash2} from 'lucide-react';
import type {
  Equation,
  EquationSymbol,
  InspectorTarget,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';
import {EntitySwitcher} from '../EntitySwitcher';

interface EquationViewProps {
  equation: Equation;
  data: WorkspaceData;
  onUpdateEquation: (id: string, patch: Partial<Equation>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateEquation?: () => void;
}

export const EquationView: React.FC<EquationViewProps> = ({
  equation,
  data,
  onUpdateEquation,
  onSelectInspector,
  onOpenTab,
  onCreateEquation,
}) => {
  const [newSymbolLatex, setNewSymbolLatex] = useState('');
  const [newSymbolMeaning, setNewSymbolMeaning] = useState('');
  const [newSymbolUnits, setNewSymbolUnits] = useState('');
  const [newAssumption, setNewAssumption] = useState('');

  const derivations = data.derivations.filter((d) => equation.derivationIds.includes(d.id));
  const concepts = data.concepts.filter((c) => equation.conceptIds.includes(c.id));

  const updateSymbol = (idx: number, patch: Partial<EquationSymbol>) => {
    onUpdateEquation(equation.id, {
      symbols: equation.symbols.map((sym, i) => (i === idx ? {...sym, ...patch} : sym)),
    });
  };

  const addSymbol = () => {
    if (!newSymbolLatex.trim() && !newSymbolMeaning.trim()) return;
    onUpdateEquation(equation.id, {
      symbols: [
        ...equation.symbols,
        {
          symbol: newSymbolLatex.trim() || 'x',
          meaning: newSymbolMeaning.trim() || 'Variable',
          unitsOrDomain: newSymbolUnits.trim() || 'dimensionless',
        },
      ],
    });
    setNewSymbolLatex('');
    setNewSymbolMeaning('');
    setNewSymbolUnits('');
  };

  const updateAssumption = (idx: number, value: string) => {
    onUpdateEquation(equation.id, {
      assumptions: equation.assumptions.map((a, i) => (i === idx ? value : a)),
    });
  };

  const addAssumption = () => {
    if (!newAssumption.trim()) return;
    onUpdateEquation(equation.id, {
      assumptions: [...equation.assumptions, newAssumption.trim()],
    });
    setNewAssumption('');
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
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-500 dark:focus:bg-slate-950"
          />
        </section>

        {/* Editable Symbol Dictionary */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Symbol Dictionary
            </h3>
            <span className="text-[11px] text-slate-400 dark:text-slate-500">
              Click any field to edit symbol, meaning, or units
            </span>
          </div>
          <div className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium w-44">Symbol (LaTeX)</th>
                  <th className="px-3 py-2 font-medium">Meaning</th>
                  <th className="px-3 py-2 font-medium w-36">Units / Domain</th>
                  <th className="w-9 px-2 py-2" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                {equation.symbols.map((s, idx) => (
                  <tr key={idx} className="align-middle">
                    <td className="px-2.5 py-2">
                      <div className="flex items-center gap-2">
                        <span className="min-w-[28px] shrink-0 text-slate-900 dark:text-slate-100">
                          <KatexMath latex={s.symbol} />
                        </span>
                        <input
                          type="text"
                          aria-label={`Symbol LaTeX row ${idx + 1}`}
                          value={s.symbol}
                          onChange={(e) => updateSymbol(idx, {symbol: e.target.value})}
                          className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </div>
                    </td>
                    <td className="px-2.5 py-2">
                      <input
                        type="text"
                        aria-label={`Symbol meaning row ${idx + 1}`}
                        value={s.meaning}
                        onChange={(e) => updateSymbol(idx, {meaning: e.target.value})}
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-800 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </td>
                    <td className="px-2.5 py-2">
                      <input
                        type="text"
                        aria-label={`Symbol units row ${idx + 1}`}
                        value={s.unitsOrDomain}
                        onChange={(e) => updateSymbol(idx, {unitsOrDomain: e.target.value})}
                        className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-right font-mono text-[11px] text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                      />
                    </td>
                    <td className="px-2 py-2 text-center">
                      <button
                        type="button"
                        aria-label={`Remove symbol ${s.symbol}`}
                        onClick={() =>
                          onUpdateEquation(equation.id, {
                            symbols: equation.symbols.filter((_, i) => i !== idx),
                          })
                        }
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}

                {/* Add new symbol inline row */}
                <tr className="bg-slate-50/70 dark:bg-slate-900/40">
                  <td className="px-2.5 py-2">
                    <input
                      type="text"
                      aria-label="New symbol LaTeX"
                      placeholder="e.g. \\hbar"
                      value={newSymbolLatex}
                      onChange={(e) => setNewSymbolLatex(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSymbol();
                        }
                      }}
                      className="w-full rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="px-2.5 py-2">
                    <input
                      type="text"
                      aria-label="New symbol meaning"
                      placeholder="Meaning or physical quantity..."
                      value={newSymbolMeaning}
                      onChange={(e) => setNewSymbolMeaning(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSymbol();
                        }
                      }}
                      className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="px-2.5 py-2">
                    <input
                      type="text"
                      aria-label="New symbol units or domain"
                      placeholder="Units / domain"
                      value={newSymbolUnits}
                      onChange={(e) => setNewSymbolUnits(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addSymbol();
                        }
                      }}
                      className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-right font-mono text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </td>
                  <td className="px-2 py-2 text-center">
                    <button
                      type="button"
                      aria-label="Add symbol"
                      disabled={!newSymbolLatex.trim() && !newSymbolMeaning.trim()}
                      onClick={addSymbol}
                      className="inline-flex h-6 w-6 items-center justify-center rounded bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Editable Assumptions & Linked Derivations */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="rounded-lg border border-slate-200 p-4 dark:border-slate-800 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Validity Assumptions
            </h3>
            <ul className="space-y-1.5 text-xs">
              {equation.assumptions.map((a, idx) => (
                <li key={idx} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label={`Assumption ${idx + 1}`}
                    value={a}
                    onChange={(e) => updateAssumption(idx, e.target.value)}
                    className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  />
                  <button
                    type="button"
                    aria-label={`Delete assumption ${idx + 1}`}
                    onClick={() =>
                      onUpdateEquation(equation.id, {
                        assumptions: equation.assumptions.filter((_, i) => i !== idx),
                      })
                    }
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
            <form
              className="flex gap-1.5 pt-1"
              onSubmit={(e) => {
                e.preventDefault();
                addAssumption();
              }}
            >
              <input
                type="text"
                aria-label="New validity assumption"
                placeholder="Add assumption..."
                value={newAssumption}
                onChange={(e) => setNewAssumption(e.target.value)}
                className="min-w-0 flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                aria-label="Add validity assumption"
                disabled={!newAssumption.trim()}
                className="inline-flex h-7 w-7 items-center justify-center rounded bg-slate-900 text-white disabled:opacity-40 dark:bg-slate-100 dark:text-slate-900"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </form>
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

