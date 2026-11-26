import React, {useCallback, useEffect, useState} from 'react';
import {SEED_LAYOUT, SEED_WORKSPACE_DATA} from './data/seedWorkspace';
import type {
  Concept,
  ConceptMap,
  Derivation,
  Equation,
  HandwrittenNotebook,
  InspectorTarget,
  NavSection,
  PdfDocument,
  ResearchReference,
  TypedNotebook,
  WorkspaceData,
  WorkspaceLayout,
  WorkspaceSettings,
  WorkspaceTab,
  WorkspaceTabKind,
} from './types/workspace';
import {
  closeTabInLayout,
  createHistory,
  openTabInLayout,
  pushHistory,
  redoHistory,
  toggleSplitModeInLayout,
  undoHistory,
  type HistoryStack,
} from './utils/workspaceLogic';
import {TopToolbar, type NewItemKind} from './components/TopToolbar';
import {LeftSidebar} from './components/LeftSidebar';
import {RightInspector} from './components/RightInspector';
import {WorkspaceTabBar} from './components/WorkspaceTabs';
import {ConceptMapView} from './components/views/ConceptMapView';
import {KnowledgeGraphView} from './components/views/KnowledgeGraphView';
import {DerivationView} from './components/views/DerivationView';
import {PdfLibraryView} from './components/views/PdfLibraryView';
import {TypedNotebookView} from './components/views/TypedNotebookView';
import {HandwrittenNotebookView} from './components/views/HandwrittenNotebookView';
import {ConceptView} from './components/views/ConceptView';
import {EquationView} from './components/views/EquationView';
import {ReferencesView} from './components/views/ReferencesView';
import {ReviewView} from './components/views/ReviewView';
import {SettingsView} from './components/views/SettingsView';
import {CommandPaletteModal, GlobalSearchModal} from './components/CommandOverlays';

const STORAGE_KEY_DATA = 'axiomlab_workspace_data_v1';
const STORAGE_KEY_LAYOUT = 'axiomlab_workspace_layout_v1';

function loadInitialData(): WorkspaceData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_DATA);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceData;
      if (parsed && Array.isArray(parsed.concepts) && Array.isArray(parsed.equations)) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return SEED_WORKSPACE_DATA;
}

function loadInitialLayout(): WorkspaceLayout {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LAYOUT);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceLayout;
      if (parsed && Array.isArray(parsed.tabs) && parsed.tabs.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed layout
  }
  return SEED_LAYOUT;
}

export default function App() {
  const [history, setHistory] = useState<HistoryStack<WorkspaceData>>(() =>
    createHistory(loadInitialData())
  );
  const [layout, setLayout] = useState<WorkspaceLayout>(() => loadInitialLayout());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [pdfPageJump, setPdfPageJump] = useState<{pdfId: string; page: number} | null>(null);

  const data = history.present;

  // Apply light / dark theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (data.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [data.settings.theme]);

  // Persist workspace data & layout to localStorage
  useEffect(() => {
    if (!data.settings.autoSaveEnabled) return;
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY_DATA, JSON.stringify(data));
        localStorage.setItem(STORAGE_KEY_LAYOUT, JSON.stringify(layout));
      } catch {
        // Ignore quota errors
      }
      setSaveStatus('saved');
    }, 180);
    return () => clearTimeout(timer);
  }, [data, layout]);

  const commitData = useCallback((updater: (prev: WorkspaceData) => WorkspaceData) => {
    setHistory((prevHistory) => pushHistory(prevHistory, updater(prevHistory.present)));
  }, []);

  const handleUndo = useCallback(() => {
    setHistory((h) => undoHistory(h));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => redoHistory(h));
  }, []);

  // Global keyboard shortcuts (Cmd+K, Cmd+P, Ctrl+Z, Ctrl+Shift+Z)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setCommandOpen(true);
      } else if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        (e.key.toLowerCase() === 'z' && e.shiftKey) ||
        e.key.toLowerCase() === 'y'
      ) {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const inferInspectorForTab = useCallback(
    (kind: WorkspaceTabKind, entityId: string, currentData: WorkspaceData): InspectorTarget => {
      if (kind === 'concept') return {kind: 'concept', id: entityId};
      if (kind === 'equation') return {kind: 'equation', id: entityId};
      if (kind === 'pdf') return {kind: 'pdf', id: entityId};
      if (kind === 'concept-map') {
        const map = currentData.conceptMaps.find((m) => m.id === entityId);
        const firstConcept = map?.nodes.find((n) => n.conceptId)?.conceptId;
        if (firstConcept) return {kind: 'concept', id: firstConcept};
      }
      if (kind === 'derivation') {
        const deriv = currentData.derivations.find((d) => d.id === entityId);
        const firstEq = deriv?.steps.find((s) => s.linkedEquationId)?.linkedEquationId;
        if (firstEq) return {kind: 'equation', id: firstEq};
        if (deriv?.conceptIds[0]) return {kind: 'concept', id: deriv.conceptIds[0]};
      }
      if (kind === 'typed-notebook') {
        const nb = currentData.typedNotebooks.find((n) => n.id === entityId);
        if (nb?.linkedConceptIds[0]) return {kind: 'concept', id: nb.linkedConceptIds[0]};
      }
      if (kind === 'handwritten-notebook') {
        const hnb = currentData.handwrittenNotebooks.find((h) => h.id === entityId);
        if (hnb?.linkedConceptIds[0]) return {kind: 'concept', id: hnb.linkedConceptIds[0]};
      }
      if (kind === 'reference') {
        const ref = currentData.references.find((r) => r.id === entityId);
        if (ref?.linkedConceptIds[0]) return {kind: 'concept', id: ref.linkedConceptIds[0]};
      }
      return layout.inspectorTarget;
    },
    [layout.inspectorTarget]
  );

  const openEntityTab = useCallback(
    (kind: WorkspaceTabKind, entityId: string, title: string) => {
      const newTab: WorkspaceTab = {
        id: `tab-${kind}-${entityId}`,
        kind,
        entityId,
        title,
      };
      setLayout((prev) => {
        const nextLayout = openTabInLayout(prev, newTab);
        return {
          ...nextLayout,
          inspectorTarget: inferInspectorForTab(kind, entityId, data),
        };
      });
    },
    [data, inferInspectorForTab]
  );

  const handleSelectNav = (nav: NavSection) => {
    setLayout((prev) => ({...prev, activeNav: nav}));
    if (nav === 'knowledge-graph') {
      openEntityTab('knowledge-graph', 'knowledge-graph', 'Knowledge Graph');
    } else if (nav === 'review') {
      openEntityTab('review', 'review', 'Review Queue');
    } else if (nav === 'settings') {
      openEntityTab('settings', 'settings', 'Settings');
    } else if (nav === 'references') {
      openEntityTab('reference', 'all', 'Research References');
    } else if (nav === 'concept-maps' && data.conceptMaps[0]) {
      openEntityTab('concept-map', data.conceptMaps[0].id, data.conceptMaps[0].title);
    } else if (nav === 'concepts' && data.concepts[0]) {
      openEntityTab('concept', data.concepts[0].id, data.concepts[0].title);
    } else if (nav === 'typed-notebooks' && data.typedNotebooks[0]) {
      openEntityTab('typed-notebook', data.typedNotebooks[0].id, data.typedNotebooks[0].title);
    } else if (nav === 'handwritten-notebooks' && data.handwrittenNotebooks[0]) {
      openEntityTab(
        'handwritten-notebook',
        data.handwrittenNotebooks[0].id,
        data.handwrittenNotebooks[0].title
      );
    } else if (nav === 'derivations' && data.derivations[0]) {
      openEntityTab('derivation', data.derivations[0].id, data.derivations[0].title);
    } else if (nav === 'equations' && data.equations[0]) {
      openEntityTab('equation', data.equations[0].id, `${data.equations[0].label} ${data.equations[0].title}`);
    } else if (nav === 'pdf-library' && data.pdfs[0]) {
      openEntityTab('pdf', data.pdfs[0].id, data.pdfs[0].title);
    }
  };

  const handleCreateItem = (kind: NewItemKind) => {
    const ts = Date.now();
    if (kind === 'concept') {
      const created: Concept = {
        id: `concept-${ts}`,
        title: `Untitled Concept ${data.concepts.length + 1}`,
        type: 'Definition',
        domain: 'Theoretical Physics',
        description: 'Define the core mathematical or physical concept here.',
        equationIds: [],
        notebookIds: [],
        inlineNotes: '',
        relationships: [],
        attachments: [],
        referenceIds: [],
        reviewQuestions: [],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, concepts: [created, ...prev.concepts]}));
      openEntityTab('concept', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'concepts', inspectorTarget: {kind: 'concept', id: created.id}}));
    } else if (kind === 'concept-map') {
      const created: ConceptMap = {
        id: `map-${ts}`,
        title: `Concept Map ${data.conceptMaps.length + 1}`,
        description: 'Spatial map of linked ideas.',
        nodes: [
          {
            id: `node-${ts}`,
            conceptId: data.concepts[0]?.id,
            label: data.concepts[0]?.title ?? 'Core Hypothesis',
            subtitle: 'Starting Node',
            x: 240,
            y: 160,
            category: 'Definition',
          },
        ],
        edges: [],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, conceptMaps: [created, ...prev.conceptMaps]}));
      openEntityTab('concept-map', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'concept-maps'}));
    } else if (kind === 'typed-notebook') {
      const created: TypedNotebook = {
        id: `nb-${ts}`,
        title: `Notes ${data.typedNotebooks.length + 1}`,
        folder: 'General',
        content: '# New Mathematical Note\n\nWrite prose with inline math $E = \\hbar \\omega$ or display blocks:\n\n$$\\hat{H}\\psi_n = E_n\\psi_n$$',
        linkedConceptIds: [],
        linkedEquationIds: [],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, typedNotebooks: [created, ...prev.typedNotebooks]}));
      openEntityTab('typed-notebook', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'typed-notebooks'}));
    } else if (kind === 'handwritten-notebook') {
      const created: HandwrittenNotebook = {
        id: `hnb-${ts}`,
        title: `Sketchbook ${data.handwrittenNotebooks.length + 1}`,
        paperPattern: data.settings.defaultPaperPattern,
        pages: [{id: `hp-${ts}`, pageNumber: 1, strokes: []}],
        linkedConceptIds: [],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({
        ...prev,
        handwrittenNotebooks: [created, ...prev.handwrittenNotebooks],
      }));
      openEntityTab('handwritten-notebook', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'handwritten-notebooks'}));
    } else if (kind === 'derivation') {
      const created: Derivation = {
        id: `deriv-${ts}`,
        title: `Derivation ${data.derivations.length + 1}`,
        summary: 'Step-by-step formal derivation.',
        domain: 'Mathematical Physics',
        conceptIds: [],
        referenceIds: [],
        steps: [
          {
            id: `step-${ts}`,
            title: '1. Initial Identity',
            latex: '\\langle q_b | e^{-i\\hat{H}t/\\hbar} | q_a \\rangle = K(q_b, q_a; t)',
            justification: 'Start from the quantum evolution kernel.',
          },
        ],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, derivations: [created, ...prev.derivations]}));
      openEntityTab('derivation', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'derivations'}));
    } else if (kind === 'equation') {
      const nextNum = data.equations.length + 1;
      const created: Equation = {
        id: `eq-${ts}`,
        title: `New Equation ${nextNum}`,
        label: `Eq. (${nextNum})`,
        latex: 'i\\hbar \\frac{\\partial \\psi}{\\partial t} = \\hat{H}\\psi',
        assumptions: ['Linear unitary evolution.'],
        symbols: [{symbol: '\\hat{H}', meaning: 'Hamiltonian operator', unitsOrDomain: 'J'}],
        derivationIds: [],
        referenceIds: [],
        conceptIds: [],
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, equations: [created, ...prev.equations]}));
      openEntityTab('equation', created.id, `${created.label} ${created.title}`);
      setLayout((prev) => ({
        ...prev,
        activeNav: 'equations',
        inspectorTarget: {kind: 'equation', id: created.id},
      }));
    } else if (kind === 'reference') {
      const created: ResearchReference = {
        id: `ref-${ts}`,
        citeKey: `Author${new Date().getFullYear()}`,
        title: `New Research Paper (${new Date().getFullYear()})`,
        authors: 'Author Name',
        year: new Date().getFullYear(),
        venue: 'arXiv Preprint',
        arxivId: 'arXiv:2611.00001',
        abstract: 'Add paper abstract and key findings.',
        linkedConceptIds: [],
        tags: ['research'],
        readStatus: 'Unread',
      };
      commitData((prev) => ({...prev, references: [created, ...prev.references]}));
      openEntityTab('reference', created.id, created.citeKey);
      setLayout((prev) => ({...prev, activeNav: 'references'}));
    }
  };

  const handleUploadPdfFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const ts = Date.now();
      const created: PdfDocument = {
        id: `pdf-${ts}`,
        title: file.name,
        authors: 'Uploaded Document',
        year: new Date().getFullYear(),
        venue: 'Local PDF Library',
        pageCount: 1,
        fileSizeLabel: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        abstract: 'Imported local PDF document.',
        pages: [{pageNumber: 1, paragraphs: ['Viewing embedded PDF file.']}],
        annotations: [],
        bookmarks: [{id: `bm-${ts}`, pageNumber: 1, label: 'Start'}],
        linkedConceptIds: [],
        uploadedDataUrl: String(reader.result),
        updatedAt: new Date().toISOString(),
      };
      commitData((prev) => ({...prev, pdfs: [created, ...prev.pdfs]}));
      openEntityTab('pdf', created.id, created.title);
      setLayout((prev) => ({
        ...prev,
        activeNav: 'pdf-library',
        inspectorTarget: {kind: 'pdf', id: created.id},
      }));
    };
    reader.readAsDataURL(file);
  };

  // Updaters (history-tracked)
  const updateConcept = (id: string, patch: Partial<Concept>) => {
    commitData((prev) => ({
      ...prev,
      concepts: prev.concepts.map((c) =>
        c.id === id ? {...c, ...patch, updatedAt: new Date().toISOString()} : c
      ),
    }));
    if (patch.title) {
      setLayout((prev) => ({
        ...prev,
        tabs: prev.tabs.map((t) =>
          t.kind === 'concept' && t.entityId === id ? {...t, title: patch.title!} : t
        ),
      }));
    }
  };

  const updateEquation = (id: string, patch: Partial<Equation>) => {
    commitData((prev) => ({
      ...prev,
      equations: prev.equations.map((e) =>
        e.id === id ? {...e, ...patch, updatedAt: new Date().toISOString()} : e
      ),
    }));
  };

  const updateDerivation = (id: string, patch: Partial<Derivation>) => {
    commitData((prev) => ({
      ...prev,
      derivations: prev.derivations.map((d) =>
        d.id === id ? {...d, ...patch, updatedAt: new Date().toISOString()} : d
      ),
    }));
    if (patch.title) {
      setLayout((prev) => ({
        ...prev,
        tabs: prev.tabs.map((t) =>
          t.kind === 'derivation' && t.entityId === id ? {...t, title: patch.title!} : t
        ),
      }));
    }
  };

  const updateMap = (id: string, patch: Partial<ConceptMap>) => {
    commitData((prev) => ({
      ...prev,
      conceptMaps: prev.conceptMaps.map((m) =>
        m.id === id ? {...m, ...patch, updatedAt: new Date().toISOString()} : m
      ),
    }));
  };

  const updateTypedNotebook = (id: string, patch: Partial<TypedNotebook>) => {
    commitData((prev) => ({
      ...prev,
      typedNotebooks: prev.typedNotebooks.map((n) =>
        n.id === id ? {...n, ...patch, updatedAt: new Date().toISOString()} : n
      ),
    }));
    if (patch.title) {
      setLayout((prev) => ({
        ...prev,
        tabs: prev.tabs.map((t) =>
          t.kind === 'typed-notebook' && t.entityId === id ? {...t, title: patch.title!} : t
        ),
      }));
    }
  };

  const updateHandwrittenNotebook = (id: string, patch: Partial<HandwrittenNotebook>) => {
    commitData((prev) => ({
      ...prev,
      handwrittenNotebooks: prev.handwrittenNotebooks.map((h) =>
        h.id === id ? {...h, ...patch, updatedAt: new Date().toISOString()} : h
      ),
    }));
  };

  const updatePdf = (id: string, patch: Partial<PdfDocument>) => {
    commitData((prev) => ({
      ...prev,
      pdfs: prev.pdfs.map((p) =>
        p.id === id ? {...p, ...patch, updatedAt: new Date().toISOString()} : p
      ),
    }));
  };

  const updateReference = (id: string, patch: Partial<ResearchReference>) => {
    commitData((prev) => ({
      ...prev,
      references: prev.references.map((r) => (r.id === id ? {...r, ...patch} : r)),
    }));
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    commitData((prev) => ({
      ...prev,
      settings: {...prev.settings, ...patch},
    }));
  };

  const renderTabContent = (tab: WorkspaceTab | undefined) => {
    if (!tab) {
      return (
        <div className="flex h-full items-center justify-center bg-white p-8 text-center dark:bg-[#0b0e14]">
          <div className="max-w-sm space-y-2">
            <h2 className="font-display text-sm font-semibold text-slate-800 dark:text-slate-200">
              No open workspace tab
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Select a document or module from the left navigation rail, or use New item in the top toolbar.
            </p>
          </div>
        </div>
      );
    }

    switch (tab.kind) {
      case 'concept-map': {
        const map = data.conceptMaps.find((m) => m.id === tab.entityId);
        return map ? (
          <ConceptMapView
            map={map}
            data={data}
            onUpdateMap={updateMap}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
          />
        ) : null;
      }
      case 'knowledge-graph':
        return (
          <KnowledgeGraphView
            data={data}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
          />
        );
      case 'concept': {
        const concept = data.concepts.find((c) => c.id === tab.entityId);
        return concept ? (
          <ConceptView
            concept={concept}
            data={data}
            onUpdateConcept={updateConcept}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
          />
        ) : null;
      }
      case 'derivation': {
        const deriv = data.derivations.find((d) => d.id === tab.entityId);
        return deriv ? (
          <DerivationView
            derivation={deriv}
            data={data}
            onUpdateDerivation={updateDerivation}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
          />
        ) : null;
      }
      case 'equation': {
        const eq = data.equations.find((e) => e.id === tab.entityId);
        return eq ? (
          <EquationView
            equation={eq}
            data={data}
            onUpdateEquation={updateEquation}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
          />
        ) : null;
      }
      case 'typed-notebook': {
        const nb = data.typedNotebooks.find((n) => n.id === tab.entityId);
        return nb ? (
          <TypedNotebookView
            notebook={nb}
            data={data}
            onUpdateNotebook={updateTypedNotebook}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
          />
        ) : null;
      }
      case 'handwritten-notebook': {
        const hnb = data.handwrittenNotebooks.find((h) => h.id === tab.entityId);
        return hnb ? (
          <HandwrittenNotebookView
            notebook={hnb}
            theme={data.settings.theme}
            onUpdateNotebook={updateHandwrittenNotebook}
          />
        ) : null;
      }
      case 'pdf': {
        const pdf = data.pdfs.find((p) => p.id === tab.entityId);
        return pdf ? (
          <PdfLibraryView
            pdf={pdf}
            requestedPage={pdfPageJump?.pdfId === pdf.id ? pdfPageJump.page : null}
            onUpdatePdf={updatePdf}
          />
        ) : null;
      }
      case 'reference':
        return (
          <ReferencesView
            data={data}
            selectedReferenceId={tab.entityId !== 'all' ? tab.entityId : undefined}
            onUpdateReference={updateReference}
            onOpenTab={openEntityTab}
          />
        );
      case 'review':
        return (
          <ReviewView
            data={data}
            onUpdateConcept={updateConcept}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
          />
        );
      case 'settings':
        return (
          <SettingsView
            data={data}
            onUpdateSettings={updateSettings}
            onImportWorkspace={(imported) => {
              setHistory(createHistory(imported));
            }}
            onResetWorkspace={() => {
              localStorage.removeItem(STORAGE_KEY_DATA);
              localStorage.removeItem(STORAGE_KEY_LAYOUT);
              setHistory(createHistory(SEED_WORKSPACE_DATA));
              setLayout(SEED_LAYOUT);
            }}
          />
        );
    }
  };

  const primaryTab = layout.tabs.find((t) => t.id === layout.activeTabId) ?? layout.tabs[0];
  const secondaryTab =
    layout.splitMode !== 'none'
      ? layout.tabs.find((t) => t.id === layout.secondaryTabId) ?? layout.tabs[0]
      : undefined;

  const activeTabForSidebar =
    layout.activePane === 'secondary' && secondaryTab ? secondaryTab : primaryTab;

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#fafbfd] text-slate-900 dark:bg-[#0b0e14] dark:text-slate-100">
      <TopToolbar
        theme={data.settings.theme}
        sidebarOpen={sidebarOpen}
        inspectorOpen={inspectorOpen}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        saveStatus={saveStatus}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        onToggleInspector={() => setInspectorOpen((i) => !i)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onCreateItem={handleCreateItem}
        onUploadPdfFile={handleUploadPdfFile}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onToggleTheme={() =>
          updateSettings({theme: data.settings.theme === 'dark' ? 'light' : 'dark'})
        }
        onOpenSettings={() => openEntityTab('settings', 'settings', 'Settings')}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarOpen && (
          <LeftSidebar
            data={data}
            activeNav={layout.activeNav}
            activeEntityId={activeTabForSidebar?.entityId ?? ''}
            onSelectNav={handleSelectNav}
            onOpenEntityTab={openEntityTab}
            onCreateInSection={(nav) => {
              if (nav === 'concept-maps') handleCreateItem('concept-map');
              else if (nav === 'concepts') handleCreateItem('concept');
              else if (nav === 'typed-notebooks') handleCreateItem('typed-notebook');
              else if (nav === 'handwritten-notebooks') handleCreateItem('handwritten-notebook');
              else if (nav === 'derivations') handleCreateItem('derivation');
              else if (nav === 'equations') handleCreateItem('equation');
              else if (nav === 'references') handleCreateItem('reference');
            }}
          />
        )}

        {/* Central Tabbed Workspace + Split-View */}
        <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <WorkspaceTabBar
            tabs={layout.tabs}
            activeTabId={layout.activeTabId}
            secondaryTabId={layout.secondaryTabId}
            splitMode={layout.splitMode}
            activePane={layout.activePane}
            onSelectTab={(tabId) => {
              const tab = layout.tabs.find((t) => t.id === tabId);
              setLayout((prev) => {
                const updated =
                  prev.splitMode !== 'none' && prev.activePane === 'secondary'
                    ? {...prev, secondaryTabId: tabId}
                    : {...prev, activeTabId: tabId};
                return {
                  ...updated,
                  inspectorTarget: tab
                    ? inferInspectorForTab(tab.kind, tab.entityId, data)
                    : prev.inspectorTarget,
                };
              });
            }}
            onCloseTab={(tabId) => setLayout((prev) => closeTabInLayout(prev, tabId))}
            onSetSplitMode={(mode) => setLayout((prev) => toggleSplitModeInLayout(prev, mode))}
          />

          <div
            data-testid="workspace-panes"
            className={`flex min-h-0 flex-1 overflow-hidden ${
              layout.splitMode === 'horizontal' ? 'flex-col' : 'flex-row'
            }`}
          >
            {/* Primary Pane */}
            <section
              aria-label="Primary workspace pane"
              onMouseDown={() => {
                if (layout.activePane !== 'primary') {
                  setLayout((p) => ({
                    ...p,
                    activePane: 'primary',
                    inspectorTarget: primaryTab
                      ? inferInspectorForTab(primaryTab.kind, primaryTab.entityId, data)
                      : p.inspectorTarget,
                  }));
                }
              }}
              className={`min-h-0 min-w-0 flex-1 overflow-hidden ${
                layout.splitMode !== 'none'
                  ? layout.splitMode === 'vertical'
                    ? 'border-r border-slate-200 dark:border-slate-800'
                    : 'border-b border-slate-200 dark:border-slate-800'
                  : ''
              } ${
                layout.splitMode !== 'none' && layout.activePane === 'primary'
                  ? 'ring-1 ring-inset ring-blue-500/30'
                  : ''
              }`}
            >
              {renderTabContent(primaryTab)}
            </section>

            {/* Secondary Split Pane */}
            {layout.splitMode !== 'none' && (
              <section
                aria-label="Secondary workspace pane"
                data-testid="secondary-split-pane"
                onMouseDown={() => {
                  if (layout.activePane !== 'secondary') {
                    setLayout((p) => ({
                      ...p,
                      activePane: 'secondary',
                      inspectorTarget: secondaryTab
                        ? inferInspectorForTab(secondaryTab.kind, secondaryTab.entityId, data)
                        : p.inspectorTarget,
                    }));
                  }
                }}
                className={`flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden ${
                  layout.activePane === 'secondary'
                    ? 'ring-1 ring-inset ring-blue-500/30'
                    : ''
                }`}
              >
                <div className="flex h-8 shrink-0 items-center justify-between border-b border-slate-200 bg-slate-50/70 px-3 text-[11px] dark:border-slate-800 dark:bg-[#0c1018]">
                  <span className="font-medium text-slate-500">Split Pane</span>
                  <select
                    aria-label="Secondary pane document"
                    value={secondaryTab?.id ?? ''}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const chosen = layout.tabs.find((t) => t.id === nextId);
                      setLayout((p) => ({
                        ...p,
                        secondaryTabId: nextId,
                        activePane: 'secondary',
                        inspectorTarget: chosen
                          ? inferInspectorForTab(chosen.kind, chosen.entityId, data)
                          : p.inspectorTarget,
                      }));
                    }}
                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900"
                  >
                    {layout.tabs.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="min-h-0 flex-1 overflow-hidden">
                  {renderTabContent(secondaryTab)}
                </div>
              </section>
            )}
          </div>
        </main>

        {inspectorOpen && (
          <RightInspector
            data={data}
            target={layout.inspectorTarget}
            onSelectInspector={(t) => setLayout((prev) => ({...prev, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
            onUpdateConcept={updateConcept}
            onUpdateEquation={updateEquation}
            onUpdatePdf={updatePdf}
            onJumpToPdfPage={(pdfId, page) => {
              const pdf = data.pdfs.find((p) => p.id === pdfId);
              if (pdf) {
                openEntityTab('pdf', pdf.id, pdf.title);
                setPdfPageJump({pdfId, page});
              }
            }}
          />
        )}
      </div>

      <GlobalSearchModal
        open={searchOpen}
        data={data}
        onClose={() => setSearchOpen(false)}
        onSelectResult={(kind, entityId, title) => openEntityTab(kind, entityId, title)}
      />

      <CommandPaletteModal
        open={commandOpen}
        theme={data.settings.theme}
        splitMode={layout.splitMode}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={() =>
          updateSettings({theme: data.settings.theme === 'dark' ? 'light' : 'dark'})
        }
        onToggleSplit={() =>
          setLayout((prev) =>
            toggleSplitModeInLayout(prev, prev.splitMode === 'none' ? 'vertical' : 'none')
          )
        }
        onOpenSingleton={(kind, title) => openEntityTab(kind, kind, title)}
        onCreateNew={(kind) => handleCreateItem(kind)}
      />
    </div>
  );
}
