/* Example briefs (22 Dec 2026): each card plays a short chat when it scrolls into view.
   The prompt is typed into the box, sent, the team "thinks", then the reply appears.
   Without JavaScript, or with reduced motion, the finished chat shows as plain HTML. */
(function () {
  var cards = document.querySelectorAll('[data-chat]');
  if (!cards.length || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var STATES = ['chat-pre', 'chat-typing', 'chat-sent', 'chat-thinking', 'chat-done'];
  function set(card, state) {
    STATES.forEach(function (s) { card.classList.remove(s); });
    card.classList.add(state);
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  function play(card) {
    if (card._playing) return;
    card._playing = true;
    var ask = card.querySelector('.chat-ask');
    var box = card.querySelector('.chat-input-text');
    var text = ask.textContent;
    var holder = box.textContent;
    set(card, 'chat-pre');
    var i = 0;
    return wait(350).then(function () {
      set(card, 'chat-typing');
      return new Promise(function (done) {
        (function tick() {
          i++;
          box.textContent = text.slice(0, i);
          if (i < text.length) setTimeout(tick, 28 + Math.random() * 30);
          else done();
        })();
      });
    }).then(function () { return wait(450); })
      .then(function () { box.textContent = holder; set(card, 'chat-sent'); return wait(500); })
      .then(function () { set(card, 'chat-thinking'); return wait(1300); })
      .then(function () { set(card, 'chat-done'); card._playing = false; showReplay(card); });
  }

  function showReplay(card) {
    if (card.querySelector('.chat-replay')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chat-replay';
    b.textContent = 'Play again';
    b.addEventListener('click', function () { play(card); });
    var head = card.querySelector('.hb-chat-bar');
    head.insertBefore(b, head.querySelector('.am-badge'));
  }

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      setTimeout(function () { play(e.target); }, Number(e.target.dataset.delay || 0));
    });
  }, { threshold: 0.5 });

  cards.forEach(function (card, n) {
    card.dataset.delay = String((n % 3) * 500);
    set(card, 'chat-pre');
    io.observe(card);
  });
})();
