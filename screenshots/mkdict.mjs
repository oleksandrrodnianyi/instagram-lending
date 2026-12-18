import fs from 'fs';
const keys = JSON.parse(fs.readFileSync('keys-list.json', 'utf8'));
const ru = Object.fromEntries(keys.map(k => [k, k]));
fs.writeFileSync('dict/ru.json', JSON.stringify(ru));
for (const f of fs.readdirSync('tr')) {
  const a = JSON.parse(fs.readFileSync('tr/' + f, 'utf8'));
  if (a.length !== keys.length) { console.log(f, 'LENGTH', a.length, keys.length); process.exitCode = 1; continue; }
  keys.forEach((k, i) => { const c = s => (s.match(/\{D\}/g) || []).length; if (c(k) !== c(a[i])) console.log(f, i, 'D mismatch'); if (/[А-Яа-яЁё]/.test(a[i]) && !['ru','uk'].includes(f.slice(0,2))) console.log(f, i, 'cyrillic'); });
  fs.writeFileSync('dict/' + f, JSON.stringify(Object.fromEntries(keys.map((k, i) => [k, a[i]]))));
}
