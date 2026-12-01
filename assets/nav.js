(function () {
  var b = document.querySelector('.burger'), m = document.getElementById('site-menu');
  if (!b || !m) return;
  function set(open, focus) {
    b.setAttribute('aria-expanded', open);
    var de = document.documentElement.lang === 'de';
    b.setAttribute('aria-label', open ? (de ? 'Menü schließen' : 'Close menu') : (de ? 'Menü öffnen' : 'Open menu'));
    m.classList.toggle('open', open);
    if (open && focus) { var a = m.querySelector('a'); if (a) a.focus({ preventScroll: true }); }
  }
  b.addEventListener('click', function () { set(b.getAttribute('aria-expanded') !== 'true', true); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); }
  });
  m.addEventListener('click', function (e) { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', function (e) {
    if (b.getAttribute('aria-expanded') === 'true' && !e.target.closest('.site-header')) set(false);
  });
  var mq = window.matchMedia('(min-width: 961px)');
  var onMq = function () { if (mq.matches) set(false); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
})();

/* DE placeholder: "coming soon" popover */
(function () {
  var t = document.querySelector('.lang-de'), p = document.getElementById('de-soon');
  if (!t || !p) return;
  var c = p.querySelector('.de-soon-close');
  function set(open, back) {
    t.setAttribute('aria-expanded', open);
    p.hidden = !open;
    if (open && c) c.focus({ preventScroll: true });
    if (!open && back) t.focus({ preventScroll: true });
  }
  t.addEventListener('click', function (e) { e.stopPropagation(); set(p.hidden); });
  if (c) c.addEventListener('click', function () { set(false, true); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) set(false, true); });
  document.addEventListener('click', function (e) { if (!p.hidden && !e.target.closest('.lang-wrap')) set(false); });
})();

/* Language switch: remember the choice, and on the home page keep the visitor on the same section */
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('[data-lang]');
  if (!a) return;
  try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (err) {}
  try { sessionStorage.setItem('langvt', '1'); } catch (err) {} /* lets the next page run the pill slide */
  var path = location.pathname;
  if (path !== '/' && path !== '/index.html' && path !== '/de/' && path !== '/de/index.html') return;
  var base = a.getAttribute('data-base') || a.getAttribute('href').split('#')[0];
  a.setAttribute('data-base', base);
  var id = '', h = location.hash.slice(1), el = h && document.getElementById(h), vh = window.innerHeight;
  if (el && el.matches('section[id]')) { var r = el.getBoundingClientRect(); if (r.bottom > 0 && r.top < vh) id = h; }
  if (!id) {
    var secs = document.querySelectorAll('section[id]'), line = vh * 0.35;
    for (var i = 0; i < secs.length; i++) { if (secs[i].getBoundingClientRect().top <= line) id = secs[i].id; }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && secs.length) id = secs[secs.length - 1].id;
  }
  a.setAttribute('href', base + (id ? '#' + id : ''));
  try { if (id) sessionStorage.setItem('langjump', id); } catch (err) {}
});

/* After a language switch, re-align to the section once fonts and images have settled */
(function () {
  var id; try { id = sessionStorage.getItem('langjump'); sessionStorage.removeItem('langjump'); } catch (err) { return; }
  if (!id || location.hash.slice(1) !== id) return;
  var go = function () { var el = document.getElementById(id); if (el) el.scrollIntoView({ block: 'start' }); };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
  window.addEventListener('load', go);
})();

/* About tabs (no JS: both panels show, tabs stay hidden) */
(function () {
  var tabs = [].slice.call(document.querySelectorAll('.ab-tabs [role="tab"]'));
  if (!tabs.length) return;
  /* Sliding pill under the selected tab (without it, the selected button keeps its own background) */
  var list = tabs[0].parentNode, thumb = document.createElement('span');
  thumb.className = 'ab-thumb'; thumb.setAttribute('aria-hidden', 'true');
  list.insertBefore(thumb, list.firstChild); list.classList.add('has-thumb');
  var place = function () {
    var t = list.querySelector('[aria-selected="true"]'); if (!t || !t.offsetWidth) return;
    thumb.style.setProperty('--x', t.offsetLeft + 'px'); thumb.style.setProperty('--y', t.offsetTop + 'px');
    thumb.style.setProperty('--w', t.offsetWidth + 'px'); thumb.style.setProperty('--h', t.offsetHeight + 'px');
  };
  var show = function (t, focus) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      var p = document.getElementById(b.getAttribute('aria-controls'));
      if (p) p.classList.toggle('on', on);
    });
    if (focus) t.focus();
    place();
  };
  place();
  requestAnimationFrame(function () { requestAnimationFrame(function () { list.classList.add('thumb-ready'); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  window.addEventListener('load', place);
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(list); else window.addEventListener('resize', place);
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { show(b); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); show(tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length], true); }
    });
  });
})();

/* In their words: arrow buttons for the quote gallery */
(function () {
  var t = document.querySelector('.vo-track'), b = document.querySelectorAll('.vo-btn');
  if (!t || b.length < 2) return;
  function step() { var c = t.querySelector('.vo-card'); return c ? c.getBoundingClientRect().width + 24 : 0; }
  /* Arrow motion: 'go' replays the nudge on each press, 'end' the small bump when an arrow switches off */
  function replay(el, c) { el.classList.remove(c); void el.offsetWidth; el.classList.add(c); }
  function upd() {
    var d0 = t.scrollLeft < 4, d1 = t.scrollLeft + t.clientWidth > t.scrollWidth - 4;
    if (d0 && !b[0].disabled) replay(b[0], 'end');
    if (d1 && !b[1].disabled) replay(b[1], 'end');
    b[0].disabled = d0; b[1].disabled = d1;
  }
  for (var i = 0; i < b.length; i++) (function (x) {
    x.addEventListener('click', function () { replay(x, 'go'); t.scrollBy({ left: step() * Number(x.getAttribute('data-vo')) }); });
  })(b[i]);
  t.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', upd);
  upd();
})();

/* Smooth scrolling (Lenis, self-hosted). Mouse and trackpad devices only: phones and tablets keep
   native scrolling and never download the file. Skipped for reduced motion and data saver.
   Loaded after the page has finished loading, so it cannot delay first render. */
(function () {
  var mm = window.matchMedia;
  if (!mm || !mm('(hover: hover) and (pointer: fine)').matches) return;
  if (mm('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.connection && navigator.connection.saveData) return;
  var start = function () {
    var s = document.createElement('script');
    s.src = '/assets/lenis.min.js?v=1';
    s.async = true;
    s.onload = function () {
      if (!window.Lenis) return;
      try { new window.Lenis({ autoRaf: true, anchors: true, allowNestedScroll: true, stopInertiaOnNavigate: true }); } catch (e) {}
    };
    document.head.appendChild(s);
  };
  var idle = function () { if (window.requestIdleCallback) requestIdleCallback(start, { timeout: 2000 }); else setTimeout(start, 200); };
  if (document.readyState === 'complete') idle(); else window.addEventListener('load', idle);
})();
