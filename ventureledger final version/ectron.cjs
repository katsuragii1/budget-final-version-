const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 850,
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  win.loadFile(path.join(__dirname, 'dist', 'index.html'));

  win.webContents.on('did-finish-load', () => {
    win.webContents.executeJavaScript(`
      if (!document.getElementById('vl-floating-toolbar')) {
        const { ipcRenderer } = require('electron');

        const bar = document.createElement('div');
        bar.id = 'vl-floating-toolbar';
        bar.style.cssText = 'position:fixed;bottom:18px;right:18px;z-index:99999;display:flex;gap:8px;background:#0f172a;padding:8px 12px;border-radius:12px;box-shadow:0 8px 20px rgba(0,0,0,0.25);font-family:sans-serif;';

        const saveBtn = document.createElement('button');
        saveBtn.textContent = '💾 Save';
        saveBtn.style.cssText = 'background:#0f766e;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;';
        saveBtn.onmouseenter = () => saveBtn.style.background = '#115e59';
        saveBtn.onmouseleave = () => saveBtn.style.background = '#0f766e';
        saveBtn.onclick = () => {
          ipcRenderer.send('save-budget-data', JSON.stringify(localStorage));
        };

        const loadBtn = document.createElement('button');
        loadBtn.textContent = '📂 Load';
        loadBtn.style.cssText = 'background:#334155;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-weight:600;font-size:13px;cursor:pointer;';
        loadBtn.onmouseenter = () => loadBtn.style.background = '#1e293b';
        loadBtn.onmouseleave = () => loadBtn.style.background = '#334155';
        loadBtn.onclick = () => {
          ipcRenderer.send('load-budget-data');
        };

        bar.appendChild(saveBtn);
        bar.appendChild(loadBtn);
        document.body.appendChild(bar);
      }
    `);
  });

  ipcMain.on('save-budget-data', async (event, data) => {
    const today = new Date().toISOString().split('T')[0];
    const { filePath } = await dialog.showSaveDialog(win, {
      title: 'Save Budget by Date',
      defaultPath: `Budjet-${today}.json`,
      filters: [{ name: 'Budget Save File', extensions: ['json'] }]
    });
    if (filePath) {
      fs.writeFileSync(filePath, data, 'utf-8');
      dialog.showMessageBox(win, {
        type: 'info',
        title: 'Saved',
        message: `Budget saved to:\n${filePath}`
      });
    }
  });

  ipcMain.on('load-budget-data', async () => {
    const { filePaths } = await dialog.showOpenDialog(win, {
      title: 'Load Budget File',
      filters: [{ name: 'Budget Save File', extensions: ['json'] }],
      properties: ['openFile']
    });
    if (filePaths && filePaths.length > 0) {
      const raw = fs.readFileSync(filePaths[0], 'utf-8');
      const parsed = JSON.parse(raw);
      await win.webContents.executeJavaScript(`
        localStorage.clear();
        const imported = ${JSON.stringify(parsed)};
        for (const [key, value] of Object.entries(imported)) {
          localStorage.setItem(key, value);
        }
        location.reload();
      `);
    }
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
