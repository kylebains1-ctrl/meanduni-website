// The website's interactive parts (16 Dec 2026): the Discover demo, the city finder, scroll-in animations,
// and the frosted top bar. Runs only in the visitor's browser: nothing is stored or sent
// anywhere. Without JavaScript the page still shows everything.
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canWatch = 'IntersectionObserver' in window;

  // Top bar gets a line once the page has scrolled.
  var top = document.querySelector('.top');
  function onScroll() { if (top) top.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Sections fade in as they reach the screen.
  var reveals = document.querySelectorAll('.reveal');
  if (canWatch && !still) {
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0 });
    reveals.forEach(function (el) { seen.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // City finder: tabs for the five beta cities.
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.cities [role="tab"]'));
  if (tabs.length) {
    document.querySelector('.cities').hidden = false;
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (to === null) return;
        e.preventDefault();
        select(tabs[(to + tabs.length) % tabs.length], true);
      });
    });
    select(tabs[0]);
  }

  // The Discover demo: drag the top card, or use the buttons. Every so often a like is a match.
  var stack = document.getElementById('stack');
  if (stack) {
    var cards = Array.prototype.slice.call(stack.querySelectorAll('.pcard'));
    var match = document.getElementById('match');
    var matchThem = document.getElementById('match-them');
    var matchText = document.getElementById('match-text');
    var busy = false, touched = false, matchTimer = null;

    var layout = function () {
      cards.forEach(function (c, i) {
        c.style.zIndex = String(cards.length - i);
        c.style.transform = i === 0 ? '' : i === 1 ? 'translateY(12px) scale(.95)' : 'translateY(24px) scale(.9)';
        c.style.opacity = i > 2 ? '0' : '1';
        c.setAttribute('aria-hidden', i === 0 ? 'false' : 'true');
      });
    };
    var stamps = function (card, x) {
      card.querySelector('.stamp.like').style.opacity = String(Math.max(0, Math.min(1, x / 80)));
      card.querySelector('.stamp.pass').style.opacity = String(Math.max(0, Math.min(1, -x / 80)));
    };
    var hideMatch = function () { clearTimeout(matchTimer); match.hidden = true; };
    var showMatch = function (card) {
      var name = card.querySelector('h3').textContent.split(',')[0];
      var bg = ['bg-sage', 'bg-rose', 'bg-sky', 'bg-sand'].filter(function (b) { return card.classList.contains(b); })[0] || '';
      matchThem.setAttribute('class', bg);
      matchThem.querySelector('use').setAttribute('href', card.querySelector('.portrait use').getAttribute('href'));
      matchText.textContent = 'You and ' + name + ' liked each other.';
      match.hidden = false;
      matchTimer = setTimeout(hideMatch, 2600);
    };
    var fly = function (dir) {
      if (busy) return;
      busy = true;
      hideMatch();
      var card = cards[0];
      stamps(card, dir * 100);
      card.style.transition = still ? 'none' : '';
      card.style.transform = 'translate(' + dir * 140 + '%, 30px) rotate(' + dir * 22 + 'deg)';
      card.style.opacity = '0';
      setTimeout(function () {
        cards.push(cards.shift());
        card.style.transition = 'none';
        stamps(card, 0);
        layout();
        void card.offsetWidth;
        card.style.transition = '';
        busy = false;
        if (dir > 0 && card.getAttribute('data-match') === '1') showMatch(card);
      }, still ? 0 : 380);
    };

    // Dragging with a finger or mouse.
    var startX = 0, startY = 0, dx = 0, dragging = false, pid = null;
    stack.addEventListener('pointerdown', function (e) {
      var card = cards[0];
      if (busy || !card.contains(e.target)) return;
      touched = true;
      dragging = true; pid = e.pointerId; startX = e.clientX; startY = e.clientY; dx = 0;
      card.style.transition = 'none';
      try { card.setPointerCapture(pid); } catch (err) { /* older browsers */ }
    });
    stack.addEventListener('pointermove', function (e) {
      if (!dragging || e.pointerId !== pid) return;
      dx = e.clientX - startX;
      var dy = (e.clientY - startY) * 0.25;
      cards[0].style.transform = 'translate(' + dx + 'px,' + dy + 'px) rotate(' + dx / 16 + 'deg)';
      stamps(cards[0], dx);
    });
    var release = function (e) {
      if (!dragging || e.pointerId !== pid) return;
      dragging = false;
      var card = cards[0];
      card.style.transition = '';
      if (Math.abs(dx) > 80) { fly(dx > 0 ? 1 : -1); }
      else { card.style.transform = ''; stamps(card, 0); }
    };
    stack.addEventListener('pointerup', release);
    stack.addEventListener('pointercancel', release);

    // Buttons and arrow keys.
    document.querySelectorAll('[data-swipe]').forEach(function (b) {
      b.addEventListener('click', function () { touched = true; fly(b.getAttribute('data-swipe') === 'right' ? 1 : -1); });
    });
    var demo = stack.closest('.demo');
    demo.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { touched = true; e.preventDefault(); fly(e.key === 'ArrowRight' ? 1 : -1); }
    });
    match.addEventListener('click', hideMatch);

    layout();

    // Until someone tries it, the demo plays itself while it's on screen (never with reduced motion).
    if (!still) {
      var visible = !canWatch, pattern = [1, -1, 1, 1, -1, 1], step = 0;
      if (canWatch) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }, { threshold: 0.5 }).observe(stack);
      var auto = setInterval(function () {
        if (touched) { clearInterval(auto); return; }
        if (!visible || document.hidden || !match.hidden) return;
        fly(pattern[step++ % pattern.length]);
      }, 2400);
    }
  }

  // "Share with a friend": the phone's own share sheet where there is one, otherwise copy the link.
  // Nothing is sent to us: the visitor chooses where it goes.
  var share = document.getElementById('share');
  var shareStatus = document.getElementById('share-status');
  if (share) {
    var link = 'https://meanduni.com/';
    var say = function (text) { shareStatus.textContent = text; };
    var copy = function () {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(link).then(
          function () { say('Link copied. Send it to a friend.'); },
          function () { say('Copy this link to share: meanduni.com'); }
        );
      } else {
        say('Copy this link to share: meanduni.com');
      }
    };
    share.hidden = false;
    share.addEventListener('click', function () {
      say('');
      if (navigator.share) {
        navigator.share({ title: 'Me&Uni', text: 'Me&Uni is a new app for making friends at uni. Join the waitlist for the beta:', url: link })
          .catch(function (err) { if (!err || err.name !== 'AbortError') copy(); });
      } else {
        copy();
      }
    });
  }
})();
