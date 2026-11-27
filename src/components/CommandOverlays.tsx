import React, {useEffect, useMemo, useState} from 'react';
import {
  Command,
  Columns2,
  Compass,
  FileText,
  GitBranch,
  GraduationCap,
  Moon,
  Network,
  NotebookPen,
  PenTool,
  Search,
  Settings,
  Share2,
  Sigma,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import type {WorkspaceData, WorkspaceTabKind} from '../types/workspace';
import {searchWorkspaceItems} from '../utils/workspaceLogic';

interface SearchModalProps {
  open: boolean;
  data: WorkspaceData;
  onClose: () => void;
  onSelectResult: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const GlobalSearchModal: React.FC<SearchModalProps> = ({
  open,
  data,
  onClose,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  const results = useMemo(() => searchWorkspaceItems(data, query), [data, query]);

  if (!open) return null;

  const iconForKind = (kind: WorkspaceTabKind) => {
    switch (kind) {
      case 'research-map':
        return <Compass className="h-3.5 w-3.5" />;
      case 'concept-map':
        return <Network className="h-3.5 w-3.5" />;
      case 'concept':
        return <Sparkles className="h-3.5 w-3.5" />;
      case 'derivation':
        return <GitBranch className="h-3.5 w-3.5" />;
      case 'equation':
        return <Sigma className="h-3.5 w-3.5" />;
      case 'typed-notebook':
        return <NotebookPen className="h-3.5 w-3.5" />;
      case 'handwritten-notebook':
        return <PenTool className="h-3.5 w-3.5" />;
      case 'pdf':
        return <FileText className="h-3.5 w-3.5" />;
      default:
        return <Search className="h-3.5 w-3.5" />;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 pt-20 px-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#111622]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            aria-label="Search workspace"
            placeholder="Search concepts, equations, derivations, notebooks, PDFs..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && results[0]) {
                onSelectResult(results[0].kind, results[0].entityId, results[0].title);
                onClose();
              }
            }}
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            aria-label="Close search"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No matching entities found for “{query}”.
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectResult(item.kind, item.entityId, item.title);
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="text-slate-400 dark:text-slate-500">
                    {iconForKind(item.kind)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                      {item.title}
                    </span>
                    <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {item.subtitle}
                    </span>
                  </span>
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface CommandAction {
  id: string;
  label: string;
  category: string;
  icon: React.ReactNode;
  run: () => void;
}

interface CommandPaletteModalProps {
  open: boolean;
  theme: 'light' | 'dark';
  splitMode: 'none' | 'vertical' | 'horizontal';
  onClose: () => void;
  onToggleTheme: () => void;
  onToggleSplit: () => void;
  onOpenSingleton: (kind: 'knowledge-graph' | 'review' | 'settings', title: string) => void;
  onCreateNew: (kind: 'research-map' | 'concept' | 'derivation' | 'equation' | 'typed-notebook') => void;
}

export const CommandPaletteModal: React.FC<CommandPaletteModalProps> = ({
  open,
  theme,
  splitMode,
  onClose,
  onToggleTheme,
  onToggleSplit,
  onOpenSingleton,
  onCreateNew,
}) => {
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (open) setFilter('');
  }, [open]);

  if (!open) return null;

  const actions: CommandAction[] = [
    {
      id: 'cmd-split',
      label: splitMode === 'none' ? 'Enable Split View' : 'Close Split View',
      category: 'Workspace',
      icon: <Columns2 className="h-3.5 w-3.5" />,
      run: onToggleSplit,
    },
    {
      id: 'cmd-theme',
      label: theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme',
      category: 'Appearance',
      icon: theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />,
      run: onToggleTheme,
    },
    {
      id: 'cmd-kg',
      label: 'Open Knowledge Graph',
      category: 'Navigation',
      icon: <Share2 className="h-3.5 w-3.5" />,
      run: () => onOpenSingleton('knowledge-graph', 'Knowledge Graph'),
    },
    {
      id: 'cmd-review',
      label: 'Start Spaced-Repetition Review',
      category: 'Study',
      icon: <GraduationCap className="h-3.5 w-3.5" />,
      run: () => onOpenSingleton('review', 'Review Queue'),
    },
    {
      id: 'cmd-settings',
      label: 'Open Workspace Settings',
      category: 'System',
      icon: <Settings className="h-3.5 w-3.5" />,
      run: () => onOpenSingleton('settings', 'Settings'),
    },
    {
      id: 'cmd-new-rmap',
      label: 'New Research Map',
      category: 'Create',
      icon: <Compass className="h-3.5 w-3.5" />,
      run: () => onCreateNew('research-map'),
    },
    {
      id: 'cmd-new-concept',
      label: 'New Concept',
      category: 'Create',
      icon: <Sparkles className="h-3.5 w-3.5" />,
      run: () => onCreateNew('concept'),
    },
    {
      id: 'cmd-new-deriv',
      label: 'New Derivation',
      category: 'Create',
      icon: <GitBranch className="h-3.5 w-3.5" />,
      run: () => onCreateNew('derivation'),
    },
    {
      id: 'cmd-new-eq',
      label: 'New Equation',
      category: 'Create',
      icon: <Sigma className="h-3.5 w-3.5" />,
      run: () => onCreateNew('equation'),
    },
    {
      id: 'cmd-new-nb',
      label: 'New Typed Notebook',
      category: 'Create',
      icon: <NotebookPen className="h-3.5 w-3.5" />,
      run: () => onCreateNew('typed-notebook'),
    },
  ];

  const visible = actions.filter((a) =>
    a.label.toLowerCase().includes(filter.trim().toLowerCase()) ||
    a.category.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/40 pt-20 px-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#111622]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
          <Command className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            aria-label="Run command"
            placeholder="Type a command..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose();
              if (e.key === 'Enter' && visible[0]) {
                visible[0].run();
                onClose();
              }
            }}
            className="flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100"
          />
          <button
            type="button"
            aria-label="Close command palette"
            onClick={onClose}
            className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-72 overflow-y-auto p-1.5">
          {visible.map((cmd) => (
            <button
              key={cmd.id}
              type="button"
              onClick={() => {
                cmd.run();
                onClose();
              }}
              className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-left text-xs transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/80"
            >
              <span className="flex items-center gap-2.5 font-medium text-slate-800 dark:text-slate-100">
                <span className="text-slate-400">{cmd.icon}</span>
                <span>{cmd.label}</span>
              </span>
              <span className="text-[11px] text-slate-400">{cmd.category}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
