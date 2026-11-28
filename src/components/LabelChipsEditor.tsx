import React, {useState} from 'react';
import {Edit3, Plus, Tag, X} from 'lucide-react';

interface LabelChipsEditorProps {
  labels: string[];
  onChange: (nextLabels: string[]) => void;
  placeholder?: string;
  compact?: boolean;
  prefixLabel?: string;
}

export const LabelChipsEditor: React.FC<LabelChipsEditorProps> = ({
  labels,
  onChange,
  placeholder = 'Add label...',
  compact = false,
  prefixLabel,
}) => {
  const [draft, setDraft] = useState('');
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');

  const addLabel = () => {
    const clean = draft.trim();
    if (!clean) return;
    if (!labels.some((l) => l.toLowerCase() === clean.toLowerCase())) {
      onChange([...labels, clean]);
    }
    setDraft('');
  };

  const commitEdit = (idx: number) => {
    const clean = editValue.trim();
    if (!clean) {
      onChange(labels.filter((_, i) => i !== idx));
    } else {
      onChange(labels.map((l, i) => (i === idx ? clean : l)));
    }
    setEditingIdx(null);
    setEditValue('');
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {prefixLabel && (
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          <Tag className="h-3 w-3" />
          <span>{prefixLabel}</span>
        </span>
      )}

      {labels.map((lbl, idx) =>
        editingIdx === idx ? (
          <input
            key={`${lbl}-${idx}`}
            type="text"
            autoFocus
            aria-label={`Edit label ${lbl}`}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={() => commitEdit(idx)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitEdit(idx);
              } else if (e.key === 'Escape') {
                setEditingIdx(null);
              }
            }}
            className="w-28 rounded border border-blue-500 bg-white px-2 py-0.5 text-[11px] text-slate-900 focus:outline-none dark:bg-slate-900 dark:text-slate-100"
          />
        ) : (
          <span
            key={`${lbl}-${idx}`}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
          >
            <button
              type="button"
              onClick={() => {
                setEditingIdx(idx);
                setEditValue(lbl);
              }}
              title="Click to rename label"
              className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <span>{lbl}</span>
              <Edit3 className="h-2.5 w-2.5 opacity-55" />
            </button>
            <button
              type="button"
              aria-label={`Remove label ${lbl}`}
              onClick={() => onChange(labels.filter((_, i) => i !== idx))}
              className="ml-0.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </span>
        )
      )}

      <form
        className="inline-flex items-center gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          addLabel();
        }}
      >
        <input
          type="text"
          aria-label={placeholder}
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          className={`${
            compact ? 'w-24' : 'w-28'
          } rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500`}
        />
        <button
          type="submit"
          aria-label="Add label"
          disabled={!draft.trim()}
          className="inline-flex items-center gap-0.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Plus className="h-3 w-3" />
          <span>Add</span>
        </button>
      </form>
    </div>
  );
};
