import type {
  GitHubSyncConfig,
  ResearchReference,
  RootWorkspaceStore,
  ZoteroConfig,
} from '../types/workspace';
import {
  decodeUtf8Base64,
  encodeUtf8Base64,
  parseZoteroApiItems,
  type ZoteroRawItem,
} from './importParsers';

export interface SyncResult<T = void> {
  ok: boolean;
  message: string;
  data?: T;
  commitSha?: string;
}

interface GitHubRepoResponse {
  full_name?: string;
  default_branch?: string;
  message?: string;
}

interface GitHubContentResponse {
  sha?: string;
  content?: string;
  commit?: {sha?: string};
  message?: string;
}

function parseRepoSlug(raw: string): {owner: string; repo: string} | null {
  const cleaned = raw.trim().replace(/^https?:\/\/github\.com\//, '').replace(/\.git$/, '');
  const parts = cleaned.split('/').filter(Boolean);
  if (parts.length !== 2) return null;
  return {owner: parts[0], repo: parts[1]};
}

export async function testGitHubConnection(config: GitHubSyncConfig): Promise<SyncResult> {
  const slug = parseRepoSlug(config.repo);
  if (!slug) {
    return {ok: false, message: 'Repository must be in "owner/repo" format.'};
  }
  if (!config.token.trim()) {
    return {ok: false, message: 'Enter a GitHub Personal Access Token (PAT) with repo access.'};
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${slug.owner}/${slug.repo}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token.trim()}`,
      },
    });
    const body = (await res.json()) as GitHubRepoResponse;
    if (!res.ok) {
      return {ok: false, message: body.message || `GitHub HTTP ${res.status}`};
    }
    return {
      ok: true,
      message: `Connected to ${body.full_name} (default branch: ${body.default_branch}).`,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error reaching GitHub API.',
    };
  }
}

export async function pushWorkspaceToGitHub(
  store: RootWorkspaceStore,
  config: GitHubSyncConfig
): Promise<SyncResult> {
  const slug = parseRepoSlug(config.repo);
  if (!slug) {
    return {ok: false, message: 'Repository must be in "owner/repo" format.'};
  }
  if (!config.token.trim()) {
    return {ok: false, message: 'GitHub Personal Access Token is required.'};
  }

  const branch = config.branch.trim() || 'main';
  const filePath = config.filePath.trim().replace(/^\/+/, '') || 'learningcompass-workspace.json';
  const apiUrl = `https://api.github.com/repos/${slug.owner}/${slug.repo}/contents/${filePath}`;

  try {
    // 1. Check if file exists to get current SHA
    let existingSha: string | undefined;
    const headRes = await fetch(`${apiUrl}?ref=${encodeURIComponent(branch)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token.trim()}`,
      },
    });
    if (headRes.ok) {
      const existing = (await headRes.json()) as GitHubContentResponse;
      existingSha = existing.sha;
    }

    // Strip PAT token before committing to remote repository!
    const sanitizedStore: RootWorkspaceStore = {
      ...store,
      githubSync: {
        ...store.githubSync,
        token: '',
      },
      zotero: {
        ...store.zotero,
        apiKey: '',
      },
    };

    const jsonString = JSON.stringify(sanitizedStore, null, 2);
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${config.token.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: `LearningCompass sync (${store.projects.length} projects) · ${new Date().toISOString()}`,
        content: encodeUtf8Base64(jsonString),
        branch,
        ...(existingSha ? {sha: existingSha} : {}),
      }),
    });

    const putBody = (await putRes.json()) as GitHubContentResponse;
    if (!putRes.ok) {
      return {ok: false, message: putBody.message || `Push failed (HTTP ${putRes.status}).`};
    }

    return {
      ok: true,
      message: `Committed workspace to ${slug.owner}/${slug.repo}@${branch}:${filePath}.`,
      commitSha: putBody.commit?.sha,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error pushing to GitHub.',
    };
  }
}

export async function pullWorkspaceFromGitHub(
  config: GitHubSyncConfig
): Promise<SyncResult<RootWorkspaceStore>> {
  const slug = parseRepoSlug(config.repo);
  if (!slug) {
    return {ok: false, message: 'Repository must be in "owner/repo" format.'};
  }

  const branch = config.branch.trim() || 'main';
  const filePath = config.filePath.trim().replace(/^\/+/, '') || 'learningcompass-workspace.json';
  const apiUrl = `https://api.github.com/repos/${slug.owner}/${slug.repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
  };
  if (config.token.trim()) {
    headers.Authorization = `Bearer ${config.token.trim()}`;
  }

  try {
    const res = await fetch(apiUrl, {headers});
    const body = (await res.json()) as GitHubContentResponse;
    if (!res.ok || !body.content) {
      return {ok: false, message: body.message || `Pull failed (HTTP ${res.status}).`};
    }

    const decoded = decodeUtf8Base64(body.content);
    const parsed = JSON.parse(decoded) as RootWorkspaceStore;
    if (!parsed || !Array.isArray(parsed.projects) || parsed.projects.length === 0) {
      return {ok: false, message: 'Remote JSON is not a valid LearningCompass workspace archive.'};
    }

    return {
      ok: true,
      message: `Pulled ${parsed.projects.length} project(s) from GitHub.`,
      data: parsed,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Failed to pull or parse workspace from GitHub.',
    };
  }
}

export async function fetchZoteroLibraryItems(
  config: ZoteroConfig
): Promise<SyncResult<ResearchReference[]>> {
  const libId = config.libraryId.trim();
  if (!libId) {
    return {ok: false, message: 'Enter your numeric Zotero User ID or Group ID.'};
  }

  const endpoint = `https://api.zotero.org/${config.libraryType}/${encodeURIComponent(libId)}/items/top?format=json&limit=50`;
  const headers: Record<string, string> = {
    'Zotero-API-Version': '3',
  };
  if (config.apiKey.trim()) {
    headers['Zotero-API-Key'] = config.apiKey.trim();
  }

  try {
    const res = await fetch(endpoint, {headers});
    if (!res.ok) {
      const txt = await res.text();
      return {
        ok: false,
        message: `Zotero API HTTP ${res.status}: ${txt.slice(0, 120) || 'Check Library ID and API key.'}`,
      };
    }
    const items = (await res.json()) as ZoteroRawItem[];
    const parsed = parseZoteroApiItems(items);
    return {
      ok: true,
      message: `Fetched ${parsed.length} reference(s) from Zotero.`,
      data: parsed,
    };
  } catch (err) {
    return {
      ok: false,
      message: err instanceof Error ? err.message : 'Network error reaching Zotero API.',
    };
  }
}

export interface LocalLatexDetection {
  available: boolean;
  engines: string[];
  converters: string[];
}

export interface LocalLatexCompileResult {
  ok: boolean;
  engineUsed: string | null;
  error?: string;
  pdfDataUrl?: string;
  svgPages: string[];
  pngDataUrls: string[];
  log: string;
}

interface ElectronDiskBridge {
  isElectron?: boolean;
  getStorageInfo?: () => Promise<{userDataPath: string; workspaceFilePath: string}>;
  saveWorkspaceToDisk?: (json: string) => Promise<{ok: boolean; path?: string; error?: string}>;
  saveWorkspaceAsDialog?: (json: string) => Promise<{ok: boolean; path?: string; canceled?: boolean}>;
  detectLocalLatex?: () => Promise<LocalLatexDetection>;
  compileLocalLatex?: (payload: {
    code: string;
    compiler?: string;
    preamble?: string;
    isMathOnly?: boolean;
  }) => Promise<LocalLatexCompileResult>;
}

declare global {
  interface Window {
    axiomElectron?: ElectronDiskBridge;
    showSaveFilePicker?: (options?: {
      suggestedName?: string;
      types?: Array<{description?: string; accept: Record<string, string[]>}>;
    }) => Promise<{
      name: string;
      createWritable: () => Promise<{
        write: (data: string) => Promise<void>;
        close: () => Promise<void>;
      }>;
    }>;
  }
}

export function isElectronApp(): boolean {
  return Boolean(typeof window !== 'undefined' && window.axiomElectron?.isElectron);
}

export async function detectLocalLatexSupport(): Promise<LocalLatexDetection> {
  if (typeof window !== 'undefined' && window.axiomElectron?.detectLocalLatex) {
    return window.axiomElectron.detectLocalLatex();
  }
  return {available: false, engines: [], converters: []};
}

export async function compileWithLocalLatex(payload: {
  code: string;
  compiler?: string;
  preamble?: string;
  isMathOnly?: boolean;
}): Promise<LocalLatexCompileResult> {
  if (typeof window !== 'undefined' && window.axiomElectron?.compileLocalLatex) {
    return window.axiomElectron.compileLocalLatex(payload);
  }
  return {
    ok: false,
    engineUsed: null,
    error: 'Native OS TeX compiler is only available inside the desktop AppImage.',
    svgPages: [],
    pngDataUrls: [],
    log: '',
  };
}

export async function saveJsonToLocalDrive(
  jsonString: string,
  suggestedFileName: string
): Promise<{ok: boolean; locationLabel: string; error?: string}> {
  // 1. Electron AppImage native save dialog
  if (typeof window !== 'undefined' && window.axiomElectron?.saveWorkspaceAsDialog) {
    const res = await window.axiomElectron.saveWorkspaceAsDialog(jsonString);
    if (res.canceled) return {ok: false, locationLabel: 'Canceled'};
    if (res.ok && res.path) {
      return {ok: true, locationLabel: res.path};
    }
    return {ok: false, locationLabel: '', error: 'Could not write file on disk.'};
  }

  // 2. Modern Browser File System Access API (Chrome / Edge / Brave)
  if (typeof window !== 'undefined' && typeof window.showSaveFilePicker === 'function') {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName: suggestedFileName,
        types: [
          {
            description: 'LearningCompass Workspace JSON',
            accept: {'application/json': ['.json']},
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(jsonString);
      await writable.close();
      return {ok: true, locationLabel: `Saved to hard drive: ${handle.name}`};
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return {ok: false, locationLabel: 'Canceled'};
      }
      // Fall through to standard download if picker blocked in iframe
    }
  }

  // 3. Standard browser download to Downloads folder
  const blob = new Blob([jsonString], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedFileName;
  a.click();
  URL.revokeObjectURL(url);
  return {ok: true, locationLabel: `Downloaded to browser Downloads/${suggestedFileName}`};
}
