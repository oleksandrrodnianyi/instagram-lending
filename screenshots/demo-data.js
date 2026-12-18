// Демо-данные для скриншотов стора: вымышленный профиль и вымышленные люди.
const core = require(process.argv[2] + '/core.js');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const syll = ['ma','ri','ko','le','na','vi','to','sa','de','lu','mi','ro','an','el','ka','zo','pe','ty'];
const name = () => { let s=''; const n=2+Math.floor(rnd()*2); for(let i=0;i<n;i++) s+=syll[Math.floor(rnd()*syll.length)]; return s + ['', '_', '.'][Math.floor(rnd()*3)] + (rnd()<.4? Math.floor(rnd()*99):''); };
const people = [];
const used = new Set();
const add = (kind, n) => { for (let i=0;i<n;i++){ let u; do u=name(); while(used.has(u)); used.add(u); people.push({u,kind}); } };
add('core', 34); add('warm', 70); add('gone', 14); add('new', 16); add('rare', 60);
const P = 40, now = Math.floor(Date.parse('2026-12-14T12:00:00Z')/1000), day = 86400;
const colors = ['#e8a87c','#85cdca','#c38d9e','#41b3a3','#e27d60','#8d8741','#659dbd','#daad86','#bc986a','#fbeec1'];
const thumb = i => 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${colors[i%10]}"/><stop offset="1" stop-color="${colors[(i*3+4)%10]}"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="${30+(i*13)%40}" cy="${34+(i*7)%30}" r="${10+i%9}" fill="#fff" opacity=".45"/></svg>`);
const posts = Array.from({length:P},(_,i)=>({ code:'Dm'+(1000+i).toString(36)+'x'+i, pk:String(9e6+i), takenAt: now - (P-i)*2.2*day|0, type: i%5===0?'carousel':'photo' }));
const prob = (p, i) => ({ core: .85, warm: .32, rare: .07, gone: i < 26 ? .75 : 0, new: i >= 35 ? .85 : 0 })[p.kind];
const likes = posts.map((_, i) => people.filter(p => rnd() < prob(p, i)).map(p => p.u));
const profile = core.emptyProfile('studio.lumen');
profile.userId = '5550001'; profile.fullName = 'Studio Lumen';
// Сканы: каждые ~6 дней, каждый видит опубликованные к тому времени посты.
for (let t = posts[8].takenAt + day; t <= now; t += 6*day) {
  const scanId = new Date(t*1000).toISOString();
  const visible = posts.map((p,i)=>[p,i]).filter(([p]) => p.takenAt < t);
  for (const [p,i] of visible) {
    const grow = 1;
    const users = likes[i].slice(0, Math.ceil(likes[i].length*grow));
    core.upsertPost(profile, { ...p, likes: users.length, comments: 3 + (i*5)%11 }, scanId, { ok: true, users });
    profile.posts[p.code].thumb = thumb(i);
  }
  profile.scans.push({ id: scanId, at: scanId, checked: visible.length, complete: true, feed: { items: visible.length, photos: visible.length, videos: 0 } });
}
const following = people.filter(p => p.kind==='core' ? rnd()<.6 : rnd()<.15).map(p=>p.u).sort();
profile.following = { username: profile.username, userId: profile.userId, users: following, complete: true, checkedAt: new Date(now*1000).toISOString(), id: 'f-demo' };
profile.followingHistory = [JSON.parse(JSON.stringify(profile.following))];
const state = { version: 2, profiles: { 'studio.lumen': profile } };
process.stdout.write(JSON.stringify(state));
