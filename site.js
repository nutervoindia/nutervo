/* Nutervo website, Dec 2026 */
(function () {
  'use strict';
  var WA = 'https://wa.me/919249539290?text=';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var still = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* menu */
  var burger = $('.burger'), menu = $('#menu');
  function setMenu(open) { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  document.addEventListener('click', function (e) { if (!e.target.closest('.nav')) setMenu(false); });

  /* one WhatsApp order for many mixes */
  var KEY = 'nutervo-order', order = [];
  try { order = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { order = []; }
  if (!Array.isArray(order)) order = [];
  function soon(n) { return SOON.indexOf(n) > -1; }
  var SOON = ['ABC Nourish', 'ABC Millet Malt', 'NutriGain', 'Millet Nourish', 'Nutri Bites Mix', 'Navara Nourish', 'Sprouted Ragi Malt'];
  function message() {
    var now = order.filter(function (n) { return !soon(n); }), later = order.filter(soon), m = 'Hi Nutervo,';
    if (now.length) m += ' I would like to order: ' + now.join(', ') + '. Please send me the jar and sachet prices.';
    if (later.length) m += ' Please tell me when ' + (later.length > 1 ? 'these are' : 'this is') + ' ready: ' + later.join(', ') + '.';
    if (!order.length) m += ' I would like to know more about your mixes.';
    return m;
  }
  var bar = $('.bar');
  function paint() {
    $$('[data-add]').forEach(function (b) {
      var on = order.indexOf(b.dataset.add) > -1, s = soon(b.dataset.add);
      b.classList.toggle('added', on); b.setAttribute('aria-pressed', on);
      $('span', b).textContent = on ? (s ? 'On your list' : 'Added') : (s ? 'Tell me when ready' : 'Add to order');
    });
    bar.hidden = !order.length;
    document.body.classList.toggle('has-order', !!order.length);
    $('b', bar).textContent = order.length + (order.length === 1 ? ' mix' : ' mixes') + ' on your list';
    $('p span', bar).textContent = order.join(', ');
    $('.send', bar).href = WA + encodeURIComponent(message());
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(order)); } catch (e) {} paint(); }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-add]'); if (!b) return;
    var i = order.indexOf(b.dataset.add);
    if (i > -1) order.splice(i, 1); else order.push(b.dataset.add);
    save();
  });
  $('.clear', bar).addEventListener('click', function () { order = []; save(); });
  paint();

  /* forms open WhatsApp with a ready message */
  $$('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var who = 'My name is ' + f.elements.name.value.trim() + ' from ' + f.elements.city.value.trim() + '. ', m;
      if (f.dataset.form === 'dealer') m = 'Hi Nutervo, I would like to stock your products. ' + who + 'I run: ' + f.elements.kind.value + '. Please send me the dealer prices, margin and minimum order.';
      else m = message() + ' ' + who + 'I want to: ' + f.elements.kind.value + '.';
      window.location.href = WA + encodeURIComponent(m);
    });
  });

  /* product filter */
  var fl = $$('.fl button');
  fl.forEach(function (b) {
    b.addEventListener('click', function () {
      fl.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      var n = 0;
      $$('#grid .pc').forEach(function (c) { var ok = b.dataset.f === 'all' || c.dataset.t.split(' ').indexOf(b.dataset.f) > -1; c.hidden = !ok; if (ok) { n++; c.classList.add('in'); } });
      $('#count').textContent = n + ' mixes shown';
    });
  });

  /* launch products: moves by itself, stops when someone uses it */
  var sc = $('.showcase');
  if (sc) {
    var slides = $$('.slide', sc), tabs = $$('.tabs button', sc), pb = $('.pause', sc), cur = 0, playing = !still.matches, seen = false, hold = false, last = 0;
    var show = function (i) {
      cur = i;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === i); s.inert = k !== i; });
      tabs.forEach(function (t, k) { t.setAttribute('aria-pressed', k === i); });
      sc.style.setProperty('--c', slides[i].dataset.c);
      var t = tabs[i], row = t.parentNode; if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: t.offsetLeft - row.offsetLeft - 20, behavior: still.matches ? 'auto' : 'smooth' });
      last = Date.now();
    };
    var setPlay = function (p) { playing = p; pb.textContent = p ? 'Pause' : 'Play'; last = Date.now(); };
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { show(i); setPlay(false); }); });
    pb.addEventListener('click', function () { setPlay(!playing); });
    sc.addEventListener('mouseenter', function () { hold = true; }); sc.addEventListener('mouseleave', function () { hold = false; last = Date.now(); });
    sc.addEventListener('focusin', function () { hold = true; }); sc.addEventListener('focusout', function () { hold = false; last = Date.now(); });
    var x0 = null;
    sc.addEventListener('touchstart', function (e) { x0 = e.target.closest('.tabs') ? null : e.touches[0].clientX; }, { passive: true });
    sc.addEventListener('touchend', function (e) { if (x0 === null) return; var d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) { show((cur + (d < 0 ? 1 : slides.length - 1)) % slides.length); setPlay(false); } x0 = null; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; last = Date.now(); }, { threshold: .35 }).observe(sc);
    setInterval(function () { if (playing && seen && !hold && !document.hidden && Date.now() - last > 4500) show((cur + 1) % slides.length); }, 250);
    if (still.addEventListener) still.addEventListener('change', function () { if (still.matches) setPlay(false); });
    setPlay(playing); show(0);
  }

  /* gentle slide-in */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !still.matches) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (r) { io.observe(r); });
  } else rv.forEach(function (r) { r.classList.add('in'); });

  /* bottle: tear, pour, fill and shake. Plays by itself when it is on screen */
  var habit = $('.habit');
  if (!habit) return;
  var svg = $('#bottleSvg'), steps = $$('.steps li'), tl = null;
  function step(i) { steps.forEach(function (s, k) { s.classList.toggle('on', k === i); }); }
  $$('.dots button').forEach(function (d) {
    d.addEventListener('click', function () {
      $$('.dots button').forEach(function (x) { x.setAttribute('aria-pressed', x === d); });
      $('.art').style.setProperty('--liq', d.dataset.c); habit.style.background = d.dataset.b; $('#sName').textContent = d.dataset.n; $('#sSub').textContent = d.dataset.s;
      if (tl) tl.restart();
    });
  });
  function build() {
    var g = window.gsap; if (!g || tl) return;
    var loops = [
      g.to('.wave', { x: 180, duration: 3.2, repeat: -1, ease: 'none', paused: true }),
      g.to('.bub', { y: -26, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .3, paused: true }),
      g.to('#stream', { strokeDashoffset: -32, duration: .6, repeat: -1, ease: 'none', paused: true })
    ];
    ['#water', '#liquid', '#sachet'].forEach(function (q) { $(q).removeAttribute('transform'); });
    g.set('#water', { y: 296 }); g.set('#liquid', { y: 296, opacity: 0 });
    g.set('#sachet', { x: 320, y: -150, rotation: 25, opacity: 0, svgOrigin: '0 0' });
    g.set('#bottleAll', { svgOrigin: '180 400' }); g.set('#cap', { svgOrigin: '180 75' });
    g.set('#sachetBody', { svgOrigin: '0 -78' }); g.set('#tear', { svgOrigin: '0 -90' });
    g.set('#spark path', { scale: 0, svgOrigin: '180 300' });
    tl = g.timeline({ defaults: { ease: 'power2.inOut' }, paused: true, repeat: -1, repeatDelay: 3, onUpdate: function () { var t = tl.time(); step(t < 3 ? 0 : t < 7.4 ? 1 : 2); } });
    tl.timeScale(1.25);
    tl.to('#sachet', { x: 250, y: -70, rotation: -8, opacity: 1, duration: 2 }, 0)
      .to('#tear', { x: 60, y: -60, rotation: 40, opacity: 0, duration: 1 }, 2)
      .to('#cap', { x: -80, y: -110, rotation: -35, opacity: 0, duration: .8 }, 3)
      .to('#sachet', { x: 219, y: 2, rotation: -150, duration: 1 }, 3)
      .to('#stream', { opacity: 1, duration: .3 }, 4)
      .to('#liquid', { opacity: 1, y: 100, duration: 2.5 }, 4)
      .to('#water', { y: 100, duration: 2.5 }, 4)
      .to('#sachetBody', { scaleY: .5, duration: 2.5, ease: 'none' }, 4)
      .to('#stream', { opacity: 0, duration: .4 }, 6.5)
      .to('#sachet', { x: 360, y: -140, rotation: -190, opacity: 0, duration: .7 }, 6.5)
      .to('#cap', { x: 0, y: 0, rotation: 0, opacity: 1, duration: .6 }, 7)
      .to('#bottleAll', { keyframes: { rotation: [0, -7, 7, -6, 6, -3, 0] }, duration: 1.6, ease: 'none' }, 7.6)
      .to('#spark', { opacity: 1, duration: .4 }, 9)
      .to('#spark path', { scale: 1, duration: .6, stagger: .15, ease: 'back.out(2)' }, 9)
      .to('#bottleAll', { y: -16, duration: .8, ease: 'back.out(2)' }, 9)
      .to({}, { duration: 1.5 }, 9.8);
    new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on) tl.play(); else tl.pause(); loops.forEach(function (l) { l[on ? 'play' : 'pause'](); }); }, { threshold: .35 }).observe($('.art'));
  }
  if (still.matches || !('IntersectionObserver' in window)) { step(-1); return; }
  var near = new IntersectionObserver(function (es) {
    if (!es[0].isIntersecting) return;
    near.disconnect();
    var s = document.createElement('script'); s.src = 'vendor/gsap.min.js'; s.onload = build; document.head.appendChild(s);
  }, { rootMargin: '900px 0px' });
  near.observe(habit);
})();
