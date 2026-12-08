const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('axiomElectron', {
  isElectron: true,
  getStorageInfo: () => ipcRenderer.invoke('axiomlab:get-storage-info'),
  saveWorkspaceToDisk: (json) => ipcRenderer.invoke('axiomlab:save-workspace', json),
  loadWorkspaceFromDisk: () => ipcRenderer.invoke('axiomlab:load-workspace'),
  saveWorkspaceAsDialog: (json) => ipcRenderer.invoke('axiomlab:save-as-dialog', json),
  detectLocalLatex: () => ipcRenderer.invoke('axiomlab:detect-local-latex'),
  compileLocalLatex: (payload) => ipcRenderer.invoke('axiomlab:compile-local-latex', payload),
});
