import React, {useRef, useState} from 'react';
import {
  BookPlus,
  Check,
  Copy,
  FileText,
  RefreshCw,
  Search,
  Upload,
  X,
} from 'lucide-react';
import type {
  ResearchReference,
  WorkspaceData,
  WorkspaceTabKind,
  ZoteroConfig,
} from '../../types/workspace';
import {buildBibtexEntry} from '../../utils/workspaceLogic';
import {
  parseBibtexEntries,
  parseRisEntries,
  parseZoteroApiItems,
  type ZoteroRawItem,
} from '../../utils/importParsers';
import {fetchZoteroLibraryItems} from '../../utils/remoteSync';

interface ReferencesViewProps {
  data: WorkspaceData;
  zotero: ZoteroConfig;
  selectedReferenceId?: string;
  onUpdateReference: (id: string, patch: Partial<ResearchReference>) => void;
  onAddReferences: (refs: ResearchReference[]) => void;
  onUpdateZoteroConfig: (patch: Partial<ZoteroConfig>) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const ReferencesView: React.FC<ReferencesViewProps> = ({
  data,
  zotero,
  selectedReferenceId,
  onUpdateReference,
  onAddReferences,
  onUpdateZoteroConfig,
  onOpenTab,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ResearchReference['readStatus']>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoteroModalOpen, setZoteroModalOpen] = useState(false);
  const [zoteroTab, setZoteroTab] = useState<'api' | 'file'>('api');
  const [zoteroStatus, setZoteroStatus] = useState<string>('');
  const [zoteroBusy, setZoteroBusy] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = data.references.filter((ref) => {
    const matchesStatus = statusFilter === 'All' || ref.readStatus === statusFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      ref.title.toLowerCase().includes(q) ||
      ref.authors.toLowerCase().includes(q) ||
      ref.citeKey.toLowerCase().includes(q) ||
      (ref.arxivId?.toLowerCase().includes(q) ?? false);
    return matchesStatus && matchesQuery;
  });

  const handleCopyBibtex = (ref: ResearchReference) => {
    const bib = buildBibtexEntry(ref);
    navigator.clipboard?.writeText(bib);
    setCopiedId(ref.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const handleZoteroApiSync = async () => {
    setZoteroBusy(true);
    setZoteroStatus('Connecting to api.zotero.org...');
    const res = await fetchZoteroLibraryItems(zotero);
    setZoteroBusy(false);
    if (!res.ok || !res.data) {
      setZoteroStatus(res.message);
      return;
    }
    const existingKeys = new Set(
      data.references.map((r) => r.zoteroKey || r.doi || r.title.toLowerCase())
    );
    const fresh = res.data.filter(
      (r) => !existingKeys.has(r.zoteroKey || r.doi || r.title.toLowerCase())
    );
    if (fresh.length > 0) {
      onAddReferences(fresh);
    }
    onUpdateZoteroConfig({lastSyncedAt: new Date().toISOString()});
    setZoteroStatus(`Synced ${res.data.length} item(s) from Zotero (${fresh.length} new added).`);
  };

  const handleImportTextPayload = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setZoteroStatus('Paste BibTeX, RIS, or Zotero JSON first.');
      return;
    }
    let parsed: ResearchReference[] = [];
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const json = JSON.parse(trimmed) as ZoteroRawItem[] | ZoteroRawItem;
        const arr = Array.isArray(json) ? json : [json];
        parsed = parseZoteroApiItems(arr);
      } catch {
        setZoteroStatus('Invalid JSON format.');
        return;
      }
    } else if (/^\s*@/m.test(trimmed)) {
      parsed = parseBibtexEntries(trimmed);
    } else if (/^TY\s*-/m.test(trimmed)) {
      parsed = parseRisEntries(trimmed);
    } else {
      setZoteroStatus('Unrecognized format. Paste @article{...} BibTeX, TY  - RIS, or Zotero JSON.');
      return;
    }

    if (parsed.length === 0) {
      setZoteroStatus('No valid references found in input.');
      return;
    }

    onAddReferences(parsed);
    setZoteroStatus(`Imported ${parsed.length} reference(s) into current project.`);
    setPasteText('');
  };

  return (
    <div className="h-full overflow-y-auto bg-theme-surface">
      <div className="mx-auto max-w-4xl px-6 py-6 space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Research References
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Zotero, arXiv & journal bibliography · {data.references.length} entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setZoteroStatus('');
                setZoteroModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50/70 px-2.5 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-100 whitespace-nowrap shrink-0 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
            >
              <BookPlus className="h-3.5 w-3.5" />
              <span>Zotero / BibTeX Import</span>
            </button>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by author, title, arXiv..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-52 rounded-md border border-slate-200 bg-slate-50/70 pl-8 pr-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:focus:bg-slate-950"
              />
            </div>

            <select
              aria-label="Filter by reading status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ResearchReference['readStatus'])
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="All">All statuses</option>
              <option value="Unread">Unread</option>
              <option value="Reading">Reading</option>
              <option value="Annotated">Annotated</option>
              <option value="Synthesized">Synthesized</option>
            </select>
          </div>
        </header>

        <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
          {filtered.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              No matching research references found.
            </div>
          ) : (
            filtered.map((ref) => {
              const linkedPdf = ref.pdfId
                ? data.pdfs.find((p) => p.id === ref.pdfId)
                : undefined;
              const isHighlighted = selectedReferenceId === ref.id;

              return (
                <article
                  key={ref.id}
                  className={`p-4 transition-colors ${
                    isHighlighted ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                          [{ref.citeKey}]
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{ref.year}</span>
                        <span aria-hidden="true">·</span>
                        <span>{ref.venue}</span>
                        {ref.zoteroKey && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-emerald-700 dark:text-emerald-400">
                              Zotero:{ref.zoteroKey}
                            </span>
                          </>
                        )}
                        {ref.arxivId && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">{ref.arxivId}</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {ref.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                        {ref.authors}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                        {ref.abstract}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <select
                        aria-label={`Reading status for ${ref.citeKey}`}
                        value={ref.readStatus}
                        onChange={(e) =>
                          onUpdateReference(ref.id, {
                            readStatus: e.target.value as ResearchReference['readStatus'],
                          })
                        }
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      >
                        <option value="Unread">Unread</option>
                        <option value="Reading">Reading</option>
                        <option value="Annotated">Annotated</option>
                        <option value="Synthesized">Synthesized</option>
                      </select>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopyBibtex(ref)}
                          className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                          {copiedId === ref.id ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>BibTeX</span>
                            </>
                          )}
                        </button>

                        {linkedPdf && (
                          <button
                            type="button"
                            onClick={() => onOpenTab('pdf', linkedPdf.id, linkedPdf.title)}
                            className="inline-flex items-center gap-1 rounded bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                          >
                            <FileText className="h-3 w-3" />
                            <span>Open PDF</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>

      {/* Zotero & BibTeX/RIS Import Modal */}
      {zoteroModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Import from Zotero or bibliography file"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
          onClick={() => setZoteroModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-lg border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-700 dark:bg-[#111622]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3 dark:border-slate-800">
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900 dark:text-slate-100">
                  Link Zotero & Import Sources
                </h3>
                <p className="text-[11px] text-slate-500">
                  Sync directly via Zotero Web API v3 or import .bib / .ris / CSL-JSON exports
                </p>
              </div>
              <button
                type="button"
                aria-label="Close Zotero modal"
                onClick={() => setZoteroModalOpen(false)}
                className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 flex rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setZoteroTab('api')}
                className={`flex-1 rounded py-1.5 text-xs font-medium ${
                  zoteroTab === 'api'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                Zotero Web API
              </button>
              <button
                type="button"
                onClick={() => setZoteroTab('file')}
                className={`flex-1 rounded py-1.5 text-xs font-medium ${
                  zoteroTab === 'file'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                BibTeX / RIS / Zotero JSON
              </button>
            </div>

            {zoteroTab === 'api' ? (
              <div className="mt-4 space-y-3 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-500">
                      Library Type
                    </label>
                    <select
                      value={zotero.libraryType}
                      onChange={(e) =>
                        onUpdateZoteroConfig({
                          libraryType: e.target.value as 'users' | 'groups',
                        })
                      }
                      className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    >
                      <option value="users">Personal User</option>
                      <option value="groups">Group Library</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-[11px] font-medium text-slate-500">
                      Zotero User / Group ID
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 4829104 (from zotero.org/settings/keys)"
                      value={zotero.libraryId}
                      onChange={(e) => onUpdateZoteroConfig({libraryId: e.target.value})}
                      className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-500">
                    Zotero API Key (optional for public libraries)
                  </label>
                  <input
                    type="password"
                    placeholder="Private library read key..."
                    value={zotero.apiKey}
                    onChange={(e) => onUpdateZoteroConfig({apiKey: e.target.value})}
                    className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>

                <button
                  type="button"
                  disabled={zoteroBusy}
                  onClick={handleZoteroApiSync}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-blue-600 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${zoteroBusy ? 'animate-spin' : ''}`} />
                  <span>Fetch Zotero Library Items</span>
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Paste exported bibliography text or load a `.bib`, `.ris`, or `.json` file:
                  </span>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded border border-slate-200 px-2 py-1 text-[11px] font-medium hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800"
                  >
                    <Upload className="h-3 w-3" />
                    <span>Upload file</span>
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".bib,.ris,.json,text/plain,application/json"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        handleImportTextPayload(String(reader.result || ''));
                      };
                      reader.readAsText(f);
                    }}
                  />
                </div>

                <textarea
                  rows={6}
                  placeholder="@article{Key2026, author={...}, title={...}, journal={...}, year={2026}}"
                  value={pasteText}
                  onChange={(e) => setPasteText(e.target.value)}
                  className="w-full rounded border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />

                <button
                  type="button"
                  onClick={() => handleImportTextPayload(pasteText)}
                  className="w-full rounded-md bg-slate-900 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900"
                >
                  Parse & Add References
                </button>
              </div>
            )}

            {zoteroStatus && (
              <div className="mt-3 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                {zoteroStatus}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
