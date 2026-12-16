/* Shared effects: scroll reveals, page transition curtain, card tilt */
(function () {
  'use strict';
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var curtain = document.getElementById('curtain');

  /* ---- scroll reveals (.rv) ---- */
  var items = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) {
      var sib = el.parentElement ? $$('.rv', el.parentElement).indexOf(el) : 0;
      el.style.transitionDelay = (Math.max(sib, 0) % 5) * 90 + 'ms';
      io.observe(el);
    });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---- page transition curtain ---- */
  if (curtain) {
    var leaving = false;
    function reveal() { curtain.classList.remove('cover'); leaving = false; }
    if (curtain.dataset.start === 'cover') {
      window.addEventListener('load', function () { setTimeout(reveal, 250); });
      setTimeout(reveal, 1800); // safety
    }
    window.addEventListener('pageshow', function (e) { if (e.persisted) reveal(); });

    document.addEventListener('click', function (e) {
      if (reduce || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (_) { return; }
      if (url.origin !== location.origin) return;
      var samePage = url.pathname === location.pathname || (url.pathname.replace(/index\.html$/, '') === location.pathname.replace(/index\.html$/, ''));
      if (samePage) return; // in-page anchors keep smooth scroll
      e.preventDefault();
      if (leaving) return;
      leaving = true;
      curtain.classList.add('cover');
      setTimeout(function () { location.href = a.href; }, 620);
    });
  }

  /* ---- tilt on product cards (desktop pointers) ---- */
  if (!reduce && window.matchMedia('(hover:hover)').matches) {
    $$('.pcard').forEach(function (c) {
      var img = null; function tgt() { return c.querySelector('.pimg .drink'); }
      c.addEventListener('mousemove', function (e) {
        var r = c.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        c.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
        c.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
        if ((img = tgt())) img.style.translate = (x * 12).toFixed(1) + 'px ' + (y * 8).toFixed(1) + 'px';
      });
      c.addEventListener('mouseleave', function () {
        c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg');
        if ((img = tgt())) img.style.translate = '0 0';
      });
    });
  }
})();

/* ---- animated drink illustrations for product cards ---- */
(function () {
  'use strict';
  var n = 0;
  function cube(x, y, cls, s) {
    s = s || 17;
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="ice ' + cls + '"><rect x="' + -s + '" y="' + -s + '" width="' + s * 2 + '" height="' + s * 2 + '" rx="7" fill="#fff" fill-opacity=".4" stroke="#fff" stroke-opacity=".85" stroke-width="2"/><path d="M' + (-s + 7) + ' ' + (-s + 9) + 'L' + (-s + 15) + ' ' + (-s + 5) + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/></g></g>';
  }
  var DROPS = [[-46, -78, 4.5, 0], [-30, -96, 3.5, .05], [-14, -108, 5, .1], [6, -112, 3.5, .02], [22, -100, 5, .08], [40, -84, 4, .04], [54, -62, 3.2, .12], [-58, -56, 3.2, .09], [0, -70, 2.6, .15]];
  function drops() {
    return DROPS.map(function (d) {
      return '<circle class="drop" cx="100" cy="98" r="' + d[2] + '" fill="var(--c)" style="--dx:' + d[0] + 'px;--dy:' + d[1] + 'px;animation-delay:' + d[3] + 's"/>';
    }).join('');
  }
  function glass(label) {
    var id = ++n;
    var bubbles = [[84, 3.6, 0], [112, 4.4, 1.1], [98, 3, 2.2], [126, 3.2, .6], [76, 2.6, 2.9], [105, 3.4, 1.8]].map(function (b) {
      return '<circle class="bub" cx="' + b[0] + '" cy="232" r="' + b[1] + '" fill="#fff" style="animation-delay:' + b[2] + 's;animation-duration:' + (3.6 + b[1]) + 's"/>';
    }).join('');
    var outline = 'M44 52H156L136 232Q135 244 124 244H76Q65 244 64 232Z';
    return '<svg class="drink" viewBox="0 0 200 270" role="img" aria-label="' + label + ', an animated glass of iced drink with a splash">' +
      '<defs><clipPath id="gc' + id + '"><path d="' + outline + '"/></clipPath>' +
      '<linearGradient id="gl' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:color-mix(in srgb,var(--c) 60%,#fff)"/><stop offset="1" style="stop-color:var(--c)"/></linearGradient></defs>' +
      '<ellipse class="dshadow" cx="100" cy="252" rx="58" ry="8" fill="#012850" opacity=".16"/>' +
      '<g class="straw"><g transform="rotate(9 112 120)"><rect x="106" y="8" width="9" height="190" rx="4.5" fill="#fff" stroke="var(--c)" stroke-width="2"/><rect x="106" y="26" width="9" height="8" fill="var(--c)" opacity=".5"/><rect x="106" y="50" width="9" height="8" fill="var(--c)" opacity=".5"/><rect x="106" y="74" width="9" height="8" fill="var(--c)" opacity=".5"/></g></g>' +
      '<path d="' + outline + '" fill="#fff" fill-opacity=".35"/>' +
      '<g clip-path="url(#gc' + id + ')"><g class="liq">' +
      '<rect x="0" y="106" width="200" height="160" fill="url(#gl' + id + ')" fill-opacity=".94"/>' +
      '<g class="wave w1"><path d="M-200 106q25-10 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V132H-200z" fill="url(#gl' + id + ')"/></g>' +
      '<g class="wave w2"><path d="M-200 108q25 9 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0V134H-200z" fill="#fff" fill-opacity=".22"/></g>' +
      '</g>' + cube(80, 122, 'i1') + cube(122, 134, 'i2') + cube(96, 168, 'i3', 16) + bubbles +
      '<rect x="52" y="60" width="10" height="170" rx="5" fill="#fff" opacity=".28" transform="rotate(-3 57 145)"/></g>' +
      '<path d="' + outline + '" fill="none" stroke="#012850" stroke-opacity=".1" stroke-width="7"/>' +
      '<path d="' + outline + '" fill="none" stroke="#fff" stroke-width="4"/>' +
      '<ellipse cx="100" cy="52" rx="56" ry="5" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>' +
      '<circle class="cond c1" cx="70" cy="90" r="2.6" fill="#fff" opacity=".8"/><circle class="cond c2" cx="132" cy="150" r="2.2" fill="#fff" opacity=".8"/><circle class="cond c3" cx="78" cy="178" r="2" fill="#fff" opacity=".8"/>' +
      '<g class="cfall">' + cube(100, 90, 'ifall') + '</g>' +
      '<ellipse class="ripple" cx="100" cy="106" rx="44" ry="7" fill="none" stroke="#fff" stroke-width="3"/>' +
      drops() +
      '<svg class="garnish" x="140" y="18" width="34" height="34" viewBox="0 0 64 64"><use href="#sprout"/></svg>' +
      '</svg>';
  }
  function bowl(label) {
    var nuts = [['#D9A15B', 70, 142, 13, 8, -20], ['#E8C27A', 92, 136, 13, 8, 15], ['#A9672E', 114, 138, 12, 8, -10], ['#7A9A3A', 132, 144, 11, 6, 30], ['#F2D16B', 82, 128, 9, 6, 40], ['#D9A15B', 104, 124, 13, 8, 5], ['#7A9A3A', 122, 128, 10, 6, -25], ['#E8C27A', 62, 150, 10, 6, 10], ['#A9672E', 142, 152, 10, 6, -15], ['#F2D16B', 98, 148, 10, 6, 0]]
      .map(function (a, i) { return '<ellipse class="nutp" style="animation-delay:' + (i * .22) + 's" cx="' + a[1] + '" cy="' + a[2] + '" rx="' + a[3] + '" ry="' + a[4] + '" fill="' + a[0] + '" transform="rotate(' + a[5] + ' ' + a[1] + ' ' + a[2] + ')"/>'; }).join('');
    var tossed = [['#D9A15B', -40, -80, 9, 6, 0], ['#7A9A3A', -16, -104, 8, 5, .06], ['#F2D16B', 8, -112, 7, 5, .1], ['#E8C27A', 30, -96, 9, 6, .03], ['#A9672E', 50, -70, 8, 5, .12], ['#D9A15B', -58, -52, 7, 5, .08]]
      .map(function (a) { return '<ellipse class="drop spin" cx="100" cy="124" rx="' + a[3] + '" ry="' + a[4] + '" fill="' + a[0] + '" style="--dx:' + a[1] + 'px;--dy:' + a[2] + 'px;animation-delay:' + a[5] + 's"/>'; }).join('');
    return '<svg class="drink bowl" viewBox="0 0 200 270" role="img" aria-label="' + label + ', an animated bowl of roasted nuts and seeds being tossed">' +
      '<ellipse class="dshadow" cx="100" cy="246" rx="70" ry="9" fill="#012850" opacity=".16"/>' +
      '<path d="M26 150H174Q174 232 100 240Q26 232 26 150Z" fill="var(--c)"/>' +
      '<path d="M26 150H174Q172 178 160 196Q100 214 40 196Q28 178 26 150Z" fill="#fff" opacity=".16"/>' +
      '<ellipse cx="100" cy="150" rx="74" ry="11" fill="color-mix(in srgb,var(--c) 70%,#000)"/>' +
      nuts +
      '<path d="M26 150Q26 146 34 146H166Q174 146 174 150" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".85"/>' +
      '<ellipse cx="100" cy="150" rx="74" ry="11" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>' +
      tossed + '</svg>';
  }
  Array.prototype.forEach.call([], function (card) {
    var box = card.querySelector('.pimg'), img = box && box.querySelector('img');
    if (!box || !img) return;
    var name = (card.querySelector('h3') || {}).textContent || 'Nutervo';
    var isNut = /t-nuts/.test(img.getAttribute('src'));
    img.remove();
    box.classList.add('anim');
    box.insertAdjacentHTML('beforeend', isNut ? bowl(name) : glass(name));
  });
})();

/* ---- lifestyle photos with live splash overlay ---- */
(function () {
  'use strict';
  var P = {
    abc:     { src: 'assets/p-abc.webp',     x: 69, y: 31 },
    dryfruit:{ src: 'assets/p-dryfruit.webp',x: 69, y: 33 },
    millet:  { src: 'assets/p-millet.webp',  x: 69, y: 33 },
    choco:   { src: 'assets/p-choco.webp',   x: 69, y: 32 },
    nuts:    { src: 'assets/p-nuts.webp',    x: 74, y: 44, seeds: true }
  };
  var DROPS = [[-34, -58, 6, 0], [-20, -74, 5, .05], [-8, -84, 7, .1], [8, -86, 5, .02], [20, -76, 7, .08], [32, -62, 6, .04], [42, -40, 4, .12], [-42, -38, 4, .09]];
  var SEEDS = ['#D9A15B', '#7A9A3A', '#F2D16B', '#E8C27A', '#A9672E', '#D9A15B', '#7A9A3A', '#F2D16B'];
  Array.prototype.forEach.call(document.querySelectorAll('.pcard'), function (card) {
    var box = card.querySelector('.pimg'), img = box && box.querySelector('img');
    if (!box || !img) return;
    var key = (img.getAttribute('src').match(/t-(abc|dryfruit|millet|choco|nuts)/) || [])[1];
    var p = P[key]; if (!p) return;
    img.src = p.src; img.className = 'ph'; img.width = 1536; img.height = 1024;
    img.alt = (card.querySelector('h3') || {}).textContent + ' jar with a glass of the drink';
    box.classList.add('photo');
    var h = '<div class="fx" style="--gx:' + p.x + '%;--gy:' + p.y + '%" aria-hidden="true">';
    if (!p.seeds) {
      h += '<i class="bubs">';
      for (var b = 0; b < 7; b++) h += '<b style="left:' + (8 + b * 13) + '%;width:' + (4 + (b % 3) * 2) + 'px;height:' + (4 + (b % 3) * 2) + 'px;animation-delay:' + (b * .55) + 's;animation-duration:' + (3.4 + (b % 4) * .5) + 's"></b>';
      h += '</i><i class="fcube"></i><i class="rip"></i>';
    }
    DROPS.forEach(function (d, i) {
      h += '<i class="sp' + (p.seeds ? ' seed' : '') + '" style="--dx:' + d[0] + 'px;--dy:' + d[1] + 'px;width:' + d[2] * (p.seeds ? 1.6 : 1.2) + 'px;height:' + d[2] * (p.seeds ? 1 : 1.2) + 'px;animation-delay:' + d[3] + 's' + (p.seeds ? ';background:' + SEEDS[i] : '') + '"></i>';
    });
    h += '<i class="glint g1"></i><i class="glint g2"></i></div>';
    box.insertAdjacentHTML('beforeend', h);
  });
})();

/* ---- pinned showcase: lifestyle photo + splash overlay ---- */
(function () {
  'use strict';
  var P = {
    abc: ['assets/p-abc.webp', 69, 31], dryfruit: ['assets/p-dryfruit.webp', 69, 33], millet: ['assets/p-millet.webp', 69, 33],
    choco: ['assets/p-choco.webp', 69, 32], nuts: ['assets/p-nuts.webp', 74, 44, 1]
  };
  var K = 1.55;
  var DROPS = [[-34, -58, 6, 0], [-20, -74, 5, .05], [-8, -84, 7, .1], [8, -86, 5, .02], [20, -76, 7, .08], [32, -62, 6, .04], [42, -40, 4, .12], [-42, -38, 4, .09]];
  var SEEDS = ['#D9A15B', '#7A9A3A', '#F2D16B', '#E8C27A', '#A9672E', '#D9A15B', '#7A9A3A', '#F2D16B'];
  Array.prototype.forEach.call(document.querySelectorAll('.slide'), function (slide) {
    var vis = slide.querySelector('.sl-vis'), img = vis && vis.querySelector('img');
    if (!vis || !img) return;
    var key = (img.getAttribute('src').match(/t-(abc|dryfruit|millet|choco|nuts)/) || [])[1];
    var p = P[key]; if (!p) return;
    var disc = vis.querySelector('.disc'); if (disc) disc.remove();
    var wrap = document.createElement('div');
    wrap.className = 'sl-photo';
    wrap.style.setProperty('--c', slide.dataset.accent);
    img.src = p[0]; img.width = 1536; img.height = 1024;
    img.alt = slide.dataset.name + ' jar with a glass of the drink';
    vis.insertBefore(wrap, img); wrap.appendChild(img);
    var seeds = !!p[3];
    var h = '<div class="fx" style="--gx:' + p[1] + '%;--gy:' + p[2] + '%" aria-hidden="true">';
    if (!seeds) {
      h += '<i class="bubs">';
      for (var b = 0; b < 8; b++) h += '<b style="left:' + (8 + b * 11) + '%;width:' + (5 + (b % 3) * 3) + 'px;height:' + (5 + (b % 3) * 3) + 'px;animation-delay:' + (b * .5) + 's;animation-duration:' + (3.4 + (b % 4) * .5) + 's"></b>';
      h += '</i><i class="fcube" style="width:34px;height:34px;margin-left:-5px"></i><i class="rip"></i>';
    }
    DROPS.forEach(function (d, i) {
      var s = d[2] * K * (seeds ? 1.6 : 1.2);
      h += '<i class="sp' + (seeds ? ' seed' : '') + '" style="--dx:' + (d[0] * K) + 'px;--dy:' + (d[1] * K) + 'px;width:' + s + 'px;height:' + (seeds ? s / 1.6 : s) + 'px;animation-delay:' + d[3] + 's' + (seeds ? ';background:' + SEEDS[i] : '') + '"></i>';
    });
    h += '<i class="glint g1"></i><i class="glint g2"></i></div>';
    wrap.insertAdjacentHTML('beforeend', h);
  });
})();

/* ---- phone/tablet product carousel: active card, dots, animate only what is on screen ---- */
(function () {
  'use strict';
  var car = document.getElementById('pcar'); if (!car) return;
  var cards = Array.prototype.slice.call(car.querySelectorAll('.pcard'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('#pdots i'));
  var hint = document.querySelector('.swipe-hint'), raf = 0, cur = -1;
  function set(i) {
    if (i === cur) return; cur = i;
    cards.forEach(function (c, k) { c.classList.toggle('act', k === i); });
    dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
  }
  function nearest() {
    var mid = car.scrollLeft + car.clientWidth / 2, best = 0, bd = 1e9;
    cards.forEach(function (c, k) {
      var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }
  car.addEventListener('scroll', function () {
    if (hint && car.scrollLeft > 12) hint.classList.add('gone');
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; set(nearest()); });
  }, { passive: true });
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () {
      var c = cards[i];
      car.scrollTo({ left: c.offsetLeft - (car.clientWidth - c.offsetWidth) / 2, behavior: 'smooth' });
    });
  });
  set(0);
  if ('IntersectionObserver' in window) {
    document.documentElement.classList.add('io');
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
    }, { threshold: .25 });
    cards.forEach(function (c) { vis.observe(c); });
  }
})();
