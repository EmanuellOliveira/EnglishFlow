"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initUpdater = initUpdater;
const electron_1 = require("electron");
const electron_updater_1 = require("electron-updater");
const electron_log_1 = __importDefault(require("electron-log"));
function initUpdater(mainWindow) {
    electron_updater_1.autoUpdater.logger = electron_log_1.default;
    // @ts-ignore
    electron_updater_1.autoUpdater.logger.transports.file.level = 'info';
    electron_updater_1.autoUpdater.autoDownload = false;
    electron_updater_1.autoUpdater.on('update-available', (info) => {
        mainWindow.webContents.send('update-available', info);
    });
    electron_updater_1.autoUpdater.on('update-not-available', (info) => {
        mainWindow.webContents.send('update-not-available', info);
    });
    electron_updater_1.autoUpdater.on('download-progress', (progressObj) => {
        mainWindow.webContents.send('download-progress', progressObj);
    });
    electron_updater_1.autoUpdater.on('update-downloaded', (info) => {
        mainWindow.webContents.send('update-downloaded', info);
    });
    electron_updater_1.autoUpdater.on('error', (err) => {
        console.error('Updater error:', err);
    });
    electron_1.ipcMain.on('check-for-updates', () => {
        electron_updater_1.autoUpdater.checkForUpdatesAndNotify();
    });
    electron_1.ipcMain.on('install-update', () => {
        electron_updater_1.autoUpdater.quitAndInstall();
    });
    // Initial check after start
    setTimeout(() => {
        electron_updater_1.autoUpdater.checkForUpdatesAndNotify();
    }, 10000);
}
