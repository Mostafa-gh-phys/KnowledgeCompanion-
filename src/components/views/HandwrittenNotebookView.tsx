import React, {useEffect, useRef, useState} from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Eraser,
  Highlighter,
  PenTool,
  Plus,
  Trash2,
  Undo2,
} from 'lucide-react';
import type {HandwrittenNotebook, InkStroke, PaperPattern} from '../../types/workspace';

interface HandwrittenNotebookViewProps {
  notebook: HandwrittenNotebook;
  theme: 'light' | 'dark';
  onUpdateNotebook: (id: string, patch: Partial<HandwrittenNotebook>) => void;
}

const INK_COLORS = [
  {label: 'Ink Slate', value: '#0f172a', darkFallback: '#e2e8f0'},
  {label: 'Cobalt', value: '#2563eb', darkFallback: '#60a5fa'},
  {label: 'Crimson', value: '#dc2626', darkFallback: '#f87171'},
  {label: 'Emerald', value: '#059669', darkFallback: '#34d399'},
  {label: 'Amber', value: '#d97706', darkFallback: '#fbbf24'},
];

export const HandwrittenNotebookView: React.FC<HandwrittenNotebookViewProps> = ({
  notebook,
  theme,
  onUpdateNotebook,
}) => {
  const [pageIdx, setPageIdx] = useState(0);
  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [color, setColor] = useState('#2563eb');
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeStrokeRef = useRef<InkStroke | null>(null);

  const currentPage = notebook.pages[pageIdx] ?? notebook.pages[0];

  useEffect(() => {
    setPageIdx(0);
  }, [notebook.id]);

  // Redraw strokes + paper pattern whenever page or theme changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !currentPage) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Paper background
    ctx.fillStyle = theme === 'dark' ? '#0f141e' : '#ffffff';
    ctx.fillRect(0, 0, w, h);

    // Pattern
    ctx.strokeStyle = theme === 'dark' ? 'rgba(148,163,184,0.12)' : 'rgba(148,163,184,0.25)';
    ctx.fillStyle = theme === 'dark' ? 'rgba(148,163,184,0.22)' : 'rgba(100,116,139,0.28)';
    ctx.lineWidth = 1;

    if (notebook.paperPattern === 'grid') {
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
    } else if (notebook.paperPattern === 'ruled') {
      for (let y = 36; y < h; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    } else if (notebook.paperPattern === 'dot') {
      for (let x = 24; x < w; x += 24) {
        for (let y = 24; y < h; y += 24) {
          ctx.beginPath();
          ctx.arc(x, y, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const drawStroke = (s: InkStroke) => {
      if (s.points.length < 1) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (s.tool === 'eraser') {
        ctx.strokeStyle = theme === 'dark' ? '#0f141e' : '#ffffff';
        ctx.lineWidth = 18;
      } else if (s.tool === 'highlighter') {
        ctx.globalAlpha = 0.28;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 14;
      } else {
        ctx.strokeStyle =
          theme === 'dark' && s.color === '#0f172a' ? '#e2e8f0' : s.color;
        ctx.lineWidth = s.width;
      }

      ctx.beginPath();
      ctx.moveTo(s.points[0].x, s.points[0].y);
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x, s.points[i].y);
      }
      if (s.points.length === 1) {
        ctx.lineTo(s.points[0].x + 0.5, s.points[0].y + 0.5);
      }
      ctx.stroke();
      ctx.restore();
    };

    currentPage.strokes.forEach(drawStroke);
    if (activeStrokeRef.current) drawStroke(activeStrokeRef.current);
  }, [currentPage, notebook.paperPattern, theme]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.round(((e.clientX - rect.left) / rect.width) * canvas.width),
      y: Math.round(((e.clientY - rect.top) / rect.height) * canvas.height),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    activeStrokeRef.current = {
      id: `stroke-${Date.now()}`,
      tool,
      color,
      width: strokeWidth,
      points: [pt],
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!activeStrokeRef.current) return;
    const pt = getCanvasPoint(e);
    activeStrokeRef.current.points.push(pt);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      const pts = activeStrokeRef.current.points;
      const prev = pts[pts.length - 2];
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (tool === 'eraser') {
        ctx.strokeStyle = theme === 'dark' ? '#0f141e' : '#ffffff';
        ctx.lineWidth = 18;
      } else if (tool === 'highlighter') {
        ctx.globalAlpha = 0.25;
        ctx.strokeStyle = color;
        ctx.lineWidth = 14;
      } else {
        ctx.strokeStyle = theme === 'dark' && color === '#0f172a' ? '#e2e8f0' : color;
        ctx.lineWidth = strokeWidth;
      }
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
      ctx.restore();
    }
  };

  const handlePointerUp = () => {
    if (!activeStrokeRef.current || !currentPage) return;
    const completed = activeStrokeRef.current;
    activeStrokeRef.current = null;
    onUpdateNotebook(notebook.id, {
      pages: notebook.pages.map((p, idx) =>
        idx === pageIdx ? {...p, strokes: [...p.strokes, completed]} : p
      ),
    });
  };

  const handleExportPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `${notebook.title.replace(/\s+/g, '_')}_p${pageIdx + 1}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="flex h-full flex-col bg-slate-100/70 dark:bg-[#090c12]">
      {/* Ink Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#0e121a]">
        <div className="flex items-center gap-3">
          <input
            type="text"
            aria-label="Handwritten notebook title"
            value={notebook.title}
            onChange={(e) => onUpdateNotebook(notebook.id, {title: e.target.value})}
            className="font-display bg-transparent text-sm font-semibold text-slate-900 focus:outline-none dark:text-slate-100"
          />

          <div className="flex items-center rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
            <button
              type="button"
              aria-label="Pen tool"
              onClick={() => setTool('pen')}
              className={`rounded p-1.5 ${
                tool === 'pen'
                  ? 'bg-white text-blue-600 shadow-xs dark:bg-slate-800 dark:text-blue-400'
                  : 'text-slate-500'
              }`}
            >
              <PenTool className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Highlighter tool"
              onClick={() => setTool('highlighter')}
              className={`rounded p-1.5 ${
                tool === 'highlighter'
                  ? 'bg-white text-amber-600 shadow-xs dark:bg-slate-800 dark:text-amber-400'
                  : 'text-slate-500'
              }`}
            >
              <Highlighter className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              aria-label="Eraser tool"
              onClick={() => setTool('eraser')}
              className={`rounded p-1.5 ${
                tool === 'eraser'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-500'
              }`}
            >
              <Eraser className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            {INK_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                aria-label={`Select ink color ${c.label}`}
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
            aria-label="Paper pattern"
            value={notebook.paperPattern}
            onChange={(e) =>
              onUpdateNotebook(notebook.id, {paperPattern: e.target.value as PaperPattern})
            }
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value="dot">Dot grid</option>
            <option value="grid">Square grid</option>
            <option value="ruled">Ruled</option>
            <option value="blank">Blank</option>
          </select>

          <select
            aria-label="Stroke width"
            value={strokeWidth}
            onChange={(e) => setStrokeWidth(Number(e.target.value))}
            className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
          >
            <option value={1.5}>1.5px</option>
            <option value={2.5}>2.5px</option>
            <option value={4}>4.0px</option>
          </select>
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
            <span>Undo stroke</span>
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

          <button
            type="button"
            onClick={handleExportPng}
            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5" />
            <span>PNG</span>
          </button>

          <div className="ml-1 flex items-center gap-1 rounded border border-slate-200 bg-white px-1 py-0.5 dark:border-slate-700 dark:bg-slate-900">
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
          </div>
        </div>
      </div>

      {/* Canvas Sheet */}
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto max-w-[820px] rounded-md border border-slate-200 shadow-xs dark:border-slate-800">
          <canvas
            ref={canvasRef}
            data-testid="handwritten-canvas"
            width={820}
            height={560}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="w-full touch-none cursor-crosshair rounded-md"
          />
        </div>
      </div>
    </div>
  );
};
