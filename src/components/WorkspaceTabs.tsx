import React from 'react';
import {
  BookOpen,
  Columns2,
  Compass,
  FileText,
  GitBranch,
  GraduationCap,
  Network,
  NotebookPen,
  PenTool,
  Rows2,
  Settings,
  Share2,
  Sigma,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import type {WorkspaceTab, WorkspaceTabKind} from '../types/workspace';

interface WorkspaceTabBarProps {
  tabs: WorkspaceTab[];
  activeTabId: string;
  secondaryTabId: string | null;
  splitMode: 'none' | 'vertical' | 'horizontal';
  activePane: 'primary' | 'secondary';
  onSelectTab: (tabId: string) => void;
  onCloseTab: (tabId: string) => void;
  onSetSplitMode: (mode: 'none' | 'vertical' | 'horizontal') => void;
}

export function getTabIcon(kind: WorkspaceTabKind) {
  switch (kind) {
    case 'research-map':
      return <Compass className="h-3.5 w-3.5" />;
    case 'concept-map':
      return <Network className="h-3.5 w-3.5" />;
    case 'knowledge-graph':
      return <Share2 className="h-3.5 w-3.5" />;
    case 'concept':
      return <Sparkles className="h-3.5 w-3.5" />;
    case 'typed-notebook':
      return <NotebookPen className="h-3.5 w-3.5" />;
    case 'handwritten-notebook':
      return <PenTool className="h-3.5 w-3.5" />;
    case 'derivation':
      return <GitBranch className="h-3.5 w-3.5" />;
    case 'equation':
      return <Sigma className="h-3.5 w-3.5" />;
    case 'pdf':
      return <FileText className="h-3.5 w-3.5" />;
    case 'reference':
      return <BookOpen className="h-3.5 w-3.5" />;
    case 'review':
      return <GraduationCap className="h-3.5 w-3.5" />;
    case 'settings':
      return <Settings className="h-3.5 w-3.5" />;
  }
}

export const WorkspaceTabBar: React.FC<WorkspaceTabBarProps> = ({
  tabs,
  activeTabId,
  secondaryTabId,
  splitMode,
  activePane,
  onSelectTab,
  onCloseTab,
  onSetSplitMode,
}) => {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between gap-2 border-b border-slate-200 bg-theme-sidebar px-2 dark:border-slate-800">
      {/* Scrollable Tabs List */}
      <div
        role="tablist"
        aria-label="Open workspace tabs"
        className="flex flex-1 items-center gap-1 overflow-x-auto py-1"
      >
        {tabs.map((tab) => {
          const isPrimaryActive = tab.id === activeTabId;
          const isSecondaryActive = splitMode !== 'none' && tab.id === secondaryTabId;
          const isHighlighted =
            activePane === 'secondary' && splitMode !== 'none'
              ? isSecondaryActive
              : isPrimaryActive;

          return (
            <div
              key={tab.id}
              className={`group flex h-7 max-w-[210px] shrink-0 items-center rounded-md border text-xs transition-colors ${
                isHighlighted
                  ? 'border-slate-200 bg-white text-slate-900 shadow-2xs dark:border-slate-700 dark:bg-[#141a26] dark:text-white'
                  : isPrimaryActive || isSecondaryActive
                  ? 'border-slate-200/70 bg-white/60 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200'
                  : 'border-transparent text-slate-600 hover:bg-slate-200/60 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
              }`}
            >
              <button
                type="button"
                role="tab"
                aria-selected={isHighlighted}
                onClick={() => onSelectTab(tab.id)}
                className="flex min-w-0 flex-1 items-center gap-1.5 px-2.5 py-1 text-left whitespace-nowrap"
              >
                <span
                  className={
                    isHighlighted
                      ? 'text-blue-600 dark:text-blue-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }
                >
                  {getTabIcon(tab.kind)}
                </span>
                <span className="truncate font-medium">{tab.title}</span>
              </button>
              <button
                type="button"
                aria-label={`Close ${tab.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onCloseTab(tab.id);
                }}
                className="mr-1 rounded p-0.5 text-slate-400 opacity-70 hover:bg-slate-200/70 hover:text-slate-900 group-hover:opacity-100 dark:hover:bg-slate-700 dark:hover:text-white"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Split View Controls */}
      <div className="flex items-center gap-0.5 rounded-md border border-slate-200 bg-white p-0.5 shrink-0 dark:border-slate-800 dark:bg-slate-900">
        <button
          type="button"
          aria-label="Single view"
          title="Single pane"
          onClick={() => onSetSplitMode('none')}
          className={`rounded p-1 transition-colors ${
            splitMode === 'none'
              ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white'
              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Square className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Split view side by side"
          title="Split view (side by side)"
          onClick={() => onSetSplitMode('vertical')}
          className={`rounded p-1 transition-colors ${
            splitMode === 'vertical'
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Columns2 className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Split view stacked"
          title="Split view (top and bottom)"
          onClick={() => onSetSplitMode('horizontal')}
          className={`rounded p-1 transition-colors ${
            splitMode === 'horizontal'
              ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400'
              : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
          }`}
        >
          <Rows2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
};
