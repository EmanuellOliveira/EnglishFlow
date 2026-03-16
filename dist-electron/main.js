"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path_1 = __importDefault(require("path"));
const child_process_1 = require("child_process");
const fs_1 = __importDefault(require("fs"));
const updater_1 = require("./updater");
let mainWindow = null;
let nextProcess = null;
const isDev = process.env.NODE_ENV === 'development';
const PORT = 3000;
function startNextServer() {
    if (isDev)
        return;
    const serverPath = path_1.default.join(process.cwd(), '.next', 'standalone', 'server.js');
    if (!fs_1.default.existsSync(serverPath)) {
        console.error('Standalone server not found. Run npm run build first.');
        return;
    }
    // Define database path for production
    const userDataPath = electron_1.app.getPath('userData');
    const dbPath = path_1.default.join(userDataPath, 'dev.db');
    // If db doesn't exist in userData, copy it from the app bundle
    const bundledDbPath = path_1.default.join(process.cwd(), 'dev.db');
    if (!fs_1.default.existsSync(dbPath) && fs_1.default.existsSync(bundledDbPath)) {
        fs_1.default.copyFileSync(bundledDbPath, dbPath);
    }
    nextProcess = (0, child_process_1.spawn)('node', [serverPath], {
        env: {
            ...process.env,
            PORT: PORT.toString(),
            DATABASE_URL: `file:${dbPath}`
        },
        cwd: path_1.default.join(process.cwd(), '.next', 'standalone'),
    });
    nextProcess.stdout.on('data', (data) => console.log(`Next.js: ${data}`));
    nextProcess.stderr.on('data', (data) => console.error(`Next.js Error: ${data}`));
}
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 900,
        minHeight: 600,
        frame: false, // Custom titlebar
        backgroundColor: '#0a0b14',
        webPreferences: {
            preload: path_1.default.join(__dirname, 'preload.js'),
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
        electron_1.shell.openExternal(url);
        return { action: 'deny' };
    });
    // Initialize auto-updater
    (0, updater_1.initUpdater)(mainWindow);
}
electron_1.app.on('ready', () => {
    startNextServer();
    // Give the server a moment to start in production
    if (!isDev) {
        setTimeout(createWindow, 2000);
    }
    else {
        createWindow();
    }
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        if (nextProcess)
            nextProcess.kill();
        electron_1.app.quit();
    }
});
electron_1.app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});
// Window Control IPC
electron_1.ipcMain.on('window-minimize', () => mainWindow?.minimize());
electron_1.ipcMain.on('window-maximize', () => {
    if (mainWindow?.isMaximized()) {
        mainWindow.unmaximize();
    }
    else {
        mainWindow?.maximize();
    }
});
electron_1.ipcMain.on('window-close', () => mainWindow?.close());
electron_1.ipcMain.handle('get-version', () => electron_1.app.getVersion());
