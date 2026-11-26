export type NavSection =
  | 'concept-maps'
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
  dueAt: string; // ISO date string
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
  label: string; // e.g., Eq. (1.4)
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

export interface TypedNotebook {
  id: string;
  title: string;
  folder: string;
  content: string; // Markdown + LaTeX ($...$, $$...$$)
  linkedConceptIds: string[];
  linkedEquationIds: string[];
  updatedAt: string;
}

export interface InkStroke {
  id: string;
  tool: 'pen' | 'highlighter' | 'eraser';
  color: string;
  width: number;
  points: Array<{x: number; y: number}>;
}

export interface HandwrittenPage {
  id: string;
  pageNumber: number;
  strokes: InkStroke[];
}

export type PaperPattern = 'grid' | 'dot' | 'ruled' | 'blank';

export interface HandwrittenNotebook {
  id: string;
  title: string;
  paperPattern: PaperPattern;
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
  uploadedDataUrl?: string; // Real uploaded PDF blob/data URL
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
  abstract: string;
  pdfId?: string;
  linkedConceptIds: string[];
  tags: string[];
  readStatus: 'Unread' | 'Reading' | 'Annotated' | 'Synthesized';
}

export type WorkspaceTabKind =
  | 'concept-map'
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
  entityId: string; // e.g., map ID, derivation ID, or singleton module key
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

export interface WorkspaceSettings {
  theme: 'light' | 'dark';
  editorFontSize: number;
  showLineNumbers: boolean;
  defaultPaperPattern: PaperPattern;
  autoSaveEnabled: boolean;
  katexStrictMode: boolean;
}

export interface WorkspaceData {
  concepts: Concept[];
  equations: Equation[];
  derivations: Derivation[];
  conceptMaps: ConceptMap[];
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
