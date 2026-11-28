import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Circle,
  CopyPlus,
  Download,
  Eraser,
  Highlighter,
  Maximize2,
  Minus,
  PenTool,
  Plus,
  RotateCcw,
  Slash,
  Square,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import type {
  HandwrittenNotebook,
  InkStroke,
  InkTool,
  PaperPattern,
  PaperSizeId,
  WorkspaceData,
  WorkspaceTabKind,
} from '../../types/workspace';
import {getPaperDimensions, PAPER_SIZES} from '../../utils/importParsers';
import {EntitySwitcher} from '../EntitySwitcher';

interface HandwrittenNotebookViewProps {
  notebook: HandwrittenNotebook;
  data: WorkspaceData;
  theme: 'light' | 'dark';
  onUpdateNotebook: (id: string, patch: Partial<HandwrittenNotebook>) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateNotebook?: () => void;
}

const INK_COLORS = [
  {label: 'Ink Slate', value: '#0f172a'},
  {label: 'Cobalt', value: '#2563eb'},
  {label: 'Crimson', value: '#dc2626'},
  {label: 'Emerald', value: '#059669'},
  {label: 'Amber', value: '#d97706'},
  {label: 'Violet', value: '#7c3aed'},
];

function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  pattern: PaperPattern,
  theme: 'light' | 'dark'
) {
  const isDark = theme === 'dark';

  if (pattern === 'canvas') {
    // Textured warm studio canvas paper
    ctx.fillStyle = isDark ? '#14171c' : '#f7f3ea';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(120,105,82,0.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    return;
  }

  ctx.fillStyle = isDark ? '#0f141e' : '#ffffff';
  ctx.fillRect(0, 0, w, h);

  if (pattern === 'blank') return;

  ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.25)';
  ctx.fillStyle = isDark ? 'rgba(148,163,184,0.24)' : 'rgba(100,116,139,0.28)';
  ctx.lineWidth = 1;

  if (pattern === 'grid') {
    for (let x = 24; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (pattern === 'graph-mm') {
    // Minor 10px + Major 50px millimeter engineering grid
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.07)' : 'rgba(59,130,246,0.09)';
    for (let x = 10; x < w; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 10; y < h; y += 10) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.2)' : 'rgba(59,130,246,0.22)';
    for (let x = 50; x < w; x += 50) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 50; y < h; y += 50) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (pattern === 'ruled') {
    for (let y = 40; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (pattern === 'cornell') {
    // Ruled lines inside note area
    for (let y = 104; y < h - 96; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    // Cornell header, cue column, and summary divider
    ctx.strokeStyle = isDark ? 'rgba(248,113,113,0.38)' : 'rgba(220,38,38,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 84);
    ctx.lineTo(w, 84);
    ctx.moveTo(Math.round(w * 0.27), 84);
    ctx.lineTo(Math.round(w * 0.27), h - 96);
    ctx.moveTo(0, h - 96);
    ctx.lineTo(w, h - 96);
    ctx.stroke();
  } else if (pattern === 'dot') {
    for (let x = 24; x < w; x += 24) {
      for (let y = 24; y < h; y += 24) {
        ctx.beginPath();
        ctx.arc(x, y, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function renderStroke(
  ctx: CanvasRenderingContext2D,
  s: InkStroke,
  theme: 'light' | 'dark'
) {
  if (s.points.length < 1) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (s.dashed) {
    ctx.setLineDash([8, 6]);
  }

  const resolvedColor = theme === 'dark' && s.color === '#0f172a' ? '#e2e8f0' : s.color;

  if (s.tool === 'text' && s.text) {
    ctx.fillStyle = resolvedColor;
    ctx.font = `${Math.max(13, Math.round(s.width * 5.5))}px "DM Sans", system-ui, sans-serif`;
    const lines = s.text.split('\n');
    lines.forEach((line, idx) => {
      ctx.fillText(line, s.points[0].x, s.points[0].y + idx * 20);
    });
    ctx.restore();
    return;
  }

  if (s.tool === 'eraser') {
    // Erase only ink pixels on the transparent ink canvas so the background paper grid stays untouched
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = 'rgba(0,0,0,1)';
    ctx.lineWidth = Math.max(18, s.width * 5);
  } else if (s.tool === 'highlighter') {
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = s.color;
    ctx.lineWidth = Math.max(14, s.width * 4);
  } else {
    ctx.strokeStyle = resolvedColor;
    ctx.lineWidth = s.width;
  }

  const p0 = s.points[0];
  const pLast = s.points[s.points.length - 1];

  ctx.beginPath();
  if (s.tool === 'line') {
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(pLast.x, pLast.y);
  } else if (s.tool === 'rect') {
    ctx.rect(p0.x, p0.y, pLast.x - p0.x, pLast.y - p0.y);
  } else if (s.tool === 'ellipse') {
    const cx = (p0.x + pLast.x) / 2;
    const cy = (p0.y + pLast.y) / 2;
    const rx = Math.abs(pLast.x - p0.x) / 2;
    const ry = Math.abs(pLast.y - p0.y) / 2;
    ctx.ellipse(cx, cy, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
  } else {
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < s.points.length; i++) {
      ctx.lineTo(s.points[i].x, s.points[i].y);
    }
    if (s.points.length === 1) {
      ctx.lineTo(p0.x + 0.5, p0.y + 0.5);
    }
  }
  ctx.stroke();
  ctx.restore();
}

export const HandwrittenNotebookView: React.FC<HandwrittenNotebookViewProps> = ({
  notebook,
  data,
  theme,
  onUpdateNotebook,
  onOpenTab,
  onCreateNotebook,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [tool, setTool] = useState<InkTool>('pen');
  const [color, setColor] = useState('#2563eb');
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const [dashed, setDashed] = useState(false);
  const [zoom, setZoom] = useState(0.95);
  const [previewStroke, setPreviewStroke] = useState<InkStroke | null>(null);
  const [textDraftPos, setTextDraftPos] = useState<{x: number; y: number} | null>(null);
  const [textDraftValue, setTextDraftValue] = useState('');

  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const activeStrokeRef = useRef<InkStroke | null>(null);

  const paperSpec = getPaperDimensions(notebook.paperSize);
  const currentPage = notebook.pages[pageIdx] ?? notebook.pages[0];

  useEffect(() => {
    setPageIdx(0);
    setTextDraftPos(null);
  }, [notebook.id]);

  // Draw paper background separately so ink eraser never wipes grids/dots
  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    if (!bgCanvas) return;
    const ctx = bgCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    drawPaperBackground(ctx, bgCanvas.width, bgCanvas.height, notebook.paperPattern, theme);
  }, [notebook.paperPattern, paperSpec.width, paperSpec.height, theme]);

  // Redraw ink strokes on transparent ink canvas
  useEffect(() => {
    const inkCanvas = inkCanvasRef.current;
    if (!inkCanvas || !currentPage) return;
    const ctx = inkCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, inkCanvas.width, inkCanvas.height);
    currentPage.strokes.forEach((s) => renderStroke(ctx, s, theme));
    if (previewStroke) {
      renderStroke(ctx, previewStroke, theme);
    }
  }, [
    currentPage,
    paperSpec.width,
    paperSpec.height,
    theme,
    previewStroke,
  ]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = inkCanvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * canvas.width),
      y: Math.round(((e.clientY - rect.top) / rect.height) * canvas.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getCanvasPoint(e);
    if (tool === 'text') {
      setTextDraftPos(pt);
      setTextDraftValue('');
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    const created: InkStroke = {
      id: `stroke-${Date.now()}`,
      tool,
      color,
      width: strokeWidth,
      dashed,
      points: [pt],
    };
    activeStrokeRef.current = created;
    setPreviewStroke(created);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const active = activeStrokeRef.current;
    if (!active) return;
    const pt = getCanvasPoint(e);

    if (active.tool === 'line' || active.tool === 'rect' || active.tool === 'ellipse') {
      active.points = [active.points[0], pt];
    } else {
      active.points = [...active.points, pt];
    }
    setPreviewStroke({...active, points: [...active.points]});
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current || !currentPage) return;
    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    setPreviewStroke(null);
    onUpdateNotebook(notebook.id, {
      pages: notebook.pages.map((p, idx) =>
        idx === pageIdx ? {...p, strokes: [...p.strokes, completed]} : p
      ),
    });
  };

  const commitTextAnnotation = () => {
    if (!textDraftPos || !textDraftValue.trim() || !currentPage) {
      setTextDraftPos(null);
      return;
    }
    const textStroke: InkStroke = {
      id: `stroke-txt-${Date.now()}`,
      tool: 'text',
      color,
      width: strokeWidth,
      text: textDraftValue.trim(),
      points: [textDraftPos],
    };
    onUpdateNotebook(notebook.id, {
      pages: notebook.pages.map((p, idx) =>
        idx === pageIdx ? {...p, strokes: [...p.strokes, textStroke]} : p
      ),
    });
    setTextDraftPos(null);
    setTextDraftValue('');
  };

  const handleFitWidth = () => {
    const el = scrollWrapRef.current;
    if (!el) return;
    const availW = Math.max(320, el.clientWidth - 48);
    const fit = Math.max(0.4, Math.min(2.0, Number((availW / paperSpec.width).toFixed(2))));
    setZoom(fit);
  };

  const handleExportPng = () => {
    const bgCanvas = bgCanvasRef.current;
    const inkCanvas = inkCanvasRef.current;
    if (!bgCanvas || !inkCanvas) return;

    const out = document.createElement('canvas');
    out.width = bgCanvas.width;
    out.height = bgCanvas.height;
    const outCtx = out.getContext('2d');
    if (!outCtx) return;
    outCtx.drawImage(bgCanvas, 0, 0);
    outCtx.drawImage(inkCanvas, 0, 0);

    const link = document.createElement('a');
    link.download = `${notebook.title.replace(/\s+/g, '_')}_p${pageIdx + 1}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  };

  const toolButtons: Array<{id: InkTool; label: string; icon: React.ReactNode}> = [
    {id: 'pen', label: 'Pen', icon: <PenTool className="h-3.5 w-3.5" />},
    {id: 'highlighter', label: 'Highlighter', icon: <Highlighter className="h-3.5 w-3.5" />},
    {id: 'line', label: 'Line / Ruler', icon: <Slash className="h-3.5 w-3.5" />},
    {id: 'rect', label: 'Rectangle', icon: <Square className="h-3.5 w-3.5" />},
    {id: 'ellipse', label: 'Ellipse', icon: <Circle className="h-3.5 w-3.5" />},
    {id: 'text', label: 'Text box', icon: <Type className="h-3.5 w-3.5" />},
    {id: 'eraser', label: 'Eraser', icon: <Eraser className="h-3.5 w-3.5" />},
  ];

  return (
    <div className="flex h-full flex-col bg-theme-canvas">
      {/* Row 1: Title, Paper Size, Paper Template, Zoom, Page Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-theme-surface px-4 py-2 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0 flex-1">
          <EntitySwitcher
            entityLabel="Sketchbook"
            items={data.handwrittenNotebooks.map((nb) => ({
              id: nb.id,
              label: nb.title,
            }))}
            activeId={notebook.id}
            onSelect={(id) => {
              const chosen = data.handwrittenNotebooks.find((n) => n.id === id);
              if (chosen) {
                onOpenTab('handwritten-notebook', chosen.id, chosen.title);
              }
            }}
            onCreateNew={onCreateNotebook}
            newButtonLabel="New"
          />

          <input
            type="text"
            aria-label="Handwritten notebook title"
            value={notebook.title}
            onChange={(e) => onUpdateNotebook(notebook.id, {title: e.target.value})}
            className="font-display min-w-[180px] flex-1 max-w-md bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
          />

          <select
            aria-label="Paper size"
            value={notebook.paperSize ?? 'a4-portrait'}
            onChange={(e) =>
              onUpdateNotebook(notebook.id, {paperSize: e.target.value as PaperSizeId})
            }
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            title="Page paper dimensions (Xournal++ presets)"
          >
            {PAPER_SIZES.map((ps) => (
              <option key={ps.id} value={ps.id}>
                {ps.label} ({ps.ratioLabel})
              </option>
            ))}
          </select>

          <select
            aria-label="Paper pattern"
            value={notebook.paperPattern}
            onChange={(e) =>
              onUpdateNotebook(notebook.id, {paperPattern: e.target.value as PaperPattern})
            }
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            title="Background paper template"
          >
            <option value="dot">Dot grid</option>
            <option value="grid">Square grid</option>
            <option value="graph-mm">Engineering mm</option>
            <option value="ruled">Ruled</option>
            <option value="cornell">Cornell notes</option>
            <option value="canvas">Canvas paper</option>
            <option value="blank">Blank</option>
          </select>
        </div>

        {/* Zoom + Export + Page Management */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex items-center rounded border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              aria-label="Zoom out paper"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              aria-label="Zoom in paper"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.15).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Fit paper width"
              title="Fit page width"
              onClick={handleFitWidth}
              className="border-l border-slate-200 p-1.5 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Reset paper zoom"
              title="Reset 100%"
              onClick={() => setZoom(1)}
              className="border-l border-slate-200 p-1.5 text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PNG</span>
          </button>

          <div className="flex items-center gap-1 rounded border border-slate-200 bg-white px-1 py-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              aria-label="Previous notebook page"
              disabled={pageIdx <= 0}
              onClick={() => setPageIdx((i) => Math.max(0, i - 1))}
              className="p-0.5 disabled:opacity-35"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 font-mono text-[11px] tabular-nums">
              {pageIdx + 1}/{notebook.pages.length}
            </span>
            <button
              type="button"
              aria-label="Next notebook page"
              disabled={pageIdx >= notebook.pages.length - 1}
              onClick={() => setPageIdx((i) => Math.min(notebook.pages.length - 1, i + 1))}
              className="p-0.5 disabled:opacity-35"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Add page"
              title="Append blank page"
              onClick={() => {
                const newPage = {
                  id: `hpage-${Date.now()}`,
                  pageNumber: notebook.pages.length + 1,
                  strokes: [],
                };
                onUpdateNotebook(notebook.id, {
                  pages: [...notebook.pages, newPage],
                });
                setPageIdx(notebook.pages.length);
              }}
              className="border-l border-slate-200 pl-1 text-blue-600 dark:border-slate-700 dark:text-blue-400"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Duplicate page"
              title="Duplicate current page"
              onClick={() => {
                if (!currentPage) return;
                const copy = {
                  id: `hpage-${Date.now()}`,
                  pageNumber: notebook.pages.length + 1,
                  strokes: currentPage.strokes.map((s) => ({...s, id: `${s.id}-copy`})),
                };
                const nextPages = [...notebook.pages];
                nextPages.splice(pageIdx + 1, 0, copy);
                onUpdateNotebook(notebook.id, {pages: nextPages});
                setPageIdx(pageIdx + 1);
              }}
              className="pl-0.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <CopyPlus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Xournal++ Ink Tools, Colors, Stroke Width, Dashed, Undo/Clear */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-theme-surface px-4 py-1.5 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
            {toolButtons.map((tb) => (
              <button
                key={tb.id}
                type="button"
                aria-label={`${tb.label} tool`}
                title={tb.label}
                onClick={() => setTool(tb.id)}
                className={`rounded p-1.5 transition-colors ${
                  tool === tb.id
                    ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {tb.icon}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {INK_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={`Select ink color ${c.label}`}
                title={c.label}
                onClick={() => {
                  setColor(c.value);
                  if (tool === 'eraser') setTool('pen');
                }}
                style={{backgroundColor: c.value}}
                className={`h-4 w-4 rounded-full transition-transform ${
                  color === c.value ? 'scale-125 ring-2 ring-blue-500 ring-offset-1' : ''
                }`}
              />
            ))}
          </div>

          <select
            aria-label="Stroke width"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value={1}>1.0px Fine</option>
            <option value={1.5}>1.5px Thin</option>
            <option value={2.5}>2.5px Medium</option>
            <option value={4}>4.0px Thick</option>
            <option value={6}>6.0px Heavy</option>
          </select>

          <button
            type="button"
            onClick={() => setDashed((d) => !d)}
            className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
              dashed
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
            title="Toggle dashed line style"
          >
            - - Dashed
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Undo last stroke"
            disabled={!currentPage || currentPage.strokes.length === 0}
            onClick={() => {
              if (!currentPage) return;
              onUpdateNotebook(notebook.id, {
                pages: notebook.pages.map((p, idx) =>
                  idx === pageIdx ? {...p, strokes: p.strokes.slice(0, -1)} : p
                ),
              });
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Undo2 className="h-3.5 w-3.5" />
            <span>Undo</span>
          </button>

          <button
            type="button"
            aria-label="Clear page"
            onClick={() => {
              if (!currentPage) return;
              onUpdateNotebook(notebook.id, {
                pages: notebook.pages.map((p, idx) =>
                  idx === pageIdx ? {...p, strokes: []} : p
                ),
              });
            }}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Scrollable Zoomable Paper Stage */}
      <div
        ref={scrollWrapRef}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.1 : -0.1;
            setZoom((z) => Math.max(0.4, Math.min(2.5, Number((z + delta).toFixed(2)))));
          }
        }}
        className="flex-1 overflow-auto p-6"
      >
        <div
          className="relative mx-auto rounded-md border border-slate-300 shadow-sm dark:border-slate-700"
          style={{
            width: Math.round(paperSpec.width * zoom),
            height: Math.round(paperSpec.height * zoom),
          }}
        >
          <canvas
            ref={bgCanvasRef}
            data-testid="handwritten-bg-canvas"
            width={paperSpec.width}
            height={paperSpec.height}
            style={{
              width: Math.round(paperSpec.width * zoom),
              height: Math.round(paperSpec.height * zoom),
            }}
            className="pointer-events-none block rounded-md"
          />
          <canvas
            ref={inkCanvasRef}
            data-testid="handwritten-canvas"
            width={paperSpec.width}
            height={paperSpec.height}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            style={{
              width: Math.round(paperSpec.width * zoom),
              height: Math.round(paperSpec.height * zoom),
            }}
            className={`absolute inset-0 block touch-none rounded-md bg-transparent ${
              tool === 'text' ? 'cursor-text' : 'cursor-crosshair'
            }`}
          />

          {textDraftPos && (
            <div
              style={{
                left: Math.min(
                  Math.round(paperSpec.width * zoom) - 210,
                  Math.max(8, Math.round(textDraftPos.x * zoom))
                ),
                top: Math.max(8, Math.round(textDraftPos.y * zoom) - 12),
              }}
              className="absolute z-20 flex items-center gap-1 rounded border border-blue-500 bg-white p-1 shadow-md dark:bg-slate-900"
            >
              <input
                type="text"
                autoFocus
                placeholder="Type note or equation..."
                value={textDraftValue}
                onChange={(e) => setTextDraftValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitTextAnnotation();
                  if (e.key === 'Escape') setTextDraftPos(null);
                }}
                className="w-44 bg-transparent px-1.5 py-0.5 text-xs text-slate-900 focus:outline-none dark:text-slate-100"
              />
              <button
                type="button"
                onClick={commitTextAnnotation}
                className="rounded bg-blue-600 px-2 py-0.5 text-[11px] font-medium text-white"
              >
                Place
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
