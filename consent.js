// Cookie consent + Google Analytics for likesscanner.com.
// Google's script is loaded only after the visitor agrees; until then nothing is sent to Google.
// Texts come from the data-* attributes of this script's own tag, see README.
(() => {
  const ID = 'G-W0F7JDEMZ8';
  const HOST = 'likesscanner.com'; // previews and local copies never send statistics
  const KEY = 'ls-analytics';
  const text = document.currentScript.dataset;

  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const save = v => { try { localStorage.setItem(KEY, v); } catch { /* storage blocked: ask again next time */ } };

  let started = false;
  function start() {
    if (started || location.hostname !== HOST) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.append(s);
  }

  function forget() {
    for (const c of document.cookie.split('; ')) {
      const name = c.split('=')[0];
      if (!/^_ga(_|$)/.test(name)) continue;
      for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) {
        document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
      }
    }
  }

  let bar;
  function close() { bar?.remove(); bar = null; }
  function choose(v) {
    save(v);
    close();
    if (v === 'yes') return start();
    window['ga-disable-' + ID] = true;
    if (started) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    forget();
    if (started) location.reload(); // drops the already loaded Google script
  }

  function ask(focus) {
    if (bar) return;
    bar = document.createElement('section');
    bar.className = 'ck';
    bar.setAttribute('aria-label', text.settings);
    const p = document.createElement('p');
    const a = document.createElement('a');
    a.href = '/privacy#website';
    a.textContent = text.privacy;
    p.append(text.text + ' ', a);
    const row = document.createElement('div');
    for (const [label, v] of [[text.decline, 'no'], [text.accept, 'yes']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.addEventListener('click', () => choose(v));
      row.append(b);
    }
    bar.append(p, row);
    document.body.append(bar);
    if (focus) row.firstChild.focus();
  }

  const style = document.createElement('style');
  style.textContent = `.ck{position:fixed;z-index:20;inset-inline:16px;bottom:16px;max-width:560px;margin-inline:auto;padding:18px;border-radius:16px;background:#131b30;border:1px solid #3a4a75;box-shadow:0 20px 60px -10px #000;color:#eef1f8;font-size:15px;line-height:1.5}
.ck p{margin:0 0 14px;color:#c3cbe0}.ck a{color:#a5a9ff}
.ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ck button{min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #6d72f2;background:#1e2650;color:#fff;font:600 15px/1.25 inherit;font-family:inherit;cursor:pointer}
.ck button:hover{background:#2b3570}
.ck button:focus-visible,.ck a:focus-visible,.cks:focus-visible{outline:3px solid #7dd8f0;outline-offset:3px}
.cks{padding:0;border:0;background:none;color:#8b90ff;font:inherit;text-decoration:underline;cursor:pointer}`;
  document.head.append(style);

  for (const b of document.querySelectorAll('.cks')) b.addEventListener('click', () => ask(true));
  const choice = read();
  if (choice === 'yes') start();
  else if (choice !== 'no') ask(false);
})();
