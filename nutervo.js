(function () {
  'use strict';
  var WA = 'https://wa.me/919249539290?text=', root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); }, $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* header and menu */
  var head = $('.head'), burger = $('.burger'), menu = $('#menu'), chat = $('.chat'), last = 0;
  function setMenu(o) { menu.classList.toggle('open', o); head.classList.toggle('menu', o); burger.setAttribute('aria-expanded', o); burger.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); document.body.style.overflow = o ? 'hidden' : ''; }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); burger.focus(); } });
  function onScroll() { var y = window.scrollY; head.classList.toggle('solid', y > 30); head.classList.toggle('up', y > last && y > 300); chat.classList.toggle('in', y > 500); last = y; }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  head.addEventListener('focusin', function () { head.classList.remove('up'); });

  /* one WhatsApp message for the order form */
  $$('form[data-form]').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var who = 'My name is ' + f.elements.name.value.trim() + ' from ' + f.elements.city.value.trim() + '. ';
      var got = $$('input[type=checkbox]:checked,input[type=radio]:checked', f).map(function (i) { return i.value; });
      var m = f.dataset.form === 'dealer' ? 'Hi Nutervo, I would like to stock your products. ' + who + (got.length ? 'I run: ' + got.join(', ') + '. ' : '') + 'Please send me the dealer price list and terms.'
        : 'Hi Nutervo. ' + who + (got.length ? 'I am interested in: ' + got.join(', ') + '. Please send me the prices.' : 'Please tell me more about your mixes.');
      window.location.href = WA + encodeURIComponent(m);
    });
  });

  /* flavour picker */
  var art = $('.art');
  $$('.fl button').forEach(function (b, i, all) { b.addEventListener('click', function () {
    all.forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    art.style.setProperty('--liq', b.dataset.c); $('#sName').textContent = b.dataset.n; $('#sSub').textContent = b.dataset.s;
  }); });

  var g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST) { root.classList.remove('anim'); return; }
  /* wait until the window has a usable height (small frames, phones held sideways) */
  if (window.innerHeight < 440) { root.classList.remove('anim'); window.addEventListener('resize', function again() { if (window.innerHeight >= 440) { window.removeEventListener('resize', again); root.classList.add('anim'); start(); } }); return; }
  start();
  function start() {
  /* calm: the visitor's device asks for less motion, so only what they scroll themselves moves */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  g.registerPlugin(ST); ST.config({ ignoreMobileResize: true });
  var wide = matchMedia('(min-width: 901px)').matches;
  if (!calm && window.Lenis && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var lenis = new window.Lenis({ duration: 1.05, smoothWheel: true });
    lenis.on('scroll', ST.update); g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0);
    document.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#"]'); if (!a) return; var t = $(a.getAttribute('href')); if (!t) return; e.preventDefault(); lenis.scrollTo(t, { duration: 1.3 }); history.pushState(null, '', a.getAttribute('href')); t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); });
  }
  function go(y) { if (lenis) lenis.scrollTo(y, { duration: 1.1 }); else window.scrollTo({ top: y, behavior: 'smooth' }); }

  /* hero: packs rise in, then spread apart as you scroll */
  if (!calm && $('.trio')) {
    g.timeline({ defaults: { ease: 'power4.out', duration: 1.3 } })
      .from('.trio .c img', { yPercent: 26, scale: .9 }, 0).from('.trio .l img', { xPercent: 45, scale: .86 }, .1).from('.trio .r img', { xPercent: -45, scale: .86 }, .1);
    g.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }, defaults: { ease: 'none' } })
      .to('.trio .l', { xPercent: -22, yPercent: -16, rotation: -9 }, 0).to('.trio .r', { xPercent: 20, yPercent: -22, rotation: 8 }, 0)
      .to('.trio .c', { yPercent: -7, scale: 1.1, transformOrigin: '50% 100%' }, 0).to('.hero .copy', { yPercent: wide ? 24 : 0 }, 0);
  }
  /* statement: words light up one by one */
  $$('.say p').forEach(function (p) {
    var words = p.textContent.trim().split(/\s+/); p.setAttribute('aria-label', p.textContent.trim()); p.textContent = '';
    words.forEach(function (w) { var s = document.createElement('span'); s.setAttribute('aria-hidden', 'true'); s.textContent = w; p.append(s, ' '); });
    p.setAttribute('role', 'text');
    g.fromTo(p.children, { opacity: .2 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: true } });
  });

  /* launch five: colour, name and pack change as you scroll */
  var show = $('.show');
  if (show) {
    var at = wide ? '71% 46%' : '50% 34%', S = $$('.slide', show), B = $$('.count button', show), n = S.length;
    var tl = g.timeline({ defaults: { ease: 'power2.inOut' } });
    S.forEach(function (s, i) {
      var t = i, pk = $('.pack', s), tx = $('.t', s), gh = $('.ghost', s);
      if (i) {
        tl.set(s, { visibility: 'visible' }, t - .28)
          .fromTo(s, { clipPath: 'circle(0% at ' + at + ')' }, { clipPath: 'circle(125% at ' + at + ')', duration: .5, ease: 'power2.in' }, t - .28)
          .fromTo(pk, { yPercent: 34, rotation: 10, scale: .8 }, { yPercent: 0, rotation: 0, scale: 1, duration: .5, ease: 'power3.out' }, t - .18)
          .fromTo(tx, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: .36, ease: 'power3.out' }, t - .08);
      }
      tl.fromTo(gh, { xPercent: 8 }, { xPercent: -10, duration: 1.3, ease: 'none' }, Math.max(0, t - .28));
      if (i < n - 1) tl.to(pk, { yPercent: -16, rotation: -7, duration: .36, ease: 'power2.in' }, t + .7).to(tx, { y: -70, opacity: 0, duration: .26, ease: 'power2.in' }, t + .7);
    });
    tl.to({}, { duration: .01 }, n - .35);
    var total = tl.duration(), cur = -1;
    ST.create({ trigger: show, start: 'top top', end: 'bottom bottom', scrub: wide ? .6 : .3, animation: tl, onUpdate: function (st) {
      var p = st.progress * total, k = Math.min(n - 1, Math.max(0, Math.floor(p + .1)));
      B.forEach(function (b, i) { b.style.setProperty('--p', Math.max(0, Math.min(1, p - i + (i ? .1 : 0)))); });
      if (k !== cur) { cur = k; B.forEach(function (b, i) { b.classList.toggle('on', i === k); if (i === k) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); }); S.forEach(function (s, i) { s.inert = i !== k; }); }
    } });
    B.forEach(function (b, i) { b.addEventListener('click', function () { var r = show.getBoundingClientRect(); go(r.top + scrollY + (r.height - innerHeight) * Math.min(1, (i + .32) / total)); }); });
  }

  /* next seven: the row slides sideways as you scroll (computers), or swipes (phones) */
  var row = $('.row');
  if (row && wide) {
    $('.next').classList.add('hs');
    ST.create({ trigger: '.next', start: 'top top', end: 'bottom bottom', onUpdate: function (st) { row.scrollLeft = st.progress * (row.scrollWidth - row.clientWidth); } });
  }
  $$('.nx').forEach(function (c, i) { g.from($('.v img', c), { y: 70, rotation: 6, duration: 1, delay: wide ? i * .08 : 0, ease: 'power3.out', scrollTrigger: { trigger: wide ? row : c, start: 'top 82%' } }); });

  /* bottle: you pour and shake it by scrolling */
  if (art) {
    ['#water', '#sachet', '#fade'].forEach(function (q) { $(q).removeAttribute('transform'); });
    var L = [g.to('.wave', { x: 180, duration: 3.6, repeat: -1, ease: 'none', paused: true }), g.to('.bub', { y: -30, duration: 2.4, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .3, paused: true }), g.to('#stream', { strokeDashoffset: -32, duration: .5, repeat: -1, ease: 'none', paused: true })];
    g.set('#water', { y: 0 }); g.set('#fade', { y: -60 });
    g.set('#sachet', { x: 312, y: -40, rotation: 14, opacity: 1, svgOrigin: '0 0' }); g.set('#bottleAll', { svgOrigin: '180 420' }); g.set('#cap', { svgOrigin: '180 75' });
    g.set('#sachetBody', { svgOrigin: '0 -78' }); g.set('#tear', { svgOrigin: '0 -90' });
    var li = $$('.steps li'), h = g.timeline({ defaults: { ease: 'power2.inOut' } });
    h.to('#sachet', { x: 262, y: -62, rotation: -8, opacity: 1, duration: 1.6 }, 0).to('#tear', { x: 60, y: -60, rotation: 40, opacity: 0, duration: 1 }, 1.7)
      .to('#cap', { x: -90, y: -100, rotation: -35, opacity: 0, duration: .9 }, 2.3).to('#sachet', { x: 219, y: -6, rotation: -150, duration: 1 }, 2.8)
      .to('#stream', { opacity: 1, duration: .3 }, 3.7).to('#fade', { y: 420, duration: 2.8, ease: 'none' }, 4).to('#water', { y: -26, duration: 2.6 }, 4).to('#sachetBody', { scaleY: .55, duration: 2.5, ease: 'none' }, 3.9)
      .to('#stream', { opacity: 0, duration: .4 }, 6.3).to('#sachet', { x: 370, y: -140, rotation: -190, opacity: 0, duration: .8 }, 6.4).to('#cap', { x: 0, y: 0, rotation: 0, opacity: 1, duration: .7 }, 6.7)
      .to('#bottleAll', { keyframes: { rotation: [0, -15, 15, -15, 15, -13, 13, -10, 10, -4, 0], y: [0, -26, -8, -30, -8, -28, -8, -20, -6, 0, 0] }, duration: 3.6, ease: 'none' }, 7.5).to({}, { duration: .5 }, 11.2);
    ST.create({ trigger: '.habit', start: 'top top', end: 'bottom bottom', scrub: .5, animation: h, onUpdate: function (st) { var p = st.progress * 11.7, k = p < 2.8 ? 0 : p < 7.2 ? 1 : 2; li.forEach(function (x, i) { x.classList.toggle('on', i === k); }); } });
    ST.create({ trigger: '.habit', start: 'top bottom', end: 'bottom top', onToggle: function (st) { L.forEach(function (l) { l[st.isActive && !calm ? 'play' : 'pause'](); }); } });
    li[0].classList.add('on');
  }

  /* the round chat button steps aside while the product row or flavour picker needs the space */
  ['.show', '.habit'].forEach(function (q) { if (wide && q === '.habit') return; if ($(q)) ST.create({ trigger: q, start: 'top 40%', end: 'bottom 90%', onToggle: function (st) { chat.classList.toggle('off', st.isActive); } }); });
  if (calm) { window.addEventListener('load', function () { ST.refresh(); }); return; }
  /* quiet movement for the rest */
  $$('.why dl div').forEach(function (d) { g.from(d.children, { y: 44, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 88%' } }); });
  if ($('.shelf')) g.from('.shelf img', { yPercent: 30, stagger: .08, ease: 'none', scrollTrigger: { trigger: '.deal', start: 'top 85%', end: 'center 55%', scrub: true } });
  if ($('.big')) g.from('.big', { yPercent: 60, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 70%', end: 'bottom bottom', scrub: true } });
  $$('.up').forEach(function (e) { if (!e.closest('.head')) g.from(e, { y: 46, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: e, start: 'top 90%' } }); });
  window.addEventListener('load', function () { ST.refresh(); }); if (document.fonts) document.fonts.ready.then(function () { ST.refresh(); });
  }
})();
