import React, {useMemo, useState} from 'react';
import type {InspectorTarget, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';

interface KnowledgeGraphViewProps {
  data: WorkspaceData;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

type FilterKind = 'all' | 'concept' | 'equation' | 'derivation' | 'pdf';

interface GraphNode {
  id: string;
  entityId: string;
  kind: 'concept' | 'equation' | 'derivation' | 'pdf';
  label: string;
  sublabel: string;
  x: number;
  y: number;
}

interface GraphEdge {
  from: string;
  to: string;
  label: string;
}

export const KnowledgeGraphView: React.FC<KnowledgeGraphViewProps> = ({
  data,
  onSelectInspector,
  onOpenTab,
}) => {
  const [filter, setFilter] = useState<FilterKind>('all');
  const [focusedId, setFocusedId] = useState<string | null>(null);

  const {nodes, edges} = useMemo(() => {
    const cx = 420;
    const cy = 280;
    const builtNodes: GraphNode[] = [];

    // Ring 1: Concepts
    data.concepts.forEach((c, idx) => {
      const angle = (idx / Math.max(1, data.concepts.length)) * Math.PI * 2 - Math.PI / 2;
      builtNodes.push({
        id: `concept:${c.id}`,
        entityId: c.id,
        kind: 'concept',
        label: c.title,
        sublabel: c.type,
        x: cx + Math.cos(angle) * 145,
        y: cy + Math.sin(angle) * 115,
      });
    });

    // Ring 2: Equations & Derivations
    const formalism = [
      ...data.equations.map((e) => ({
        id: `equation:${e.id}`,
        entityId: e.id,
        kind: 'equation' as const,
        label: `${e.label} ${e.title}`,
        sublabel: 'Equation',
      })),
      ...data.derivations.map((d) => ({
        id: `derivation:${d.id}`,
        entityId: d.id,
        kind: 'derivation' as const,
        label: d.title,
        sublabel: 'Derivation',
      })),
    ];

    formalism.forEach((f, idx) => {
      const angle = (idx / Math.max(1, formalism.length)) * Math.PI * 2 + 0.35;
      builtNodes.push({
        ...f,
        x: cx + Math.cos(angle) * 265,
        y: cy + Math.sin(angle) * 205,
      });
    });

    // Ring 3: PDFs
    data.pdfs.forEach((p, idx) => {
      const angle = (idx / Math.max(1, data.pdfs.length)) * Math.PI * 2 + 0.9;
      builtNodes.push({
        id: `pdf:${p.id}`,
        entityId: p.id,
        kind: 'pdf',
        label: p.title,
        sublabel: `${p.year}`,
        x: cx + Math.cos(angle) * 340,
        y: cy + Math.sin(angle) * 235,
      });
    });

    const visibleIds = new Set(
      builtNodes
        .filter((n) => filter === 'all' || n.kind === filter)
        .map((n) => n.id)
    );

    const builtEdges: GraphEdge[] = [];
    data.concepts.forEach((c) => {
      c.relationships.forEach((r) => {
        const from = `concept:${c.id}`;
        const to = `concept:${r.targetConceptId}`;
        if (visibleIds.has(from) && visibleIds.has(to)) {
          builtEdges.push({from, to, label: r.kind});
        }
      });
      c.equationIds.forEach((eqId) => {
        const from = `concept:${c.id}`;
        const to = `equation:${eqId}`;
        if (visibleIds.has(from) && visibleIds.has(to)) {
          builtEdges.push({from, to, label: 'formalized by'});
        }
      });
    });

    data.derivations.forEach((d) => {
      d.conceptIds.forEach((cid) => {
        const from = `derivation:${d.id}`;
        const to = `concept:${cid}`;
        if (visibleIds.has(from) && visibleIds.has(to)) {
          builtEdges.push({from, to, label: 'proves'});
        }
      });
    });

    data.pdfs.forEach((p) => {
      p.linkedConceptIds.forEach((cid) => {
        const from = `pdf:${p.id}`;
        const to = `concept:${cid}`;
        if (visibleIds.has(from) && visibleIds.has(to)) {
          builtEdges.push({from, to, label: 'source'});
        }
      });
    });

    return {
      nodes: builtNodes.filter((n) => visibleIds.has(n.id)),
      edges: builtEdges,
    };
  }, [data, filter]);

  const nodeColor = (kind: GraphNode['kind']) => {
    switch (kind) {
      case 'concept':
        return 'fill-blue-600 stroke-blue-200 dark:fill-blue-500 dark:stroke-blue-900';
      case 'equation':
        return 'fill-emerald-600 stroke-emerald-200 dark:fill-emerald-500 dark:stroke-emerald-900';
      case 'derivation':
        return 'fill-amber-600 stroke-amber-200 dark:fill-amber-500 dark:stroke-amber-900';
      case 'pdf':
        return 'fill-slate-700 stroke-slate-300 dark:fill-slate-300 dark:stroke-slate-700';
    }
  };

  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#0b0e14]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100">
            Workspace Knowledge Graph
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {nodes.length} entities · {edges.length} semantic links · Click a node to inspect, double-click to open tab
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
          {(
            [
              {id: 'all', label: 'All'},
              {id: 'concept', label: 'Concepts'},
              {id: 'equation', label: 'Equations'},
              {id: 'derivation', label: 'Derivations'},
              {id: 'pdf', label: 'PDFs'},
            ] as Array<{id: FilterKind; label: string}>
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                filter === f.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 overflow-auto">
        <svg
          data-testid="knowledge-graph-svg"
          viewBox="0 0 840 560"
          className="h-full min-h-[500px] w-full min-w-[760px]"
        >
          {edges.map((edge, idx) => {
            const from = nodes.find((n) => n.id === edge.from);
            const to = nodes.find((n) => n.id === edge.to);
            if (!from || !to) return null;
            const highlighted = focusedId === edge.from || focusedId === edge.to;
            return (
              <line
                key={idx}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                strokeWidth={highlighted ? 2 : 1}
                className={
                  highlighted
                    ? 'stroke-blue-500/80 dark:stroke-blue-400/80'
                    : 'stroke-slate-200 dark:stroke-slate-800'
                }
              />
            );
          })}

          {nodes.map((node) => {
            const isFocused = focusedId === node.id;
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                className="cursor-pointer"
                onClick={() => {
                  setFocusedId(node.id);
                  onSelectInspector({kind: node.kind, id: node.entityId});
                }}
                onDoubleClick={() => {
                  onOpenTab(node.kind, node.entityId, node.label);
                }}
              >
                <circle
                  r={isFocused ? 11 : 8}
                  strokeWidth={3}
                  className={nodeColor(node.kind)}
                />
                <text
                  y={22}
                  textAnchor="middle"
                  className="fill-slate-800 text-[11px] font-medium dark:fill-slate-200"
                >
                  {node.label.length > 26 ? `${node.label.slice(0, 24)}…` : node.label}
                </text>
                <text
                  y={34}
                  textAnchor="middle"
                  className="fill-slate-400 text-[9px] dark:fill-slate-500"
                >
                  {node.sublabel}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Subtle bottom-left legend */}
        <div className="pointer-events-none absolute bottom-3 left-4 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
          <span>Concepts (Blue)</span>
          <span>·</span>
          <span>Equations (Emerald)</span>
          <span>·</span>
          <span>Derivations (Amber)</span>
          <span>·</span>
          <span>PDFs (Slate)</span>
        </div>
      </div>
    </div>
  );
};
