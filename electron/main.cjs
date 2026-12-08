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

  ipcMain.handle('axiomlab:detect-local-latex', async () => {
    const candidateEngines = ['xelatex', 'pdflatex', 'lualatex', 'tectonic'];
    const candidateConverters = ['pdftocairo', 'dvisvgm', 'pdftoppm'];
    const engines = candidateEngines.filter((e) => Boolean(findExecutable(e)));
    const converters = candidateConverters.filter((c) => Boolean(findExecutable(c)));
    return {
      available: engines.length > 0,
      engines,
      converters,
    };
  });

  ipcMain.handle('axiomlab:compile-local-latex', async (_event, payload) => {
    const {code = '', compiler = 'auto', preamble = '', isMathOnly = false} = payload || {};
    const order = ['xelatex', 'pdflatex', 'lualatex', 'tectonic'];
    const chosenName =
      compiler && compiler !== 'auto' && findExecutable(compiler)
        ? compiler
        : order.find((c) => Boolean(findExecutable(c)));

    if (!chosenName) {
      return {
        ok: false,
        engineUsed: null,
        error:
          'No local LaTeX binary (pdflatex, xelatex, lualatex, tectonic) was found on PATH.',
        svgPages: [],
        pngDataUrls: [],
        log: '',
      };
    }

    const compilerPath = findExecutable(chosenName);
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lc-tex-'));

    try {
      const rawCode = String(code);
      const hasDocClass = /\\documentclass\b/.test(rawCode);
      const safePreamble = String(preamble || '\\usepackage{amsmath,amssymb,amsfonts}');
      const texDocument = hasDocClass
        ? rawCode
        : [
            '\\documentclass[11pt]{article}',
            '\\usepackage[utf8]{inputenc}',
            '\\usepackage[margin=0.75in]{geometry}',
            safePreamble,
            isMathOnly ? '\\pagestyle{empty}' : '',
            '\\begin{document}',
            isMathOnly ? `\\[\n${rawCode}\n\\]` : rawCode,
            '\\end{document}',
          ]
            .filter(Boolean)
            .join('\n');

      const texPath = path.join(tmpDir, 'main.tex');
      fs.writeFileSync(texPath, texDocument, 'utf8');

      const args =
        chosenName === 'tectonic'
          ? ['--outdir', tmpDir, texPath]
          : ['-interaction=nonstopmode', '-halt-on-error', '-output-directory', tmpDir, texPath];

      const run = await execFileAsync(compilerPath, args, tmpDir, 20000);
      const logPath = path.join(tmpDir, 'main.log');
      const logText = fs.existsSync(logPath)
        ? fs.readFileSync(logPath, 'utf8')
        : `${run.stdout}\n${run.stderr}`;

      const pdfPath = path.join(tmpDir, 'main.pdf');
      if (!fs.existsSync(pdfPath)) {
        return {
          ok: false,
          engineUsed: chosenName,
          error: `${chosenName} exited with code ${run.code} without producing a PDF.`,
          svgPages: [],
          pngDataUrls: [],
          log: logText.slice(-8000),
        };
      }

      const pdfDataUrl = `data:application/pdf;base64,${fs.readFileSync(pdfPath).toString('base64')}`;
      const svgPages = [];
      const pngDataUrls = [];

      const pdftocairo = findExecutable('pdftocairo');
      const dvisvgm = findExecutable('dvisvgm');
      const pdftoppm = findExecutable('pdftoppm');

      if (pdftocairo) {
        await execFileAsync(pdftocairo, ['-svg', pdfPath, path.join(tmpDir, 'page')], tmpDir, 10000);
        const files = fs
          .readdirSync(tmpDir)
          .filter((f) => /^page.*\.svg$/i.test(f))
          .sort();
        for (const f of files) {
          svgPages.push(fs.readFileSync(path.join(tmpDir, f), 'utf8'));
        }
      } else if (dvisvgm) {
        await execFileAsync(
          dvisvgm,
          ['--pdf', '--no-fonts', '-p', '1-', '-o', 'page-%p.svg', pdfPath],
          tmpDir,
          10000
        );
        const files = fs
          .readdirSync(tmpDir)
          .filter((f) => /^page-.*\.svg$/i.test(f))
          .sort();
        for (const f of files) {
          svgPages.push(fs.readFileSync(path.join(tmpDir, f), 'utf8'));
        }
      }

      if (svgPages.length === 0 && pdftoppm) {
        await execFileAsync(pdftoppm, ['-png', '-r', '180', pdfPath, path.join(tmpDir, 'page')], tmpDir, 10000);
        const files = fs
          .readdirSync(tmpDir)
          .filter((f) => /^page.*\.png$/i.test(f))
          .sort();
        for (const f of files) {
          const b64 = fs.readFileSync(path.join(tmpDir, f)).toString('base64');
          pngDataUrls.push(`data:image/png;base64,${b64}`);
        }
      }

      return {
        ok: run.code === 0,
        engineUsed: chosenName,
        pdfDataUrl,
        svgPages,
        pngDataUrls,
        log: logText.slice(-8000),
      };
    } catch (err) {
      return {
        ok: false,
        engineUsed: chosenName,
        error: err && err.message ? err.message : 'Local LaTeX compilation failed.',
        svgPages: [],
        pngDataUrls: [],
        log: '',
      };
    } finally {
      try {
        fs.rmSync(tmpDir, {recursive: true, force: true});
      } catch {
        // Ignore cleanup failures
      }
    }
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
