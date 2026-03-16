import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'path';
import { spawn } from 'child_process';
import fs from 'fs';
import { initUpdater } from './updater';

let mainWindow: BrowserWindow | null = null;
let nextProcess: any = null;

const isDev = process.env.NODE_ENV === 'development';
const PORT = 3000;

function startNextServer() {
  if (isDev) return;

  const serverPath = path.join(process.cwd(), '.next', 'standalone', 'server.js');
  
  if (!fs.existsSync(serverPath)) {
    console.error('Standalone server not found. Run npm run build first.');
    return;
  }

  // Define database path for production
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'dev.db');
  
  // If db doesn't exist in userData, copy it from the app bundle
  const bundledDbPath = path.join(process.cwd(), 'dev.db');
  if (!fs.existsSync(dbPath) && fs.existsSync(bundledDbPath)) {
    fs.copyFileSync(bundledDbPath, dbPath);
  }

  nextProcess = spawn('node', [serverPath], {
    env: { 
      ...process.env, 
      PORT: PORT.toString(),
      DATABASE_URL: `file:${dbPath}`
    },
    cwd: path.join(process.cwd(), '.next', 'standalone'),
  });

  nextProcess.stdout.on('data', (data: any) => console.log(`Next.js: ${data}`));
  nextProcess.stderr.on('data', (data: any) => console.error(`Next.js Error: ${data}`));
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false, // Custom titlebar
    backgroundColor: '#0a0b14',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  const url = isDev ? `http://localhost:${PORT}` : `http://localhost:${PORT}`;

  mainWindow.loadURL(url);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Open external links in default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Initialize auto-updater
  initUpdater(mainWindow);
}

app.on('ready', () => {
  startNextServer();
  
  // Give the server a moment to start in production
  if (!isDev) {
    setTimeout(createWindow, 2000);
  } else {
    createWindow();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (nextProcess) nextProcess.kill();
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// Window Control IPC
ipcMain.on('window-minimize', () => mainWindow?.minimize());
ipcMain.on('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});
ipcMain.on('window-close', () => mainWindow?.close());

ipcMain.handle('get-version', () => app.getVersion());
