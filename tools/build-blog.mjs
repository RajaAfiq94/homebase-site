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
 *   focus: 62% 50%      (optional: which part of the cover shows in the arch. Default 50% 50%)
 *   draft: true          (optional: leaves the post out of the build)
 *   sources: ...         (optional)
 *   ---
 *   Figure (optional): blog/_posts/<slug>.figure.html. First line "after: <some words>" picks the
 *   paragraph it follows; the rest is the HTML. It must only repeat facts from the post.
 *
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
const V = '20261228c';  // raise this when css or js changes, so browsers fetch the new file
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
  }).join('\n');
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
  const figFile = at('blog/_posts', slug + '.figure.html');
  const fig = fs.existsSync(figFile) ? fs.readFileSync(figFile, 'utf8').match(/^after: (.*)\n([\s\S]*)$/) : null;
  return { ...meta, slug, fig: fig && { after: fig[1], html: fig[2].trim() }, body: m[2], when, mins: Math.max(2, Math.round(m[2].split(/\s+/).length / 200)) };
}

const nav = [['/#how', 'How it works'], ['/#team', 'Your team'], ['/#about', 'About'], ['/#pricing', 'Plans'], ['/#faq', 'FAQ']];
const navItems = nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('') + '<li><a href="/blog" aria-current="true">Blog</a></li>';

const page = ({ title, head, main }) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>${esc(title)} | HomeBase</title>
${head}
  <meta name="theme-color" content="#0a2821">
  <link rel="icon" type="image/svg+xml" href="/assets/homebase-app-icon.svg">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="/css/site.css?v=${V}">
  <link rel="stylesheet" href="/css/blog.css?v=${V}">
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<!--r:banner--><!--/r-->
<header class="nav"><div class="wrap">
<a href="/" aria-label="HomeBase home"><picture><source media="(max-width:480px)" srcset="/assets/homebase-mark-reversed.svg"><img src="/assets/homebase-logo-reversed.svg" alt="HomeBase" width="561" height="90"></picture></a>
<ul id="menu">${navItems}</ul>
<a class="btn s" href="${APPLY}">Build My Free Demo</a>
<button class="tog" type="button" aria-label="Menu" aria-expanded="false" aria-controls="menu"><span><i></i><i></i></span></button>
</div></header>
<main id="main">
${main}
</main>
<footer class="foot"><div class="wrap"><div class="g">
<div><img src="/assets/homebase-logo-reversed.svg" alt="HomeBase" width="561" height="90"><p>A marketing team that works for your coaching practice alone. Built once, yours to keep.</p><!--r:footer-base--><p>Based in Kuala Lumpur, working with coaches wherever they are.</p><!--/r--></div>
<nav aria-label="Pages"><h2>Pages</h2><ul class="pg2">${nav.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join('')}<li><a href="/blog">Blog</a></li><li><a href="${APPLY}">Apply</a></li></ul></nav>
<div><h2>Contact</h2><ul><li><a href="https://wa.me/60123347165">WhatsApp +60 12-334 7165</a></li><li><a href="mailto:afiq@theleverageadvantage.com">afiq@theleverageadvantage.com</a></li><li><a href="https://instagram.com/tlg.homebase">Instagram @tlg.homebase</a></li></ul></div>
</div><div class="e"><span>© ${new Date().getUTCFullYear()} TLG HomeBase</span><a href="https://homebase-funnel.vercel.app/privacy.html">Privacy notice</a></div></div></footer>
<script src="/js/source.js?v=20261228a" defer></script>
<script src="/js/site.js?v=${V}" defer></script>
<script src="/js/subscribe.js?v=${V}" defer></script>
</body>
</html>
`;

const arch = (p, eager) => `<div class="arch">${fs.existsSync(at('assets/blog/covers', p.slug + '.jpg'))
  ? `<img src="/assets/blog/covers/${p.slug}.jpg" alt="" width="1200" height="800" style="object-position:${esc(p.focus || '50% 50%')}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'}>`
  : '<img class="is-mark" src="/assets/homebase-mark-reversed.svg" alt="" width="64" height="64">'}</div>`;
const meta = (p, lead = p.topic) => `<p class="meta">${lead ? esc(lead) + ', ' : ''}${p.when}, ${p.mins}&nbsp;min&nbsp;read</p>`;
const item = (p, h) => `<li>${arch(p)}<div>${meta(p)}<${h}><a href="/blog/${p.slug}">${esc(p.title)}</a></${h}><p>${esc(p.description)}</p></div></li>`;
const list = (ps, h) => `<ul class="post-l">\n${ps.map(p => item(p, h)).join('\n')}\n</ul>`;
const demo = `<section class="inv"><div class="wrap"><div class="t"><h2>I build a short demo on your own coaching business before you decide anything.</h2><a class="btn" href="${APPLY}">Build My Free Demo</a></div><div class="arch"><img src="/assets/afiq.jpg" alt="Afiq, founder of HomeBase" width="800" height="800" loading="lazy"></div></div></section>`;
const signup = `<section class="sec sub" id="brain-lite"><div class="wrap"><div><h2>Get Brain Lite, free</h2><p class="lead">A guide and prompt pack to teach Claude your business in under an hour, so what it writes sounds like you. Plus the HomeBase newsletter. Unsubscribe any time.</p></div>
<form novalidate><label for="fn">First name<input id="fn" type="text" name="first_name" autocomplete="given-name"></label><label for="em">Email<input id="em" type="email" name="email" autocomplete="email"></label>
<label class="ok consent" for="ok"><input id="ok" type="checkbox" name="consent"><span>Send me Brain Lite and the HomeBase newsletter. I agree that TLG HomeBase may email me, and process my details as set out in the <a href="https://homebase-funnel.vercel.app/privacy.html" target="_blank" rel="noopener">privacy notice</a>.</span></label>
<button class="btn" type="submit">Send me Brain Lite</button><p class="hb-sub-msg" aria-live="polite"></p></form></div></section>`;

// Adds the figure and the contents list to a post's HTML.
function article(p) {
  let html = markdown(p.body);
  if (p.fig) {
    const i = html.indexOf(p.fig.after), end = i < 0 ? -1 : html.indexOf('</p>', i) + 4;
    if (end < 4) throw new Error(`${p.slug}: the figure's "after" words are not in the post`);
    html = html.slice(0, end) + '\n' + p.fig.html + html.slice(end);
  }
  const heads = [];
  html = html.replace(/<h2>(.*?)<\/h2>/g, (_, t) => `<h2 id="s${heads.push(t)}">${t}</h2>`);
  if (p.sources) html += `\n<p class="sources">Sources: ${inline(p.sources)}</p>`;
  return { html, toc: heads.map((t, i) => `<a href="#s${i + 1}">${t}</a>`).join('') };
}

// The three posts after this one, going back to the newest at the end.
const next = p => [1, 2, 3].map(k => posts[(posts.indexOf(p) + k) % posts.length]).filter((q, i, all) => q !== p && all.indexOf(q) === i);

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
  main: (({ html, toc }) => `<article>
<header class="top-b art"><div class="wrap"><div class="t"><a class="back" href="/blog">All posts</a>${meta(p)}<h1>${esc(p.title)}</h1><div class="by"><img src="/assets/afiq.jpg" alt="" width="52" height="52"><p>By Afiq<span>Founder of HomeBase</span></p></div></div>${arch(p, true)}</div></header>
<div class="wrap read on-paper"><nav class="toc" aria-label="In this article">${toc ? '<p>In this article</p>' + toc : ''}</nav><div class="prose">
${html}
</div></div>
</article>
${demo}
<section class="sec more on-paper"><div class="wrap"><h2>Keep reading</h2>${list(next(p), 'h3')}</div></section>
${signup}`)(article(p)),
});

// Newest post leads, the next eight sit in a grid of four, older ones fold away.
const GRID = 8;
const indexPage = ([first, ...rest]) => {
  const shown = rest.slice(0, GRID), older = rest.slice(GRID);
  return page({
    title: 'Blog',
    head: `  <!--r:blog-meta--><meta name="description" content="Notes on owned marketing for coaches, from the founder of HomeBase."><!--/r-->
  <link rel="canonical" href="${SITE}/blog">`,
    main: `<section class="top-b idx"><div class="wrap"><div class="t"><div class="head"><h1>Notes on owned marketing for coaches</h1><p class="lead">Short, practical pieces on enquiries, follow-up and keeping your marketing yours. Written by Afiq.</p></div>
<article class="new">${meta(first, 'Newest')}<h2><a href="/blog/${first.slug}">${esc(first.title)}</a></h2><p>${esc(first.description)}</p><a class="btn" href="/blog/${first.slug}">${esc(first.button || 'Read the article')}</a></article></div>${arch(first, true)}</div></section>
<section class="sec on-paper"><div class="wrap">${list(shown, 'h2')}${older.length ? `
<details class="older"><summary class="btn g">Show ${older.length} older article${older.length > 1 ? 's' : ''}</summary>${list(older, 'h2')}</details>` : ''}</div></section>
${signup}
${demo}`,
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
