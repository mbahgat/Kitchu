// اللغات: العربي هو الأصل. الإنجليزي بيتترجم وقت العرض (DOM) من قاموس أجزاء الكلام
// lang محفوظة في localStorage (dk_lang). التبديل بيعمل إعادة تحميل
export const lang = (() => { try { return localStorage.getItem('dk_lang') === 'en' ? 'en' : 'ar'; } catch (e) { return 'ar'; } })();
const AR = /[؀-ۿ]/;
let re = null, dict = null;
const cache = new Map();

if (lang === 'en') {
  dict = (await import('./lang/en.js?v=5')).default;
  const keys = Object.keys(dict).filter((k) => k.trim()).sort((a, b) => b.length - a.length);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&');
  // الجزء لازم ميكونش ملزوق بحرف عربي قبله أو بعده (عشان "من" ما تتبدلش جوه كلمة)
  re = new RegExp('(?<![\\u0600-\\u06FF])(?:' + keys.map((k) => esc(k.trim()).replace(/\s+/g, '\\s+')).join('|') + ')(?![\\u0600-\\u06FF])', 'g');
}

// ترجمة نص (بترجّع نفس النص لو العربي)
export function t(s) {
  if (lang !== 'en' || s == null) return s;
  s = String(s);
  if (!AR.test(s)) return s;
  if (cache.has(s)) return cache.get(s);
  let out = s.replace(re, (m) => dict[m] != null ? dict[m] : (dict[m.replace(/\s+/g, ' ')] != null ? dict[m.replace(/\s+/g, ' ')] : m));
  out = out.replace(/\b([A-Za-z][A-Za-z ]*?) \(\1\)/gi, '$1').replace(/\(([A-Za-z]+)\) \(\1\)/g, '($1)').replace(/\b(\d+) (piece|Bar)\b/g, (m0, n, w) => n + ' ' + w + (Number(n) === 1 ? '' : 's')).replace(/\band(?=\d)/g, 'and ').replace(/٪/g, '%').replace(/،/g, ',').replace(/؟/g, '?').replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660));
  cache.set(s, out);
  return out;
}

export function setLang(l) {
  try { localStorage.setItem('dk_lang', l); } catch (e) { /* تجاهل */ }
  location.reload();
}

if (lang === 'en') {
  const root = document.documentElement;
  root.lang = 'en'; root.dir = 'ltr';
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  const skip = (n) => { const p = n.parentNode; return !p || (p.hasAttribute && p.hasAttribute('data-notr')) || p.nodeName === 'SCRIPT' || p.nodeName === 'STYLE' || p.nodeName === 'TEXTAREA'; };
  const fixNode = (n) => {
    if (n.nodeType === 3) { if (AR.test(n.nodeValue) && !skip(n)) { const v = t(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } return; }
    if (n.nodeType !== 1) return;
    if (n.nodeName === 'SCRIPT' || n.nodeName === 'STYLE' || (n.hasAttribute && n.hasAttribute('data-notr'))) return;
    for (const a of ATTRS) { const v = n.getAttribute && n.getAttribute(a); if (v && AR.test(v)) n.setAttribute(a, t(v)); }
    if (n.nodeName === 'OPTION' && n.label && AR.test(n.label)) n.label = t(n.label);
    n.childNodes.forEach(fixNode);
  };
  const obs = new MutationObserver((muts) => {
    for (const m of muts) {
      if (m.type === 'characterData') fixNode(m.target);
      else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v && AR.test(v)) m.target.setAttribute(m.attributeName, t(v)); }
      else m.addedNodes.forEach(fixNode);
    }
  });
  const start = () => { fixNode(document.documentElement); document.title = t(document.title); obs.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS }); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // رسائل المتصفح
  const wrap = (name) => { const o = window[name].bind(window); window[name] = (m, ...r) => o(t(m), ...r); };
  ['alert', 'confirm', 'prompt'].forEach(wrap);
}





