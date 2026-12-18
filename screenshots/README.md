# Localized screenshots

The gallery shows the real extension UI on demo data, with its Russian strings swapped for each site language.

1. Copy the extension sources to a folder, run `node demo-data.js <extension folder> > demo.json`.
2. In the extension copy: `sed -i "s/'ru-RU'/(globalThis.__LOC||'ru-RU')/g" app.js ui.js report.js`, remove `sandbox=""` from the report iframe in `app.html`, and serve it on `http://127.0.0.1:8765`.
3. Here: `node mkdict.mjs` (builds `dict/` from `keys-list.json` + `tr/<code>.json`, the arrays follow `keys-list.json` line by line), then `bash all.sh` renders `out/<code>/*.png`.
4. Convert to `../shots/<code>/screenshot-*.webp` and `../shots/<code>/og.jpg` (first shot), 1280×800.

`node shoot.mjs ru ru-RU keys.json harvest` lists the Russian strings visible in each shot; add new ones to `keys-list.json` and every `tr/*.json` when the extension UI changes.
