/* Nav + dealer form for About and Dealers pages */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var WA = '919249539290';
  var nav = $('#nav'), burger = $('#burger'), mnav = $('#mnav');
  burger.addEventListener('click', function () { burger.classList.toggle('on'); mnav.classList.toggle('on'); });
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
  var f = $('#dealerForm');
  if (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = 'Hi Nutervo, I am interested in stocking your products. My name is ' + f.name.value.trim() +
        ', my town is ' + f.city.value.trim() + ', and I run: ' + f.biz.value + '.';
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }
})();
