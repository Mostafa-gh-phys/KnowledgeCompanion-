import React, {useEffect, useState} from 'react';
import {
  BookmarkPlus,
  ChevronLeft,
  ChevronRight,
  MessageSquarePlus,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {PdfDocument, WorkspaceData, WorkspaceTabKind} from '../../types/workspace';
import {KatexMath} from '../MathRenderer';
import {EntitySwitcher} from '../EntitySwitcher';

interface PdfLibraryViewProps {
  pdf: PdfDocument;
  data: WorkspaceData;
  requestedPage?: number | null;
  onUpdatePdf: (id: string, patch: Partial<PdfDocument>) => void;
  onOpenTab: (kind: WorkspaceTabKind, entityId: string, title: string) => void;
}

export const PdfLibraryView: React.FC<PdfLibraryViewProps> = ({
  pdf,
  data,
  requestedPage,
  onUpdatePdf,
  onOpenTab,
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [annotatingPara, setAnnotatingPara] = useState<string | null>(null);
  const [commentDraft, setCommentDraft] = useState('');

  useEffect(() => {
    if (requestedPage && requestedPage >= 1 && requestedPage <= pdf.pageCount) {
      setCurrentPage(requestedPage);
    }
  }, [requestedPage, pdf.pageCount]);

  useEffect(() => {
    setCurrentPage(1);
    setAnnotatingPara(null);
  }, [pdf.id]);

  const pageData = pdf.pages.find((p) => p.pageNumber === currentPage) ?? pdf.pages[0];
  const pageAnnotations = pdf.annotations.filter((a) => a.pageNumber === currentPage);
  const isBookmarked = pdf.bookmarks.some((b) => b.pageNumber === currentPage);

  return (
    <div className="flex h-full flex-col bg-slate-100/80 dark:bg-[#090c12]">
      {/* Reader Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-[#0e121a]">
        <div className="flex flex-wrap items-center gap-3 min-w-0">
          <EntitySwitcher
            entityLabel="PDF"
            items={data.pdfs.map((p) => ({id: p.id, label: p.title}))}
            activeId={pdf.id}
            onSelect={(id) => {
              const chosen = data.pdfs.find((p) => p.id === id);
              if (chosen) onOpenTab('pdf', chosen.id, chosen.title);
            }}
          />
          <div className="min-w-0">
            <h2 className="font-display truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {pdf.title}
            </h2>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
              {pdf.authors} · {pdf.venue} · {pdf.year}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!pdf.uploadedDataUrl && (
            <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 dark:border-slate-700 dark:bg-slate-900">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 dark:text-slate-300"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 font-mono text-xs tabular-nums text-slate-700 dark:text-slate-200">
                {currentPage} / {pdf.pageCount}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage >= pdf.pageCount}
                onClick={() => setCurrentPage((p) => Math.min(pdf.pageCount, p + 1))}
                className="p-1 text-slate-600 hover:text-slate-900 disabled:opacity-35 dark:text-slate-300"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-1 rounded-md border border-slate-200 bg-white px-1 py-0.5 dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              aria-label="Zoom out PDF"
              onClick={() => setZoomPercent((z) => Math.max(80, z - 10))}
              className="p-1 text-slate-600 hover:text-slate-900 dark:text-slate-300"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
              {zoomPercent}%
            </span>
            <button
              type="button"
              aria-label="Zoom in PDF"
              onClick={() => setZoomPercent((z) => Math.min(130, z + 10))}
              className="p-1 text-slate-600 hover:text-slate-900 dark:text-slate-300"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (isBookmarked) {
                onUpdatePdf(pdf.id, {
                  bookmarks: pdf.bookmarks.filter((b) => b.pageNumber !== currentPage),
                });
              } else {
                onUpdatePdf(pdf.id, {
                  bookmarks: [
                    ...pdf.bookmarks,
                    {
                      id: `bm-${Date.now()}`,
                      pageNumber: currentPage,
                      label: pageData?.heading ?? `Page ${currentPage}`,
                    },
                  ],
                });
              }
            }}
            className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
              isBookmarked
                ? 'border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <BookmarkPlus className="h-3.5 w-3.5" />
            <span>{isBookmarked ? 'Bookmarked' : 'Bookmark'}</span>
          </button>
        </div>
      </div>

      {/* Document Viewport */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-6">
        {pdf.uploadedDataUrl ? (
          <iframe
            title={pdf.title}
            src={pdf.uploadedDataUrl}
            className="mx-auto h-[780px] w-full max-w-4xl rounded-md border border-slate-200 bg-white dark:border-slate-800"
          />
        ) : (
          <div
            className="mx-auto max-w-[740px] rounded-sm border border-slate-200/90 bg-white px-5 py-6 sm:px-10 sm:py-10 shadow-sm transition-transform origin-top dark:border-slate-800 dark:bg-[#111622]"
            style={{transform: `scale(${zoomPercent / 100})`}}
          >
            {/* Paper header on page 1 */}
            {currentPage === 1 && (
              <div className="border-b border-slate-200 pb-6 mb-6 dark:border-slate-800">
                <div className="font-mono text-[11px] text-slate-400">
                  {pdf.venue} · {pdf.year} {pdf.doi ? `· DOI: ${pdf.doi}` : ''}
                </div>
                <h1 className="font-serif-academic mt-2 text-2xl font-bold leading-snug text-slate-900 dark:text-slate-50">
                  {pdf.title.replace(/\.pdf$/i, '')} — {pdf.authors}
                </h1>
                <p className="font-serif-academic mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-800 dark:text-slate-100">Abstract. </span>
                  {pdf.abstract}
                </p>
              </div>
            )}

            {pageData && (
              <div className="space-y-4">
                {pageData.heading && (
                  <h3 className="font-serif-academic text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {pageData.heading}
                  </h3>
                )}

                {pageData.paragraphs.map((para, pIdx) => {
                  const hasHighlight = pageAnnotations.some(
                    (a) => a.quote && para.includes(a.quote.slice(0, 24))
                  );
                  return (
                    <div key={pIdx} className="group relative">
                      <p
                        className={`font-serif-academic text-[15px] leading-7 text-slate-800 dark:text-slate-200 ${
                          hasHighlight
                            ? 'bg-amber-100/70 px-2 py-1 rounded dark:bg-amber-900/30'
                            : ''
                        }`}
                      >
                        {para}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setAnnotatingPara(para);
                          setCommentDraft('');
                        }}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 opacity-0 transition-opacity group-hover:opacity-100 hover:text-blue-600 dark:hover:text-blue-400"
                      >
                        <MessageSquarePlus className="h-3 w-3" />
                        <span>Annotate excerpt</span>
                      </button>

                      {annotatingPara === para && (
                        <div className="mt-2 rounded-md border border-blue-200 bg-blue-50/50 p-3 dark:border-blue-900 dark:bg-blue-950/30">
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            New annotation on Page {currentPage}
                          </div>
                          <input
                            type="text"
                            autoFocus
                            placeholder="Write scholarly note..."
                            value={commentDraft}
                            onChange={(e) => setCommentDraft(e.target.value)}
                            className="mt-1.5 w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                          />
                          <div className="mt-2 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setAnnotatingPara(null)}
                              className="rounded px-2.5 py-1 text-xs text-slate-600 hover:bg-slate-200/60 dark:text-slate-300"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={!commentDraft.trim()}
                              onClick={() => {
                                onUpdatePdf(pdf.id, {
                                  annotations: [
                                    ...pdf.annotations,
                                    {
                                      id: `ann-${Date.now()}`,
                                      pageNumber: currentPage,
                                      quote: para.slice(0, 110),
                                      comment: commentDraft.trim(),
                                      color: 'amber',
                                      createdAt: new Date().toISOString(),
                                    },
                                  ],
                                });
                                setAnnotatingPara(null);
                                setCommentDraft('');
                              }}
                              className="rounded bg-blue-600 px-3 py-1 text-xs font-medium text-white disabled:opacity-40 hover:bg-blue-700"
                            >
                              Save annotation
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {pageData.equations?.map((eqLatex, idx) => (
                  <div
                    key={idx}
                    className="my-4 rounded border border-slate-200/70 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <KatexMath latex={eqLatex} displayMode />
                  </div>
                ))}

                {pageData.figureCaption && (
                  <div className="my-4 rounded border border-slate-200 bg-slate-50/50 p-4 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
                    <svg viewBox="0 0 420 110" className="mb-2 h-24 w-full">
                      <path
                        d="M 40 75 Q 150 15, 210 55 T 380 40"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="text-blue-600 dark:text-blue-400"
                      />
                      <path
                        d="M 40 75 Q 160 105, 260 65 T 380 85"
                        fill="none"
                        stroke="currentColor"
                        strokeDasharray="4 3"
                        strokeWidth="1.2"
                        className="text-slate-400"
                      />
                      <circle cx="40" cy="75" r="4" className="fill-slate-800 dark:fill-slate-200" />
                      <circle cx="380" cy="40" r="4" className="fill-blue-600 dark:fill-blue-400" />
                    </svg>
                    <p className="font-serif-academic">{pageData.figureCaption}</p>
                  </div>
                )}
              </div>
            )}

            <div className="mt-8 border-t border-slate-100 pt-4 text-center font-mono text-[11px] text-slate-400 dark:border-slate-800">
              Page {currentPage} of {pdf.pageCount}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
