import React, {useState} from 'react';
import {Check, Copy, FileText, Search} from 'lucide-react';
import type {ResearchReference, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';
import {buildBibtexEntry} from '../../utils/workspaceLogic';

interface ReferencesViewProps {
  data: WorkspaceData;
  selectedReferenceId?: string;
  onUpdateReference: (id: string, patch: Partial<ResearchReference>) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const ReferencesView: React.FC<ReferencesViewProps> = ({
  data,
  selectedReferenceId,
  onUpdateReference,
  onOpenTab,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ResearchReference['readStatus']>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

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

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0b0e14]">
      <div className="mx-auto max-w-4xl px-6 py-6 space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Research References
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              arXiv & journal bibliography · {data.references.length} entries
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by author, title, arXiv..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-56 rounded-md border border-slate-200 bg-slate-50/70 pl-8 pr-2.5 py-1.5 text-xs focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <select
              aria-label="Filter by reading status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'All' | ResearchReference['readStatus'])
              }
              className="rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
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
                        className="rounded border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-900"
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
    </div>
  );
};
