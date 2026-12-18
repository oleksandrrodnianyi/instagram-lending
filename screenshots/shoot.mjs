// node shoot.mjs <lang> <bcp47> <outdir> [harvest]
import { chromium } from '/opt/node22/lib/node_modules/playwright/index.mjs';
import fs from 'fs';
const [lang, loc, out, mode] = process.argv.slice(2);
const harvest = mode === 'harvest';
const dict = harvest ? {} : JSON.parse(fs.readFileSync(new URL(`./dict/${lang}.json`, import.meta.url), 'utf8'));
const demo = fs.readFileSync(process.env.DEMO || 'demo.json', 'utf8');
const browser = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, locale: loc });
page.on('pageerror', e => console.log('PAGEERROR', e.message));
await page.addInitScript(([demo]) => {
  const store = { igscan_v2: JSON.parse(demo), igscan_last: 'studio.lumen', igscan_consent: { v: 1 } };
  store.igscan_license = { key: 'K', displayKey: '****-7F3A', activationId: 'a', status: 'active', validatedAt: new Date().toISOString() };
  const pick = keys => keys == null ? { ...store } : Object.fromEntries((Array.isArray(keys) ? keys : [keys]).filter(k => k in store).map(k => [k, store[k]]));
  const ev = { addListener() {} };
  window.chrome = { storage: { local: { get: async k => structuredClone(pick(k)), set: async o => Object.assign(store, structuredClone(o)), remove: async k => [].concat(k).forEach(x => delete store[x]), clear: async () => {} }, onChanged: ev },
    runtime: { onMessage: ev, getURL: p => p, sendMessage: async () => {} }, tabs: { create: async () => ({}), getCurrent() {} }, alarms: {}, notifications: {} };
  Date.now = (n => () => n)(Date.parse('2026-12-14T13:00:00Z'));
  // Dates become tokens; the translator formats them in the target locale.
  const tok = (kind) => function (l, o) { return `⟦${kind}|${this.getTime()}|${JSON.stringify(o || null)}⟧`; };
  Date.prototype.toLocaleDateString = tok('D'); Date.prototype.toLocaleString = tok('S');
}, [demo]);
await page.goto('http://127.0.0.1:8765/app.html');
await page.waitForTimeout(1500);
await page.evaluate(() => { const s = document.getElementById('saved'); if (s) { s.value = 'studio.lumen'; s.dispatchEvent(new Event('change')); } });
await page.waitForTimeout(500);
const shots = [['', 'screenshot-1-overview.png'], ['People', 'screenshot-2-person.png', 'person'], ['Churn', 'screenshot-3-churn.png'], ['Posts', 'screenshot-4-posts.png'], ['Reports', 'screenshot-5-reports.png']];
const found = {};
for (const [tab, file, extra] of shots) {
  if (tab) await page.click('#tab' + tab);
  await page.waitForTimeout(400);
  await page.evaluate(() => { const n = document.querySelector('nav.tabs'); window.scrollTo(0, n.getBoundingClientRect().top + scrollY - 16); });
  if (extra === 'person') { await page.locator('[data-person]:visible').first().click(); await page.waitForTimeout(400); }
  await page.waitForTimeout(500);
  const res = await page.evaluate(([dict, harvest, loc, rtl]) => {
    const fmt = s => s.replace(/⟦([DS])\|(\d+)\|(.*?)⟧/g, (_, k, t, o) => { const d = new Date(+t), opt = JSON.parse(o) || undefined;
      return new Intl.DateTimeFormat(loc, opt || (k === 'D' ? {} : { dateStyle: 'short', timeStyle: 'short' })).format(d); });
    const keyOf = s => s.replace(/⟦.*?⟧/g, '{D}').trim();
    const tr = s => { const toks = s.match(/⟦.*?⟧/g) || []; const k = keyOf(s); if (!/[А-Яа-яЁё]/.test(k)) return fmt(s);
      let t = dict[k]; if (t == null) { const nums = k.match(/\d+/g) || []; const t2 = dict[k.replace(/\d+/g, '{n}')]; if (t2 != null) { let j = 0; t = t2.replace(/\{n\}/g, () => nums[j++]); } } if (t == null) return harvest ? s : fmt(s); let i = 0; const lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
      return lead + t.replace(/\{D\}/g, () => fmt(toks[i++] || '')) + trail; };
    const fTop = document.getElementById('reportPreview')?.getBoundingClientRect().top || 0;
    const vis = el => { const r = el.getBoundingClientRect(); const off = el.ownerDocument === document ? 0 : fTop; return r.bottom + off > 0 && r.top + off < innerHeight && r.width > 0; };
    const keys = new Set();
    const docs = [document]; const fr = document.getElementById('reportPreview'); if (fr?.contentDocument) docs.push(fr.contentDocument);
    for (const doc of docs) {
      const inFrame = doc !== document;
      const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT); const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
      for (const n of nodes) { const p = n.parentElement; if (!p || ['SCRIPT', 'STYLE'].includes(p.tagName)) continue;
        const v = p.tagName === 'OPTION' ? (p.parentElement && vis(p.parentElement)) : vis(p);
        if (v && /[А-Яа-яЁё]/.test(keyOf(n.data))) keys.add(keyOf(n.data));
        if (!harvest) { n.data = tr(n.data); if (rtl && /@[\w.]/.test(n.data)) n.data = n.data.replace(/@[\w.]+/g, m => '\u2066' + m + '\u2069'); } }
      for (const el of doc.querySelectorAll('[placeholder]')) { if (vis(el) && /[А-Яа-яЁё]/.test(el.placeholder)) keys.add(el.placeholder.trim()); if (!harvest) el.placeholder = tr(el.placeholder); }
      if (!harvest) { doc.documentElement.lang = loc; if (rtl) doc.documentElement.dir = 'rtl'; }
    }
    return [...keys];
  }, [dict, harvest, loc, lang === 'ar']);
  found[file] = res;
  if (!harvest) { await page.waitForTimeout(150); await page.screenshot({ path: out + '/' + file.replace('.png', '.webp').replace('.webp', '.png') }); }
  if (extra === 'person') await page.click('#personClose').catch(() => {});
}
if (harvest) fs.writeFileSync(out, JSON.stringify(found, null, 1));
else { const miss = [...new Set(Object.values(found).flat())].filter(k => !(k in dict) && !(k.replace(/\d+/g, '{n}') in dict)); if (miss.length) console.log(lang, 'MISSING', miss.length, JSON.stringify(miss.slice(0, 20))); }
await browser.close();
