import React, {useMemo, useState} from 'react';
import {CheckCircle2, Eye, RotateCcw} from 'lucide-react';
import type {Concept, InspectorTarget, ReviewQuestion, WorkspaceData} from '../../types/workspace';
import {scheduleReviewCard, type ReviewRating} from '../../utils/workspaceLogic';
import {MarkdownMathView} from '../MathRenderer';

interface ReviewViewProps {
  data: WorkspaceData;
  onUpdateConcept: (id: string, patch: Partial<Concept>) => void;
  onSelectInspector: (target: InspectorTarget) => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  data,
  onUpdateConcept,
  onSelectInspector,
}) => {
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewedInSession, setReviewedInSession] = useState(0);

  const cards = useMemo(() => {
    const list: Array<{concept: Concept; question: ReviewQuestion}> = [];
    data.concepts.forEach((c) => {
      c.reviewQuestions.forEach((q) => {
        list.push({concept: c, question: q});
      });
    });
    return list;
  }, [data.concepts]);

  const activeItem = cards[cardIndex % Math.max(1, cards.length)];

  const handleRate = (rating: ReviewRating) => {
    if (!activeItem) return;
    const updatedQ = scheduleReviewCard(activeItem.question, rating);
    onUpdateConcept(activeItem.concept.id, {
      reviewQuestions: activeItem.concept.reviewQuestions.map((rq) =>
        rq.id === activeItem.question.id ? updatedQ : rq
      ),
    });
    setReviewedInSession((n) => n + 1);
    setRevealed(false);
    setCardIndex((idx) => (idx + 1) % cards.length);
  };

  if (cards.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-white p-6 dark:bg-[#0b0e14]">
        <div className="max-w-md text-center space-y-2">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-slate-100">
            No review questions yet
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Add active recall questions to any Concept in the right inspector panel to populate your spaced-repetition queue.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-slate-50/50 dark:bg-[#0b0e14]">
      <div className="mx-auto max-w-2xl px-6 py-8 space-y-6">
        <header className="flex items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
              Spaced-Repetition Review
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono tabular-nums">{cards.length}</span> active cards
              <span className="mx-2">·</span>
              <span className="font-mono tabular-nums">{reviewedInSession}</span> reviewed this session
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCardIndex(0);
              setRevealed(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart deck</span>
          </button>
        </header>

        {/* Active Recall Card */}
        {activeItem && (
          <div
            data-testid="review-card"
            className="rounded-lg border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-[#111622]"
          >
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <button
                type="button"
                onClick={() =>
                  onSelectInspector({kind: 'concept', id: activeItem.concept.id})
                }
                className="font-medium text-blue-600 hover:underline dark:text-blue-400"
              >
                {activeItem.concept.title} · {activeItem.concept.domain}
              </button>
              <span className="font-mono tabular-nums">
                Card {(cardIndex % cards.length) + 1} / {cards.length} · Interval {activeItem.question.intervalDays}d
              </span>
            </div>

            <div className="mt-5">
              <div className="text-[11px] font-medium text-slate-400">Prompt</div>
              <div className="mt-1.5 text-base font-medium text-slate-900 dark:text-slate-100">
                <MarkdownMathView content={activeItem.question.question} fontSize={15} />
              </div>
            </div>

            {revealed ? (
              <div className="mt-6 border-t border-slate-200 pt-5 dark:border-slate-800">
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Reference Answer</span>
                </div>
                <div className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                  <MarkdownMathView content={activeItem.question.answer} fontSize={14} />
                </div>

                <div className="mt-6 grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => handleRate('again')}
                    className="rounded-md border border-rose-200 bg-rose-50/70 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    Again (1d)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('hard')}
                    className="rounded-md border border-amber-200 bg-amber-50/70 py-2 text-xs font-semibold text-amber-700 hover:bg-amber-100 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300"
                  >
                    Hard
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('good')}
                    className="rounded-md border border-blue-200 bg-blue-50/70 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-300"
                  >
                    Good
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRate('easy')}
                    className="rounded-md border border-emerald-200 bg-emerald-50/70 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
                  >
                    Easy
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-8">
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 py-2.5 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Reveal Answer</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
