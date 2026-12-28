/* HomeBase site: remembers where a visitor came from, passes it to the funnel, and counts page views.
   Keep in step with js/source.js on homebase-funnel.

   The first outside source is kept for the visit; our own links never replace it.
   Nothing personal is stored, and it is gone when the tab closes. */
(function () {
  var KEY = 'hb_source';
  var OWN = ['homebase-funnel.vercel.app', 'homebase-site.vercel.app', location.hostname];
  var cut = function (v, n) { return String(v || '').slice(0, n || 200); };

  function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function save(s) { try { sessionStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage unavailable */ } }

  var tags = {}, tagged = false;
  new URLSearchParams(location.search).forEach(function (v, k) {
    k = k.toLowerCase();
    if (/^utm_[a-z_]{1,20}$/.test(k) || k === 'ref') { tags[k] = cut(v); tagged = true; }
  });
  var refHost = '';
  try { refHost = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { /* unreadable referrer */ }
  var internal = OWN.indexOf(refHost) >= 0;

  var src = read();
  if (!src || (tagged && !internal)) {
    src = Object.assign({ landing_url: cut(location.href, 500), referrer: internal ? '' : refHost }, tags);
    save(src);
  }
  var via = 'site ' + location.pathname;
  window.hbSource = function () { return Object.assign({}, src, { via: via }); };

  /* Add the source to every link into the funnel (not the privacy notice), keeping ?r=my where it's set. */
  document.querySelectorAll('a[href^="https://homebase-funnel.vercel.app"]').forEach(function (a) {
    var u = new URL(a.href);
    if (/privacy/.test(u.pathname)) return;
    Object.keys(src).forEach(function (k) {
      if ((k === 'ref' || k.indexOf('utm_') === 0) && !u.searchParams.has(k)) u.searchParams.set(k, src[k]);
    });
    if (src.referrer) u.searchParams.set('hb_ref', src.referrer);
    u.searchParams.set('hb_from', via);
    a.href = u.toString();
  });

  /* Vercel Web Analytics: page views and referrers, no cookies. Needs switching on once in the
     Vercel dashboard (project > Analytics). Until then the script is simply missing and nothing breaks. */
  if (!/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var s = document.createElement('script');
    s.src = '/_vercel/insights/script.js'; s.defer = true;
    document.head.appendChild(s);
  }
})();
