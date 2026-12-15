// يلتقط لقطات الشاشة للشرح وبوست الفيسبوك من البرنامج نفسه (Electron). التشغيل: npx electron tools/shots.js
const { app, BrowserWindow, session } = require('electron');
const path = require('path'), fs = require('fs'), os = require('os');
app.setPath('userData', path.join(os.tmpdir(), 'kitchu-shots'));
const OUT = path.join(__dirname, '..', 'assets-tmp');
fs.mkdirSync(OUT, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let win;
const ev = (code) => win.webContents.executeJavaScript(code, true);
const cap = async (name, rect) => { let img; for (let i = 0; i < 5; i++) { try { img = await win.webContents.capturePage(rect); break; } catch (e) { await sleep(700); } } if (!img) throw new Error('capture failed ' + name); fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG()); console.log('shot', name, img.getSize().width + 'x' + img.getSize().height); };
const capPrint = async (name) => { const d = win.webContents.debugger; d.attach('1.3'); await d.sendCommand('Emulation.setEmulatedMedia', { media: 'print' }); await sleep(900); await cap(name); await d.sendCommand('Emulation.setEmulatedMedia', { media: '' }); d.detach(); await ev(`document.getElementById('printRoot').innerHTML='';0`); };
const load = async (lang, theme, projCode) => {
  await ev(`localStorage.setItem('dk_lang','${lang}');localStorage.setItem('dk_theme','${theme}');localStorage.removeItem('dk_space_img');`);
  if (projCode) await ev(`(async()=>{const P=await (async()=>{${projCode}})(); localStorage.setItem('dk_project_v1',JSON.stringify(P));})()`);
  win.webContents.reloadIgnoringCache(); await sleep(3500);
  await ev(`window.print=()=>{};window.confirm=()=>true;window.alert=()=>{};window.prompt=()=>'';window.__c=(txt,sel)=>{const el=[...document.querySelectorAll(sel||'button')].find(b=>b.textContent.trim().includes(txt)&&b.offsetParent!==null);if(el){el.click();return true}return false};0`);
};
const APT = `
const M=await import('./model.js?v=22'), A=await import('./autodesign.js?v=6');
const P=M.defaultProject(); P.type='kitchen'; P.name=%NAME%; const pl=P.plan; pl.t=100; pl.h=2700; pl.ref='inner';
const e=50,W=2090,L=3530; const w=(id,a,b)=>({id,a,b,t:100});
pl.walls=[w(1,[-e,-e],[W+e,-e]),w(2,[W+e,-e],[W+e,L+e]),w(3,[W+e,L+e],[-e,L+e]),w(4,[-e,L+e],[-e,-e])];
pl.ops=[{id:5,wall:4,off:2030,w:1500,h:1200,sill:1000,kind:'window'},{id:6,wall:3,off:50,w:900,h:2100,sill:0,kind:'door'},{id:7,wall:4,off:2350,w:100,h:100,sill:500,kind:'water'},{id:8,wall:2,off:900,w:100,h:100,sill:500,kind:'gas'}];
pl.nid=9; pl.built=true; pl.mode='ghost';
A.autoDesign(P,{wall:4,L:true,cooker:5,fridge:true,dish:true,washer:true,micro:true}); P.kitchen.ceilingH=2700;
%EXTRA%
return P;`;
const aptProj = (name, extra = '') => APT.replace('%NAME%', JSON.stringify(name)).replace('%EXTRA%', extra);
const DRESS = `const M=await import('./model.js?v=22'); const P=M.defaultProject(); P.type='dressing'; P.name=%NAME%; return P;`;

app.whenReady().then(async () => {
  win = new BrowserWindow({ width: 1500, height: 900, useContentSize: true, show: true, x: 20, y: 20, backgroundColor: '#1e1d1b', webPreferences: { contextIsolation: true, backgroundThrottling: false } });
  session.defaultSession.on('will-download', (e, item) => { item.setSavePath(path.join(OUT, 'dl-' + item.getFilename())); });
  win.loadFile(path.join(__dirname, '..', 'renderer', 'index.html')); await sleep(3000);
  const only = process.argv.slice(2).filter((a) => !a.startsWith('-'));
  const run = async (name, fn) => { if (only.length && !only.includes(name)) return; try { await fn(); } catch (e) { console.log('FAIL', name, e.message); } };

  /* ===== عربي فاتح ===== */
  await run('ar', async () => {
    await load('ar', 'light', aptProj('مطبخ شقة 7'));
    await sleep(1500); await cap('ar-01-kitchen');
    await ev(`__c('الوحدات','nav button')`); await sleep(900); await cap('ar-02-units');
    await ev(`__c('الضلف','nav button')`); await sleep(900); await cap('ar-03-doors');
    await ev(`__c('الخامات','nav button')`); await sleep(900); await cap('ar-04-materials');
    await ev(`__c('التقطيع','nav button')`); await sleep(1200); await cap('ar-05-cut');
    await ev(`__c('التسعير','nav button')`); await sleep(900); await cap('ar-06-price');
    await ev(`__c('المقاس','nav button')`); await sleep(600);
    await ev(`__c('الحوائط:','button')`); await sleep(500);
    // نافذة التصميم التلقائي (منظر علوي)
    await ev(`__c('صمّم لي مطبخ تلقائي')`); await sleep(1500); await cap('ar-07-wizard');
    await ev(`__c('صمّم المطبخ')`); await sleep(1200); await cap('ar-08-wizard-done');
    await ev(`__c('إغلاق')`); await sleep(800);
    await ev(`__c('Draw My Space')`); await sleep(1500); await cap('ar-09-plan');
    await ev(`__c('إغلاق')`); await sleep(800);
    await ev(`document.querySelector('#btnPrint').click()`); await sleep(1200); await capPrint('ar-10-order');
    await ev(`document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));[...document.querySelectorAll('.modal-bg,.print-bg')].forEach(x=>x.remove())`); await sleep(500);
    await ev(`document.querySelector('#btnOut').click()`); await sleep(1200); await cap('ar-11-outputs');
    await ev(`[...document.querySelectorAll('.modal-bg')].forEach(x=>x.remove())`); await sleep(400);
    await ev(`document.querySelector('#btnClient').click()`); await sleep(900); await cap('ar-12-client');
  });
  await run('ar-real', async () => {
    await load('ar', 'light', aptProj('مطبخ شقة 7'));
    await ev(`document.querySelector('#btnClient').click()`); await sleep(800);
    await ev(`(()=>{const m=document.querySelector('.modal');const s=[...m.querySelectorAll('select')];s[0].value='1920x1080';s[2].value='real';s[2].dispatchEvent(new Event('change'));s[1].value='#efede8';const t=m.querySelector('input[type=text]');t.value='';})()`);
    await ev(`__c('حفظ صورة')`); await sleep(15000); console.log(fs.readdirSync(OUT).filter((f) => f.startsWith('dl-')));
  });
  await run('dark', async () => {
    await load('ar', 'dark', aptProj('مطبخ شقة 7')); await sleep(1500); await cap('ar-20-dark');
  });
  await run('dress', async () => {
    await load('ar', 'light', DRESS.replace('%NAME%', JSON.stringify('دريسينج'))); await sleep(1500); await cap('ar-30-dressing');
    await ev(`__c('الأقسام','nav button')`); await sleep(800); await cap('ar-31-dressing-sections');
    await ev(`__c('التقطيع','nav button')`); await sleep(1000); await cap('ar-32-dressing-cut');
  });
  /* ===== إنجليزي ===== */
  await run('en', async () => {
    await load('en', 'light', aptProj('Apartment 7 Kitchen')); await sleep(1500); await cap('en-01-kitchen');
    await ev(`__c('Units','nav button')`); await sleep(900); await cap('en-02-units');
    await ev(`__c('Doors','nav button')`); await sleep(900); await cap('en-03-doors');
    await ev(`__c('Materials','nav button')`); await sleep(900); await cap('en-04-materials');
    await ev(`__c('Cutting','nav button')`); await sleep(1200); await cap('en-05-cut');
    await ev(`__c('Pricing','nav button')`); await sleep(900); await cap('en-06-price');
    await ev(`__c('Size','nav button')`); await sleep(600);
    await ev(`__c('Auto-design a kitchen')||__c('kitchen')`); await sleep(1500); await cap('en-07-wizard');
    await ev(`__c('Close')`); await sleep(700);
    await ev(`document.querySelector('#btnPrint').click()`); await sleep(1200); await capPrint('en-10-order');
    await ev(`[...document.querySelectorAll('.modal-bg,.print-bg')].forEach(x=>x.remove())`); await sleep(400);
    await ev(`document.querySelector('#btnOut').click()`); await sleep(1200); await cap('en-11-outputs');
    await ev(`[...document.querySelectorAll('.modal-bg')].forEach(x=>x.remove())`); await sleep(400);
    await ev(`document.querySelector('#btnClient').click()`); await sleep(900); await cap('en-12-client');
    await ev(`[...document.querySelectorAll('.modal-bg')].forEach(x=>x.remove())`); await sleep(400);
    await ev(`__c('Draw My Space')`); await sleep(1500); await cap('en-09-plan');
  });
  await run('en2', async () => {
    await load('en', 'light', DRESS.replace('%NAME%', JSON.stringify('Dressing room'))); await sleep(1500); await cap('en-30-dressing');
    await ev(`__c('Sections','nav button')`); await sleep(800); await cap('en-31-dressing-sections');
    await ev(`__c('Cutting','nav button')`); await sleep(1000); await cap('en-32-dressing-cut');
  });

  /* ===== صور البوست: مطبخ العينة (بدور علوي) + دريسينج، ريندر واقعي ===== */
  const renderTo = async (tag, size, bgc) => {
    await ev(`document.querySelector('#btnClient').click()`); await sleep(700);
    await ev(`(()=>{const m=document.querySelector('.modal');const s=[...m.querySelectorAll('select')];s[0].value='${size}';s[1].value='${bgc}';s[2].value='real';s[2].dispatchEvent(new Event('change'));m.querySelector('input[type=text]').value='';})()`);
    await ev(`__c('حفظ صورة')`); await sleep(16000);
    const f = fs.readdirSync(OUT).find((x) => x.startsWith('dl-')); if (f) fs.renameSync(path.join(OUT, f), path.join(OUT, tag + '.png'));
    await ev(`[...document.querySelectorAll('.modal-bg')].forEach(x=>x.remove());0`); await sleep(300);
  };
  await run('fb', async () => {
    const SAMPLE = fs.readFileSync(path.join(__dirname, '..', 'Kitchu-Release', 'Sample-Kitchen-Loft.dkd.json'), 'utf8').replace(/^\uFEFF/, '');
    await load('ar', 'light', `return Object.assign(JSON.parse(${JSON.stringify(SAMPLE)}),{name:'Sample'});`);
    await sleep(1500); await cap('fb-ui-sample');
    await renderTo('fb-render-sq', '1080x1080', '#efede8'); await renderTo('fb-render-hd', '1920x1080', '#efede8');
    await load('ar', 'dark', `return Object.assign(JSON.parse(${JSON.stringify(SAMPLE)}),{name:'Sample'});`); await sleep(1500); await cap('fb-ui-dark');
    await load('ar', 'light', DRESS.replace('%NAME%', JSON.stringify('Dress')));
    await renderTo('fb-render-dress', '1080x1080', '#efede8');
  });
  console.log('done'); app.quit();
});
