import React, {useRef, useState} from 'react';
import {
  Check,
  CloudDownload,
  CloudUpload,
  Cpu,
  FolderOpen,
  Github,
  HardDrive,
  Moon,
  RefreshCw,
  RotateCcw,
  Sigma,
  Sun,
  Upload,
} from 'lucide-react';
import {
  APP_FONT_OPTIONS,
  THEME_OPTIONS,
  type AppFontId,
  type GitHubSyncConfig,
  type LatexEngineMode,
  type LocalLatexCompiler,
  type PaperPattern,
  type PaperSizeId,
  type RootWorkspaceStore,
  type ThemeVariantId,
  type WorkspaceData,
  type WorkspaceSettings,
  type ZoteroConfig,
} from '../../types/workspace';
import {PAPER_SIZES} from '../../utils/importParsers';
import {
  detectLocalLatexSupport,
  isElectronApp,
  pullWorkspaceFromGitHub,
  pushWorkspaceToGitHub,
  saveJsonToLocalDrive,
  testGitHubConnection,
} from '../../utils/remoteSync';

interface SettingsViewProps {
  data: WorkspaceData;
  rootStore: RootWorkspaceStore;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  onUpdateGitHubSync: (patch: Partial<GitHubSyncConfig>) => void;
  onUpdateZoteroConfig: (patch: Partial<ZoteroConfig>) => void;
  onImportStore: (imported: RootWorkspaceStore | WorkspaceData) => void;
  onResetWorkspace: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  data,
  rootStore,
  onUpdateSettings,
  onUpdateGitHubSync,
  onUpdateZoteroConfig,
  onImportStore,
  onResetWorkspace,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  const {settings, githubSync, zotero} = rootStore;
  const [driveStatus, setDriveStatus] = useState('');
  const [githubStatus, setGithubStatus] = useState('');
  const [githubBusy, setGithubBusy] = useState(false);
  const [latexDetectStatus, setLatexDetectStatus] = useState('');

  const dayThemes = THEME_OPTIONS.filter((t) => t.category === 'Day');
  const nightThemes = THEME_OPTIONS.filter((t) => t.category === 'Night');

  const handleSaveToDrive = async () => {
    const cleanStore: RootWorkspaceStore = {
      ...rootStore,
      githubSync: {...rootStore.githubSync, token: ''},
      zotero: {...rootStore.zotero, apiKey: ''},
    };
    const fileName = `learningcompass-workspace-${new Date().toISOString().slice(0, 10)}.json`;
    const res = await saveJsonToLocalDrive(JSON.stringify(cleanStore, null, 2), fileName);
    if (res.ok) {
      setDriveStatus(res.locationLabel);
    } else if (res.error) {
      setDriveStatus(`Error: ${res.error}`);
    }
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as RootWorkspaceStore | WorkspaceData;
        onImportStore(parsed);
        setDriveStatus(`Restored workspace from ${file.name}.`);
      } catch {
        setDriveStatus('Could not parse JSON archive.');
      }
    };
    reader.readAsText(file);
  };

  const handleSelectThemeVariant = (variant: ThemeVariantId) => {
    onUpdateSettings({
      themeVariant: variant,
      theme: variant.startsWith('night-') ? 'dark' : 'light',
    });
  };

  return (
    <div className="h-full overflow-y-auto bg-theme-surface">
      <div className="mx-auto max-w-3xl px-6 py-6 space-y-6">
        <header className="border-b border-slate-200 pb-4 dark:border-slate-800">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-slate-50">
            Workspace Settings
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Day & Night theme variants, Xournal++ paper defaults, local hard-drive backup, GitHub sync, and Zotero
          </p>
        </header>

        {/* 1. Day & Night Themes */}
        <section className="space-y-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Appearance: Day & Night Themes
          </h3>

          <div className="space-y-3">
            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Day &amp; Light Themes ({dayThemes.length})</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {dayThemes.map((t) => {
                  const active = settings.themeVariant === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectThemeVariant(t.id)}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50/60 font-semibold text-slate-900 dark:bg-blue-950/30 dark:text-white'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded border border-slate-300"
                          style={{backgroundColor: t.swatch}}
                        />
                        <span>{t.label}</span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-blue-600" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                <Moon className="h-3.5 w-3.5 text-blue-400" />
                <span>Night Category ({nightThemes.length})</span>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {nightThemes.map((t) => {
                  const active = settings.themeVariant === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSelectThemeVariant(t.id)}
                      className={`flex items-center justify-between rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-blue-500 bg-blue-50/50 font-semibold text-slate-900 dark:bg-blue-950/40 dark:text-white'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded border border-slate-600"
                          style={{backgroundColor: t.swatch}}
                        />
                        <span>{t.label}</span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 text-blue-500" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 dark:border-slate-800/80">
              <div className="mb-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                App Font Family
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {APP_FONT_OPTIONS.map((fontOpt) => {
                  const active = (settings.appFont ?? 'modern-sans') === fontOpt.id;
                  const parenIdx = fontOpt.label.indexOf(' (');
                  const titlePart =
                    parenIdx > -1 ? fontOpt.label.slice(0, parenIdx) : fontOpt.label;
                  const subPart =
                    parenIdx > -1 ? fontOpt.label.slice(parenIdx + 2, -1) : '';
                  return (
                    <button
                      key={fontOpt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onUpdateSettings({appFont: fontOpt.id as AppFontId})}
                      className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-left text-xs transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-50/60 font-semibold text-slate-900 dark:border-blue-500 dark:bg-blue-950/35 dark:text-white'
                          : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span
                          style={{fontFamily: fontOpt.stackPreview}}
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-slate-200 bg-white text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        >
                          {fontOpt.sample}
                        </span>
                        <span style={{fontFamily: fontOpt.stackPreview}} className="min-w-0 leading-tight">
                          <span className="block text-slate-900 dark:text-slate-100">{titlePart}</span>
                          {subPart && (
                            <span className="block text-[10px] font-normal text-slate-500 dark:text-slate-400">
                              {subPart}
                            </span>
                          )}
                        </span>
                      </span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="settings-font-size"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                Editor Font ({settings.editorFontSize}px)
              </label>
              <input
                id="settings-font-size"
                type="range"
                min={12}
                max={18}
                value={settings.editorFontSize}
                onChange={(e) =>
                  onUpdateSettings({editorFontSize: Number(e.target.value)})
                }
                className="w-28 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                Auto-Save Edits
              </span>
              <input
                type="checkbox"
                aria-label="Enable auto-save"
                checked={settings.autoSaveEnabled}
                onChange={(e) => onUpdateSettings({autoSaveEnabled: e.target.checked})}
                className="h-4 w-4 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="settings-paper-pattern"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                Default Paper Template
              </label>
              <select
                id="settings-paper-pattern"
                value={settings.defaultPaperPattern}
                onChange={(e) =>
                  onUpdateSettings({defaultPaperPattern: e.target.value as PaperPattern})
                }
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="dot">Dot grid</option>
                <option value="grid">Square grid</option>
                <option value="graph-mm">Engineering mm</option>
                <option value="ruled">Ruled</option>
                <option value="cornell">Cornell notes</option>
                <option value="canvas">Canvas paper</option>
                <option value="blank">Blank</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="settings-paper-size"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                Default Paper Size
              </label>
              <select
                id="settings-paper-size"
                value={settings.defaultPaperSize}
                onChange={(e) =>
                  onUpdateSettings({defaultPaperSize: e.target.value as PaperSizeId})
                }
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                {PAPER_SIZES.map((ps) => (
                  <option key={ps.id} value={ps.id}>
                    {ps.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* 1b. LaTeX & Markdown Rendering Engine */}
        <section className="space-y-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sigma className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                LaTeX & Markdown Rendering Engine
              </h3>
            </div>
            <span className="rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
              {settings.latexEngine === 'local-latex' ? 'Local LaTeX Engine' : 'Markdown + MathJax 3'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(
              [
                {
                  id: 'markdown-mathjax' as LatexEngineMode,
                  title: 'Markdown + MathJax 3 Renderer',
                  desc: 'Full GFM Markdown (tables, code blocks, task lists, quotes) with MathJax 3 SVG typesetting (AMS, physics, braket, cancel).',
                },
                {
                  id: 'local-latex' as LatexEngineMode,
                  title: 'Local LaTeX Engine',
                  desc: 'Compiles LaTeX documents, macros, tabular tables, and equations using local OS TeX (AppImage) or the built-in LaTeX compiler.',
                },
              ] as const
            ).map((opt) => {
              const active =
                opt.id === 'local-latex'
                  ? settings.latexEngine === 'local-latex'
                  : settings.latexEngine !== 'local-latex';
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onUpdateSettings({latexEngine: opt.id})}
                  className={`flex flex-col justify-between rounded-md border p-3 text-left transition-colors ${
                    active
                      ? 'border-blue-600 bg-blue-50/60 dark:border-blue-500 dark:bg-blue-950/35'
                      : 'border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {opt.title}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600 dark:text-blue-400" />}
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 sm:grid-cols-2 dark:border-slate-800/80">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="settings-latex-compiler"
                className="text-xs font-medium text-slate-900 dark:text-slate-100"
              >
                OS TeX Binary (Desktop AppImage)
              </label>
              <select
                id="settings-latex-compiler"
                value={settings.localLatexCompiler}
                onChange={(e) =>
                  onUpdateSettings({localLatexCompiler: e.target.value as LocalLatexCompiler})
                }
                className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="auto">Auto-detect</option>
                <option value="xelatex">xelatex</option>
                <option value="pdflatex">pdflatex</option>
                <option value="lualatex">lualatex</option>
                <option value="tectonic">tectonic</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-slate-900 dark:text-slate-100">
                MathJax 3 Strict Undefined-Macro Mode
              </span>
              <input
                type="checkbox"
                aria-label="Enable MathJax 3 strict mode"
                checked={settings.katexStrictMode}
                onChange={(e) => onUpdateSettings({katexStrictMode: e.target.checked})}
                className="h-4 w-4 accent-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="settings-latex-preamble"
                className="block text-[11px] font-medium text-slate-500 dark:text-slate-400"
              >
                Local LaTeX Preamble Packages
              </label>
              <input
                id="settings-latex-preamble"
                type="text"
                value={settings.localLatexPreamble}
                onChange={(e) => onUpdateSettings({localLatexPreamble: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={async () => {
                if (!isElectronApp()) {
                  setLatexDetectStatus(
                    'Running in browser mode: Built-in LaTeX Compiler active. Run the Linux AppImage to invoke OS pdflatex/xelatex/tectonic binaries.'
                  );
                  return;
                }
                const info = await detectLocalLatexSupport();
                setLatexDetectStatus(
                  info.available
                    ? `Detected local TeX engines: ${info.engines.join(', ')}${
                        info.converters.length ? ` (converters: ${info.converters.join(', ')})` : ''
                      }`
                    : 'No OS TeX binary (pdflatex, xelatex, lualatex, tectonic) found on PATH; built-in LaTeX compiler remains active.'
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Cpu className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>Detect Local TeX Engine</span>
            </button>
            {latexDetectStatus && (
              <span className="text-[11px] text-slate-600 dark:text-slate-300">
                {latexDetectStatus}
              </span>
            )}
          </div>
        </section>

        {/* 2. Where Data is Saved & Local Hard-Drive Backup */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <HardDrive className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              How Saving Works & Local Hard-Drive Export
            </h3>
          </div>

          <div className="rounded-md border border-slate-200/80 bg-theme-canvas p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
            {isElectronApp() ? (
              <p>
                <strong>Desktop AppImage Mode:</strong> Every edit auto-saves to your browser cache{' '}
                <em>and</em> writes directly to a local file on your hard drive inside your user config
                directory. Use <strong>Save Workspace to Drive</strong> below to choose any custom folder.
              </p>
            ) : (
              <p>
                <strong>Browser Local Mode:</strong> Edits auto-save instantly inside your browser’s
                local storage on this machine ({rootStore.projects.length} projects,{' '}
                {data.concepts.length} concepts in current project). Because browser storage can be
                cleared if you wipe site data, click <strong>Save Workspace to Drive</strong> to write
                a portable <code className="font-mono">.json</code> file directly to your hard drive, or
                connect GitHub below for versioned cloud backup.
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSaveToDrive}
              className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"
            >
              <FolderOpen className="h-3.5 w-3.5" />
              <span>Save Workspace to Drive (.json)</span>
            </button>

            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>Open Archive from Drive</span>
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
              <span>Reset demo projects</span>
            </button>
          </div>

          {driveStatus && (
            <p className="text-[11px] text-emerald-700 dark:text-emerald-400">{driveStatus}</p>
          )}
        </section>

        {/* 3. GitHub Repository Sync */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Github className="h-4 w-4 text-slate-800 dark:text-slate-200" />
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                GitHub Backup & Sync
              </h3>
            </div>
            {githubSync.lastSyncedAt && (
              <span className="font-mono text-[11px] text-slate-400">
                Last sync: {new Date(githubSync.lastSyncedAt).toLocaleString()}
              </span>
            )}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Commit all projects, maps, notebooks, derivations, and references directly to a GitHub
            repository via the GitHub Contents API. Your PAT is stored only in local browser storage
            and is stripped from the pushed archive.
          </p>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">
                Repository (owner/repo)
              </label>
              <input
                type="text"
                placeholder="username/learningcompass-notes"
                value={githubSync.repo}
                onChange={(e) => onUpdateGitHubSync({repo: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-500">Branch</label>
                <input
                  type="text"
                  placeholder="main"
                  value={githubSync.branch}
                  onChange={(e) => onUpdateGitHubSync({branch: e.target.value})}
                  className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-500">File Path</label>
                <input
                  type="text"
                  placeholder="learningcompass-workspace.json"
                  value={githubSync.filePath}
                  onChange={(e) => onUpdateGitHubSync({filePath: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-500">
                Personal Access Token (repo / Contents read+write scope)
              </label>
              <input
                type="password"
                placeholder="ghp_... or github_pat_..."
                value={githubSync.token}
                onChange={(e) => onUpdateGitHubSync({token: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={githubBusy}
              onClick={async () => {
                setGithubBusy(true);
                const res = await testGitHubConnection(githubSync);
                setGithubBusy(false);
                setGithubStatus(res.message);
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${githubBusy ? 'animate-spin' : ''}`} />
              <span>Test Connection</span>
            </button>

            <button
              type="button"
              disabled={githubBusy}
              onClick={async () => {
                setGithubBusy(true);
                const res = await pushWorkspaceToGitHub(rootStore, githubSync);
                setGithubBusy(false);
                setGithubStatus(res.message);
                if (res.ok) {
                  onUpdateGitHubSync({
                    lastSyncedAt: new Date().toISOString(),
                    lastCommitSha: res.commitSha,
                  });
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900"
            >
              <CloudUpload className="h-3.5 w-3.5" />
              <span>Push Backup to GitHub</span>
            </button>

            <button
              type="button"
              disabled={githubBusy}
              onClick={async () => {
                setGithubBusy(true);
                const res = await pullWorkspaceFromGitHub(githubSync);
                setGithubBusy(false);
                setGithubStatus(res.message);
                if (res.ok && res.data) {
                  onImportStore(res.data);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <CloudDownload className="h-3.5 w-3.5" />
              <span>Pull & Restore from GitHub</span>
            </button>
          </div>

          {githubStatus && (
            <div className="rounded border border-slate-200 bg-theme-canvas px-3 py-2 text-[11px] text-slate-700 dark:border-slate-800 dark:text-slate-300">
              {githubStatus}
            </div>
          )}
        </section>

        {/* 4. Zotero Library Defaults */}
        <section className="space-y-3 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            Zotero Reference Integration Defaults
          </h3>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500">Library Type</label>
              <select
                value={zotero.libraryType}
                onChange={(e) =>
                  onUpdateZoteroConfig({libraryType: e.target.value as 'users' | 'groups'})
                }
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="users">Personal User</option>
                <option value="groups">Group Library</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500">Library ID</label>
              <input
                type="text"
                placeholder="Numeric ID"
                value={zotero.libraryId}
                onChange={(e) => onUpdateZoteroConfig({libraryId: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500">API Key</label>
              <input
                type="password"
                placeholder="Optional if public"
                value={zotero.apiKey}
                onChange={(e) => onUpdateZoteroConfig({apiKey: e.target.value})}
                className="mt-1 w-full rounded border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-900"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
