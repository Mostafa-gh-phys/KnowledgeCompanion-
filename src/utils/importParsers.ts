import type {
  Concept,
  ConceptMap,
  ConceptMapEdge,
  ConceptMapNode,
  Equation,
  PaperSizeId,
  ResearchReference,
  TypedNotebook,
} from '../types/workspace';

export interface PaperSizeSpec {
  id: PaperSizeId;
  label: string;
  width: number;
  height: number;
  ratioLabel: string;
}

export const PAPER_SIZES: PaperSizeSpec[] = [
  {id: 'a4-portrait', label: 'A4 Portrait', width: 794, height: 1123, ratioLabel: '210 × 297 mm'},
  {id: 'a4-landscape', label: 'A4 Landscape', width: 1123, height: 794, ratioLabel: '297 × 210 mm'},
  {id: 'letter', label: 'US Letter', width: 816, height: 1056, ratioLabel: '8.5 × 11 in'},
  {id: 'a5', label: 'A5 Compact', width: 559, height: 794, ratioLabel: '148 × 210 mm'},
  {id: 'canvas-wide', label: 'Wide Canvas', width: 1600, height: 1200, ratioLabel: '1600 × 1200 px'},
];

export function getPaperDimensions(sizeId?: PaperSizeId): PaperSizeSpec {
  return PAPER_SIZES.find((p) => p.id === sizeId) ?? PAPER_SIZES[0];
}

/**
 * Scans a typed notebook's title, folder, markdown headings, bold phrases, and [[WikiLinks]]
 * to detect matching existing concepts and suggest new concept labels.
 */
export function extractConceptMentions(
  content: string,
  existingConcepts: Concept[]
): {
  matchedConceptIds: string[];
  detectedLabels: string[];
} {
  const lowerContent = content.toLowerCase();
  const matchedConceptIds: string[] = [];

  for (const concept of existingConcepts) {
    const titleLower = concept.title.trim().toLowerCase();
    if (!titleLower) continue;
    // Direct title match or short alias inside [[...]]
    if (lowerContent.includes(titleLower)) {
      matchedConceptIds.push(concept.id);
    }
  }

  const labelSet = new Set<string>();
  const addLabel = (raw: string) => {
    const cleaned = raw
      .replace(/^\d+(\.\d+)*\.?\s*/, '')
      .replace(/[*_`#[\]]/g, '')
      .trim();
    if (cleaned.length >= 3 && cleaned.length <= 64) {
      labelSet.add(cleaned);
    }
  };

  // [[WikiLinks]]
  const wikiRegex = /\[\[([^\]]+)\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = wikiRegex.exec(content)) !== null) {
    addLabel(m[1]);
  }

  // Markdown headings (#, ##, ###)
  const headingRegex = /^#{1,3}\s+(.+)$/gm;
  while ((m = headingRegex.exec(content)) !== null) {
    addLabel(m[1]);
  }

  // Bold key terms **...**
  const boldRegex = /\*\*([^*]{3,50})\*\*/g;
  while ((m = boldRegex.exec(content)) !== null) {
    addLabel(m[1]);
  }

  return {
    matchedConceptIds,
    detectedLabels: Array.from(labelSet),
  };
}

/**
 * Generates a structured ConceptMap diagram automatically from a TypedNotebook's
 * linked concepts, detected headings/labels, and linked equations.
 */
export function generateConceptMapFromNotebook(
  notebook: TypedNotebook,
  concepts: Concept[],
  equations: Equation[]
): ConceptMap {
  const ts = Date.now();
  const {matchedConceptIds, detectedLabels} = extractConceptMentions(notebook.content, concepts);
  const combinedConceptIds = Array.from(
    new Set([...notebook.linkedConceptIds, ...matchedConceptIds])
  );

  const rootNodeId = `node-root-${ts}`;
  const nodes: ConceptMapNode[] = [
    {
      id: rootNodeId,
      label: notebook.title,
      subtitle: `${notebook.folder} · Notebook Root`,
      x: 340,
      y: 40,
      category: 'Technique',
    },
  ];
  const edges: ConceptMapEdge[] = [];

  const linkedConcepts = concepts.filter((c) => combinedConceptIds.includes(c.id));
  const usedLabels = new Set(linkedConcepts.map((c) => c.title.toLowerCase()));

  // Secondary tier: Linked concepts + up to 4 newly extracted headings/terms
  const tier2Items: Array<{
    concept?: Concept;
    label: string;
    subtitle: string;
    category: ConceptMapNode['category'];
    linkedEquationId?: string;
  }> = linkedConcepts.map((c) => ({
    concept: c,
    label: c.title,
    subtitle: `${c.type} · ${c.domain}`,
    category: c.type,
    linkedEquationId: c.equationIds[0],
  }));

  for (const label of detectedLabels) {
    if (tier2Items.length >= 6) break;
    if (usedLabels.has(label.toLowerCase())) continue;
    if (label.toLowerCase() === notebook.title.toLowerCase()) continue;
    usedLabels.add(label.toLowerCase());
    tier2Items.push({
      label,
      subtitle: 'Extracted from notebook',
      category: 'Definition',
    });
  }

  const spacingX = 222;
  const startX = Math.max(24, 300 - ((tier2Items.length - 1) * spacingX) / 2);

  tier2Items.forEach((item, idx) => {
    const nodeId = `node-c-${ts}-${idx}`;
    nodes.push({
      id: nodeId,
      conceptId: item.concept?.id,
      label: item.label,
      subtitle: item.subtitle,
      x: Math.round(startX + idx * spacingX),
      y: 210,
      category: item.category,
      linkedEquationId: item.linkedEquationId,
    });
    edges.push({
      id: `edge-rc-${ts}-${idx}`,
      fromNodeId: rootNodeId,
      toNodeId: nodeId,
      label: item.concept ? 'synthesizes' : 'section',
    });
  });

  // Tier 3: Linked equations from notebook or concepts
  const eqIds = Array.from(
    new Set([
      ...notebook.linkedEquationIds,
      ...linkedConcepts.flatMap((c) => c.equationIds),
    ])
  ).slice(0, 4);

  const linkedEqs = equations.filter((e) => eqIds.includes(e.id));
  const eqStartX = Math.max(24, 300 - ((linkedEqs.length - 1) * spacingX) / 2);

  linkedEqs.forEach((eq, idx) => {
    const eqNodeId = `node-eq-${ts}-${idx}`;
    nodes.push({
      id: eqNodeId,
      label: `${eq.label} ${eq.title}`,
      subtitle: `Equation · ${eq.symbols.length} symbols`,
      x: Math.round(eqStartX + idx * spacingX),
      y: 390,
      category: 'Equation',
      linkedEquationId: eq.id,
    });

    const parentConceptNode = nodes.find(
      (n) => n.conceptId && eq.conceptIds.includes(n.conceptId)
    );
    edges.push({
      id: `edge-eq-${ts}-${idx}`,
      fromNodeId: parentConceptNode?.id ?? rootNodeId,
      toNodeId: eqNodeId,
      label: 'formalized by',
    });
  });

  return {
    id: `map-${ts}`,
    title: `${notebook.title} Map`,
    description: `Auto-generated diagram from "${notebook.title}" (${nodes.length} nodes).`,
    nodes,
    edges,
    updatedAt: new Date().toISOString(),
  };
}

function cleanBibValue(raw: string): string {
  return raw
    .replace(/^[\s{"']+|[\s}"',]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function parseBibtexEntries(bibtex: string): ResearchReference[] {
  const results: ResearchReference[] = [];
  const entryRegex = /@(\w+)\s*\{\s*([^,\s]+)\s*,([\s\S]*?)(?=\n\s*@|\s*$)/g;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = entryRegex.exec(bibtex)) !== null) {
    idx += 1;
    const citeKey = match[2].trim();
    const body = match[3];
    const fields: Record<string, string> = {};

    const fieldRegex = /(\w+)\s*=\s*(\{(?:[^{}]|\{[^{}]*\})*\}|"[^"]*"|\d+)/g;
    let fMatch: RegExpExecArray | null;
    while ((fMatch = fieldRegex.exec(body)) !== null) {
      fields[fMatch[1].toLowerCase()] = cleanBibValue(fMatch[2]);
    }

    if (!fields.title && !citeKey) continue;

    const yearNum = Number.parseInt(fields.year || '', 10);
    results.push({
      id: `ref-bib-${Date.now()}-${idx}`,
      citeKey: citeKey || `Ref${idx}`,
      title: fields.title || 'Untitled BibTeX Entry',
      authors: (fields.author || 'Unknown Author').replace(/\s+and\s+/gi, ', '),
      year: Number.isFinite(yearNum) ? yearNum : new Date().getFullYear(),
      venue: fields.journal || fields.booktitle || fields.publisher || fields.archiveprefix || 'BibTeX Import',
      arxivId: fields.eprint ? (fields.eprint.startsWith('arXiv:') ? fields.eprint : `arXiv:${fields.eprint}`) : undefined,
      doi: fields.doi || undefined,
      url: fields.url || undefined,
      abstract: fields.abstract || 'Imported from BibTeX bibliography.',
      linkedConceptIds: [],
      tags: ['bibtex-import'],
      readStatus: 'Unread',
    });
  }

  return results;
}

export function parseRisEntries(risText: string): ResearchReference[] {
  const blocks = risText.split(/\nER\s*-\s*/);
  const results: ResearchReference[] = [];

  blocks.forEach((block, idx) => {
    const lines = block
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    const authors: string[] = [];
    const tags: string[] = ['ris-import'];
    let title = '';
    let venue = '';
    let year = new Date().getFullYear();
    let doi = '';
    let url = '';
    let abstract = '';

    for (const line of lines) {
      const m = /^([A-Z0-9]{2})\s*-\s*(.*)$/.exec(line);
      if (!m) continue;
      const [, tag, val] = m;
      const value = val.trim();
      if (tag === 'TI' || tag === 'T1') title = value;
      else if (tag === 'AU' || tag === 'A1') authors.push(value);
      else if (tag === 'JO' || tag === 'JF' || tag === 'T2') venue = value;
      else if (tag === 'PY' || tag === 'Y1') {
        const y = Number.parseInt(value.slice(0, 4), 10);
        if (Number.isFinite(y)) year = y;
      } else if (tag === 'DO') doi = value;
      else if (tag === 'UR') url = value;
      else if (tag === 'AB' || tag === 'N2') abstract = value;
      else if (tag === 'KW') tags.push(value.toLowerCase());
    }

    if (!title) return;
    const firstSurname = (authors[0]?.split(',')[0] || 'Author').replace(/[^a-zA-Z0-9]/g, '');
    results.push({
      id: `ref-ris-${Date.now()}-${idx + 1}`,
      citeKey: `${firstSurname}${year}`,
      title,
      authors: authors.join(', ') || 'Unknown Author',
      year,
      venue: venue || 'RIS Import',
      doi: doi || undefined,
      url: url || undefined,
      abstract: abstract || 'Imported from RIS citation file.',
      linkedConceptIds: [],
      tags: Array.from(new Set(tags)),
      readStatus: 'Unread',
    });
  });

  return results;
}

export interface ZoteroRawItem {
  key?: string;
  data?: {
    key?: string;
    itemType?: string;
    title?: string;
    creators?: Array<{firstName?: string; lastName?: string; name?: string}>;
    date?: string;
    publicationTitle?: string;
    bookTitle?: string;
    DOI?: string;
    url?: string;
    abstractNote?: string;
    tags?: Array<{tag?: string}>;
  };
  title?: string;
  author?: Array<{family?: string; given?: string}>;
  DOI?: string;
  URL?: string;
  abstract?: string;
  'container-title'?: string;
  issued?: {'date-parts'?: number[][]};
}

export function parseZoteroApiItems(items: ZoteroRawItem[]): ResearchReference[] {
  const refs: ResearchReference[] = [];

  items.forEach((raw, idx) => {
    // Support both Zotero Web API v3 `{ key, data: { ... } }` and CSL-JSON exports
    if (raw.data) {
      const d = raw.data;
      if (d.itemType === 'attachment' || d.itemType === 'note' || !d.title) return;

      const authors = (d.creators ?? [])
        .map((c) => c.name || [c.firstName, c.lastName].filter(Boolean).join(' '))
        .filter(Boolean)
        .join(', ');
      const yearMatch = /\d{4}/.exec(d.date || '');
      const year = yearMatch ? Number.parseInt(yearMatch[0], 10) : new Date().getFullYear();
      const firstLast = (d.creators?.[0]?.lastName || d.creators?.[0]?.name || 'Zotero').replace(
        /[^a-zA-Z0-9]/g,
        ''
      );

      refs.push({
        id: `ref-zot-${d.key || raw.key || idx}-${Date.now()}`,
        citeKey: `${firstLast}${year}`,
        title: d.title,
        authors: authors || 'Unknown Author',
        year,
        venue: d.publicationTitle || d.bookTitle || 'Zotero Library',
        doi: d.DOI || undefined,
        url: d.url || undefined,
        zoteroKey: d.key || raw.key,
        abstract: d.abstractNote || 'Imported from Zotero library.',
        linkedConceptIds: [],
        tags: (d.tags ?? []).map((t) => t.tag || '').filter(Boolean),
        readStatus: 'Unread',
      });
    } else if (raw.title) {
      const authors = (raw.author ?? [])
        .map((a) => [a.given, a.family].filter(Boolean).join(' '))
        .filter(Boolean)
        .join(', ');
      const year = raw.issued?.['date-parts']?.[0]?.[0] ?? new Date().getFullYear();
      const firstLast = (raw.author?.[0]?.family || 'Zotero').replace(/[^a-zA-Z0-9]/g, '');

      refs.push({
        id: `ref-zot-csl-${Date.now()}-${idx}`,
        citeKey: `${firstLast}${year}`,
        title: raw.title,
        authors: authors || 'Unknown Author',
        year,
        venue: raw['container-title'] || 'Zotero CSL-JSON',
        doi: raw.DOI || undefined,
        url: raw.URL || undefined,
        abstract: raw.abstract || 'Imported from Zotero CSL-JSON.',
        linkedConceptIds: [],
        tags: ['zotero'],
        readStatus: 'Unread',
      });
    }
  });

  return refs;
}

export function encodeUtf8Base64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeUtf8Base64(b64: string): string {
  const clean = b64.replace(/\s+/g, '');
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}
