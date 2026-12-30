/* ============================================================================
   piggy.js — حصالة مرسومة جنب كارت الحصالة، وبتتفاعل لما تضيفي فلوس
   ========================================================================== */
(function () {
  'use strict';
  var CSS = [
    '.lh-pigwrap{display:flex;align-items:center;justify-content:center;padding:6px 0 2px}',
    '.lh-pig{width:132px;height:104px;position:relative;transform-origin:50% 90%}',
    '.lh-pig.pop{animation:lhPigPop .62s cubic-bezier(.34,1.56,.64,1)}',
    '.lh-pig-coin{position:absolute;left:50%;top:-2px;width:15px;height:15px;margin-left:-7px;border-radius:50%;background:linear-gradient(160deg,#F7DF9B,#E3B24F);border:1.5px solid #D9A63F;opacity:0}',
    '.lh-pig.drop .lh-pig-coin{animation:lhCoin .7s ease-in forwards}',
    '@keyframes lhCoin{0%{opacity:1;transform:translateY(-16px) scale(.9)}70%{opacity:1;transform:translateY(26px) scale(1)}100%{opacity:0;transform:translateY(30px) scale(.8)}}',
    '@keyframes lhPigPop{0%{transform:rotate(0) scale(1)}25%{transform:rotate(-4deg) scale(1.05)}55%{transform:rotate(4deg) scale(1.04)}80%{transform:rotate(-2deg) scale(1.01)}100%{transform:rotate(0) scale(1)}}'
  ].join('');

  function ensureCSS() {
    if (document.getElementById('lh-pig-css')) return;
    var s = document.createElement('style');
    s.id = 'lh-pig-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function svg() {
    var NS = 'http://www.w3.org/2000/svg';
    var s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', '0 0 132 104');
    s.setAttribute('class', 'lh-pig-svg');
    s.setAttribute('width', '132');
    s.setAttribute('height', '104');
    function mk(tag, attrs) {
      var n = document.createElementNS(NS, tag);
      for (var k in attrs) if (attrs.hasOwnProperty(k)) n.setAttribute(k, attrs[k]);
      return n;
    }
    /* أرضية خفيفة */
    s.appendChild(mk('ellipse', { cx: 66, cy: 96, rx: 46, ry: 6, fill: '#F6EDE6' }));
    /* أرجل */
    [[38, 84], [58, 86], [80, 86], [98, 84]].forEach(function (p) {
      s.appendChild(mk('rect', { x: p[0], y: p[1], width: 9, height: 14, rx: 4, fill: '#EFB9C6' }));
    });
    /* جسم */
    s.appendChild(mk('ellipse', { cx: 66, cy: 62, rx: 46, ry: 30, fill: '#F7CBD6', stroke: '#E4A5B4', 'stroke-width': 1.6 }));
    /* ودن */
    s.appendChild(mk('path', { d: 'M44 36 L54 20 L62 38 Z', fill: '#F2B7C6', stroke: '#E4A5B4', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }));
    /* ذيل */
    s.appendChild(mk('path', { d: 'M112 56 q14 -4 8 -14 q-4 -7 -10 -2', fill: 'none', stroke: '#E4A5B4', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
    /* خرم العملة */
    s.appendChild(mk('rect', { x: 58, y: 40, width: 22, height: 5, rx: 2.5, fill: '#D98FA3' }));
    /* أنف */
    s.appendChild(mk('ellipse', { cx: 30, cy: 62, rx: 13, ry: 11, fill: '#F9DCE4', stroke: '#E4A5B4', 'stroke-width': 1.4 }));
    s.appendChild(mk('circle', { cx: 26, cy: 62, r: 1.7, fill: '#C98B9C' }));
    s.appendChild(mk('circle', { cx: 33, cy: 62, r: 1.7, fill: '#C98B9C' }));
    /* عين */
    s.appendChild(mk('circle', { cx: 52, cy: 54, r: 3, fill: '#6B5F58' }));
    s.appendChild(mk('circle', { cx: 53.2, cy: 52.8, r: 1, fill: '#fff' }));
    /* خد */
    s.appendChild(mk('circle', { cx: 46, cy: 66, r: 4.5, fill: '#F5B3C2', opacity: .8 }));
    return s;
  }

  function art() {
    ensureCSS();
    var wrap = document.createElement('div');
    wrap.className = 'lh-pigwrap';
    var pig = document.createElement('div');
    pig.className = 'lh-pig';
    pig.appendChild(svg());
    var coin = document.createElement('span');
    coin.className = 'lh-pig-coin';
    pig.appendChild(coin);
    wrap.appendChild(pig);
    return wrap;
  }

  function piggyCount() {
    try {
      var S = JSON.parse(localStorage.getItem('lh2') || 'null');
      return (S && S.econ && S.econ.piggy) ? S.econ.piggy.length : 0;
    } catch (e) { return 0; }
  }

  function react() {
    var pig = document.querySelector('.lh-pig');
    if (!pig) return;
    pig.classList.remove('drop', 'pop');
    void pig.offsetWidth;
    pig.classList.add('drop', 'pop');
    setTimeout(function () { pig.classList.remove('drop', 'pop'); }, 900);
  }

  /* أي كتابة على lh2: لو عدد مرات الحصالة زاد، بنعمل الحركة */
  (function hook() {
    var last = piggyCount();
    try {
      var orig = Storage.prototype.setItem;
      Storage.prototype.setItem = function (k, v) {
        var r = orig.apply(this, arguments);
        try {
          if (k === 'lh2') {
            var now = piggyCount();
            if (now > last) { last = now; setTimeout(react, 60); } else { last = now; }
          }
        } catch (e) { }
        return r;
      };
    } catch (e) { }
  })();

  window.LHPiggy = { art: art, react: react };
})();
