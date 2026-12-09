const {app, BrowserWindow, dialog, ipcMain, shell} = require('electron');
const {execFile} = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

function findExecutable(cmd) {
  const pathEntries = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const extraDirs = [
    '/usr/bin',
    '/usr/local/bin',
    '/bin',
    '/usr/texbin',
    '/Library/TeX/texbin',
  ];
  try {
    const texliveBase = '/usr/local/texlive';
    if (fs.existsSync(texliveBase)) {
      for (const year of fs.readdirSync(texliveBase)) {
        const binDir = path.join(texliveBase, year, 'bin');
        if (fs.existsSync(binDir)) {
          for (const arch of fs.readdirSync(binDir)) {
            extraDirs.push(path.join(binDir, arch));
          }
        }
      }
    }
  } catch {
    // Ignore permission errors probing texlive directories
  }
  const searchDirs = [...new Set([...pathEntries, ...extraDirs])];
  for (const dir of searchDirs) {
    const full = path.join(dir, cmd);
    try {
      fs.accessSync(full, fs.constants.X_OK);
      return full;
    } catch {
      // continue
    }
  }
  return null;
}

function execFileAsync(bin, args, cwd, timeout = 15000) {
  return new Promise((resolve) => {
    execFile(bin, args, {cwd, timeout, maxBuffer: 8 * 1024 * 1024}, (error, stdout, stderr) => {
      resolve({
        code: error ? (typeof error.code === 'number' ? error.code : 1) : 0,
        stdout: String(stdout || ''),
        stderr: String(stderr || ''),
      });
    });
  });
}

function resolveIconPath() {
  const candidates = [
    path.join(__dirname, '../build/icon.png'),
    path.join(__dirname, 'icon.png'),
  ];
  return candidates.find((p) => fs.existsSync(p));
}

function getWorkspaceFilePath() {
  return path.join(app.getPath('userData'), 'learningcompass-workspace.json');
}

function getLegacyWorkspaceFilePath() {
  return path.join(app.getPath('userData'), 'axiomlab-workspace.json');
}

function registerStorageIpcHandlers() {
  ipcMain.handle('axiomlab:get-storage-info', async () => ({
    userDataPath: app.getPath('userData'),
    workspaceFilePath: getWorkspaceFilePath(),
  }));

  ipcMain.handle('axiomlab:save-workspace', async (_event, json) => {
    try {
      const target = getWorkspaceFilePath();
      fs.mkdirSync(path.dirname(target), {recursive: true});
      fs.writeFileSync(target, String(json), 'utf8');
      return {ok: true, path: target};
    } catch (err) {
      return {ok: false, error: err && err.message ? err.message : 'Write failed'};
    }
  });

  ipcMain.handle('axiomlab:load-workspace', async () => {
    try {
      const target = getWorkspaceFilePath();
      const source = fs.existsSync(target) ? target : getLegacyWorkspaceFilePath();
      if (!fs.existsSync(source)) return {ok: false};
      const raw = fs.readFileSync(source, 'utf8');
      return {ok: true, data: raw, path: target};
    } catch {
      return {ok: false};
    }
  });

  ipcMain.handle('axiomlab:save-as-dialog', async (_event, json) => {
    const result = await dialog.showSaveDialog({
      title: 'Save LearningCompass Workspace Backup',
      defaultPath: path.join(app.getPath('documents'), 'learningcompass-workspace.json'),
      filters: [{name: 'LearningCompass JSON Archive', extensions: ['json']}],
    });
    if (result.canceled || !result.filePath) {
      return {ok: false, canceled: true};
    }
    fs.writeFileSync(result.filePath, String(json), 'utf8');
    return {ok: true, path: result.filePath};
  });
}

function createMainWindow() {
  const iconPath = resolveIconPath();
  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 680,
    title: 'LearningCompass',
    backgroundColor: '#0b0e14',
    autoHideMenuBar: true,
    ...(iconPath ? {icon: iconPath} : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  mainWindow.webContents.setWindowOpenHandler(({url}) => {
    if (url.startsWith('https://') || url.startsWith('http://')) {
      shell.openExternal(url);
    }
    return {action: 'deny'};
  });

  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

app.whenReady().then(() => {
  registerStorageIpcHandlers();
  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
