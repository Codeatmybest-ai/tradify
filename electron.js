import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import path from 'path'
import { fileURLToPath } from 'url'
import { initDatabase, addTestEntry } from './database.js'
import setupIPCHandlers from './src/handlers/index.js'
import db from './database.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Initialize database and handlers
initDatabase()
  .then(() => {
    console.log('Database ready!')

    // Setup IPC handlers
    const handlers = setupIPCHandlers(db)
    Object.entries(handlers).forEach(([channel, handler]) => {
      ipcMain.handle(channel, handler)
    })
    console.log('IPC handlers registered!')

    // Initialize database schema
    return ipcMain.handle('db:initialize', handlers['db:initialize'])
  })
  .then(() => {
    console.log('Database schema initialized!')
  })
  .catch((err) => {
    console.error('Database error:', err)
  })

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'src/preload.js')
    },
    show: false,
  })

  // Always try to load from localhost first (development mode)
  mainWindow
    .loadURL('http://localhost:5173')
    .then(() => {
      console.log('Successfully loaded Vue app')
      mainWindow.show()
    })
    .catch((error) => {
      console.log('Could not load from localhost, trying production build...')
      // If localhost fails, try to load built files
      mainWindow
        .loadFile(path.join(__dirname, 'dist/index.html'))
        .then(() => {
          mainWindow.show()
        })
        .catch((err) => {
          console.error('Failed to load app:', err)
        })
    })

  // Open DevTools in development
  mainWindow.webContents.openDevTools()
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})