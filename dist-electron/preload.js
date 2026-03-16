"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // Window controls
    minimize: () => electron_1.ipcRenderer.send('window-minimize'),
    maximize: () => electron_1.ipcRenderer.send('window-maximize'),
    close: () => electron_1.ipcRenderer.send('window-close'),
    // Versions and Updates
    getVersion: () => electron_1.ipcRenderer.invoke('get-version'),
    checkForUpdates: () => electron_1.ipcRenderer.send('check-for-updates'),
    installUpdate: () => electron_1.ipcRenderer.send('install-update'),
    // Listeners
    onUpdateAvailable: (callback) => electron_1.ipcRenderer.on('update-available', (_event, info) => callback(info)),
    onUpdateNotAvailable: (callback) => electron_1.ipcRenderer.on('update-not-available', (_event, info) => callback(info)),
    onDownloadProgress: (callback) => electron_1.ipcRenderer.on('download-progress', (_event, progress) => callback(progress)),
    onUpdateDownloaded: (callback) => electron_1.ipcRenderer.on('update-downloaded', (_event, info) => callback(info)),
});
