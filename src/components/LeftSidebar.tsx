import React, {useEffect, useRef, useState} from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  Compass,
  Edit3,
  FileText,
  FolderKanban,
  GitBranch,
  GraduationCap,
  Network,
  NotebookPen,
  PenTool,
  Plus,
  Settings,
  Share2,
  Sigma,
  Sparkles,
} from 'lucide-react';
import type {
  NavSection,
  ProjectRecord,
  WorkspaceData,
  WorkspaceTabKind,
} from '../types/workspace';

interface LeftSidebarProps {
  data: WorkspaceData;
  projects: ProjectRecord[];
  activeProjectId: string;
  activeNav: NavSection;
  activeEntityId: string;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (name: string, domain: string) => void;
  onRenameProject: (projectId: string, name: string) => void;
  onSelectNav: (nav: NavSection) => void;
  onOpenEntityTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
  onCreateInSection: (nav: NavSection) => void;
}

interface NavItemConfig {
  id: NavSection;
  label: string;
  icon: React.ReactNode;
  count?: number;
}

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  data,
  projects,
  activeProjectId,
  activeNav,
  activeEntityId,
  onSelectProject,
  onCreateProject,
  onRenameProject,
  onSelectNav,
  onOpenEntityTab,
  onCreateInSection,
}) => {
  const [projectMenuOpen, setProjectMenuOpen] = useState(false);
  const [creatingProject, setCreatingProject] = useState(false);
  const [renamingProject, setRenamingProject] = useState(false);
  const [newProjName, setNewProjName] = useState('');
  const [newProjDomain, setNewProjDomain] = useState('Theoretical Physics');
  const [renameDraft, setRenameDraft] = useState('');
  const projMenuRef = useRef<HTMLDivElement>(null);

  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (projMenuRef.current && !projMenuRef.current.contains(e.target as Node)) {
        setProjectMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const dueReviewCount = data.concepts.reduce(
    (sum, c) => sum + c.reviewQuestions.length,
    0
  );

  const navGroups: Array<{group: string; items: NavItemConfig[]}> = [
    {
      group: 'Spatial & Synthesis',
      items: [
        {
          id: 'research-map',
          label: 'Research map',
          icon: <Compass className="h-4 w-4" />,
          count: data.researchMaps.length,
        },
        {
          id: 'concept-maps',
          label: 'Concept maps',
          icon: <Network className="h-4 w-4" />,
          count: data.conceptMaps.length,
        },
        {
          id: 'knowledge-graph',
          label: 'Knowledge graph',
          icon: <Share2 className="h-4 w-4" />,
          count: data.concepts.length + data.equations.length,
        },
        {
          id: 'concepts',
          label: 'Concepts',
          icon: <Sparkles className="h-4 w-4" />,
          count: data.concepts.length,
        },
      ],
    },
    {
      group: 'Notebooks & Formalism',
      items: [
        {
          id: 'typed-notebooks',
          label: 'Typed notebooks',
          icon: <NotebookPen className="h-4 w-4" />,
          count: data.typedNotebooks.length,
        },
        {
          id: 'handwritten-notebooks',
          label: 'Handwritten notebooks',
          icon: <PenTool className="h-4 w-4" />,
          count: data.handwrittenNotebooks.length,
        },
        {
          id: 'derivations',
          label: 'Derivations',
          icon: <GitBranch className="h-4 w-4" />,
          count: data.derivations.length,
        },
        {
          id: 'equations',
          label: 'Equations',
          icon: <Sigma className="h-4 w-4" />,
          count: data.equations.length,
        },
      ],
    },
    {
      group: 'Literature & Study',
      items: [
        {
          id: 'pdf-library',
          label: 'PDF library',
          icon: <FileText className="h-4 w-4" />,
          count: data.pdfs.length,
        },
        {
          id: 'references',
          label: 'Research references',
          icon: <BookOpen className="h-4 w-4" />,
          count: data.references.length,
        },
        {
          id: 'review',
          label: 'Review',
          icon: <GraduationCap className="h-4 w-4" />,
          count: dueReviewCount,
        },
        {
          id: 'settings',
          label: 'Settings',
          icon: <Settings className="h-4 w-4" />,
        },
      ],
    },
  ];

  const renderExplorerItems = () => {
    switch (activeNav) {
      case 'research-map':
        return data.researchMaps.map((rm) => ({
          kind: 'research-map' as const,
          id: rm.id,
          title: rm.title,
          meta: `${rm.nodes.length} stages`,
        }));
      case 'concept-maps':
        return data.conceptMaps.map((m) => ({
          kind: 'concept-map' as const,
          id: m.id,
          title: m.title,
          meta: `${m.nodes.length} nodes`,
        }));
      case 'concepts':
        return data.concepts.map((c) => ({
          kind: 'concept' as const,
          id: c.id,
          title: c.title,
          meta: c.type,
        }));
      case 'typed-notebooks':
        return data.typedNotebooks.map((n) => ({
          kind: 'typed-notebook' as const,
          id: n.id,
          title: n.title,
          meta: n.folder,
        }));
      case 'handwritten-notebooks':
        return data.handwrittenNotebooks.map((h) => ({
          kind: 'handwritten-notebook' as const,
          id: h.id,
          title: h.title,
          meta: `${h.pages.length} pp`,
        }));
      case 'derivations':
        return data.derivations.map((d) => ({
          kind: 'derivation' as const,
          id: d.id,
          title: d.title,
          meta: `${d.steps.length} steps`,
        }));
      case 'equations':
        return data.equations.map((e) => ({
          kind: 'equation' as const,
          id: e.id,
          title: `${e.label} ${e.title}`,
          meta: `${e.symbols.length} sym`,
        }));
      case 'pdf-library':
        return data.pdfs.map((p) => ({
          kind: 'pdf' as const,
          id: p.id,
          title: p.title,
          meta: `${p.year}`,
        }));
      case 'references':
        return data.references.map((r) => ({
          kind: 'reference' as const,
          id: r.id,
          title: r.citeKey,
          meta: `${r.year} · ${r.readStatus}`,
        }));
      default:
        return [];
    }
  };

  const explorerItems = renderExplorerItems();
  const canCreateInActive =
    activeNav !== 'knowledge-graph' && activeNav !== 'review' && activeNav !== 'settings';

  return (
    <aside
      aria-label="Workspace navigation"
      className="flex h-full w-64 shrink-0 flex-col border-r border-slate-200 bg-theme-sidebar dark:border-slate-800"
    >
      {/* Active Project Switcher */}
      <div className="relative border-b border-slate-200 px-2.5 py-2.5 dark:border-slate-800" ref={projMenuRef}>
        {renamingProject && activeProject ? (
          <form
            className="flex items-center gap-1"
            onSubmit={(e) => {
              e.preventDefault();
              if (renameDraft.trim()) {
                onRenameProject(activeProject.id, renameDraft.trim());
              }
              setRenamingProject(false);
            }}
          >
            <input
              type="text"
              autoFocus
              aria-label="Rename project"
              value={renameDraft}
              onChange={(e) => setRenameDraft(e.target.value)}
              className="min-w-0 flex-1 rounded border border-blue-500 bg-white px-2 py-1 text-xs font-medium dark:bg-slate-900"
            />
            <button
              type="submit"
              className="rounded bg-blue-600 px-2 py-1 text-[11px] font-medium text-white"
            >
              Save
            </button>
          </form>
        ) : (
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setProjectMenuOpen((o) => !o)}
              aria-expanded={projectMenuOpen}
              aria-label="Switch active project"
              className="flex min-w-0 flex-1 items-center justify-between gap-2 rounded-md border border-slate-200/90 bg-theme-surface px-2.5 py-1.5 text-left transition-colors hover:border-slate-300 dark:border-slate-700/80"
            >
              <span className="flex min-w-0 items-center gap-2">
                <FolderKanban className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
                <span className="min-w-0">
                  <span className="block truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {activeProject?.name ?? 'Project'}
                  </span>
                  <span className="block truncate text-[10px] text-slate-400 dark:text-slate-500">
                    {activeProject?.domain} · {projects.length} projects
                  </span>
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>

            <button
              type="button"
              aria-label="Rename current project"
              title="Rename project"
              onClick={() => {
                if (!activeProject) return;
                setRenameDraft(activeProject.name);
                setRenamingProject(true);
              }}
              className="inline-flex h-8 w-7 shrink-0 items-center justify-center rounded-md text-slate-400 hover:bg-slate-200/60 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {projectMenuOpen && (
          <div className="absolute left-2.5 right-2.5 top-13 z-40 rounded-lg border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
            <div className="px-2 py-1 text-[10px] font-medium tracking-wide text-slate-400">
              Research Projects
            </div>
            <div className="max-h-48 space-y-0.5 overflow-y-auto">
              {projects.map((proj) => {
                const isCurrent = proj.id === activeProjectId;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      onSelectProject(proj.id);
                      setProjectMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs ${
                      isCurrent
                        ? 'bg-blue-50 text-blue-900 font-semibold dark:bg-blue-950/50 dark:text-blue-200'
                        : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="min-w-0">
                      <span className="block truncate">{proj.name}</span>
                      <span className="block truncate text-[10px] text-slate-400">
                        {proj.domain} · {proj.data.concepts.length} concepts
                      </span>
                    </span>
                    {isCurrent && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
                  </button>
                );
              })}
            </div>

            <div className="my-1.5 border-t border-slate-200 dark:border-slate-800" />

            {creatingProject ? (
              <form
                className="space-y-1.5 p-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newProjName.trim()) return;
                  onCreateProject(newProjName.trim(), newProjDomain.trim() || 'Research');
                  setNewProjName('');
                  setCreatingProject(false);
                  setProjectMenuOpen(false);
                }}
              >
                <input
                  type="text"
                  autoFocus
                  placeholder="Project title..."
                  value={newProjName}
                  onChange={(e) => setNewProjName(e.target.value)}
                  className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <input
                  type="text"
                  placeholder="Domain (e.g. Quantum Optics)"
                  value={newProjDomain}
                  onChange={(e) => setNewProjDomain(e.target.value)}
                  className="w-full rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
                />
                <div className="flex gap-1">
                  <button
                    type="submit"
                    className="flex-1 rounded bg-blue-600 py-1 text-[11px] font-medium text-white"
                  >
                    Create
                  </button>
                  <button
                    type="button"
                    onClick={() => setCreatingProject(false)}
                    className="rounded px-2 py-1 text-[11px] text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setCreatingProject(true)}
                className="flex w-full items-center gap-1.5 rounded-md px-2 py-1.5 text-left text-xs font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/40"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>New Project Workspace</span>
              </button>
            )}
          </div>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {navGroups.map((grp) => (
          <div key={grp.group} className="space-y-0.5">
            <div className="px-2.5 pb-1 text-[11px] font-medium tracking-wide text-slate-400 dark:text-slate-500">
              {grp.group}
            </div>
            {grp.items.map((item) => {
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-theme-surface text-slate-900 shadow-xs ring-1 ring-slate-200/80 dark:text-white dark:ring-slate-700/80'
                      : 'text-slate-600 hover:bg-slate-200/50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <span
                      className={
                        isActive
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }
                    >
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.count !== undefined && (
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums dark:text-slate-500">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}

        {/* Contextual Module Explorer */}
        {explorerItems.length > 0 && (
          <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between px-2.5 pb-1.5">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Explorer · {activeProject?.name}
              </span>
              {canCreateInActive && (
                <button
                  type="button"
                  onClick={() => onCreateInSection(activeNav)}
                  aria-label={`New ${activeNav.replace('-', ' ')}`}
                  title="Create new item in project"
                  className="inline-flex h-5 w-5 items-center justify-center rounded text-slate-500 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="space-y-0.5">
              {explorerItems.map((entry) => {
                const isSelected = activeEntityId === entry.id;
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onOpenEntityTab(entry.kind, entry.id, entry.title)}
                    className={`flex w-full flex-col rounded-md px-2.5 py-1.5 text-left transition-colors ${
                      isSelected
                        ? 'bg-blue-50/90 text-blue-900 dark:bg-blue-950/40 dark:text-blue-100'
                        : 'text-slate-700 hover:bg-slate-200/50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <span className="truncate text-xs font-medium">{entry.title}</span>
                    <span className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                      {entry.meta}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>
    </aside>
  );
};
