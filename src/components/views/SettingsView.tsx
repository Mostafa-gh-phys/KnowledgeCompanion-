import React, {useRef} from 'react';
import {Download, RotateCcw, Upload} from 'lucide-react';
import type {PaperPattern, WorkspaceData, WorkspaceSettings} from '../../types/workspace';

interface SettingsViewProps {
  data: WorkspaceData;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onImportWorkspace: (imported: WorkspaceData) => void;
  onResetWorkspace: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  data,
  onUpdateSettings,
  onImportWorkspace,
  onResetWorkspace,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const {settings} = data;

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `axiomlab-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as WorkspaceData;
        if (parsed && Array.isArray(parsed.concepts) && Array.isArray(parsed.equations)) {
          onImportWorkspace(parsed);
        }
      } catch {
        // Ignore malformed JSON silently
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="h-full overflow-y-auto bg-white dark:bg-[#0b0e14]">
      <div className="mx-auto max-w-2xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            Workspace Settings
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Appearance, typesetting, notebook defaults, and local archive management
          </p>
        </header>

        {/* Theme & Display */}
        <section className="space-y-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Appearance & Typography
          </h3>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Color Theme
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Switch between clinical daylight and low-glare dark mode
              </div>
            </div>
            <div className="flex rounded-md bg-slate-100 p-0.5 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => onUpdateSettings({theme: 'light'})}
                className={`rounded px-3 py-1 text-xs font-medium ${
                  settings.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                Light
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({theme: 'dark'})}
                className={`rounded px-3 py-1 text-xs font-medium ${
                  settings.theme === 'dark'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                    : 'text-slate-500'
                }`}
              >
                Dark
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
            <div>
              <label
                htmlFor="settings-font-size"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                Editor Font Size ({settings.editorFontSize}px)
              </label>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Applies to typed notebooks and LaTeX source editors
              </div>
            </div>
            <input
              id="settings-font-size"
              type="range"
              min={12}
              max={18}
              value={settings.editorFontSize}
              onChange={(e) =>
                onUpdateSettings({editorFontSize: Number(e.target.value)})
              }
              className="w-32 accent-blue-600"
            />
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
            <div>
              <label
                htmlFor="settings-paper-pattern"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                Default Handwritten Paper
              </label>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Background ruling for newly created handwritten notebooks
              </div>
            </div>
            <select
              id="settings-paper-pattern"
              value={settings.defaultPaperPattern}
              onChange={(e) =>
                onUpdateSettings({defaultPaperPattern: e.target.value as PaperPattern})
              }
              className="rounded border border-slate-200 bg-white px-2.5 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
            >
              <option value="dot">Dot grid</option>
              <option value="grid">Square grid</option>
              <option value="ruled">Ruled</option>
              <option value="blank">Blank</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-4 border-t border-slate-100 pt-3 dark:border-slate-800/80">
            <div>
              <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Auto-Save to Local Storage
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Persist edits automatically across browser reloads
              </div>
            </div>
            <input
              type="checkbox"
              aria-label="Enable auto-save"
              checked={settings.autoSaveEnabled}
              onChange={(e) => onUpdateSettings({autoSaveEnabled: e.target.checked})}
              className="h-4 w-4 accent-blue-600"
            />
          </div>
        </section>

        {/* Data Management */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Knowledge Archive & Backup
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export JSON archive</span>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Import JSON archive</span>
            </button>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleImportFile(f);
              }}
            />

            <button
              type="button"
              onClick={onResetWorkspace}
              className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50/70 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset demo workspace</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
