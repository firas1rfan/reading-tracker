const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('readingAPI', {
  getList:   () => ipcRenderer.invoke('list:get'),
  addBook:   (book) => ipcRenderer.invoke('list:add', book),
  updateBook:(id, patch) => ipcRenderer.invoke('list:update', id, patch),
  deleteBook:(id) => ipcRenderer.invoke('list:delete', id)
});
