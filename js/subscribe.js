/* HomeBase subscribe pop-up (ebook incentive).
   Stays inert until SUBSCRIBE_ENDPOINT is set. Set it to the GHL form/webhook URL
   once the ebook and the list destination are chosen. */
(function () {
  var SUBSCRIBE_ENDPOINT = '';           // e.g. a GHL inbound webhook URL
  var EBOOK_TITLE = 'your free guide';   // replace with the ebook title
  var DELAY_MS = 20000;                  // show after 20s or 50% scroll
  var KEY = 'hb_sub_seen';
  if (!SUBSCRIBE_ENDPOINT) return;

  function seen() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function mark(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  var el = document.createElement('div');
  el.className = 'hb-sub'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'hb-sub-t');
  el.innerHTML =
    '<div class="hb-sub-card">' +
      '<button class="hb-sub-close" type="button" aria-label="Close">&times;</button>' +
      '<span class="eyebrow">Free for coaches</span>' +
      '<h2 class="hb-sub-title" id="hb-sub-t">Get ' + EBOOK_TITLE + '</h2>' +
      '<p class="body muted">Plus a short note from me when a new post goes up. No spam, unsubscribe any time.</p>' +
      '<form novalidate>' +
        '<label class="f">First name<input type="text" name="first_name" autocomplete="given-name" required></label>' +
        '<label class="f">Email<input type="email" name="email" autocomplete="email" required></label>' +
        '<label class="consent"><input type="checkbox" name="consent" required><span>I agree that HomeBase may email me the guide and occasional updates, and process my details as set out in the <a href="/privacy.html" target="_blank" rel="noopener">privacy notice</a>.</span></label>' +
        '<button class="am-btn am-btn-primary" type="submit">Send me the guide</button>' +
        '<p class="hb-sub-msg" aria-live="polite"></p>' +
      '</form>' +
    '</div>';
  document.body.appendChild(el);

  var form = el.querySelector('form'), msg = el.querySelector('.hb-sub-msg'), lastFocus = null;
  function open() { if (!el.hidden) return; lastFocus = document.activeElement; el.hidden = false; mark('shown'); el.querySelector('input').focus(); }
  function close() { el.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  el.querySelector('.hb-sub-close').addEventListener('click', close);
  el.addEventListener('click', function (e) { if (e.target === el) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.hidden) close(); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var name = (d.get('first_name') || '').trim(), email = (d.get('email') || '').trim();
    msg.className = 'hb-sub-msg err';
    if (!name) { msg.textContent = 'Please add your first name.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = 'Please check your email address.'; return; }
    if (!d.get('consent')) { msg.textContent = 'Please tick the consent box so I can email you.'; return; }
    msg.className = 'hb-sub-msg'; msg.textContent = 'Sending...';
    fetch(SUBSCRIBE_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ first_name: name, email: email, consent: true, consent_text: 'Website pop-up, PDPA consent ticked', source: location.pathname, tags: ['website-subscriber', 'ebook'] }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); mark('subscribed'); form.innerHTML = '<p class="body-l">Thank you, ' + name.replace(/[<>&"]/g, '') + '. Check your inbox for the guide.</p>'; })
      .catch(function () { msg.className = 'hb-sub-msg err'; msg.textContent = 'Something went wrong. Please try again in a minute.'; });
  });

  if (!seen()) {
    var t = setTimeout(open, DELAY_MS);
    window.addEventListener('scroll', function onS() {
      var h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.5) { clearTimeout(t); window.removeEventListener('scroll', onS); open(); }
    }, { passive: true });
  }
})();
