export type NavSection =
  | 'concept-maps'
  | 'research-map'
  | 'knowledge-graph'
  | 'concepts'
  | 'typed-notebooks'
  | 'handwritten-notebooks'
  | 'derivations'
  | 'equations'
  | 'pdf-library'
  | 'references'
  | 'review'
  | 'settings';

export type DayThemeId =
  | 'day-clinical'
  | 'day-paper'
  | 'day-nordic'
  | 'day-ivory'
  | 'day-sage'
  | 'day-alabaster';
export type NightThemeId = 'night-obsidian' | 'night-midnight' | 'night-graphite';
export type ThemeVariantId = DayThemeId | NightThemeId;

export const THEME_OPTIONS: Array<{
  id: ThemeVariantId;
  label: string;
  category: 'Day' | 'Night';
  swatch: string;
}> = [
  {id: 'day-clinical', label: 'Clinical Daylight', category: 'Day', swatch: '#fafbfd'},
  {id: 'day-paper', label: 'Archival Paper', category: 'Day', swatch: '#f6f4ef'},
  {id: 'day-nordic', label: 'Nordic Mist', category: 'Day', swatch: '#f2f6fa'},
  {id: 'day-ivory', label: 'Solarized Ivory', category: 'Day', swatch: '#fdf6e3'},
  {id: 'day-sage', label: 'Botanical Sage', category: 'Day', swatch: '#f3f7f4'},
  {id: 'day-alabaster', label: 'Pure Alabaster', category: 'Day', swatch: '#ffffff'},
  {id: 'night-obsidian', label: 'Obsidian Slate', category: 'Night', swatch: '#0b0e14'},
  {id: 'night-midnight', label: 'Deep Midnight', category: 'Night', swatch: '#060a14'},
  {id: 'night-graphite', label: 'Graphite Studio', category: 'Night', swatch: '#111317'},
];

export type AppFontId =
  | 'modern-sans'
  | 'classic-times'
  | 'editorial-lora'
  | 'technical-plex'
  | 'mono-studio';

export const APP_FONT_OPTIONS: Array<{
  id: AppFontId;
  label: string;
  sample: string;
  stackPreview: string;
}> = [
  {
    id: 'modern-sans',
    label: 'Modern Sans (DM + Jakarta)',
    sample: 'Aa',
    stackPreview: "'DM Sans', system-ui, sans-serif",
  },
  {
    id: 'classic-times',
    label: 'Classic Serif (Times New Roman)',
    sample: 'Aa',
    stackPreview: "'Times New Roman', 'Source Serif 4', Georgia, serif",
  },
  {
    id: 'editorial-lora',
    label: 'Editorial Book (Lora)',
    sample: 'Aa',
    stackPreview: "'Lora', Georgia, serif",
  },
  {
    id: 'technical-plex',
    label: 'Technical Lab (IBM Plex Sans)',
    sample: 'Aa',
    stackPreview: "'IBM Plex Sans', system-ui, sans-serif",
  },
  {
    id: 'mono-studio',
    label: 'Monospace Studio (IBM Plex Mono)',
    sample: 'Aa',
    stackPreview: "'IBM Plex Mono', ui-monospace, monospace",
  },
];

export function isNightTheme(variant: ThemeVariantId): boolean {
  return variant.startsWith('night-');
}

export type ConceptType =
  | 'Definition'
  | 'Theorem'
  | 'Conjecture'
  | 'Phenomenon'
  | 'Technique'
  | 'Operator';

export type RelationshipKind =
  | 'generalizes'
  | 'depends on'
  | 'derives'
  | 'contrasts with'
  | 'exemplifies';

export interface ConceptRelationship {
  id: string;
  targetConceptId: string;
  kind: RelationshipKind;
  note?: string;
}

export interface ReviewQuestion {
  id: string;
  question: string;
  answer: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: string;
  lastReviewedAt?: string;
}

export interface AttachmentItem {
  id: string;
  name: string;
  kind: 'figure' | 'dataset' | 'code' | 'document';
  sizeLabel: string;
  urlOrNote: string;
}

export interface Concept {
  id: string;
  title: string;
  type: ConceptType;
  domain: string;
  description: string;
  equationIds: string[];
  notebookIds: string[];
  inlineNotes: string;
  relationships: ConceptRelationship[];
  attachments: AttachmentItem[];
  referenceIds: string[];
  reviewQuestions: ReviewQuestion[];
  labels?: string[];
  updatedAt: string;
}

export interface EquationSymbol {
  symbol: string;
  meaning: string;
  unitsOrDomain: string;
}

export interface Equation {
  id: string;
  title: string;
  label: string;
  latex: string;
  assumptions: string[];
  symbols: EquationSymbol[];
  derivationIds: string[];
  referenceIds: string[];
  conceptIds: string[];
  updatedAt: string;
}

export interface DerivationStep {
  id: string;
  title: string;
  latex: string;
  justification: string;
  assumptionNote?: string;
  linkedEquationId?: string;
}

export interface Derivation {
  id: string;
  title: string;
  summary: string;
  domain: string;
  steps: DerivationStep[];
  conceptIds: string[];
  referenceIds: string[];
  updatedAt: string;
}

export interface ConceptMapNode {
  id: string;
  conceptId?: string;
  label: string;
  subtitle: string;
  x: number;
  y: number;
  category: ConceptType | 'Paper' | 'Equation';
  linkedEquationId?: string;
  linkedPdfId?: string;
}

export interface ConceptMapEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  label: string;
}

export interface ConceptMap {
  id: string;
  title: string;
  description: string;
  nodes: ConceptMapNode[];
  edges: ConceptMapEdge[];
  updatedAt: string;
}

export type ResearchStage =
  | 'Question'
  | 'Literature'
  | 'Formalism'
  | 'Experiment'
  | 'Gap'
  | 'Milestone';

export type ResearchNodeStatus = 'Open' | 'In Progress' | 'Verified' | 'Blocked';

export interface ResearchMapNode {
  id: string;
  title: string;
  stage: ResearchStage;
  status: ResearchNodeStatus;
  notes: string;
  x: number;
  y: number;
  linkedConceptId?: string;
  linkedPdfId?: string;
  linkedDerivationId?: string;
}

export interface ResearchMapEdge {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  label: string;
}

export interface ResearchMap {
  id: string;
  title: string;
  objective: string;
  nodes: ResearchMapNode[];
  edges: ResearchMapEdge[];
  updatedAt: string;
}

export interface TypedNotebook {
  id: string;
  title: string;
  folder: string;
  content: string;
  linkedConceptIds: string[];
  linkedEquationIds: string[];
  tags?: string[];
  autoDetectConcepts?: boolean;
  updatedAt: string;
}

export type InkTool =
  | 'pen'
  | 'highlighter'
  | 'eraser'
  | 'line'
  | 'rect'
  | 'ellipse'
  | 'text';

export interface InkStroke {
  id: string;
  tool: InkTool;
  color: string;
  width: number;
  dashed?: boolean;
  text?: string;
  points: Array<{x: number; y: number}>;
}

export interface HandwrittenPage {
  id: string;
  pageNumber: number;
  strokes: InkStroke[];
}

export type PaperPattern =
  | 'grid'
  | 'graph-mm'
  | 'dot'
  | 'ruled'
  | 'cornell'
  | 'canvas'
  | 'blank';

export type PaperSizeId =
  | 'a4-portrait'
  | 'a4-landscape'
  | 'letter'
  | 'a5'
  | 'canvas-wide';

export interface HandwrittenNotebook {
  id: string;
  title: string;
  paperPattern: PaperPattern;
  paperSize?: PaperSizeId;
  pages: HandwrittenPage[];
  linkedConceptIds: string[];
  updatedAt: string;
}

export interface PdfPageContent {
  pageNumber: number;
  heading?: string;
  paragraphs: string[];
  equations?: string[];
  figureCaption?: string;
}

export interface PdfAnnotation {
  id: string;
  pageNumber: number;
  quote: string;
  comment: string;
  color: 'amber' | 'blue' | 'emerald';
  createdAt: string;
}

export interface PdfBookmark {
  id: string;
  pageNumber: number;
  label: string;
}

export interface PdfDocument {
  id: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  arxivId?: string;
  doi?: string;
  pageCount: number;
  fileSizeLabel: string;
  abstract: string;
  pages: PdfPageContent[];
  annotations: PdfAnnotation[];
  bookmarks: PdfBookmark[];
  linkedConceptIds: string[];
  uploadedDataUrl?: string;
  updatedAt: string;
}

export interface ResearchReference {
  id: string;
  citeKey: string;
  title: string;
  authors: string;
  year: number;
  venue: string;
  arxivId?: string;
  doi?: string;
  url?: string;
  zoteroKey?: string;
  abstract: string;
  pdfId?: string;
  linkedConceptIds: string[];
  tags: string[];
  readStatus: 'Unread' | 'Reading' | 'Annotated' | 'Synthesized';
}

export type WorkspaceTabKind =
  | 'concept-map'
  | 'research-map'
  | 'knowledge-graph'
  | 'concept'
  | 'typed-notebook'
  | 'handwritten-notebook'
  | 'derivation'
  | 'equation'
  | 'pdf'
  | 'reference'
  | 'review'
  | 'settings';

export interface WorkspaceTab {
  id: string;
  kind: WorkspaceTabKind;
  entityId: string;
  title: string;
}

export type InspectorTarget =
  | {kind: 'concept'; id: string}
  | {kind: 'equation'; id: string}
  | {kind: 'pdf'; id: string}
  | {kind: 'derivation'; id: string}
  | {kind: 'typed-notebook'; id: string}
  | {kind: 'reference'; id: string}
  | null;

export interface GitHubSyncConfig {
  repo: string; // owner/repo
  branch: string;
  filePath: string;
  token: string;
  lastSyncedAt?: string;
  lastCommitSha?: string;
}

export interface ZoteroConfig {
  libraryType: 'users' | 'groups';
  libraryId: string;
  apiKey: string;
  lastSyncedAt?: string;
}

export type LatexEngineMode = 'markdown-mathjax' | 'markdown-katex' | 'local-latex';
export type LocalLatexCompiler = 'auto' | 'pdflatex' | 'xelatex' | 'lualatex' | 'tectonic';

export interface WorkspaceSettings {
  theme: 'light' | 'dark';
  themeVariant: ThemeVariantId;
  appFont: AppFontId;
  editorFontSize: number;
  showLineNumbers: boolean;
  defaultPaperPattern: PaperPattern;
  defaultPaperSize: PaperSizeId;
  autoSaveEnabled: boolean;
  katexStrictMode: boolean;
  latexEngine: LatexEngineMode;
  localLatexCompiler: LocalLatexCompiler;
  localLatexPreamble: string;
}

export interface WorkspaceData {
  concepts: Concept[];
  equations: Equation[];
  derivations: Derivation[];
  conceptMaps: ConceptMap[];
  researchMaps: ResearchMap[];
  typedNotebooks: TypedNotebook[];
  handwrittenNotebooks: HandwrittenNotebook[];
  pdfs: PdfDocument[];
  references: ResearchReference[];
  settings: WorkspaceSettings;
}

export interface WorkspaceLayout {
  tabs: WorkspaceTab[];
  activeTabId: string;
  secondaryTabId: string | null;
  splitMode: 'none' | 'vertical' | 'horizontal';
  activePane: 'primary' | 'secondary';
  activeNav: NavSection;
  inspectorTarget: InspectorTarget;
}

export interface ProjectRecord {
  id: string;
  name: string;
  domain: string;
  description: string;
  data: Omit<WorkspaceData, 'settings'>;
  layout: WorkspaceLayout;
  updatedAt: string;
}

export interface RootWorkspaceStore {
  version: number;
  activeProjectId: string;
  projects: ProjectRecord[];
  settings: WorkspaceSettings;
  githubSync: GitHubSyncConfig;
  zotero: ZoteroConfig;
}
