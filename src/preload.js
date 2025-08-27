
const { contextBridge, ipcRenderer } = require('electron')

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations
  initializeDatabase: () => ipcRenderer.invoke('db:initialize'),
  testDatabase: () => ipcRenderer.invoke('db:test'),

  // Trade operations
  getAllTrades: () => ipcRenderer.invoke('trades:getAll'),
  getTradeById: (id) => ipcRenderer.invoke('trades:getById', id),
  getTradeExecutions: (id) => ipcRenderer.invoke('trades:getExecutions', id),
  updateTrade: (id, updates) => ipcRenderer.invoke('trades:update', id, updates),
  deleteTrades: (ids) => ipcRenderer.invoke('trades:delete', ids),

  // Import operations
  parseTrades: (content, filename, fileType) => 
    ipcRenderer.invoke('import:parseTrades', { content, filename, fileType }),
  saveTrades: (trades, executions, importSession) => 
    ipcRenderer.invoke('import:saveTrades', { trades, executions, importSession }),
  getImportHistory: () => ipcRenderer.invoke('import:getHistory'),
  storeImportSession: (sessionData) => ipcRenderer.invoke('import:storeSession', sessionData),

  // File operations
  openFileDialog: (filters) => ipcRenderer.invoke('dialog:openFile', filters),
  readFile: (filePath) => ipcRenderer.invoke('file:read', filePath)
})
