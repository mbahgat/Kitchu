// يصنع صور بوست الفيسبوك (1080×1080) من لقطات البرنامج. التشغيل: npx electron tools/cards.js
const { app, BrowserWindow } = require('electron');
const fs = require('fs'), path = require('path'), os = require('os');
app.setPath('userData', path.join(os.tmpdir(), 'kitchu-cards'));
const AS = path.join(__dirname, '..', 'assets-tmp'), OUT = path.join(AS, 'cards');
fs.mkdirSync(OUT, { recursive: true });
const b64 = (p) => require('url').pathToFileURL(p).href;
const R = (n) => path.join(AS, n + '.png');
const logo = b64(path.join(__dirname, '..', 'renderer', 'logo.png')), owner = b64(path.join(__dirname, '..', 'renderer', 'owner-logo.png'));
const has = (n) => fs.existsSync(R(n));
const css = `*{box-sizing:border-box;margin:0}body{width:1080px;height:1080px;font-family:'Segoe UI','Tahoma',sans-serif;direction:rtl;background:#1e1d1b;color:#fff;overflow:hidden;position:relative}
.bg{position:absolute;inset:0;background:linear-gradient(155deg,#2b2926,#161513)}
.foot{position:absolute;bottom:0;left:0;right:0;height:96px;display:flex;align-items:center;justify-content:space-between;padding:0 44px;background:rgba(0,0,0,.45);font-size:26px}
.foot .o{display:flex;align-items:center;gap:14px}.foot img{width:56px;height:56px;border-radius:50%;border:2px solid #ed1c24;background:#fff}
.k{display:flex;align-items:center;gap:12px;font-weight:800;font-size:34px;letter-spacing:.5px}.k img{width:48px;height:48px}
h1{font-size:68px;line-height:1.25;font-weight:800}h2{font-size:52px;line-height:1.3;font-weight:800}
.tag{display:inline-block;background:#c9892f;color:#1b1209;padding:6px 20px;border-radius:30px;font-weight:800;font-size:28px}
.shot{border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.55);border:2px solid rgba(255,255,255,.12)}
ul{list-style:none;padding:0;font-size:36px;line-height:1.6}li:before{content:'✔';color:#7ed087;margin-inline-end:14px;font-weight:800}
.pad{position:absolute;inset:0 0 96px 0;padding:56px 56px 0}`;
const foot = `<div class="foot"><div class="o"><img src="${owner}"><div><span dir="ltr">Mohamed Bahgat · 3D Designer</span><br><b>01112048833</b></div></div><div class="k"><img src="${logo}">Kitchu</div></div>`;
const page = (body) => `<!doctype html><html lang="ar"><head><meta charset="utf-8"><style>${css}</style></head><body><div class="bg"></div>${body}${foot}</body></html>`;
const cards = {};
// 1) غلاف
cards['1-cover'] = page(`<div class="pad" style="padding:0">
  ${has('fb-render-sq') ? `<img src="${b64(R('fb-render-sq'))}" style="position:absolute;inset:0 0 96px 0;width:1080px;height:984px;object-fit:cover">` : ''}
  <div style="position:absolute;inset:0 0 96px 0;background:linear-gradient(180deg,rgba(20,18,15,.88) 0%,rgba(20,18,15,0) 48%)"></div>
  <div style="position:absolute;top:50px;right:56px;left:56px"><span class="tag">النسخة 1.1</span><h1 style="margin-top:16px">Kitchu<br>برنامج تصميم المطابخ والدريسينج</h1><div style="font-size:34px;margin-top:10px;color:#f0e2c8">مجاني · ويندوز · أندرويد · آيفون</div></div></div>`);
// 2) تصميم تلقائي
cards['2-auto-design'] = page(`<div class="pad"><span class="tag">جديد</span><h2 style="margin:12px 0 22px">تصميم تلقائي للمطبخ</h2>
  <img class="shot" src="${b64(R('ar-07-wizard'))}" style="width:968px;height:auto;margin-bottom:22px">
  <ul style="font-size:32px"><li>حدد مكان المياه والغاز</li><li>الحوض عند المياه والبوتاجاز عند الغاز</li><li>اختار المكونات: بوتاجاز، تلاجة، غسالات، ميكروويف</li></ul></div>`);
// 3) تقطيع وتسعير
cards['3-cut-list'] = page(`<div class="pad"><h2 style="margin-bottom:20px">قوائم تقطيع الألواح<br>ومعاها التسعير</h2>
  <img class="shot" src="${b64(R('ar-05-cut'))}" style="width:968px;height:auto;margin-bottom:22px">
  <ul style="font-size:32px"><li>اتجاه الشعيرة وسمك الشريط</li><li>خريطة ألواح وتقليل الهالك</li><li>أمر تشغيل وتقرير مشتريات</li></ul></div>`);
// 4) المميزات
cards['4-features'] = page(`<div class="pad"><h2 style="margin-bottom:22px">كل شغلك في برنامج واحد</h2>
  <ul style="font-size:34px;line-height:1.62"><li>تصميم 3D للمطبخ والدريسينج (خشب وألوميتال)</li><li>ارسم الوحدة بإيدك + وحدات زاوية L</li><li>الدور التاني للسقف + علبة الشفاط</li><li>ريندر واقعي وفيديو 360 للعميل</li><li>خرائط حفر المفصلات والأدراج</li><li>تصدير SketchUp وCSV وDXF وباركود</li><li>واجهة عربي وإنجليزي</li><li>بيشتغل بدون إنترنت</li></ul></div>`);
// 5) ريندر + دريسينج
cards['5-render'] = page(`<div class="pad" style="padding:0">${has('fb-render-dress') ? `<img src="${b64(R('fb-render-dress'))}" style="position:absolute;inset:0 0 96px 0;width:1080px;height:984px;object-fit:cover">` : ''}
  <div style="position:absolute;inset:0 0 96px 0;background:linear-gradient(0deg,rgba(20,18,15,.9) 0%,rgba(20,18,15,0) 45%)"></div>
  <div style="position:absolute;bottom:130px;right:56px;left:56px"><h2>دريسينج بتصميمك<br>وريندر واقعي بإضاءة HDRI</h2></div></div>`);
// 6) الأجهزة
cards['6-devices'] = page(`<div class="pad" style="text-align:center"><h1 style="margin-top:60px">حمّله على جهازك</h1>
  <div style="display:flex;gap:24px;justify-content:center;margin-top:54px">
   ${[['💻', 'ويندوز', 'Kitchu Setup.exe'], ['🤖', 'أندرويد', 'Kitchu.apk'], ['📱', 'آيفون', 'من Safari: إضافة للشاشة']].map(([i, t, s]) => `<div style="flex:1;background:rgba(255,255,255,.08);border-radius:26px;padding:36px 14px"><div style="font-size:100px">${i}</div><div style="font-size:42px;font-weight:800;margin-top:8px">${t}</div><div style="font-size:24px;color:#d9c9ac;margin-top:10px">${s}</div></div>`).join('')}</div>
  <div style="margin-top:56px;font-size:38px;color:#f0e2c8">الشرح PDF بالعربي والإنجليزي</div>
  <div style="margin-top:16px;font-size:30px;color:#bdb3a3">English / عربي</div></div>`);
app.on('window-all-closed', () => {});
app.whenReady().then(async () => {
  for (const [name, html] of Object.entries(cards)) {
    const f = path.join(OUT, name + '.html'); fs.writeFileSync(f, html, 'utf8');
    const win = new BrowserWindow({ show: false, width: 1080, height: 1080, useContentSize: true, frame: false, webPreferences: { offscreen: true } });
    await win.loadFile(f); win.webContents.enableDeviceEmulation({ screenPosition: 'desktop', screenSize: { width: 1080, height: 1080 }, viewPosition: { x: 0, y: 0 }, viewSize: { width: 1080, height: 1080 }, deviceScaleFactor: 1, scale: 1 }); await new Promise((r) => setTimeout(r, 1200));
    let img; for (let i = 0; i < 5; i++) { try { img = await win.webContents.capturePage(); break; } catch (e) { await new Promise((r) => setTimeout(r, 600)); } }
    if (img) { fs.writeFileSync(path.join(OUT, name + '.png'), img.toPNG()); console.log('card', name, img.getSize().width + 'x' + img.getSize().height); }
    win.destroy();
  }
  console.log('done'); app.quit();
});
