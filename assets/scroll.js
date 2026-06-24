/* Scroll hijack — the page itself never scrolls (body is overflow:hidden).
   A downward scroll/swipe OPENS the corner block into a full reading panel;
   scrolling back up to the top CLOSES it again. While open, the panel scrolls
   internally if its content is taller than the viewport. */
(function () {
  var corner = document.getElementById('corner');
  if (!corner) return;

  var open = false;
  var acc = 0;                 // accumulated intent toward a toggle
  var THRESH = 40;             // how much scroll before it flips
  var EPS = 2;                 // "at the top" tolerance

  function setOpen(v) {
    if (v === open) return;
    open = v;
    corner.classList.toggle('is-open', open);
    document.body.classList.toggle('expanded', open);
    if (!open) { corner.scrollTop = 0; corner.style.height = ''; }   // never leave height pinned
    acc = 0;
  }

  // ── detail views ("More info" → Summer, "About Ty" → About) ──
  // Each view crossfades the open content out and a long scrollable block in. The
  // header sits lower when the panel is just open than when a view is up, so we
  // animate the panel's height between the two and let the bottom-anchored box
  // glide the header smoothly (CSS can't transition to/from height:auto, hence the
  // explicit pixel heights here).
  var moreBtn = document.getElementById('summerMore');
  var aboutBtn = document.getElementById('aboutTy');
  var cachedOpenH = 0;          // height of the open panel, captured as we leave it
  var hTimer = null;
  var view = null;              // null | 'detail' | 'about'

  function inView() { return view !== null; }

  function setView(next) {      // next: 'detail' | 'about' | null
    if (next === view) return;
    if (hTimer) { clearTimeout(hTimer); hTimer = null; }

    var startH = corner.getBoundingClientRect().height;
    if (next && !view && startH > 150) cachedOpenH = startH;   // open height to return to

    // pin the current height WITHOUT animating (so only the move to target glides)
    corner.style.transition = 'none';
    corner.style.height = startH + 'px';
    void corner.offsetHeight;
    corner.style.transition = '';

    corner.classList.toggle('detail', next === 'detail');
    corner.classList.toggle('about', next === 'about');
    view = next;
    if (moreBtn) {
      moreBtn.querySelector('span').textContent = next === 'detail' ? 'Back' : 'More info';
      moreBtn.setAttribute('aria-expanded', next === 'detail' ? 'true' : 'false');
    }
    if (aboutBtn) {
      aboutBtn.querySelector('span').textContent = next === 'about' ? 'Back' : 'About Ty';
      aboutBtn.setAttribute('aria-expanded', next === 'about' ? 'true' : 'false');
    }

    var targetH = next ? Math.round(window.innerHeight * 0.6) : (cachedOpenH || startH);
    void corner.offsetHeight;
    corner.style.height = targetH + 'px';          // glides from startH → targetH
    hTimer = setTimeout(function () { corner.style.height = ''; hTimer = null; }, 580);
    corner.scrollTop = 0;
  }
  if (moreBtn) {
    moreBtn.addEventListener('click', function (e) {
      e.preventDefault();
      setView(view === 'detail' ? null : 'detail');
    });
  }
  if (aboutBtn) {
    aboutBtn.addEventListener('click', function (e) {
      e.preventDefault();
      setView(view === 'about' ? null : 'about');
    });
  }

  window.addEventListener('wheel', function (e) {
    // in a detail view the panel just scrolls natively; Back/Esc exits it
    if (inView()) return;
    var down = e.deltaY > 0;
    if (!open) {
      // closed: any downward scroll opens; swallow it so the page stays put
      if (down) { e.preventDefault(); acc += e.deltaY; if (acc > THRESH) setOpen(true); }
      else acc = 0;
    } else {
      var atTop = corner.scrollTop <= EPS;
      // open + at the very top + scrolling up → close. Otherwise let it scroll.
      if (!down && atTop) { e.preventDefault(); acc += e.deltaY; if (acc < -THRESH) setOpen(false); }
      else acc = 0;
    }
  }, { passive: false });

  // touch equivalent
  var startY = 0;
  window.addEventListener('touchstart', function (e) {
    startY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    if (inView()) return;   // native scroll while reading a detail view
    var dy = startY - e.touches[0].clientY;   // +ve = swipe up = intent to scroll down
    if (!open) {
      if (dy > 24) { e.preventDefault(); setOpen(true); }
    } else if (corner.scrollTop <= EPS && dy < -24) {
      e.preventDefault(); setOpen(false);
    }
  }, { passive: false });

  // Esc backs out of a detail view first, otherwise closes the panel
  window.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (inView()) setView(null);
    else if (open) setOpen(false);
  });
})();
