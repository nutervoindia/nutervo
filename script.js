(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var hasGsap = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var loader = $('#loader');
  var WA = '919249539290';

  /* ---------- always-on behaviour (works without GSAP) ---------- */
  var nav = $('#nav'), burger = $('#burger'), mnav = $('#mnav');
  burger.addEventListener('click', function () {
    burger.classList.toggle('on'); mnav.classList.toggle('on'); nav.classList.toggle('menu', mnav.classList.contains('on'));
  });
  $$('#mnav a').forEach(function (a) {
    a.addEventListener('click', function () { burger.classList.remove('on'); mnav.classList.remove('on'); nav.classList.remove('menu'); });
  });

  // slide backgrounds (used on mobile stacked layout)
  $$('.slide').forEach(function (s) { s.style.setProperty('--bg', s.dataset.accent); });

  // FAQ
  $$('.qa').forEach(function (qa) {
    var a = $('.a', qa);
    if (qa.classList.contains('open')) a.style.height = 'auto';
    $('.q', qa).addEventListener('click', function () {
      var open = qa.classList.contains('open');
      $$('.qa.open').forEach(function (o) {
        if (o !== qa) { o.classList.remove('open'); shut($('.a', o)); }
      });
      if (open) { qa.classList.remove('open'); shut(a); }
      else { qa.classList.add('open'); grow(a); }
    });
  });
  function shut(a) {
    if (hasGsap) { gsap.to(a, { height: 0, duration: .5, ease: 'power3.inOut' }); }
    else a.style.height = 0;
  }
  function grow(a) {
    if (hasGsap) { gsap.to(a, { height: 'auto', duration: .55, ease: 'power3.out' }); }
    else a.style.height = 'auto';
  }

  // order form -> WhatsApp
  $('#orderForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target;
    var msg = 'Hi Nutervo, my name is ' + f.name.value.trim() + ' from ' + f.city.value.trim() +
      '. I am interested in: ' + f.interest.value + '.';
    window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  });

  // nav state
  var lastY = 0;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > lastY && y > 500 && !mnav.classList.contains('on'));
    lastY = y;
    var h = document.documentElement.scrollHeight - window.innerHeight;
    $('#progress').style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // flavour picker (text + colour) – works with or without GSAP
  var svg = $('#bottleSvg');
  $$('#picker .dot').forEach(function (d) {
    d.addEventListener('click', function () {
      $$('#picker .dot').forEach(function (x) { x.classList.remove('on'); });
      d.classList.add('on');
      svg.style.setProperty('--liq', d.dataset.c);
      $('#sName').textContent = d.dataset.n;
      $('#sSub').textContent = d.dataset.s;
    });
  });

  function hideLoader() { if (loader) { loader.style.display = 'none'; } }

  if (!hasGsap || reduce) {
    hideLoader();
    $$('.count').forEach(function (c) { c.textContent = c.dataset.to + (c.dataset.suffix || ''); });
    return;
  }

  /* ---------- GSAP ---------- */
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  var lenis = null;
  if (typeof window.Lenis !== 'undefined') {
    try {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } catch (e) { lenis = null; }
  }
  // anchor links
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (id.length < 2) return;
      var t = $(id); if (!t) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(t, { offset: -20, duration: 1.6 });
      else t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  /* loader -> intro */
  var bar = $('#loaderBar');
  var intro = gsap.timeline({ paused: true });
  intro
    .from('.h-display .ln > span', { yPercent: 115, rotate: 4, duration: 1.1, ease: 'power4.out', stagger: .12 })
    .from('.hero-copy .pill', { y: 20, opacity: 0, duration: .7, ease: 'power3.out' }, 0)
    .from('.lead', { y: 30, opacity: 0, duration: .8, ease: 'power3.out' }, .45)
    .from('.hero .cta-row .btn', { y: 30, opacity: 0, scale: .9, duration: .7, stagger: .1, ease: 'back.out(1.6)' }, .6)
    .from('.hero-chips span', { y: 20, opacity: 0, duration: .5, stagger: .07, ease: 'power2.out' }, .8)
    .from('#stageCard', { y: 90, opacity: 0, rotateX: 18, rotateY: -12, scale: .86, duration: 1.4, ease: 'power4.out' }, .2)
    .from('.badge', { scale: 0, rotate: -120, duration: 1.1, ease: 'back.out(1.6)' }, .9)
    .from('.float-tag', { scale: 0, opacity: 0, duration: .7, stagger: .15, ease: 'back.out(2)' }, 1.1)
    .from('.hero-wave', { yPercent: 100, duration: 1, ease: 'power3.out' }, .6)
    .from('.nav', { y: -80, opacity: 0, duration: .8, ease: 'power3.out' }, .7);

  var prog = { v: 0 };
  gsap.to(prog, {
    v: 100, duration: 1.5, ease: 'power1.inOut',
    onUpdate: function () { bar.style.width = prog.v + '%'; },
    onComplete: function () {
      gsap.to(loader, { yPercent: -100, duration: .9, ease: 'power4.inOut', onComplete: hideLoader });
      intro.play(.35);
    }
  });

  /* hero ambient */
  gsap.to('.b1', { x: 60, y: 40, duration: 9, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.b2', { x: -50, y: 70, duration: 11, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.b3', { x: 70, y: -50, duration: 10, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  gsap.to('.b4', { x: -40, y: 40, duration: 12, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  $$('.hero .fleaf').forEach(function (l, i) {
    gsap.to(l, { y: i % 2 ? 26 : -26, rotate: '+=' + (i % 2 ? 24 : -24), duration: 4 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  gsap.to('.hero-stage', { yPercent: -8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-copy', { yPercent: 10, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 20%', scrub: true } });

  // 3D tilt on hero card
  var stage = $('#stage'), card = $('#stageCard');
  var rx = gsap.quickTo(card, 'rotationX', { duration: .6, ease: 'power3' });
  var ry = gsap.quickTo(card, 'rotationY', { duration: .6, ease: 'power3' });
  stage.addEventListener('mousemove', function (e) {
    var r = stage.getBoundingClientRect();
    ry(((e.clientX - r.left) / r.width - .5) * 14);
    rx(-((e.clientY - r.top) / r.height - .5) * 12);
  });
  stage.addEventListener('mouseleave', function () { rx(0); ry(0); });

  /* magnetic buttons */
  if (window.matchMedia('(hover:hover)').matches) {
    $$('.magnet').forEach(function (m) {
      var qx = gsap.quickTo(m, 'x', { duration: .5, ease: 'power3' });
      var qy = gsap.quickTo(m, 'y', { duration: .5, ease: 'power3' });
      m.addEventListener('mousemove', function (e) {
        var r = m.getBoundingClientRect();
        qx((e.clientX - r.left - r.width / 2) * .25);
        qy((e.clientY - r.top - r.height / 2) * .35);
      });
      m.addEventListener('mouseleave', function () { qx(0); qy(0); });
    });
  }

  /* counters */
  $$('.count').forEach(function (c) {
    var to = +c.dataset.to, suf = c.dataset.suffix || '', o = { v: 0 };
    ScrollTrigger.create({
      trigger: c, start: 'top 90%', once: true,
      onEnter: function () {
        gsap.to(o, { v: to, duration: 1.6, ease: 'power2.out', onUpdate: function () { c.textContent = Math.round(o.v) + suf; } });
      }
    });
  });
  gsap.from('.stat', { y: 40, opacity: 0, duration: .8, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 88%' } });

  /* generic reveals */
  $$('.eyebrow, .h-sec, .sub').forEach(function (el) {
    if (el.closest('.habit-pin, .order-copy')) return;
    gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  gsap.from('.habit-copy > *', { y: 40, opacity: 0, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.habit', start: 'top 70%' } });

  /* ---------- RANGE SHOWCASE ---------- */
  var mm = gsap.matchMedia();
  mm.add('(min-width: 981px)', function () {
    var slides = $$('.slide'), box = $('#showcase');
    var dots = $$('#scDots i'), num = $('#scNum');
    gsap.set(box, { backgroundColor: slides[0].dataset.accent });
    slides.forEach(function (s, i) { gsap.set(s, { autoAlpha: i === 0 ? 1 : 0 }); });
    dots[0].classList.add('on');
    var tl = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      scrollTrigger: {
        trigger: box, start: 'top top', end: '+=420%', pin: true, scrub: .7,
        snap: { snapTo: 1 / 4, duration: { min: .25, max: .7 }, ease: 'power1.inOut' },
        onUpdate: function (self) {
          var idx = Math.round(self.progress * 4);
          num.textContent = '0' + (idx + 1);
          dots.forEach(function (d, i) { d.classList.toggle('on', i === idx); });
        }
      }
    });
    for (var i = 1; i < slides.length; i++) {
      var t = (i - 1) + .35, prev = slides[i - 1], cur = slides[i];
      tl.to(box, { backgroundColor: cur.dataset.accent, duration: .65 }, t)
        .to($('.sl-info', prev), { y: -70, opacity: 0, duration: .4 }, t)
        .to($('.sl-vis', prev), { xPercent: -30, scale: .8, rotate: -10, opacity: 0, duration: .5 }, t)
        .to($('.ghost-word', prev), { xPercent: -30, duration: .65 }, t)
        .set(prev, { autoAlpha: 0 }, t + .55)
        .set(cur, { autoAlpha: 1 }, t)
        .fromTo($('.sl-info', cur), { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: .45 }, t + .2)
        .fromTo($('.sl-vis', cur), { xPercent: 35, scale: .8, rotate: 10, opacity: 0 }, { xPercent: 0, scale: 1, rotate: 0, opacity: 1, duration: .55 }, t + .1)
        .fromTo($('.ghost-word', cur), { xPercent: 30 }, { xPercent: 0, duration: .65 }, t);
    }
    // gentle idle float on active product
    slides.forEach(function (s, i) {
      gsap.to($('.sl-photo, .sl-vis img', s), { y: -14, duration: 2.4 + i * .2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
  });
  mm.add('(max-width: 980px)', function () {
    $$('.slide').forEach(function (s) {
      gsap.from([$('.sl-vis', s), $('.sl-info', s)], { y: 60, opacity: 0, duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 75%' } });
    });
  });

  /* ---------- BOTTLE HABIT ---------- */
  var st = $$('.step'), note = $('#artNote');
  // looping ambient bits
  gsap.to('.wave', { x: 180, duration: 3.2, repeat: -1, ease: 'none' });
  gsap.to('.bub', { y: -26, duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut', stagger: .3 });
  gsap.to('#stream', { strokeDashoffset: -32, duration: .6, repeat: -1, ease: 'none' });

  gsap.set('#water', { y: 296 });
  gsap.set('#liquid', { y: 296, opacity: 0 });
  gsap.set('#sachet', { x: 320, y: -150, rotation: 25, opacity: 0, svgOrigin: '0 0' });
  gsap.set('#bottleAll', { svgOrigin: '180 400' });
  gsap.set('#cap', { svgOrigin: '180 75' });
  gsap.set('#sachetBody', { svgOrigin: '0 -78' });
  gsap.set('#tear', { svgOrigin: '0 -90' });
  gsap.set('#spark path', { scale: 0, svgOrigin: '180 300' });

  var h = gsap.timeline({ defaults: { ease: 'power2.inOut' }, paused: true });
  h.to('#sachet', { x: 250, y: -70, rotation: -8, opacity: 1, duration: 2 }, 0)             // arrives
   .to('#tear', { x: 60, y: -60, rotation: 40, opacity: 0, duration: 1 }, 2)                 // tear
   .to('#cap', { x: -80, y: -110, rotation: -35, opacity: 0, duration: .8 }, 3)              // cap off
   .to('#sachet', { x: 219, y: 2, rotation: -150, duration: 1 }, 3)                          // tilt
   .to('#stream', { opacity: 1, duration: .3 }, 4)
   .to('#liquid', { opacity: 1, y: 276, duration: 2.5 }, 4)
   .to('#water', { y: 276, duration: 2.5 }, 4)
   .to('#sachetBody', { scaleY: .5, duration: 2.5, ease: 'none' }, 4)
   .to('#stream', { opacity: 0, duration: .4 }, 6.5)
   .to('#sachet', { x: 360, y: -140, rotation: -190, opacity: 0, duration: .7 }, 6.5)
   .to('#cap', { x: 0, y: 0, rotation: 0, opacity: 1, duration: .6 }, 7)
   .to('#bottleAll', { keyframes: { rotation: [0, -7, 7, -6, 6, -3, 0] }, duration: 1.6, ease: 'none' }, 7.6)
   .to('#spark', { opacity: 1, duration: .4 }, 9)
   .to('#spark path', { scale: 1, duration: .6, stagger: .15, ease: 'back.out(2)' }, 9)
   .to('#bottleAll', { y: -16, duration: .8, ease: 'back.out(2)' }, 9);

  function stepUi(p) {
    var t = p * 10, i = t < 3 ? 0 : t < 7 ? 1 : 2;
    st.forEach(function (s, k) { s.classList.toggle('on', k === i); });
    note.textContent = 'Step ' + (i + 1) + ' of 3 · ' + ['Tear', 'Pour and shake', 'Sip all day'][i];
  }
  stepUi(0);

  mm.add('(min-width: 981px)', function () {
    ScrollTrigger.create({
      trigger: '#habitPin', start: 'top top', end: '+=260%', pin: true, scrub: true, animation: h,
      onUpdate: function (s) { stepUi(s.progress); }
    });
  });
  mm.add('(max-width: 980px)', function () {
    ScrollTrigger.create({
      trigger: '.habit-art', start: 'top 65%', end: '+=130%', scrub: true, animation: h,
      onUpdate: function (s) { stepUi(s.progress); }
    });
  });

  /* ---------- DAY TIMELINE ---------- */
  gsap.to('#tlFill', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#tl', start: 'top 55%', end: 'bottom 60%', scrub: true } });
  $$('.tl-item').forEach(function (it) {
    ScrollTrigger.create({ trigger: it, start: 'top 58%', end: 'bottom 40%', toggleClass: { targets: it, className: 'on' } });
    gsap.from($('.card', it), { x: 70, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 85%' } });
    gsap.from($('.time', it), { x: -40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: it, start: 'top 85%' } });
  });

  /* ---------- AUDIENCE ---------- */
  gsap.from('.aud', { y: 70, opacity: 0, duration: .9, stagger: .13, ease: 'power3.out', scrollTrigger: { trigger: '.cards', start: 'top 82%' } });
  if (window.matchMedia('(hover:hover)').matches) {
    $$('.tilt').forEach(function (c) {
      var qx = gsap.quickTo(c, 'rotationY', { duration: .5, ease: 'power3' });
      var qy = gsap.quickTo(c, 'rotationX', { duration: .5, ease: 'power3' });
      gsap.set(c, { transformPerspective: 900 });
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        qx(((e.clientX - r.left) / r.width - .5) * 8);
        qy(-((e.clientY - r.top) / r.height - .5) * 8);
      });
      c.addEventListener('mouseleave', function () { qx(0); qy(0); });
    });
  }

  /* ---------- WHY ---------- */
  gsap.timeline({ scrollTrigger: { trigger: '#whyGrid', start: 'top 85%' } })
    .from('.why-card', { y: 60, opacity: 0, scale: .96, duration: .8, stagger: .1, ease: 'power3.out' })
    .from('.why-card svg', { scale: 0, rotation: -40, duration: .7, stagger: .1, ease: 'back.out(2.4)' }, .25);
  $$('.why-card').forEach(function (c) {
    c.addEventListener('mousemove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------- FAQ / ORDER / FOOTER ---------- */
  gsap.from('.qa', { y: 30, opacity: 0, duration: .7, stagger: .08, ease: 'power3.out', scrollTrigger: { trigger: '#acc', start: 'top 85%' } });
  gsap.from('.order-copy > *', { y: 40, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.order', start: 'top 70%' } });
  gsap.from('.form', { y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: '.form', start: 'top 85%' } });
  $$('.order-bg .fleaf').forEach(function (l, i) {
    gsap.to(l, { y: i ? -30 : 30, rotate: '+=30', duration: 5, yoyo: true, repeat: -1, ease: 'sine.inOut' });
  });
  gsap.from('.foot-giant', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 60%' } });
  gsap.from('.foot-grid > div', { y: 30, opacity: 0, duration: .8, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.foot', start: 'top 85%' } });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
