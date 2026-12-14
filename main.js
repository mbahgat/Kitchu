const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

// نخلي مكان الإعدادات والمشاريع المحفوظة زي ما كان (اسم البرنامج القديم) عشان ما يضيعش حاجة
app.setPath('userData', path.join(app.getPath('appData'), 'DK Design'));

function create() {
  const win = new BrowserWindow({
    width: 1440,
    height: 880,
    minWidth: 1000,
    minHeight: 640,
    title: 'Kitchu',
    icon: path.join(__dirname, 'build', 'icon.png'),
    backgroundColor: '#1e1d1b',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true }
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  if (process.env.DK_SHOT) {
    win.webContents.on('console-message', (_e, level, msg) => console.log('[renderer]', level, msg));
    win.webContents.on('did-finish-load', () => {
      setTimeout(async () => {
        const img = await win.webContents.capturePage();
        fs.writeFileSync(process.env.DK_SHOT, img.toPNG());
        app.quit();
      }, 3500);
    });
  }
}

app.whenReady().then(create);
app.on('window-all-closed', () => app.quit());
