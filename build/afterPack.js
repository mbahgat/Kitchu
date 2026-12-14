// بيحط أيقونة كيتشو جوه ملف التشغيل (البناء بيتخطى ده لأن signAndEditExecutable مقفول)
const { execFileSync } = require('child_process');
const path = require('path');
exports.default = async function (context) {
  const exe = path.join(context.appOutDir, `${context.packager.appInfo.productFilename}.exe`);
  const rcedit = path.join(__dirname, '..', 'node_modules', 'electron-winstaller', 'vendor', 'rcedit.exe');
  execFileSync(rcedit, [exe, '--set-icon', path.join(__dirname, 'icon.ico'), '--set-version-string', 'ProductName', 'Kitchu', '--set-version-string', 'FileDescription', 'Kitchu']);
};
