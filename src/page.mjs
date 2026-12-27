// Landing page template. `t` is the dictionary from i18n/<code>.json (text may contain trusted HTML).
const C = { core: 'var(--core)', warm: 'var(--warm)', new: 'var(--new)', sleep: 'var(--sleep)', gone: 'var(--gone)' };
const attr = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Chrome Web Store listing (published 22.12.2026). Every install button points here.
export const STORE = 'https://chromewebstore.google.com/detail/ilmhmgfefpmiljphmcceokedmkjdoinc';
const strip = s => String(s).replace(/<[^>]+>/g, '');

export function renderPage({ t, css, locale, url, alternates, languages, privacyUrl, home, site }) {
  const segColors = [C.core, C.warm, C.new, C.sleep, C.gone];
  const segVals = [[21, 12], [65, 37], [15, 9], [41, 24], [32, 18]];
  const seg = segVals.map(([n, w], i) => {
    const name = t.mock.segs[i];
    return `<div style="flex:${w};background:${segColors[i]}" title="${attr(name)} ${n}">${w >= 12 ? `<span class="w">${name}&nbsp;</span>` : ''}${n}</div>`;
  }).join('');

  const mockData = [
    [11, C.gone, [['anya.k', '15/30'], ['photo_lev', '8/30'], ['marta.sun', '16/30']]],
    [4, C.core, [['dasha.r', '3/30'], ['ivan_pro', '2/30'], ['kate.m', '2/30']]],
    [34, C.core, [['oleg.v', '4/30'], ['nika_art', '3/30'], ['sam.b', '2/30']]]];
  const cards = mockData.map((m, i) => `<div class="c" style="--k:${m[1]}"><div class="n">${m[0]}</div><div class="t">${t.mock.cards[i]}</div><div class="u">${m[2].map(u => `<bdi dir="ltr">@${u[0]}</bdi> <em>${u[1]}</em>`).join('<br>')}</div></div>`).join('');

  const insColors = [C.gone, C.gone, C.core, C.new, C.sleep, C.core];
  const ins = t.insights.items.map((x, i) => `<div class="ic" style="--k:${insColors[i]}"><span class="sw"></span><h3>${x[0]}</h3><p>${x[1]}</p></div>`).join('');

  const shotFiles = ['1-overview', '2-person', '3-churn', '4-posts', '5-reports'];
  const gal = t.screens.shots.map((s, i) => `<figure><img src="/shots/${locale.code}/screenshot-${shotFiles[i]}.webp" width="1280" height="800" loading="lazy" alt="${attr(t.screens.alt.replace('{name}', strip(s[0])))}"><figcaption><b>${s[0]}</b> — ${s[1]}</figcaption></figure>`).join('');

  const segs = t.segments.items.map((s, i) => `<div class="sr" style="--k:${segColors[i]}"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('');
  const sbVals = [50, 30, 20];
  const sb = t.segments.bars.map((b, i) => `<div><div class="l"><span>${b}</span><b>${sbVals[i]}%</b></div><div class="trk"><div style="width:${sbVals[i] * 2}%"></div></div></div>`).join('');

  const steps = t.how.steps.map((s, i) => `<div class="st"><span class="k">${i + 1}</span><h3>${s[0]}</h3><p>${s[1]}</p></div>`).join('');
  const feat = t.features.items.map(f => `<div><b>${f[0]}</b><p>${f[1]}</p></div>`).join('');
  const pv = t.privacy.items.map(p => `<div><b>${p[0]}</b><p>${p[1]}</p></div>`).join('');
  const relColors = [C.core, C.sleep, '#7c879f'];
  const rel = t.honest.items.map((r, i) => `<div class="rl" style="--k:${relColors[i]}"><span class="dot"></span><p><b>${r[0]}</b> — ${r[1]}</p></div>`).join('');
  const li = a => a.map(x => `<li>${x}</li>`).join('');
  const inst = t.install.steps.map(s => `<li><div><b>${s[0]}</b><p>${s[1]}</p></div></li>`).join('');
  const faq = t.faq.items.map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('');

  const langMenu = languages.map(l => `<li><a href="${l.href}" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.current ? ' aria-current="page"' : ''}>${l.name}</a></li>`).join('');
  const langFoot = languages.map(l => `<a href="${l.href}" hreflang="${l.hreflang}" lang="${l.hreflang}"${l.current ? ' aria-current="page"' : ''}>${l.name}</a>`).join('');
  const current = languages.find(l => l.current);

  const ld = {
    '@context': 'https://schema.org', '@type': 'SoftwareApplication',
    name: 'Likes Scanner for Instagram', applicationCategory: 'BrowserApplication', operatingSystem: 'Chrome',
    description: t.meta.description, url, inLanguage: locale.hreflang,
    downloadUrl: STORE, installUrl: STORE,
    offers: [
      { '@type': 'Offer', name: 'Free', price: '0', priceCurrency: 'USD' },
      { '@type': 'Offer', name: 'Pro', price: '9.99', priceCurrency: 'USD' }],
  };
  const faqLd = {
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: locale.hreflang,
    mainEntity: t.faq.items.map(f => ({ '@type': 'Question', name: strip(f[0]), acceptedAnswer: { '@type': 'Answer', text: strip(f[1]) } })),
  };
  const json = o => JSON.stringify(o).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="${locale.hreflang}"${locale.dir ? ` dir="${locale.dir}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${attr(t.meta.title)}</title>
<meta name="description" content="${attr(t.meta.description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<meta name="google-site-verification" content="Ox3tKNdILFXY8SzK99mWdgmbtGqa8QzhbRxvicSXXS0">
<meta name="msvalidate.01" content="15A6062331DFEBD6F65040174CCBC18C">
<meta name="yandex-verification" content="fd5da43dddc8933b">
<meta name="theme-color" content="#0a0f1d">
${alternates.map(a => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Likes Scanner for Instagram">
<meta property="og:title" content="${attr(t.meta.title)}">
<meta property="og:description" content="${attr(t.meta.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site}/shots/${locale.code}/og.jpg">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="800">
<meta property="og:locale" content="${t.meta.ogLocale}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${json(ld)}</script>
<script type="application/ld+json">${json(faqLd)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;800&display=swap" rel="stylesheet">
<style>
${css}
</style>
</head>
<body>

<nav>
  <div class="in">
    <a class="logo" href="#top" aria-label="${attr(t.ui.toTop)}">
      <svg width="30" height="30" viewBox="0 0 30 30" aria-hidden="true"><rect width="30" height="30" rx="8" fill="#6d72f2"/><rect x="6" y="17" width="4" height="7" rx="1.5" fill="#5fe0a8"/><rect x="13" y="11" width="4" height="13" rx="1.5" fill="#aab4ff"/><rect x="20" y="6" width="4" height="18" rx="1.5" fill="#fff"/></svg>
      <span>Likes Scanner <span class="for">for Instagram</span></span>
    </a>
    <div class="links">
      <a href="#insights">${t.nav.features}</a>
      <a href="#screens">${t.nav.screens}</a>
      <a href="#privacy">${t.nav.privacy}</a>
      <a href="#pricing">${t.nav.plans}</a>
      <a href="#faq">${t.nav.faq}</a>
      <details class="lang">
        <summary aria-label="${attr(t.ui.language)}"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>${current.code.split('-')[0].toUpperCase()}</summary>
        <ul>${langMenu}</ul>
      </details>
      <a class="btn b1" href="${STORE}" target="_blank" rel="noopener">${t.nav.install}</a>
    </div>
  </div>
</nav>

<header class="band hero" id="top">
  <div class="in hg">
    <div>
      <span class="pill"><span class="dot"></span>${t.hero.pill}</span>
      <h1>${t.hero.h1}</h1>
      <p class="lead">${t.hero.lead}</p>
      <div class="row">
        <a class="btn b1" href="${STORE}" target="_blank" rel="noopener">${t.hero.cta1}</a>
        <a class="btn b2" href="#how">${t.hero.cta2}</a>
      </div>
      <ul class="ticks">${li(t.hero.ticks)}</ul>
    </div>

    <figure class="app" style="margin:0" aria-label="${attr(t.mock.aria)}">
      <div class="bar"><i></i><i></i><i></i><span>${t.mock.bar}</span></div>
      <div class="ab">
        <div class="tabs">${t.mock.tabs.map(x => `<b>${x}</b>`).join('')}</div>
        <div class="ah"><strong>${t.mock.title.replace(/@[\w.]+/g, m => `<bdi dir="ltr">${m}</bdi>`)}</strong><span class="small">${t.mock.meta}</span></div>
        <div class="seg">${seg}</div>
        <div class="cards">${cards}</div>
        <p class="small mocknote">${t.mock.note}</p>
      </div>
    </figure>
  </div>
</header>

<main>
<section class="band alt" id="insights">
  <div class="in">
    <div class="sh">
      <h2>${t.insights.h2}</h2>
      <p class="lead">${t.insights.lead}</p>
    </div>
    <div class="grid3">${ins}</div>
  </div>
</section>

<section class="band" id="screens">
  <div class="in">
    <div class="sh">
      <h2>${t.screens.h2}</h2>
      <div class="row"><button class="btn b2" id="prev" type="button" aria-label="${attr(t.screens.prev)}">←</button><button class="btn b2" id="next" type="button" aria-label="${attr(t.screens.next)}">→</button></div>
    </div>
    <div class="gal" id="gal" tabindex="0" aria-label="${attr(t.screens.galAria)}">${gal}</div>
    <p class="small" style="margin-top:12px">${t.screens.note}</p>
  </div>
</section>

<section class="band alt" id="segments">
  <div class="in two">
    <div>
      <h2>${t.segments.h2}</h2>
      <p class="lead" style="margin:18px 0 28px">${t.segments.lead}</p>
      <div class="segs">${segs}</div>
    </div>
    <div class="score">
      <p class="small">${t.segments.scoreLabel}</p>
      <div class="big">0–100</div>
      <div class="sb">${sb}</div>
      <p class="small" style="margin-top:18px">${t.segments.scoreNote}</p>
    </div>
  </div>
</section>

<section class="band" id="how">
  <div class="in">
    <div class="sh"><h2>${t.how.h2}</h2></div>
    <div class="steps">${steps}</div>
  </div>
</section>

<section class="band alt" id="features">
  <div class="in">
    <div class="sh"><h2>${t.features.h2}</h2></div>
    <div class="feat">${feat}</div>
  </div>
</section>

<section class="band priv" id="privacy">
  <div class="in">
    <h2>${t.privacy.h2}</h2>
    <p class="lead" style="margin-top:16px">${t.privacy.lead.replace('{privacyUrl}', privacyUrl)}</p>
    <div class="pv">${pv}</div>
  </div>
</section>

<section class="band" id="honest">
  <div class="in two">
    <div>
      <h2>${t.honest.h2}</h2>
      <p class="lead" style="margin-top:18px">${t.honest.lead}</p>
    </div>
    <div class="rel">${rel}</div>
  </div>
</section>

<section class="band alt" id="pricing">
  <div class="in">
    <div class="sh">
      <h2>${t.plans.h2}</h2>
      <p class="lead">${t.plans.lead}</p>
    </div>
    <div class="plans">
      <div class="pl">
        <h3>Free</h3>
        <p class="price"><b>$0</b></p>
        <p class="lim">${t.plans.free.lim}</p>
        <ul>${li(t.plans.free.items)}</ul>
        <a class="btn b2" href="${STORE}" target="_blank" rel="noopener">${t.plans.free.btn}</a>
      </div>
      <div class="pl hot">
        <span class="tag">${t.plans.pro.tag}</span>
        <h3>Pro</h3>
        <p class="price"><s>$29.99</s> <b>$9.99</b> <span>${t.plans.pro.once}</span></p>
        <p class="lim">${t.plans.pro.lim}</p>
        <ul>${li(t.plans.pro.items)}</ul>
        <a class="btn b1" href="${STORE}" target="_blank" rel="noopener">${t.plans.pro.btn}</a>
      </div>
    </div>
    <p class="note">${t.plans.note}</p>
  </div>
</section>

<section class="band" id="install">
  <div class="in two">
    <div>
      <h2>${t.install.h2}</h2>
      <p class="lead" style="margin-top:18px">${t.install.lead}</p>
      <div class="row" style="margin-top:22px"><a class="btn b1" href="${STORE}" target="_blank" rel="noopener">${t.hero.cta1}</a></div>
    </div>
    <ol class="inst">${inst}</ol>
  </div>
</section>

<section class="band alt" id="faq">
  <div class="in">
    <div class="sh"><h2>${t.faq.h2}</h2></div>
    <div>${faq}</div>
  </div>
</section>

<section class="band cta">
  <div class="in">
    <div>
      <h2>${t.cta.h2}</h2>
      <p>${t.cta.p}</p>
    </div>
    <a class="btn" href="${STORE}" target="_blank" rel="noopener">${t.cta.btn}</a>
  </div>
</section>
</main>

<footer>
  <div class="in">
    <p>${t.footer.disclaimer}</p>
    <p><a href="${privacyUrl}">${t.footer.privacyLink}</a> · <a href="/terms">${t.footer.termsLink}</a> · <a href="/refund">${t.footer.refundLink}</a> · <a href="mailto:support@likesscanner.com">support@likesscanner.com</a> · <button class="cks" type="button">${t.cookies.settings}</button></p>
    <p>${t.footer.tos}</p>
    <p class="langs">${langFoot}</p>
  </div>
</footer>

<script>
{
const gal=document.getElementById('gal');
const rtl=document.dir==='rtl';
const go=d=>{const w=gal.firstElementChild.offsetWidth+16;gal.scrollBy({left:(rtl?-d:d)*w,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
document.getElementById('prev').onclick=()=>go(-1);document.getElementById('next').onclick=()=>go(1);
gal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();go(rtl?-1:1)}if(e.key==='ArrowLeft'){e.preventDefault();go(rtl?1:-1)}});
document.addEventListener('click',e=>{const d=document.querySelector('details.lang[open]');if(d&&!d.contains(e.target))d.open=false});
}
</script>
<script src="/consent.js" data-text="${attr(t.cookies.text)}" data-accept="${attr(t.cookies.accept)}" data-decline="${attr(t.cookies.decline)}" data-settings="${attr(t.cookies.settings)}" data-privacy="${attr(t.footer.privacyLink)}"></script>
</body>
</html>
`;
}
