/* HomeBase subscribe form (ebook incentive).
   Pages with a <section class="sub"> form (the blog) use that form. Every other page gets the pop-up.
   Stays inert if SUBSCRIBE_ENDPOINT is empty. Sign-ups go to the funnel's /api/subscribe,
   tagged brain-lite + newsletter, which triggers the Brain Lite email in GHL. */
(function () {
  var SUBSCRIBE_ENDPOINT = 'https://homebase-funnel.vercel.app/api/subscribe'; // funnel function, writes to GHL
  var EBOOK_TITLE = 'Brain Lite, free';  // the Brain Lite guide + prompt pack
  var DELAY_MS = 20000;                  // show after 20s or 50% scroll
  var KEY = 'hb_sub_seen';
  if (!SUBSCRIBE_ENDPOINT) return;

  function seen() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function mark(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function wire(form, label) {
    var msg = form.querySelector('.hb-sub-msg');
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
        body: JSON.stringify(Object.assign({ landing_url: location.href.slice(0, 500) }, window.hbSource ? window.hbSource() : {}, { first_name: name, email: email, consent: true, consent_text: label + form.querySelector('.consent span').textContent.trim(), source: 'brain-lite' })) })
        .then(function (r) { if (!r.ok) throw new Error(r.status); mark('subscribed'); location.href = 'https://homebase-funnel.vercel.app/brain-lite-thanks.html'; })
        .catch(function () { msg.className = 'hb-sub-msg err'; msg.textContent = 'Something went wrong. Please try again in a minute.'; });
    });
  }

  var inline = document.querySelector('.sub form');
  if (inline) { wire(inline, 'Website blog form: '); return; }

  var el = document.createElement('div');
  el.className = 'hb-sub'; el.hidden = true;
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'hb-sub-t');
  el.innerHTML =
    '<div class="hb-sub-card">' +
      '<button class="hb-sub-close" type="button" aria-label="Close">&times;</button>' +
      '<p class="hb-sub-for">Free for coaches and <span style="white-space:nowrap">e-commerce</span> brands</p>' +
      '<h2 class="hb-sub-title" id="hb-sub-t">Get ' + EBOOK_TITLE + '</h2>' +
      '<p>A guide and prompt pack to teach Claude your business in under an hour, so what it writes sounds like you. Plus the HomeBase newsletter. Unsubscribe any time.</p>' +
      '<form novalidate>' +
        '<label class="f">First name<input type="text" name="first_name" autocomplete="given-name" required></label>' +
        '<label class="f">Email<input type="email" name="email" autocomplete="email" required></label>' +
        '<label class="consent"><input type="checkbox" name="consent" required><span>Send me Brain Lite and the HomeBase newsletter. I agree that TLG HomeBase may email me, and process my details as set out in the <a href="https://homebase-funnel.vercel.app/privacy.html" target="_blank" rel="noopener">privacy notice</a>.</span></label>' +
        '<button class="btn" type="submit">Send me Brain Lite</button>' +
        '<p class="hb-sub-msg" aria-live="polite"></p>' +
      '</form>' +
    '</div>';
  document.body.appendChild(el);

  var lastFocus = null;
  function open() { if (!el.hidden) return; lastFocus = document.activeElement; el.hidden = false; mark('shown'); el.querySelector('input').focus(); }
  function close() { el.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  el.querySelector('.hb-sub-close').addEventListener('click', close);
  el.addEventListener('click', function (e) { if (e.target === el) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !el.hidden) close(); });

  wire(el.querySelector('form'), 'Website pop-up: ');

  if (!seen()) {
    var t = setTimeout(open, DELAY_MS);
    window.addEventListener('scroll', function onS() {
      var h = document.documentElement; if ((h.scrollTop + innerHeight) / h.scrollHeight > 0.5) { clearTimeout(t); window.removeEventListener('scroll', onS); open(); }
    }, { passive: true });
  }
})();
