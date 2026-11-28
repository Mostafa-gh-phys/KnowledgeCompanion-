import React, {useRef, useState} from 'react';
import {
  ArrowUpRight,
  Compass,
  Link2,
  List,
  Network,
  Plus,
  Trash2,
} from 'lucide-react';
import type {
  InspectorTarget,
  ResearchMap,
  ResearchMapNode,
  ResearchNodeStatus,
  ResearchStage,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {EntitySwitcher} from '../EntitySwitcher';

interface ResearchMapViewProps {
  researchMap: ResearchMap;
  projectName: string;
  data: WorkspaceData;
  onUpdateResearchMap: (id: string, patch: Partial<ResearchMap>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateResearchMap?: () => void;
}

const STAGES: ResearchStage[] = [
  'Question',
  'Literature',
  'Formalism',
  'Experiment',
  'Gap',
  'Milestone',
];

const STATUSES: ResearchNodeStatus[] = ['Open', 'In Progress', 'Verified', 'Blocked'];

const STAGE_DOT_CLASS: Record<ResearchStage, string> = {
  Question: 'text-blue-600 dark:text-blue-400',
  Literature: 'text-indigo-600 dark:text-indigo-400',
  Formalism: 'text-cyan-600 dark:text-cyan-400',
  Experiment: 'text-amber-600 dark:text-amber-400',
  Gap: 'text-rose-600 dark:text-rose-400',
  Milestone: 'text-emerald-600 dark:text-emerald-400',
};

const STATUS_TEXT_CLASS: Record<ResearchNodeStatus, string> = {
  Open: 'text-slate-600 dark:text-slate-300',
  'In Progress': 'text-blue-600 dark:text-blue-400',
  Verified: 'text-emerald-600 dark:text-emerald-400',
  Blocked: 'text-rose-600 dark:text-rose-400',
};

export const ResearchMapView: React.FC<ResearchMapViewProps> = ({
  researchMap,
  projectName,
  data,
  onUpdateResearchMap,
  onSelectInspector,
  onOpenTab,
  onCreateResearchMap,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    researchMap.nodes[0]?.id ?? null
  );
  const [viewMode, setViewMode] = useState<'canvas' | 'board'>('canvas');
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [edgeLabel, setEdgeLabel] = useState('leads to');
  const [addingNode, setAddingNode] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newStage, setNewStage] = useState<ResearchStage>('Question');

  const dragRef = useRef<{
    nodeId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const selectedNode = researchMap.nodes.find((n) => n.id === selectedNodeId) ?? null;

  const updateNode = (nodeId: string, patch: Partial<ResearchMapNode>) => {
    onUpdateResearchMap(researchMap.id, {
      nodes: researchMap.nodes.map((n) => (n.id === nodeId ? {...n, ...patch} : n)),
    });
  };

  const handlePointerDown = (e: React.PointerEvent, node: ResearchMapNode) => {
    if (connectFromId) {
      e.stopPropagation();
      if (connectFromId !== node.id) {
        onUpdateResearchMap(researchMap.id, {
          edges: [
            ...researchMap.edges,
            {
              id: `redge-${Date.now()}`,
              fromNodeId: connectFromId,
              toNodeId: node.id,
              label: edgeLabel.trim() || 'leads to',
            },
          ],
        });
      }
      setConnectFromId(null);
      return;
    }

    setSelectedNodeId(node.id);
    if (node.linkedConceptId) {
      onSelectInspector({kind: 'concept', id: node.linkedConceptId});
    } else if (node.linkedPdfId) {
      onSelectInspector({kind: 'pdf', id: node.linkedPdfId});
    }

    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      nodeId: node.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: node.x,
      origY: node.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const {nodeId, startX, startY, origX, origY} = dragRef.current;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    onUpdateResearchMap(researchMap.id, {
      nodes: researchMap.nodes.map((n) =>
        n.id === nodeId
          ? {
              ...n,
              x: Math.max(20, Math.round(origX + dx)),
              y: Math.max(20, Math.round(origY + dy)),
            }
          : n
      ),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div className="flex h-full flex-col bg-theme-canvas">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-theme-surface px-4 py-2.5 dark:border-slate-800">
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <EntitySwitcher
              entityLabel="Roadmap"
              items={data.researchMaps.map((rm) => ({id: rm.id, label: rm.title}))}
              activeId={researchMap.id}
              onSelect={(id) => {
                const chosen = data.researchMaps.find((rm) => rm.id === id);
                if (chosen) onOpenTab('research-map', chosen.id, chosen.title);
              }}
              onCreateNew={onCreateResearchMap}
              newButtonLabel="New Map"
            />
            <Compass className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400" />
            <input
              type="text"
              aria-label="Research map title"
              value={researchMap.title}
              onChange={(e) => onUpdateResearchMap(researchMap.id, {title: e.target.value})}
              className="font-display min-w-[160px] flex-1 bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
            />
          </div>
          <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
            {projectName} · {researchMap.nodes.length} nodes ·{' '}
            {researchMap.nodes.filter((n) => n.status === 'Verified').length} verified ·{' '}
            {researchMap.nodes.filter((n) => n.stage === 'Gap' || n.status === 'Blocked').length} open gaps
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {addingNode ? (
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle.trim()) return;
                const created: ResearchMapNode = {
                  id: `rnode-${Date.now()}`,
                  title: newTitle.trim(),
                  stage: newStage,
                  status: 'Open',
                  notes: 'Define scope, criteria, and linked evidence.',
                  x: 80 + (researchMap.nodes.length % 3) * 260,
                  y: 70 + Math.floor(researchMap.nodes.length / 3) * 165,
                };
                onUpdateResearchMap(researchMap.id, {
                  nodes: [...researchMap.nodes, created],
                });
                setSelectedNodeId(created.id);
                setNewTitle('');
                setAddingNode(false);
              }}
            >
              <select
                aria-label="New research node stage"
                value={newStage}
                onChange={(e) => setNewStage(e.target.value as ResearchStage)}
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <input
                type="text"
                autoFocus
                placeholder="Milestone, question, or gap..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                className="w-48 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <button
                type="submit"
                className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setAddingNode(false)}
                className="rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setAddingNode(true)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add stage node</span>
            </button>
          )}

          {selectedNode && viewMode === 'canvas' && (
            <button
              type="button"
              onClick={() =>
                setConnectFromId(connectFromId === selectedNode.id ? null : selectedNode.id)
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                connectFromId
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{connectFromId ? 'Pick target...' : 'Connect'}</span>
            </button>
          )}

          {connectFromId && (
            <input
              type="text"
              aria-label="Dependency label"
              value={edgeLabel}
              onChange={(e) => setEdgeLabel(e.target.value)}
              className="w-24 rounded border border-blue-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-blue-700 dark:bg-slate-900 dark:text-slate-100"
            />
          )}

          <div className="flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('canvas')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                viewMode === 'canvas'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              <Network className="h-3 w-3" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium ${
                viewMode === 'board'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              <List className="h-3 w-3" />
              <span>Stages</span>
            </button>
          </div>
        </div>
      </div>

      {/* Objective Strip */}
      <div className="border-b border-slate-200/80 bg-theme-surface px-4 py-2 dark:border-slate-800">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-medium text-slate-400 shrink-0">Objective</span>
          <input
            type="text"
            aria-label="Project research objective"
            value={researchMap.objective}
            onChange={(e) => onUpdateResearchMap(researchMap.id, {objective: e.target.value})}
            className="min-w-0 flex-1 bg-transparent text-xs text-slate-700 focus:outline-none dark:text-slate-300"
          />
        </div>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Main Canvas or Stage List */}
        {viewMode === 'canvas' ? (
          <div
            data-testid="research-map-canvas"
            className="relative flex-1 overflow-auto"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148,163,184,0.24) 1px, transparent 1px)',
              backgroundSize: '20px 20px',
            }}
          >
            <div className="relative min-h-[540px] min-w-[600px]">
              <svg className="pointer-events-none absolute inset-0 h-full w-full" width="840" height="560">
                <defs>
                  <marker
                    id="research-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="currentColor" className="text-slate-400" />
                  </marker>
                </defs>
                {researchMap.edges.map((edge) => {
                  const from = researchMap.nodes.find((n) => n.id === edge.fromNodeId);
                  const to = researchMap.nodes.find((n) => n.id === edge.toNodeId);
                  if (!from || !to) return null;
                  const x1 = from.x + 115;
                  const y1 = from.y + 44;
                  const x2 = to.x + 115;
                  const y2 = to.y + 44;
                  const mx = (x1 + x2) / 2;
                  const my = (y1 + y2) / 2;
                  const w = Math.max(66, edge.label.length * 5.8 + 14);
                  return (
                    <g key={edge.id}>
                      <line
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        strokeWidth={1.5}
                        markerEnd="url(#research-arrow)"
                        className="stroke-slate-300 dark:stroke-slate-700"
                      />
                      <rect
                        x={mx - w / 2}
                        y={my - 9}
                        width={w}
                        height={18}
                        rx={4}
                        className="fill-white/95 dark:fill-slate-900/95"
                      />
                      <text
                        x={mx}
                        y={my + 3}
                        textAnchor="middle"
                        className="fill-slate-500 text-[10px] font-medium dark:fill-slate-400"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}
              </svg>

              {researchMap.nodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <div
                    key={node.id}
                    onPointerDown={(e) => handlePointerDown(e, node)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    style={{left: node.x, top: node.y, width: 230}}
                    className={`absolute select-none rounded-lg border bg-theme-surface p-3 cursor-grab active:cursor-grabbing dark:bg-[#121826] ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-sm dark:border-blue-500'
                        : 'border-slate-200 hover:border-slate-300 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
                      <span className={STAGE_DOT_CLASS[node.stage]}>{node.stage}</span>
                      <span className={`font-mono ${STATUS_TEXT_CLASS[node.status]}`}>
                        {node.status}
                      </span>
                    </div>
                    <div className="font-display mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {node.title}
                    </div>
                    <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                      {node.notes}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-5">
            <div className="mx-auto max-w-4xl space-y-2">
              {researchMap.nodes.map((node) => (
                <div
                  key={node.id}
                  onClick={() => setSelectedNodeId(node.id)}
                  className={`flex items-start justify-between gap-4 rounded-lg border bg-theme-surface p-3.5 cursor-pointer ${
                    selectedNodeId === node.id
                      ? 'border-blue-600 ring-1 ring-blue-600/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[11px] font-medium">
                      <span className={STAGE_DOT_CLASS[node.stage]}>{node.stage}</span>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className={`font-mono ${STATUS_TEXT_CLASS[node.status]}`}>
                        {node.status}
                      </span>
                    </div>
                    <div className="font-display mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {node.title}
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{node.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Right inline stage editor drawer */}
        {selectedNode && (
          <div className="w-64 shrink-0 overflow-y-auto border-l border-slate-200 bg-theme-surface p-3.5 space-y-3 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-400">Selected Stage</span>
              <button
                type="button"
                aria-label="Delete research node"
                onClick={() => {
                  onUpdateResearchMap(researchMap.id, {
                    nodes: researchMap.nodes.filter((n) => n.id !== selectedNode.id),
                    edges: researchMap.edges.filter(
                      (ed) => ed.fromNodeId !== selectedNode.id && ed.toNodeId !== selectedNode.id
                    ),
                  });
                  setSelectedNodeId(null);
                }}
                className="text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">Title</label>
              <input
                type="text"
                value={selectedNode.title}
                onChange={(e) => updateNode(selectedNode.id, {title: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-500">Stage</label>
                <select
                  value={selectedNode.stage}
                  onChange={(e) =>
                    updateNode(selectedNode.id, {stage: e.target.value as ResearchStage})
                  }
                  className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {STAGES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500">Status</label>
                <select
                  value={selectedNode.status}
                  onChange={(e) =>
                    updateNode(selectedNode.id, {status: e.target.value as ResearchNodeStatus})
                  }
                  className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500">Research Notes</label>
              <textarea
                rows={4}
                value={selectedNode.notes}
                onChange={(e) => updateNode(selectedNode.id, {notes: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs leading-relaxed text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            {/* Links to project entities */}
            <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500">Linked Evidence</div>
              <select
                aria-label="Linked concept"
                value={selectedNode.linkedConceptId ?? ''}
                onChange={(e) =>
                  updateNode(selectedNode.id, {linkedConceptId: e.target.value || undefined})
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">No linked concept</option>
                {data.concepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    Concept: {c.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Linked PDF"
                value={selectedNode.linkedPdfId ?? ''}
                onChange={(e) =>
                  updateNode(selectedNode.id, {linkedPdfId: e.target.value || undefined})
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">No linked PDF</option>
                {data.pdfs.map((p) => (
                  <option key={p.id} value={p.id}>
                    PDF: {p.title}
                  </option>
                ))}
              </select>

              <select
                aria-label="Linked derivation"
                value={selectedNode.linkedDerivationId ?? ''}
                onChange={(e) =>
                  updateNode(selectedNode.id, {linkedDerivationId: e.target.value || undefined})
                }
                className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="">No linked derivation</option>
                {data.derivations.map((d) => (
                  <option key={d.id} value={d.id}>
                    Derivation: {d.title}
                  </option>
                ))}
              </select>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {selectedNode.linkedConceptId && (
                  <button
                    type="button"
                    onClick={() => {
                      const c = data.concepts.find((x) => x.id === selectedNode.linkedConceptId);
                      if (c) onOpenTab('concept', c.id, c.title);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] text-blue-600 hover:bg-slate-50 dark:border-slate-700 dark:text-blue-400"
                  >
                    <span>Open Concept</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
                {selectedNode.linkedPdfId && (
                  <button
                    type="button"
                    onClick={() => {
                      const p = data.pdfs.find((x) => x.id === selectedNode.linkedPdfId);
                      if (p) onOpenTab('pdf', p.id, p.title);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] text-blue-600 hover:bg-slate-50 dark:border-slate-700 dark:text-blue-400"
                  >
                    <span>Open PDF</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
                {selectedNode.linkedDerivationId && (
                  <button
                    type="button"
                    onClick={() => {
                      const d = data.derivations.find((x) => x.id === selectedNode.linkedDerivationId);
                      if (d) onOpenTab('derivation', d.id, d.title);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] text-blue-600 hover:bg-slate-50 dark:border-slate-700 dark:text-blue-400"
                  >
                    <span>Open Derivation</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
