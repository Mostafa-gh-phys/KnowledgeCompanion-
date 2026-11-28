import React, {useRef, useState} from 'react';
import {
  Edit3,
  LayoutGrid,
  Link2,
  Minus,
  Plus,
  RotateCcw,
  Sigma,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  ConceptMap,
  ConceptMapNode,
  InspectorTarget,
  TypedNotebook,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {EntitySwitcher} from '../EntitySwitcher';

interface ConceptMapViewProps {
  map: ConceptMap;
  data: WorkspaceData;
  onUpdateMap: (id: string, patch: Partial<ConceptMap>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onGenerateMapFromNotebook?: (notebook: TypedNotebook) => void;
  onCreateMap?: () => void;
}

export const ConceptMapView: React.FC<ConceptMapViewProps> = ({
  map,
  data,
  onUpdateMap,
  onSelectInspector,
  onOpenTab,
  onGenerateMapFromNotebook,
  onCreateMap,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(map.nodes[0]?.id ?? null);
  const [zoom, setZoom] = useState(1);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);
  const [edgeLabel, setEdgeLabel] = useState('relates to');
  const [newNodeLabel, setNewNodeLabel] = useState('');
  const [addingNode, setAddingNode] = useState(false);
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabelDraft, setEditLabelDraft] = useState('');

  const dragRef = useRef<{
    nodeId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const handleNodePointerDown = (e: React.PointerEvent, node: ConceptMapNode) => {
    if (editingNodeId === node.id) return;
    if (connectFromId) {
      e.stopPropagation();
      if (connectFromId !== node.id) {
        onUpdateMap(map.id, {
          edges: [
            ...map.edges,
            {
              id: `edge-${Date.now()}`,
              fromNodeId: connectFromId,
              toNodeId: node.id,
              label: edgeLabel.trim() || 'relates to',
            },
          ],
        });
      }
      setConnectFromId(null);
      return;
    }

    setSelectedNodeId(node.id);
    if (node.conceptId) {
      onSelectInspector({kind: 'concept', id: node.conceptId});
    } else if (node.linkedEquationId) {
      onSelectInspector({kind: 'equation', id: node.linkedEquationId});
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

  const handleNodePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current) return;
    const {nodeId, startX, startY, origX, origY} = dragRef.current;
    const dx = (e.clientX - startX) / zoom;
    const dy = (e.clientY - startY) / zoom;

    onUpdateMap(map.id, {
      nodes: map.nodes.map((n) =>
        n.id === nodeId
          ? {...n, x: Math.max(20, Math.round(origX + dx)), y: Math.max(20, Math.round(origY + dy))}
          : n
      ),
    });
  };

  const handleNodePointerUp = () => {
    dragRef.current = null;
  };

  const handleAutoLayout = () => {
    const cols = Math.max(2, Math.ceil(Math.sqrt(map.nodes.length)));
    const nextNodes = map.nodes.map((n, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      return {
        ...n,
        x: 50 + col * 250,
        y: 50 + row * 170,
      };
    });
    onUpdateMap(map.id, {nodes: nextNodes});
  };

  const selectedNode = map.nodes.find((n) => n.id === selectedNodeId);

  return (
    <div className="flex h-full flex-col bg-theme-canvas">
      {/* Canvas Sub-Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-theme-surface px-4 py-2 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <EntitySwitcher
            entityLabel="Map"
            items={data.conceptMaps.map((m) => ({id: m.id, label: m.title}))}
            activeId={map.id}
            onSelect={(id) => {
              const chosen = data.conceptMaps.find((m) => m.id === id);
              if (chosen) onOpenTab('concept-map', chosen.id, chosen.title);
            }}
            onCreateNew={onCreateMap}
            newButtonLabel="New Map"
          />
          <div className="min-w-0">
            <h2 className="font-display truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {map.title}
            </h2>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {map.nodes.length} nodes · {map.edges.length} edges · Drag nodes or double-click to edit label
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {addingNode ? (
            <form
              className="flex items-center gap-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newNodeLabel.trim()) return;
                const matchedConcept = data.concepts.find(
                  (c) => c.title.toLowerCase() === newNodeLabel.trim().toLowerCase()
                );
                const newNode: ConceptMapNode = {
                  id: `node-${Date.now()}`,
                  conceptId: matchedConcept?.id,
                  label: newNodeLabel.trim(),
                  subtitle: matchedConcept ? `${matchedConcept.type} · ${matchedConcept.domain}` : 'Concept Note',
                  x: 160 + (map.nodes.length % 4) * 90,
                  y: 120 + (map.nodes.length % 3) * 80,
                  category: matchedConcept?.type ?? 'Definition',
                };
                onUpdateMap(map.id, {nodes: [...map.nodes, newNode]});
                setSelectedNodeId(newNode.id);
                setNewNodeLabel('');
                setAddingNode(false);
              }}
            >
              <input
                type="text"
                autoFocus
                placeholder="Node label..."
                value={newNodeLabel}
                onChange={(e) => setNewNodeLabel(e.target.value)}
                className="w-36 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add node</span>
            </button>
          )}

          {onGenerateMapFromNotebook && data.typedNotebooks.length > 0 && (
            <select
              aria-label="Generate map from notebook"
              value=""
              onChange={(e) => {
                const nb = data.typedNotebooks.find((n) => n.id === e.target.value);
                if (nb) onGenerateMapFromNotebook(nb);
              }}
              className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="">Auto-diagram from note...</option>
              {data.typedNotebooks.map((nb) => (
                <option key={nb.id} value={nb.id}>
                  {nb.title}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={handleAutoLayout}
            title="Auto-arrange nodes into a clean grid"
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>Auto-layout</span>
          </button>

          {selectedNode && (
            <button
              type="button"
              onClick={() =>
                setConnectFromId(connectFromId === selectedNode.id ? null : selectedNode.id)
              }
              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                connectFromId
                  ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              <span>{connectFromId ? 'Click target...' : 'Connect'}</span>
            </button>
          )}

          {connectFromId && (
            <input
              type="text"
              aria-label="Edge label"
              value={edgeLabel}
              onChange={(e) => setEdgeLabel(e.target.value)}
              placeholder="Edge label"
              className="w-28 rounded border border-blue-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-blue-700 dark:bg-slate-900 dark:text-slate-100"
            />
          )}

          <div className="ml-1 flex items-center rounded-md border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              aria-label="Zoom out concept map"
              onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="px-1.5 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in concept map"
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Reset zoom"
              onClick={() => setZoom(1)}
              className="border-l border-slate-200 p-1.5 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Spatial Canvas Stage */}
      <div
        data-testid="concept-map-canvas"
        className="relative flex-1 overflow-auto"
        style={{
          backgroundImage:
            'radial-gradient(circle, rgba(148,163,184,0.28) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          className="relative min-h-[680px] min-w-[1040px] origin-top-left transition-transform duration-150"
          style={{transform: `scale(${zoom})`}}
        >
          {/* SVG Edges Layer */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            width="1060"
            height="680"
          >
            <defs>
              <marker
                id="axiom-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="currentColor" className="text-slate-400 dark:text-slate-500" />
              </marker>
            </defs>
            {map.edges.map((edge) => {
              const from = map.nodes.find((n) => n.id === edge.fromNodeId);
              const to = map.nodes.find((n) => n.id === edge.toNodeId);
              if (!from || !to) return null;
              const x1 = from.x + 104;
              const y1 = from.y + 38;
              const x2 = to.x + 104;
              const y2 = to.y + 38;
              const mx = (x1 + x2) / 2;
              const my = (y1 + y2) / 2;
              const labelWidth = Math.max(72, edge.label.length * 5.8 + 16);

              return (
                <g key={edge.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    strokeWidth={1.5}
                    markerEnd="url(#axiom-arrow)"
                    className="stroke-slate-300 dark:stroke-slate-700"
                  />
                  <rect
                    x={mx - labelWidth / 2}
                    y={my - 9}
                    width={labelWidth}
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

          {/* Interactive Nodes Layer */}
          {map.nodes.map((node) => {
            const isSelected = selectedNodeId === node.id;
            const isSource = connectFromId === node.id;
            const isEditing = editingNodeId === node.id;

            return (
              <div
                key={node.id}
                onPointerDown={(e) => handleNodePointerDown(e, node)}
                onPointerMove={handleNodePointerMove}
                onPointerUp={handleNodePointerUp}
                onDoubleClick={(e) => {
                  e.stopPropagation();
                  setEditingNodeId(node.id);
                  setEditLabelDraft(node.label);
                }}
                style={{left: node.x, top: node.y, width: 208}}
                className={`absolute select-none rounded-lg border bg-theme-surface p-3 transition-shadow cursor-grab active:cursor-grabbing dark:bg-[#121826] ${
                  isSelected
                    ? 'border-blue-600 ring-2 ring-blue-600/20 shadow-sm dark:border-blue-500 dark:ring-blue-500/25'
                    : isSource
                    ? 'border-amber-500 ring-2 ring-amber-500/20'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  {isEditing ? (
                    <form
                      className="flex flex-1 gap-1"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (editLabelDraft.trim()) {
                          onUpdateMap(map.id, {
                            nodes: map.nodes.map((n) =>
                              n.id === node.id ? {...n, label: editLabelDraft.trim()} : n
                            ),
                          });
                        }
                        setEditingNodeId(null);
                      }}
                    >
                      <input
                        type="text"
                        autoFocus
                        value={editLabelDraft}
                        onChange={(e) => setEditLabelDraft(e.target.value)}
                        onBlur={() => {
                          if (editLabelDraft.trim()) {
                            onUpdateMap(map.id, {
                              nodes: map.nodes.map((n) =>
                                n.id === node.id ? {...n, label: editLabelDraft.trim()} : n
                              ),
                            });
                          }
                          setEditingNodeId(null);
                        }}
                        className="w-full rounded border border-blue-500 bg-white px-1.5 py-0.5 text-xs font-semibold text-slate-900 dark:bg-slate-900 dark:text-slate-100"
                      />
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedNodeId(node.id);
                        if (node.conceptId) {
                          onSelectInspector({kind: 'concept', id: node.conceptId});
                        }
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                        {node.category}
                      </div>
                      <div className="font-display mt-0.5 truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {node.label}
                      </div>
                    </button>
                  )}

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`Rename ${node.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingNodeId(node.id);
                        setEditLabelDraft(node.label);
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    {node.conceptId && (
                      <button
                        type="button"
                        aria-label={`Open concept ${node.label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTab('concept', node.conceptId!, node.label);
                        }}
                        className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-blue-600 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      >
                        <Sparkles className="h-3 w-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={`Delete ${node.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateMap(map.id, {
                          nodes: map.nodes.filter((n) => n.id !== node.id),
                          edges: map.edges.filter(
                            (ed) => ed.fromNodeId !== node.id && ed.toNodeId !== node.id
                          ),
                        });
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                    {node.subtitle}
                  </span>
                  {node.linkedEquationId && (
                    <button
                      type="button"
                      aria-label={`Inspect linked equation for ${node.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectInspector({kind: 'equation', id: node.linkedEquationId!});
                      }}
                      className="inline-flex items-center gap-0.5 text-[11px] font-mono text-blue-600 hover:underline dark:text-blue-400"
                    >
                      <Sigma className="h-3 w-3" />
                      <span>Eq</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
