import React, {useEffect, useRef, useState} from 'react';
import {
  Command,
  FileText,
  GitBranch,
  Moon,
  Network,
  NotebookPen,
  PanelLeft,
  PanelRight,
  PenTool,
  Plus,
  Redo2,
  Search,
  Settings,
  Sigma,
  Sparkles,
  Sun,
  Undo2,
  BookOpen,
  Check,
  Loader2,
  Upload,
} from 'lucide-react';

export type NewItemKind =
  | 'concept'
  | 'concept-map'
  | 'typed-notebook'
  | 'handwritten-notebook'
  | 'derivation'
  | 'equation'
  | 'reference'
  | 'upload-pdf';

interface TopToolbarProps {
  theme: 'light' | 'dark';
  sidebarOpen: boolean;
  inspectorOpen: boolean;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus: 'saved' | 'saving';
  onToggleSidebar: () => void;
  onToggleInspector: () => void;
  onOpenSearch: () => void;
  onOpenCommandPalette: () => void;
  onCreateItem: (kind: NewItemKind) => void;
  onUploadPdfFile: (file: File) => void;
  onUndo: () => void;
  onRedo: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  theme,
  sidebarOpen,
  inspectorOpen,
  canUndo,
  canRedo,
  saveStatus,
  onToggleSidebar,
  onToggleInspector,
  onOpenSearch,
  onOpenCommandPalette,
  onCreateItem,
  onUploadPdfFile,
  onUndo,
  onRedo,
  onToggleTheme,
  onOpenSettings,
}) => {
  const [newMenuOpen, setNewMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setNewMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const createOptions: Array<{kind: NewItemKind; label: string; icon: React.ReactNode}> = [
    {kind: 'concept', label: 'Concept', icon: <Sparkles className="h-3.5 w-3.5" />},
    {kind: 'concept-map', label: 'Concept map', icon: <Network className="h-3.5 w-3.5" />},
    {kind: 'typed-notebook', label: 'Typed notebook', icon: <NotebookPen className="h-3.5 w-3.5" />},
    {kind: 'handwritten-notebook', label: 'Handwritten notebook', icon: <PenTool className="h-3.5 w-3.5" />},
    {kind: 'derivation', label: 'Derivation', icon: <GitBranch className="h-3.5 w-3.5" />},
    {kind: 'equation', label: 'Equation', icon: <Sigma className="h-3.5 w-3.5" />},
    {kind: 'reference', label: 'Research reference', icon: <BookOpen className="h-3.5 w-3.5" />},
  ];

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-3 text-slate-800 dark:border-slate-800 dark:bg-[#0e121a] dark:text-slate-100">
      {/* Left: Sidebar toggle + Wordmark */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Collapse navigation sidebar' : 'Expand navigation sidebar'}
          title={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <PanelLeft className="h-4 w-4" />
        </button>

        <span className="font-display text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white">
          AxiomLab
        </span>
      </div>

      {/* Center: Global Search + Command Palette */}
      <div className="flex flex-1 items-center justify-center gap-2 max-w-xl">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Global search"
          className="flex h-8 flex-1 items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50/80 px-3 text-xs text-slate-500 transition-colors hover:border-slate-300 hover:bg-slate-100/70 focus-visible:outline-2 focus-visible:outline-blue-600 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800/80"
        >
          <span className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate">Search concepts, equations, derivations, papers...</span>
          </span>
          <kbd className="hidden sm:inline-block font-mono text-[11px] text-slate-400 shrink-0">⌘K</kbd>
        </button>

        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label="Command palette"
          title="Command palette (⌘P)"
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Command className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
          <span className="hidden md:inline">Commands</span>
        </button>
      </div>

      {/* Right: New item, Undo/Redo, Save status, Theme, Settings, Inspector */}
      <div className="flex items-center gap-1.5 shrink-0">
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setNewMenuOpen((o) => !o)}
            aria-expanded={newMenuOpen}
            aria-haspopup="menu"
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-blue-600 px-3 text-xs font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 whitespace-nowrap shrink-0 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New item</span>
          </button>

          {newMenuOpen && (
            <div
              role="menu"
              aria-label="Create new workspace item"
              className="absolute right-0 top-10 z-50 w-56 rounded-lg border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
            >
              {createOptions.map((opt) => (
                <button
                  key={opt.kind}
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    onCreateItem(opt.kind);
                    setNewMenuOpen(false);
                  }}
                  className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <span className="text-slate-500 dark:text-slate-400">{opt.icon}</span>
                  <span>{opt.label}</span>
                </button>
              ))}
              <div className="my-1 border-t border-slate-200 dark:border-slate-800" />
              <button
                role="menuitem"
                type="button"
                onClick={() => {
                  setNewMenuOpen(false);
                  pdfInputRef.current?.click();
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Upload className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                <span>Upload PDF to library</span>
              </button>
            </div>
          )}
          <input
            ref={pdfInputRef}
            type="file"
            accept="application/pdf,.pdf"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onUploadPdfFile(file);
                e.target.value = '';
              }
            }}
          />
        </div>

        <div className="mx-1 h-4 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

        <button
          type="button"
          onClick={onUndo}
          disabled={!canUndo}
          aria-label="Undo"
          title="Undo (Ctrl+Z)"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Undo2 className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onRedo}
          disabled={!canRedo}
          aria-label="Redo"
          title="Redo (Ctrl+Shift+Z)"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Redo2 className="h-4 w-4" />
        </button>

        <div
          aria-live="polite"
          className="hidden lg:flex items-center gap-1.5 px-2 text-xs text-slate-500 whitespace-nowrap shrink-0 dark:text-slate-400"
        >
          {saveStatus === 'saving' ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600 dark:text-blue-400" />
              <span>Saving</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Saved</span>
            </>
          )}
        </div>

        <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Settings"
          title="Settings"
          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Settings className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={onToggleInspector}
          aria-label={inspectorOpen ? 'Hide inspector panel' : 'Show inspector panel'}
          title={inspectorOpen ? 'Hide inspector' : 'Show inspector'}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors ${
            inspectorOpen
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
          }`}
        >
          <PanelRight className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
};
