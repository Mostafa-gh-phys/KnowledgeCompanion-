import React from 'react';
import {ChevronDown, Plus} from 'lucide-react';

interface EntitySwitcherItem {
  id: string;
  label: string;
}

interface EntitySwitcherProps {
  entityLabel: string;
  items: EntitySwitcherItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onCreateNew?: () => void;
  newButtonLabel?: string;
}

export const EntitySwitcher: React.FC<EntitySwitcherProps> = ({
  entityLabel,
  items,
  activeId,
  onSelect,
  onCreateNew,
  newButtonLabel = 'New',
}) => {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <div className="relative inline-flex items-center">
        <span className="mr-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
          {entityLabel} ({items.length}):
        </span>
        <div className="relative">
          <select
            aria-label={`Switch ${entityLabel.toLowerCase()}`}
            value={activeId}
            onChange={(e) => {
              if (e.target.value) onSelect(e.target.value);
            }}
            className="max-w-[260px] appearance-none rounded-md border border-slate-200 bg-white py-1 pl-2.5 pr-7 text-xs font-medium text-slate-800 shadow-2xs transition-colors hover:border-slate-300 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:border-slate-600"
          >
            {items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {onCreateNew && (
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          title={`Create new ${entityLabel.toLowerCase()}`}
        >
          <Plus className="h-3 w-3" />
          <span>{newButtonLabel}</span>
        </button>
      )}
    </div>
  );
};
