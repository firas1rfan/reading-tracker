const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const DATA_DIR  = path.join(__dirname, 'data');
const DATA_FILE = path.join(DATA_DIR, 'reading_list.json');

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR);
  if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]', 'utf-8');
}
function readList() {
  ensureDataFile();
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}
function writeList(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf-8');
}

function createWindow () {
  const win = new BrowserWindow({
    width: 1100,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  });
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
}

app.whenReady().then(() => {
  ensureDataFile();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

/* ---------- IPC: CRUD ---------- */
ipcMain.handle('list:get', () => readList());

ipcMain.handle('list:add', (_evt, book) => {
  const list = readList();
  const exists = list.find(b => b.key === book.key && b.title.toLowerCase() === book.title.toLowerCase());
  if (!exists) {
    list.push({
      ...book,
      id: crypto.randomUUID(),
      isRead: false,
      summary: book.summary || '',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    writeList(list);
  }
  return list;
});

ipcMain.handle('list:update', (_evt, id, patch) => {
  const list = readList();
  const idx = list.findIndex(b => b.id === id);
  if (idx >= 0) {
    list[idx] = { ...list[idx], ...patch, updatedAt: Date.now() };
    writeList(list);
    return list[idx];
  }
  return null;
});

ipcMain.handle('list:delete', (_evt, id) => {
  const list = readList();
  writeList(list.filter(b => b.id !== id));
  return true;
});
