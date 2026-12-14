/*
 * Region pricing (decided by Afiq, 14 Dec 2026).
 *
 * The pages on disk are the USD version, shown to everyone outside Malaysia.
 * They hold no MYR price and no hint that one exists.
 *
 * Same logic as homebase-funnel/middleware.js; keep the two in step.
 *
 * Visitors in Malaysia get the MYR version. This middleware runs on Vercel
 * before the page is served: it fetches the USD page and swaps every block
 * marked <!--r:key-->...<!--/r--> for the MYR text in MY below. The MYR text
 * lives only in this server file, so it never reaches a non-Malaysian browser.
 *
 * Who counts as Malaysian, in order:
 *   1. ?r=my or ?r=intl on the link (outreach links, testing). Saved in a cookie for 90 days.
 *   2. The hb_region cookie from an earlier visit.
 *   3. The visitor's country from their IP (Vercel's x-vercel-ip-country header).
 */

export const config = {
  matcher: ['/', '/index', '/index.html', '/blog', '/blog/:path*'],
};

const BYPASS = 'x-hb-src';
const COOKIE = 'hb_region';

const BANNER =
  '<div class="region-banner" role="note" style="background:#0f3b32;color:#fff;text-align:center;padding:10px 16px;font:500 14px/1.4 \'Plus Jakarta Sans\',system-ui,sans-serif">' +
  'Visiting from Malaysia? You&#39;re seeing our offer for Malaysian coaches, in MYR.</div>';

/* Key -> MYR replacement. Every key must exist in the USD pages. */
const MY = {
  "footer-base": "<p class=\"small muted\">Based in Kuala Lumpur, working with coaches across Malaysia.</p>",
  "blog-meta": "<meta name=\"description\" content=\"Notes on owned marketing for coaches in Malaysia, from the founder of HomeBase.\">",
  "plan-full": "<p><span class=\"am-price am-price-founding\">MYR 10,000</span><span class=\"am-price-tag\">founding</span></p>\n              <p class=\"data plan-meta\">Standard MYR 20,000 \u00b7 paid 50/50</p>",
  "plan-brain": "<p><span class=\"am-price\">MYR 2,500</span><span class=\"am-price-tag\">founding</span></p>\n              <p class=\"data plan-meta\">Standard MYR 5,000</p>",
  "plan-agent": "<p><span class=\"am-price\">MYR 2,500</span><span class=\"am-price-tag\">founding</span></p>\n              <p class=\"data plan-meta\">Standard MYR 5,000</p>",
  "plan-os": "<p><span class=\"am-price\">MYR 5,000</span><span class=\"am-price-tag\">founding</span></p>\n              <p class=\"data plan-meta\">Standard MYR 10,000</p>",
  "plans-note": "<p class=\"small muted plans-note\">Any founding-price build uses one of the 5 places. Running costs such as Claude Pro and your GHL plan are paid by you directly. At today's list prices, they start from about RM650 a month, plus WhatsApp messaging charges based on how many conversations you have. Ad spend is separate, paid to Meta, on the budget you set. One build fee. Any monthly support is optional, from MYR 2,500/month, with a lower locked rate for founding clients.</p>",
  "faq-costs": "<p>Running costs such as Claude Pro and your GHL plan go to those providers directly. At today's list prices, they start from about RM650 a month, plus WhatsApp messaging charges based on how many conversations you have. Ad spend is separate, paid to Meta, on the budget you set. Ongoing support from us is optional.</p>",
  "faq-smaller": "<p>Yes. You can start with your Business Brain on its own: MYR 5,000, or MYR 2,500 at the founding price. You can add the other builds later.</p>",
  "banner": BANNER,
};

function readCookie(req, name) {
  const m = (req.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? m[1] : '';
}

export default async function middleware(request) {
  if (request.headers.get(BYPASS)) return; // our own fetch of the USD page
  const url = new URL(request.url);
  const asked = (url.searchParams.get('r') || '').toLowerCase();
  const fromLink = asked === 'my' || asked === 'intl' ? asked : '';
  const region = fromLink || readCookie(request, COOKIE) ||
    ((request.headers.get('x-vercel-ip-country') || '').toUpperCase() === 'MY' ? 'my' : 'intl');
  const setCookie = fromLink ? `${COOKIE}=${fromLink}; Path=/; Max-Age=7776000; SameSite=Lax; Secure` : '';

  if (region !== 'my') {
    if (!setCookie) return; // plain static USD page
    const page = await fetch(url, { headers: { [BYPASS]: '1', cookie: request.headers.get('cookie') || '' } });
    const res = new Response(page.body, page);
    res.headers.append('set-cookie', setCookie);
    return res;
  }

  let page;
  try {
    page = await fetch(url, { headers: { [BYPASS]: '1', cookie: request.headers.get('cookie') || '' } });
  } catch (e) {
    return; // never break the page: fall back to the static version
  }
  if (!page.ok || !(page.headers.get('content-type') || '').includes('text/html')) return;
  const html = (await page.text()).replace(/<!--r:([a-z0-9-]+)-->[\s\S]*?<!--\/r-->/g,
    (whole, key) => (key in MY ? MY[key] : whole))
    /* Send Malaysian visitors on to the MYR application form. */
    .replace(/homebase-funnel\.vercel\.app\/apply\.html"/g, 'homebase-funnel.vercel.app/apply.html?r=my"');
  const headers = new Headers({ 'content-type': 'text/html; charset=utf-8', 'cache-control': 'private, no-store' });
  if (setCookie) headers.append('set-cookie', setCookie);
  return new Response(html, { status: 200, headers });
}
