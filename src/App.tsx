import React, {useCallback, useEffect, useState} from 'react';
import {SEED_ROOT_STORE} from './data/seedWorkspace';
import {
  isNightTheme,
  type Concept,
  type ConceptMap,
  type Derivation,
  type Equation,
  type GitHubSyncConfig,
  type HandwrittenNotebook,
  type InspectorTarget,
  type NavSection,
  type PdfDocument,
  type ProjectRecord,
  type ResearchMap,
  type ResearchReference,
  type RootWorkspaceStore,
  type ThemeVariantId,
  type TypedNotebook,
  type WorkspaceData,
  type WorkspaceLayout,
  type WorkspaceSettings,
  type WorkspaceTab,
  type WorkspaceTabKind,
  type ZoteroConfig,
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
import {extractConceptMentions, generateConceptMapFromNotebook} from './utils/importParsers';
import {saveJsonToLocalDrive} from './utils/remoteSync';
import {TopToolbar, type NewItemKind} from './components/TopToolbar';
import {LeftSidebar} from './components/LeftSidebar';
import {RightInspector} from './components/RightInspector';
import {WorkspaceTabBar} from './components/WorkspaceTabs';
import {ConceptMapView} from './components/views/ConceptMapView';
import {ResearchMapView} from './components/views/ResearchMapView';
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

const STORAGE_KEY_ROOT = 'learningcompass_root_store_v1';
const LEGACY_STORAGE_ROOT = 'axiomlab_root_store_v2';
const LEGACY_STORAGE_DATA = 'axiomlab_workspace_data_v1';
const LEGACY_STORAGE_LAYOUT = 'axiomlab_workspace_layout_v1';

function normalizeStore(raw: Partial<RootWorkspaceStore>): RootWorkspaceStore {
  const projects = (raw.projects ?? SEED_ROOT_STORE.projects).map((p) => ({
    ...p,
    data: {
      ...p.data,
      concepts: (p.data.concepts ?? []).map((c) => ({...c, labels: c.labels ?? []})),
      typedNotebooks: (p.data.typedNotebooks ?? []).map((n) => ({...n, tags: n.tags ?? []})),
      researchMaps: p.data.researchMaps ?? [],
    },
  }));
  const settings: WorkspaceSettings = {
    ...SEED_ROOT_STORE.settings,
    ...(raw.settings ?? {}),
  };
  return {
    version: 2,
    activeProjectId:
      projects.some((p) => p.id === raw.activeProjectId) && raw.activeProjectId
        ? raw.activeProjectId
        : projects[0]?.id ?? SEED_ROOT_STORE.activeProjectId,
    projects,
    settings,
    githubSync: {...SEED_ROOT_STORE.githubSync, ...(raw.githubSync ?? {})},
    zotero: {...SEED_ROOT_STORE.zotero, ...(raw.zotero ?? {})},
  };
}

function loadInitialStore(): RootWorkspaceStore {
  try {
    const rawV2 =
      localStorage.getItem(STORAGE_KEY_ROOT) ?? localStorage.getItem(LEGACY_STORAGE_ROOT);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as RootWorkspaceStore;
      if (parsed && Array.isArray(parsed.projects) && parsed.projects.length > 0) {
        return normalizeStore(parsed);
      }
    }

    // Migrate legacy v1 single-workspace storage into Project 1
    const rawV1Data = localStorage.getItem(LEGACY_STORAGE_DATA);
    if (rawV1Data) {
      const v1Data = JSON.parse(rawV1Data) as WorkspaceData;
      const rawV1Layout = localStorage.getItem(LEGACY_STORAGE_LAYOUT);
      const v1Layout = rawV1Layout
        ? (JSON.parse(rawV1Layout) as WorkspaceLayout)
        : SEED_ROOT_STORE.projects[0].layout;
      if (v1Data && Array.isArray(v1Data.concepts)) {
        const {settings, ...projectData} = v1Data;
        const migratedProject: ProjectRecord = {
          ...SEED_ROOT_STORE.projects[0],
          data: {
            ...projectData,
            researchMaps:
              v1Data.researchMaps ?? SEED_ROOT_STORE.projects[0].data.researchMaps,
          },
          layout: v1Layout,
        };
        return normalizeStore({
          ...SEED_ROOT_STORE,
          settings: {...SEED_ROOT_STORE.settings, ...(settings ?? {})},
          projects: [migratedProject, SEED_ROOT_STORE.projects[1]],
        });
      }
    }
  } catch {
    // Fallback to seed store
  }
  return SEED_ROOT_STORE;
}

export default function App() {
  const [history, setHistory] = useState<HistoryStack<RootWorkspaceStore>>(() =>
    createHistory(loadInitialStore())
  );
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [searchOpen, setSearchOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [pdfPageJump, setPdfPageJump] = useState<{pdfId: string; page: number} | null>(null);

  const rootStore = history.present;
  const activeProject =
    rootStore.projects.find((p) => p.id === rootStore.activeProjectId) ?? rootStore.projects[0];
  const data: WorkspaceData = {
    ...activeProject.data,
    settings: rootStore.settings,
  };
  const layout = activeProject.layout;

  // Apply Day / Night theme variant + .dark class + App Font on <html>
  useEffect(() => {
    const html = document.documentElement;
    const variant = rootStore.settings.themeVariant || 'day-clinical';
    const appFont = rootStore.settings.appFont || 'modern-sans';
    html.setAttribute('data-theme', variant);
    html.setAttribute('data-font', appFont);
    if (isNightTheme(variant) || rootStore.settings.theme === 'dark') {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [rootStore.settings.theme, rootStore.settings.themeVariant, rootStore.settings.appFont]);

  // Persist RootWorkspaceStore to browser localStorage + Electron disk (if AppImage)
  useEffect(() => {
    if (!rootStore.settings.autoSaveEnabled) return;
    setSaveStatus('saving');
    const timer = setTimeout(() => {
      const serialized = JSON.stringify(rootStore);
      try {
        localStorage.setItem(STORAGE_KEY_ROOT, serialized);
      } catch {
        // Ignore quota errors
      }
      if (window.axiomElectron?.saveWorkspaceToDisk) {
        void window.axiomElectron.saveWorkspaceToDisk(serialized);
      }
      setSaveStatus('saved');
    }, 180);
    return () => clearTimeout(timer);
  }, [rootStore]);

  const commitRoot = useCallback((updater: (prev: RootWorkspaceStore) => RootWorkspaceStore) => {
    setHistory((prevHistory) => pushHistory(prevHistory, updater(prevHistory.present)));
  }, []);

  const updateActiveProjectData = useCallback(
    (updater: (prev: Omit<WorkspaceData, 'settings'>) => Omit<WorkspaceData, 'settings'>) => {
      commitRoot((prevRoot) => ({
        ...prevRoot,
        projects: prevRoot.projects.map((p) =>
          p.id === prevRoot.activeProjectId
            ? {...p, data: updater(p.data), updatedAt: new Date().toISOString()}
            : p
        ),
      }));
    },
    [commitRoot]
  );

  // Layout updates don't clutter undo history stack — update present cleanly
  const setLayout = useCallback(
    (updater: (prev: WorkspaceLayout) => WorkspaceLayout) => {
      setHistory((prevHistory) => ({
        ...prevHistory,
        present: {
          ...prevHistory.present,
          projects: prevHistory.present.projects.map((p) =>
            p.id === prevHistory.present.activeProjectId
              ? {...p, layout: updater(p.layout)}
              : p
          ),
        },
      }));
    },
    []
  );

  const handleUndo = useCallback(() => {
    setHistory((h) => undoHistory(h));
  }, []);

  const handleRedo = useCallback(() => {
    setHistory((h) => redoHistory(h));
  }, []);

  // Global keyboard shortcuts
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
      if (kind === 'research-map') {
        const rmap = currentData.researchMaps.find((rm) => rm.id === entityId);
        const firstConcept = rmap?.nodes.find((n) => n.linkedConceptId)?.linkedConceptId;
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
    [data, inferInspectorForTab, setLayout]
  );

  const handleSelectProject = (projectId: string) => {
    setHistory((prev) => ({
      ...prev,
      present: {
        ...prev.present,
        activeProjectId: projectId,
      },
    }));
  };

  const handleCreateProject = (name: string, domain: string) => {
    const ts = Date.now();
    const rmapId = `rmap-${ts}`;
    const mapId = `map-${ts}`;
    const nbId = `nb-${ts}`;
    const newProj: ProjectRecord = {
      id: `proj-${ts}`,
      name,
      domain,
      description: `Research workspace for ${name}.`,
      updatedAt: new Date().toISOString(),
      data: {
        concepts: [
          {
            id: `concept-${ts}`,
            title: `${name} Core Hypothesis`,
            type: 'Conjecture',
            domain,
            labels: ['hypothesis'],
            description: `Primary research premise for ${name}.`,
            equationIds: [],
            notebookIds: [nbId],
            inlineNotes: '',
            relationships: [],
            attachments: [],
            referenceIds: [],
            reviewQuestions: [],
            updatedAt: new Date().toISOString(),
          },
        ],
        equations: [],
        derivations: [],
        conceptMaps: [
          {
            id: mapId,
            title: `${name} Concept Map`,
            description: 'Concept network for this project.',
            nodes: [
              {
                id: `node-${ts}`,
                conceptId: `concept-${ts}`,
                label: `${name} Core Hypothesis`,
                subtitle: domain,
                x: 160,
                y: 120,
                category: 'Conjecture',
              },
            ],
            edges: [],
            updatedAt: new Date().toISOString(),
          },
        ],
        researchMaps: [
          {
            id: rmapId,
            title: `${name} Research Map`,
            objective: `Define open research questions, literature milestones, and formalism for ${name}.`,
            nodes: [
              {
                id: `rn-${ts}`,
                title: 'RQ1: Core Problem Statement',
                stage: 'Question',
                status: 'Open',
                notes: 'Outline key hypotheses and required proofs.',
                x: 80,
                y: 90,
                linkedConceptId: `concept-${ts}`,
              },
            ],
            edges: [],
            updatedAt: new Date().toISOString(),
          },
        ],
        typedNotebooks: [
          {
            id: nbId,
            title: `${name} Notes`,
            folder: domain,
            tags: ['overview'],
            linkedConceptIds: [`concept-${ts}`],
            linkedEquationIds: [],
            content: `# ${name}\n\n## 1. Research Framing\nDocument definitions, equations, and [[Key Concepts]] here.`,
            updatedAt: new Date().toISOString(),
          },
        ],
        handwrittenNotebooks: [
          {
            id: `hnb-${ts}`,
            title: `${name} Sketchbook`,
            paperPattern: rootStore.settings.defaultPaperPattern,
            paperSize: rootStore.settings.defaultPaperSize,
            pages: [{id: `hp-${ts}`, pageNumber: 1, strokes: []}],
            linkedConceptIds: [],
            updatedAt: new Date().toISOString(),
          },
        ],
        pdfs: [],
        references: [],
      },
      layout: {
        tabs: [
          {
            id: `tab-rmap-${rmapId}`,
            kind: 'research-map',
            entityId: rmapId,
            title: `${name} Research Map`,
          },
          {
            id: `tab-nb-${nbId}`,
            kind: 'typed-notebook',
            entityId: nbId,
            title: `${name} Notes`,
          },
        ],
        activeTabId: `tab-rmap-${rmapId}`,
        secondaryTabId: `tab-nb-${nbId}`,
        splitMode: 'none',
        activePane: 'primary',
        activeNav: 'research-map',
        inspectorTarget: {kind: 'concept', id: `concept-${ts}`},
      },
    };

    commitRoot((prev) => ({
      ...prev,
      activeProjectId: newProj.id,
      projects: [newProj, ...prev.projects],
    }));
  };

  const handleRenameProject = (projectId: string, name: string) => {
    commitRoot((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projectId ? {...p, name, updatedAt: new Date().toISOString()} : p
      ),
    }));
  };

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
    } else if (nav === 'research-map' && data.researchMaps[0]) {
      openEntityTab('research-map', data.researchMaps[0].id, data.researchMaps[0].title);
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
      openEntityTab(
        'equation',
        data.equations[0].id,
        `${data.equations[0].label} ${data.equations[0].title}`
      );
    } else if (nav === 'pdf-library' && data.pdfs[0]) {
      openEntityTab('pdf', data.pdfs[0].id, data.pdfs[0].title);
    }
  };

  const handleCreateItem = (kind: NewItemKind) => {
    const ts = Date.now();
    if (kind === 'research-map') {
      const created: ResearchMap = {
        id: `rmap-${ts}`,
        title: `Research Roadmap ${data.researchMaps.length + 1}`,
        objective: `Research roadmap for ${activeProject.name}.`,
        nodes: [
          {
            id: `rnode-${ts}`,
            title: 'RQ1: Primary Research Question',
            stage: 'Question',
            status: 'Open',
            notes: 'Specify hypotheses, literature benchmarks, and gaps.',
            x: 80,
            y: 90,
          },
        ],
        edges: [],
        updatedAt: new Date().toISOString(),
      };
      updateActiveProjectData((prev) => ({
        ...prev,
        researchMaps: [created, ...prev.researchMaps],
      }));
      openEntityTab('research-map', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'research-map'}));
    } else if (kind === 'concept') {
      const created: Concept = {
        id: `concept-${ts}`,
        title: `Untitled Concept ${data.concepts.length + 1}`,
        type: 'Definition',
        domain: activeProject.domain,
        labels: [],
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
      updateActiveProjectData((prev) => ({...prev, concepts: [created, ...prev.concepts]}));
      openEntityTab('concept', created.id, created.title);
      setLayout((prev) => ({
        ...prev,
        activeNav: 'concepts',
        inspectorTarget: {kind: 'concept', id: created.id},
      }));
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
      updateActiveProjectData((prev) => ({
        ...prev,
        conceptMaps: [created, ...prev.conceptMaps],
      }));
      openEntityTab('concept-map', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'concept-maps'}));
    } else if (kind === 'typed-notebook') {
      const created: TypedNotebook = {
        id: `nb-${ts}`,
        title: `Notes ${data.typedNotebooks.length + 1}`,
        folder: activeProject.domain,
        tags: [],
        content:
          '# New Mathematical Note\n\nWrite prose with inline math $E = \\hbar \\omega$ or display blocks:\n\n$$\\hat{H}\\psi_n = E_n\\psi_n$$',
        linkedConceptIds: [],
        linkedEquationIds: [],
        updatedAt: new Date().toISOString(),
      };
      updateActiveProjectData((prev) => ({
        ...prev,
        typedNotebooks: [created, ...prev.typedNotebooks],
      }));
      openEntityTab('typed-notebook', created.id, created.title);
      setLayout((prev) => ({...prev, activeNav: 'typed-notebooks'}));
    } else if (kind === 'handwritten-notebook') {
      const created: HandwrittenNotebook = {
        id: `hnb-${ts}`,
        title: `Sketchbook ${data.handwrittenNotebooks.length + 1}`,
        paperPattern: rootStore.settings.defaultPaperPattern,
        paperSize: rootStore.settings.defaultPaperSize,
        pages: [{id: `hp-${ts}`, pageNumber: 1, strokes: []}],
        linkedConceptIds: [],
        updatedAt: new Date().toISOString(),
      };
      updateActiveProjectData((prev) => ({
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
        domain: activeProject.domain,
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
      updateActiveProjectData((prev) => ({
        ...prev,
        derivations: [created, ...prev.derivations],
      }));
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
      updateActiveProjectData((prev) => ({...prev, equations: [created, ...prev.equations]}));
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
      updateActiveProjectData((prev) => ({
        ...prev,
        references: [created, ...prev.references],
      }));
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
      updateActiveProjectData((prev) => ({...prev, pdfs: [created, ...prev.pdfs]}));
      openEntityTab('pdf', created.id, created.title);
      setLayout((prev) => ({
        ...prev,
        activeNav: 'pdf-library',
        inspectorTarget: {kind: 'pdf', id: created.id},
      }));
    };
    reader.readAsDataURL(file);
  };

  // Updaters (history-tracked per active project)
  const updateConcept = (id: string, patch: Partial<Concept>) => {
    updateActiveProjectData((prev) => {
      const nextConcepts = prev.concepts.map((c) =>
        c.id === id ? {...c, ...patch, updatedAt: new Date().toISOString()} : c
      );
      let nextEquations = prev.equations;
      if (patch.equationIds) {
        const targetSet = new Set(patch.equationIds);
        nextEquations = prev.equations.map((eq) => {
          const shouldLink = targetSet.has(eq.id);
          const isLinked = eq.conceptIds.includes(id);
          if (shouldLink && !isLinked) {
            return {...eq, conceptIds: [...eq.conceptIds, id], updatedAt: new Date().toISOString()};
          }
          if (!shouldLink && isLinked) {
            return {
              ...eq,
              conceptIds: eq.conceptIds.filter((cId) => cId !== id),
              updatedAt: new Date().toISOString(),
            };
          }
          return eq;
        });
      }
      return {
        ...prev,
        concepts: nextConcepts,
        equations: nextEquations,
      };
    });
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
    updateActiveProjectData((prev) => {
      const nextEquations = prev.equations.map((e) =>
        e.id === id ? {...e, ...patch, updatedAt: new Date().toISOString()} : e
      );
      let nextConcepts = prev.concepts;
      if (patch.conceptIds) {
        const targetSet = new Set(patch.conceptIds);
        nextConcepts = prev.concepts.map((c) => {
          const shouldLink = targetSet.has(c.id);
          const isLinked = c.equationIds.includes(id);
          if (shouldLink && !isLinked) {
            return {...c, equationIds: [...c.equationIds, id], updatedAt: new Date().toISOString()};
          }
          if (!shouldLink && isLinked) {
            return {
              ...c,
              equationIds: c.equationIds.filter((eqId) => eqId !== id),
              updatedAt: new Date().toISOString(),
            };
          }
          return c;
        });
      }
      return {
        ...prev,
        equations: nextEquations,
        concepts: nextConcepts,
      };
    });
  };

  const updateDerivation = (id: string, patch: Partial<Derivation>) => {
    updateActiveProjectData((prev) => ({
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
    updateActiveProjectData((prev) => ({
      ...prev,
      conceptMaps: prev.conceptMaps.map((m) =>
        m.id === id ? {...m, ...patch, updatedAt: new Date().toISOString()} : m
      ),
    }));
  };

  const updateResearchMap = (id: string, patch: Partial<ResearchMap>) => {
    updateActiveProjectData((prev) => ({
      ...prev,
      researchMaps: prev.researchMaps.map((rm) =>
        rm.id === id ? {...rm, ...patch, updatedAt: new Date().toISOString()} : rm
      ),
    }));
    if (patch.title) {
      setLayout((prev) => ({
        ...prev,
        tabs: prev.tabs.map((t) =>
          t.kind === 'research-map' && t.entityId === id ? {...t, title: patch.title!} : t
        ),
      }));
    }
  };

  const updateTypedNotebook = (id: string, patch: Partial<TypedNotebook>) => {
    updateActiveProjectData((prev) => ({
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

  const handleImportLatexNotebook = (title: string, markdown: string) => {
    const ts = Date.now();
    const {matchedConceptIds} = extractConceptMentions(markdown, data.concepts);
    const created: TypedNotebook = {
      id: `nb-${ts}`,
      title: title.trim() || `Imported Note ${data.typedNotebooks.length + 1}`,
      folder: activeProject.domain,
      tags: ['latex-import'],
      content: markdown,
      linkedConceptIds: matchedConceptIds,
      linkedEquationIds: [],
      autoDetectConcepts: true,
      updatedAt: new Date().toISOString(),
    };
    updateActiveProjectData((prev) => ({
      ...prev,
      typedNotebooks: [created, ...prev.typedNotebooks],
    }));
    openEntityTab('typed-notebook', created.id, created.title);
    setLayout((prev) => ({...prev, activeNav: 'typed-notebooks'}));
  };

  const handleGenerateMapFromNotebook = (notebook: TypedNotebook) => {
    const generated = generateConceptMapFromNotebook(notebook, data.concepts, data.equations);
    updateActiveProjectData((prev) => ({
      ...prev,
      conceptMaps: [generated, ...prev.conceptMaps],
    }));
    openEntityTab('concept-map', generated.id, generated.title);
    setLayout((prev) => ({...prev, activeNav: 'concept-maps'}));
  };

  const handleCreateConceptFromLabel = (label: string, notebookId: string) => {
    const existing = data.concepts.find(
      (c) => c.title.toLowerCase() === label.toLowerCase()
    );
    if (existing) {
      const nb = data.typedNotebooks.find((n) => n.id === notebookId);
      if (nb && !nb.linkedConceptIds.includes(existing.id)) {
        updateTypedNotebook(notebookId, {
          linkedConceptIds: [...nb.linkedConceptIds, existing.id],
        });
      }
      return;
    }

    const ts = Date.now();
    const created: Concept = {
      id: `concept-${ts}`,
      title: label,
      type: 'Definition',
      domain: activeProject.domain,
      labels: ['notebook-concept'],
      description: `Concept created from notebook label "${label}".`,
      equationIds: [],
      notebookIds: [notebookId],
      inlineNotes: '',
      relationships: [],
      attachments: [],
      referenceIds: [],
      reviewQuestions: [],
      updatedAt: new Date().toISOString(),
    };
    updateActiveProjectData((prev) => ({
      ...prev,
      concepts: [created, ...prev.concepts],
      typedNotebooks: prev.typedNotebooks.map((n) =>
        n.id === notebookId
          ? {...n, linkedConceptIds: [...n.linkedConceptIds, created.id]}
          : n
      ),
    }));
  };

  const updateHandwrittenNotebook = (id: string, patch: Partial<HandwrittenNotebook>) => {
    updateActiveProjectData((prev) => ({
      ...prev,
      handwrittenNotebooks: prev.handwrittenNotebooks.map((h) =>
        h.id === id ? {...h, ...patch, updatedAt: new Date().toISOString()} : h
      ),
    }));
  };

  const updatePdf = (id: string, patch: Partial<PdfDocument>) => {
    updateActiveProjectData((prev) => ({
      ...prev,
      pdfs: prev.pdfs.map((p) =>
        p.id === id ? {...p, ...patch, updatedAt: new Date().toISOString()} : p
      ),
    }));
  };

  const updateReference = (id: string, patch: Partial<ResearchReference>) => {
    updateActiveProjectData((prev) => ({
      ...prev,
      references: prev.references.map((r) => (r.id === id ? {...r, ...patch} : r)),
    }));
  };

  const addReferences = (refs: ResearchReference[]) => {
    updateActiveProjectData((prev) => ({
      ...prev,
      references: [...refs, ...prev.references],
    }));
  };

  const updateSettings = (patch: Partial<WorkspaceSettings>) => {
    commitRoot((prev) => ({
      ...prev,
      settings: {...prev.settings, ...patch},
    }));
  };

  const updateGitHubSync = (patch: Partial<GitHubSyncConfig>) => {
    setHistory((prev) => ({
      ...prev,
      present: {
        ...prev.present,
        githubSync: {...prev.present.githubSync, ...patch},
      },
    }));
  };

  const updateZoteroConfig = (patch: Partial<ZoteroConfig>) => {
    setHistory((prev) => ({
      ...prev,
      present: {
        ...prev.present,
        zotero: {...prev.present.zotero, ...patch},
      },
    }));
  };

  const handleSelectThemeVariant = (variant: ThemeVariantId) => {
    updateSettings({
      themeVariant: variant,
      theme: isNightTheme(variant) ? 'dark' : 'light',
    });
  };

  const handleSaveToDrive = async () => {
    const cleanStore: RootWorkspaceStore = {
      ...rootStore,
      githubSync: {...rootStore.githubSync, token: ''},
      zotero: {...rootStore.zotero, apiKey: ''},
    };
    const fileName = `learningcompass-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    await saveJsonToLocalDrive(JSON.stringify(cleanStore, null, 2), fileName);
  };

  const handleImportStore = (imported: RootWorkspaceStore | WorkspaceData) => {
    if ('projects' in imported && Array.isArray(imported.projects)) {
      const normalized = normalizeStore({
        ...imported,
        githubSync: {
          ...SEED_ROOT_STORE.githubSync,
          ...imported.githubSync,
          token: rootStore.githubSync.token || imported.githubSync?.token || '',
        },
        zotero: {
          ...SEED_ROOT_STORE.zotero,
          ...imported.zotero,
          apiKey: rootStore.zotero.apiKey || imported.zotero?.apiKey || '',
        },
      });
      setHistory(createHistory(normalized));
    } else if ('concepts' in imported && Array.isArray(imported.concepts)) {
      const {settings, ...projData} = imported;
      updateActiveProjectData(() => ({
        ...projData,
        researchMaps: projData.researchMaps ?? [],
      }));
      if (settings) updateSettings(settings);
    }
  };

  const renderTabContent = (tab: WorkspaceTab | undefined) => {
    if (!tab) {
      return (
        <div className="flex h-full items-center justify-center bg-theme-surface p-8 text-center">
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
      case 'research-map': {
        const rm = data.researchMaps.find((r) => r.id === tab.entityId) ?? data.researchMaps[0];
        return rm ? (
          <ResearchMapView
            researchMap={rm}
            projectName={activeProject.name}
            data={data}
            onUpdateResearchMap={updateResearchMap}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
            onCreateResearchMap={() => handleCreateItem('research-map')}
          />
        ) : null;
      }
      case 'concept-map': {
        const map = data.conceptMaps.find((m) => m.id === tab.entityId);
        return map ? (
          <ConceptMapView
            map={map}
            data={data}
            onUpdateMap={updateMap}
            onSelectInspector={(t) => setLayout((p) => ({...p, inspectorTarget: t}))}
            onOpenTab={openEntityTab}
            onGenerateMapFromNotebook={handleGenerateMapFromNotebook}
            onCreateMap={() => handleCreateItem('concept-map')}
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
            onCreateConcept={() => handleCreateItem('concept')}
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
            onCreateDerivation={() => handleCreateItem('derivation')}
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
            onOpenInspector={() => setInspectorOpen(true)}
            onOpenTab={openEntityTab}
            onCreateEquation={() => handleCreateItem('equation')}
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
            onGenerateMapFromNotebook={handleGenerateMapFromNotebook}
            onCreateConceptFromLabel={handleCreateConceptFromLabel}
            onRenameConcept={(conceptId, newTitle) => updateConcept(conceptId, {title: newTitle})}
            onOpenTab={openEntityTab}
            onCreateNotebook={() => handleCreateItem('typed-notebook')}
            onImportLatexNotebook={handleImportLatexNotebook}
          />
        ) : null;
      }
      case 'handwritten-notebook': {
        const hnb = data.handwrittenNotebooks.find((h) => h.id === tab.entityId);
        return hnb ? (
          <HandwrittenNotebookView
            notebook={hnb}
            data={data}
            theme={rootStore.settings.theme}
            onUpdateNotebook={updateHandwrittenNotebook}
            onOpenTab={openEntityTab}
            onCreateNotebook={() => handleCreateItem('handwritten-notebook')}
          />
        ) : null;
      }
      case 'pdf': {
        const pdf = data.pdfs.find((p) => p.id === tab.entityId);
        return pdf ? (
          <PdfLibraryView
            pdf={pdf}
            data={data}
            requestedPage={pdfPageJump?.pdfId === pdf.id ? pdfPageJump.page : null}
            onUpdatePdf={updatePdf}
            onOpenTab={openEntityTab}
          />
        ) : null;
      }
      case 'reference':
        return (
          <ReferencesView
            data={data}
            zotero={rootStore.zotero}
            selectedReferenceId={tab.entityId !== 'all' ? tab.entityId : undefined}
            onUpdateReference={updateReference}
            onAddReferences={addReferences}
            onUpdateZoteroConfig={updateZoteroConfig}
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
            rootStore={rootStore}
            onUpdateSettings={updateSettings}
            onUpdateGitHubSync={updateGitHubSync}
            onUpdateZoteroConfig={updateZoteroConfig}
            onImportStore={handleImportStore}
            onResetWorkspace={() => {
              localStorage.removeItem(STORAGE_KEY_ROOT);
              localStorage.removeItem(LEGACY_STORAGE_DATA);
              localStorage.removeItem(LEGACY_STORAGE_LAYOUT);
              setHistory(createHistory(SEED_ROOT_STORE));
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
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-theme-canvas text-slate-900 dark:text-slate-100">
      <TopToolbar
        theme={rootStore.settings.theme}
        themeVariant={rootStore.settings.themeVariant}
        appFont={rootStore.settings.appFont || 'modern-sans'}
        sidebarOpen={sidebarOpen}
        inspectorOpen={inspectorOpen}
        canUndo={history.past.length > 0}
        canRedo={history.future.length > 0}
        saveStatus={saveStatus}
        githubRepo={rootStore.githubSync.repo}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        onToggleInspector={() => setInspectorOpen((i) => !i)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onCreateItem={handleCreateItem}
        onUploadPdfFile={handleUploadPdfFile}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSelectThemeVariant={handleSelectThemeVariant}
        onSelectAppFont={(appFont) => updateSettings({appFont})}
        onSaveToDrive={handleSaveToDrive}
        onOpenSettings={() => openEntityTab('settings', 'settings', 'Settings')}
      />

      <div className="flex min-h-0 flex-1 overflow-hidden">
        {sidebarOpen && (
          <LeftSidebar
            data={data}
            projects={rootStore.projects}
            activeProjectId={activeProject.id}
            activeNav={layout.activeNav}
            activeEntityId={activeTabForSidebar?.entityId ?? ''}
            onSelectProject={handleSelectProject}
            onCreateProject={handleCreateProject}
            onRenameProject={handleRenameProject}
            onSelectNav={handleSelectNav}
            onOpenEntityTab={openEntityTab}
            onCreateInSection={(nav) => {
              if (nav === 'research-map') handleCreateItem('research-map');
              else if (nav === 'concept-maps') handleCreateItem('concept-map');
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
                <div className="flex h-8 shrink-0 items-center justify-between border-b border-slate-200 bg-theme-sidebar px-3 text-[11px] dark:border-slate-800">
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
                    className="rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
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
        theme={rootStore.settings.theme}
        splitMode={layout.splitMode}
        onClose={() => setCommandOpen(false)}
        onToggleTheme={() =>
          handleSelectThemeVariant(
            rootStore.settings.theme === 'dark' ? 'day-clinical' : 'night-obsidian'
          )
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
