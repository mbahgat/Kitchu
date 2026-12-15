// يحوّل ملفات HTML (الدليل) إلى PDF بـ Electron. التشغيل: npx electron tools/pdf.js in.html out.pdf [in2.html out2.pdf ...]
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path'), os = require('os');
app.setPath('userData', path.join(os.tmpdir(), 'kitchu-pdf'));
const args = process.argv.slice(2).filter((a) => !a.startsWith('-') && !a.endsWith('pdf.js') && a !== '.');
app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  for (let i = 0; i + 1 < args.length; i += 2) {
    const win = new BrowserWindow({ show: false, width: 1000, height: 1400 });
    await win.loadFile(path.resolve(args[i]));
    await new Promise((r) => setTimeout(r, 1500));
    const buf = await win.webContents.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true });
    fs.writeFileSync(path.resolve(args[i + 1]), buf);
    console.log('pdf', args[i + 1], Math.round(buf.length / 1024) + 'KB');
    win.destroy();
  }
  app.quit();
});
