/*
 * Builds the blog from blog/_posts/*.md: one page per post, blog/index.html, sitemap.xml
 * and a 1200x627 share image per post (assets/blog/<slug>.png, the LinkedIn preview card).
 *
 *   node tools/build-blog.mjs            build everything (share images need Playwright)
 *   node tools/build-blog.mjs --no-img   skip the share images (missing covers are still made)
 *
 * Post file: blog/_posts/<slug>.md
 *   ---
 *   title: ...
 *   description: one or two sentences (blog index + LinkedIn preview)
 *   date: 2026-12-22
 *   topic: Enquiries     (optional: small label on the blog page, one or two words)
 *   button: See where they stop   (optional: button text, max 28 characters, says what the
 *                        reader gets. Default: Read the article)
 *   photo: 341           (optional: picsum.photos id for the cover. The build turns it green and
 *                        saves assets/blog/covers/<slug>.jpg once; delete that file to redo it.
 *                        Pick a calm photo that fits the topic, with no logos. Left out, the
 *                        build picks one that no other post uses.)
 *   draft: true          (optional: leaves the post out of the build)
 *   sources: ...         (optional)
 *   ---
 *   Body: paragraphs, ## headings, - and 1. lists, > quotes, **bold**, [links](https://...)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://homebase-site.vercel.app';
const APPLY = 'https://homebase-funnel.vercel.app/apply.html';
const CSS_V = '20261222b';
const BLOG_CSS_V = '20261222c';
const at = (...p) => path.join(ROOT, ...p);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s)
  .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
  .replace(/\[([^\]]+)\]\((https?:[^)\s]+|\/[^)\s]*)\)/g, '<a href="$2">$1</a>');

function markdown(src) {
  return src.trim().split(/\n\s*\n/).map(b => {
    const lines = b.trim().split('\n');
    if (b.startsWith('## ')) return `<h2>${inline(b.slice(3))}</h2>`;
    if (b.startsWith('> ')) return `<blockquote><p>${inline(lines.map(l => l.replace(/^> ?/, '')).join(' '))}</p></blockquote>`;
    if (lines.every(l => /^- /.test(l))) return `<ul>\n${lines.map(l => `  <li>${inline(l.slice(2))}</li>`).join('\n')}\n</ul>`;
    if (lines.every(l => /^\d+\. /.test(l))) return `<ol>\n${lines.map(l => `  <li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('\n')}\n</ol>`;
    return `<p>${inline(lines.join(' '))}</p>`;
  }).join('\n').replace(/^/gm, '          ');
}

function load(file) {
  const raw = fs.readFileSync(at('blog/_posts', file), 'utf8');
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${file}: missing front matter`);
  const meta = Object.fromEntries(m[1].split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  for (const k of ['title', 'description', 'date']) if (!meta[k]) throw new Error(`${file}: missing ${k}`);
  if (meta.button && meta.button.length > 28) throw new Error(`${file}: button text is over 28 characters`);
  const slug = file.replace(/\.md$/, '');
  const d = new Date(meta.date + 'T00:00:00Z');
  const when = `${d.getUTCDate()} ${d.toLocaleString('en-GB', { month: 'short', timeZone: 'UTC' })} ${d.getUTCFullYear()}`;
  return { ...meta, slug, body: m[2], when, mins: Math.max(2, Math.round(m[2].split(/\s+/).length / 200)) };
}

const nav = [['/#how', 'How it works'], ['/#team', 'Your team'], ['/#about', 'About'], ['/#pricing', 'Plans'], ['/#faq', 'FAQ']];
const navItems = nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('') + '<li><a href="/blog" aria-current="page">Blog</a></li>';

const page = ({ title, head, main }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | HomeBase</title>
${head}
  <link rel="icon" type="image/svg+xml" href="/assets/homebase-app-icon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=DM+Mono:wght@400;500&display=swap">
  <link rel="stylesheet" href="/css/site.css?v=${CSS_V}">
  <link rel="stylesheet" href="/css/blog.css?v=${BLOG_CSS_V}">
  <script>document.documentElement.classList.add('js');</script>
</head>
<body>
<!--r:banner--><!--/r-->
  <a class="skip-link" href="#main">Skip to content</a>
  <svg width="0" height="0" style="position:absolute" aria-hidden="true">
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></symbol>
  </svg>
  <header class="nav" id="nav">
    <div class="wrap nav-inner">
      <a class="nav-logo" href="/" aria-label="HomeBase home">
        <img class="nav-full" src="/assets/homebase-logo.svg" alt="HomeBase" width="200" height="32">
        <img class="nav-mark" src="/assets/homebase-mark.svg" alt="HomeBase" width="32" height="32">
      </a>
      <nav aria-label="Main"><ul class="nav-links">${navItems}</ul></nav>
      <div class="nav-right">
        <a class="am-btn nav-cta" href="${APPLY}">Build My Free Demo</a>
        <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-sheet" aria-label="Open menu">
          <svg class="icon icon-open" aria-hidden="true"><use href="#i-menu"/></svg>
          <svg class="icon icon-close" aria-hidden="true"><use href="#i-x"/></svg>
        </button>
      </div>
    </div>
    <div class="nav-sheet" id="nav-sheet" hidden><ul class="wrap">${navItems}</ul></div>
  </header>

  <main id="main">
${main}
  </main>
  <footer class="footer">
    <div class="wrap">
      <div class="footer-grid">
        <div class="footer-brand">
          <img src="/assets/homebase-logo.svg" alt="HomeBase" width="200" height="32">
          <p class="body">A marketing team that works for your coaching practice alone. Built once, yours to keep.</p>
          <!--r:footer-base--><p class="small muted">Based in Kuala Lumpur, working with coaches wherever they are.</p><!--/r-->
        </div>
        <nav aria-labelledby="f-pages">
          <h2 class="label" id="f-pages">Pages</h2>
          <ul>
${nav.map(([h, t]) => `            <li><a href="${h}">${t}</a></li>`).join('\n')}
            <li><a href="/blog">Blog</a></li>
            <li><a href="${APPLY}">Build My Free Demo</a></li>
          </ul>
        </nav>
        <div>
          <h2 class="label" id="f-contact">Contact</h2>
          <ul aria-labelledby="f-contact">
            <li><a href="https://wa.me/60123347165">WhatsApp +60 12-334 7165</a></li>
            <li><a href="mailto:afiq@theleverageadvantage.com">Email afiq@theleverageadvantage.com</a></li>
            <li><a href="https://instagram.com/tlg.homebase" target="_blank" rel="noopener">Instagram @tlg.homebase</a></li>
          </ul>
        </div>
      </div>
      <div class="footer-bottom small muted">
        <span>© ${new Date().getUTCFullYear()} TLG HomeBase</span>
        <a href="https://homebase-funnel.vercel.app/privacy.html">Privacy notice</a>
      </div>
    </div>
  </footer>

  <script src="/js/source.js?v=20261228a" defer></script>
  <script src="/js/site.js" defer></script>
  <script src="/js/subscribe.js?v=20261228a" defer></script>
</body>
</html>
`;

const postPage = p => page({
  title: p.title,
  head: `  <meta name="description" content="${esc(p.description)}">
  <link rel="canonical" href="${SITE}/blog/${p.slug}">
  <meta property="og:type" content="article">
  <meta property="og:site_name" content="HomeBase">
  <meta property="og:url" content="${SITE}/blog/${p.slug}">
  <meta property="og:title" content="${esc(p.title)}">
  <meta property="og:description" content="${esc(p.description)}">
  <meta property="og:image" content="${SITE}/assets/blog/${p.slug}.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="627">
  <meta property="article:published_time" content="${p.date}">
  <meta name="author" content="Afiq Kamarudin">
  <meta name="twitter:card" content="summary_large_image">`,
  main: `    <article class="sec post">
      <div class="wrap post-wrap">
        <p class="post-back small"><a href="/blog">← All posts</a></p>
        <span class="eyebrow">Blog · ${p.when} · ${p.mins} min read</span>
        <h1 class="display-l">${esc(p.title)}</h1>
        <p class="small muted post-byline">By Afiq, founder of HomeBase</p>
        <div class="prose">
${markdown(p.body)}${p.sources ? `\n          <p class="sources small muted">Sources: ${inline(p.sources)}</p>` : ''}
        </div>
        <aside class="post-cta">
          <p class="label">See it on your own business</p>
          <p class="body-l">I build a short demo on your own coaching business before you decide anything.</p>
          <a class="am-btn am-btn-primary" href="${APPLY}">Build My Free Demo</a>
        </aside>
      </div>
    </article>`,
});

const cover = (p, eager) => fs.existsSync(at('assets/blog/covers', p.slug + '.jpg'))
  ? `<img src="/assets/blog/covers/${p.slug}.jpg" alt="" width="1200" height="800"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`
  : '<img class="is-mark" src="/assets/homebase-mark-reversed.svg" alt="" width="64" height="64">';
const meta = p => `${p.topic ? `<span class="tag">${esc(p.topic)}</span>` : ''}<span class="label">${p.when} · ${p.mins} min read</span>`;
const btn = p => `${esc(p.button || 'Read the article')} <span class="arrow">→</span>`;

const card = p => `          <li class="card">
            <div class="card-pic">${cover(p)}</div>
            <div class="card-body">
              <p class="card-meta">${meta(p)}</p>
              <h2 class="card-title"><a href="/blog/${p.slug}">${esc(p.title)}</a></h2>
              <p class="card-text body muted">${esc(p.description)}</p>
              <span class="am-btn am-btn-primary card-btn" aria-hidden="true">${btn(p)}</span>
            </div>
          </li>`;

// Newest post is the feature. The next ones fill a 3-column grid, and the demo tile takes
// whatever is left of the last row, so the grid never ends in a hole. Older posts fold away.
const GRID = 9;
const indexPage = ([first, ...rest]) => {
  const shown = rest.slice(0, GRID), older = rest.slice(GRID);
  const demo = `          <li class="demo demo-${3 - shown.length % 3} demo-m${2 - shown.length % 2}">
            <div class="demo-body">
            <p class="label">See it on your own business</p>
            <p class="demo-title">I build a short demo on your own coaching business before you decide anything.</p>
            <a class="am-btn am-btn-on-field" href="${APPLY}">Build My Free Demo</a>
            </div>
            <img class="demo-pic" src="/assets/afiq.jpg" alt="Afiq, founder of HomeBase" loading="lazy">
          </li>`;
  return page({
    title: 'Blog',
    head: `  <!--r:blog-meta--><meta name="description" content="Notes on owned marketing for coaches, from the founder of HomeBase."><!--/r-->
  <link rel="canonical" href="${SITE}/blog">`,
    main: `    <section class="sec blog">
      <div class="wrap">
        <div class="blog-head">
          <div>
            <span class="eyebrow">The HomeBase blog</span>
            <h1 class="display-l">Notes on owned marketing for coaches</h1>
          </div>
          <p class="body-l muted">Short, practical pieces on enquiries, follow-up and keeping your marketing yours. Written by Afiq.</p>
        </div>
        <article class="feature">
          <div class="feature-pic">${cover(first, true)}</div>
          <div class="feature-body">
            <p class="card-meta"><span class="tag tag-new">Newest</span><span class="label">${first.when} · ${first.mins} min read</span></p>
            <h2 class="feature-title"><a href="/blog/${first.slug}">${esc(first.title)}</a></h2>
            <p class="body-l">${esc(first.description)}</p>
            <span class="am-btn am-btn-on-field card-btn" aria-hidden="true">${btn(first)}</span>
          </div>
        </article>
        <ul class="cards">
${[...shown.map(card), demo].join('\n')}
        </ul>${older.length ? `
        <details class="older">
          <summary class="am-btn">Show ${older.length} older article${older.length > 1 ? 's' : ''}</summary>
          <ul class="cards">
${older.map(card).join('\n')}
          </ul>
        </details>` : ''}
      </div>
    </section>`,
  });
};

const shareHtml = p => `<!doctype html><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600&display=block">
<style>*{box-sizing:border-box;margin:0}body{width:1200px;height:627px;background:#0f3b32;color:#f4f5f0;font-family:"Plus Jakarta Sans",sans-serif;padding:68px 76px;display:flex;flex-direction:column;justify-content:space-between;position:relative;overflow:hidden}
.arch{position:absolute;right:-90px;bottom:-150px;width:520px;height:520px;opacity:.13}
h1{font-family:Gabarito,sans-serif;font-weight:800;font-size:${p.title.length > 62 ? 68 : 78}px;line-height:1.08;letter-spacing:-.02em;max-width:960px;text-wrap:balance;position:relative}
.e{font-size:25px;font-weight:600;color:#e8ac2f}.f{display:flex;align-items:center;gap:18px;font-size:27px;font-weight:600}.f svg{width:50px;height:50px}</style>
<div class="arch">${fs.readFileSync(at('assets/homebase-mark-reversed.svg'), 'utf8').replace(/width="64" height="64"/, 'width="520" height="520"')}</div>
<p class="e">The HomeBase blog</p><h1>${esc(p.title)}</h1>
<div class="f">${fs.readFileSync(at('assets/homebase-mark-reversed.svg'), 'utf8')}<span>HomeBase · By Afiq Kamarudin</span></div>`;

const posts = fs.readdirSync(at('blog/_posts')).filter(f => f.endsWith('.md')).map(load)
  .filter(p => p.draft !== 'true')
  .sort((a, b) => b.date.localeCompare(a.date) || Number(a.order || 0) - Number(b.order || 0) || a.slug.localeCompare(b.slug));

// Covers: fetch the photo, crop to 3:2 and map it to HomeBase greens. Only for posts without one.
const POOL = [24, 77, 17, 160, 42, 192, 225, 305, 365, 398, 113, 129, 203, 255, 317, 326, 349, 378, 399, 180];
const duotone = async src => {
  const img = new Image(); img.src = src; await img.decode();
  const W = 1200, H = 800, k = Math.max(W / img.width, H / img.height), c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  x.drawImage(img, (W - img.width * k) / 2, (H - img.height * k) / 2, img.width * k, img.height * k);
  const d = x.getImageData(0, 0, W, H), a = d.data, hist = new Uint32Array(256), n = W * H;
  for (let i = 0; i < a.length; i += 4) hist[a[i] = Math.round(a[i] * .299 + a[i + 1] * .587 + a[i + 2] * .114)]++;
  let lo = 0, hi = 255;
  for (let s = 0; (s += hist[lo]) < n * .01;) lo++;
  for (let s = 0; (s += hist[hi]) < n * .01;) hi--;
  const stops = [[7, 31, 25], [23, 97, 75], [230, 239, 230]];
  for (let i = 0; i < a.length; i += 4) {
    const t = Math.min(1, Math.max(0, (a[i] - lo) / Math.max(1, hi - lo))) * 2, j = t < 1 ? 0 : 1;
    for (let q = 0; q < 3; q++) a[i + q] = stops[j][q] + (stops[j + 1][q] - stops[j][q]) * (t - j);
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL('image/jpeg', .8).split(',')[1];
};
const coverAt = p => at('assets/blog/covers', p.slug + '.jpg');
const bare = posts.filter(p => !fs.existsSync(coverAt(p)));
if (bare.length) {
  fs.mkdirSync(at('assets/blog/covers'), { recursive: true });
  const used = new Set(posts.map(p => Number(p.photo)));
  try {
    const { chromium } = createRequire(import.meta.url)('playwright');
    const browser = await chromium.launch();
    const tab = await browser.newPage();
    for (const p of bare) {
      const id = p.photo || POOL.find(i => !used.has(i)) || POOL[0];
      used.add(Number(id));
      if (!p.photo) console.warn(`${p.slug}: no photo set, using ${id}. Add "photo: ${id}" to the post, or pick a better one.`);
      const jpg = execFileSync('curl', ['-fsSL', '--retry', '2', `https://picsum.photos/id/${id}/1500/1000`], { maxBuffer: 2e7 });
      fs.writeFileSync(coverAt(p), Buffer.from(await tab.evaluate(duotone, 'data:image/jpeg;base64,' + jpg.toString('base64')), 'base64'));
    }
    await browser.close();
  } catch (e) { console.warn('Some covers were not made, so those cards show the HomeBase mark instead: ' + e.message.split('\n')[0]); }
}

for (const f of fs.readdirSync(at('blog'))) if (f.endsWith('.html')) fs.unlinkSync(at('blog', f));
for (const p of posts) fs.writeFileSync(at('blog', p.slug + '.html'), postPage(p));
fs.writeFileSync(at('blog/index.html'), indexPage(posts));
fs.writeFileSync(at('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE}/</loc></url>
  <url><loc>${SITE}/blog</loc></url>
${posts.map(p => `  <url><loc>${SITE}/blog/${p.slug}</loc><lastmod>${p.date}</lastmod></url>`).join('\n')}
</urlset>
`);
fs.writeFileSync(at('robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

if (!process.argv.includes('--no-img')) {
  const { chromium } = createRequire(import.meta.url)('playwright');
  fs.mkdirSync(at('assets/blog'), { recursive: true });
  const browser = await chromium.launch();
  const tab = await browser.newPage({ viewport: { width: 1200, height: 627 } });
  for (const p of posts) {
    await tab.setContent(shareHtml(p), { waitUntil: 'networkidle' });
    await tab.evaluate(() => document.fonts.ready);
    await tab.screenshot({ path: at('assets/blog', p.slug + '.png') });
  }
  await browser.close();
}
console.log(`Built ${posts.length} posts:\n` + posts.map(p => `  ${p.date}  ${p.mins} min  /blog/${p.slug}`).join('\n'));
