/* ============================================================================
   home-widgets.js — كروت إضافية في شاشة «النهاردة» (من غير ما نلمس أي كارت موجود)
   بتقرا وتكتب على نفس بيانات التطبيق (lh2) وبتستخدم نفس شكل اللوحة.
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'lh2';
  var CUP_ML = 250;

  function read() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }
  function write(S) {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  }
  function redraw() {
    if (typeof window.__lhReload === 'function') { try { window.__lhReload(); return; } catch (e) { } }
    location.reload();
  }
  function el(tag, props, txt) {
    var n = document.createElement(tag), k;
    props = props || {};
    for (k in props) if (props.hasOwnProperty(k)) {
      if (k === 'class') n.className = props[k];
      else if (k === 'style') n.setAttribute('style', props[k]);
      else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), props[k]);
      else n.setAttribute(k, props[k]);
    }
    if (txt != null) n.textContent = txt;
    return n;
  }
  function add(p, c) { if (c) p.appendChild(c.nodeType ? c : document.createTextNode(String(c))); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return keyOf(new Date()); }
  function num(v) { var n = parseFloat(v); return isFinite(n) ? n : 0; }
  var AR_DAYS = ['الأحد', 'الاتنين', 'التلاتا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  var AR_SHORT = ['ح', 'ن', 'ت', 'ر', 'خ', 'ج', 'س'];

  var CSS = [
    '.lh-hw{display:flex;flex-direction:column;gap:12px}',
    '.lh-hw-blk{border:1px solid #F1E7DA;border-radius:14px;padding:11px 12px;background:#FFFDF8}',
    '.lh-hw-top{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:7px}',
    '.lh-hw-lbl{font-family:"Baloo Bhaijaan 2",Rubik,sans-serif;font-size:13px;color:#40353A}',
    '.lh-hw-val{font-size:11.5px;color:#8A7A72}',
    '.lh-hw-bar{height:9px;border-radius:99px;background:#F4EDE3;overflow:hidden}',
    '.lh-hw-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#BFD9F2,#8FB6DE);transition:width .3s}',
    '.lh-hw-btns{display:flex;gap:7px;margin-top:9px;flex-wrap:wrap}',
    '.lh-hw-btn{border:1px solid #DCE9F6;background:#F2F8FE;color:#4A6E8F;border-radius:11px;padding:7px 11px;font-family:inherit;font-size:11.5px;cursor:pointer}',
    '.lh-hw-btn.ghost{border-color:#EFD3D8;background:#FFF3F5;color:#A8505F}',
    '.lh-hw-week{display:flex;gap:5px;margin-top:2px}',
    '.lh-hw-day{flex:1;text-align:center;border-radius:10px;padding:5px 0 6px;background:#F8F4EC;color:#9A8B80;font-size:10px}',
    '.lh-hw-day b{display:block;font-size:11.5px;font-weight:600;color:#6B5F58}',
    '.lh-hw-day.on{background:#FFF0F3;color:#A8505F}',
    '.lh-hw-day.on b{color:#A8505F}',
    '.lh-hw-tl{display:flex;flex-direction:column;gap:7px;margin-top:3px}',
    '.lh-hw-it{display:flex;gap:8px;align-items:flex-start;font-size:12px;color:#4B4046;line-height:1.6}',
    '.lh-hw-it i{width:6px;height:6px;border-radius:99px;background:#E7B9C4;margin-top:6px;flex:none}',
    '.lh-hw-it span{color:#9A8B80;font-size:10.5px;margin-inline-start:6px}',
    '.lh-hw-empty{font-size:11.5px;color:#A7978D;line-height:1.8}',
    '.lh-glass-wrap{display:flex;align-items:center;gap:16px;margin-top:4px}',
    '.lh-glass{position:relative;width:74px;height:108px;border:2.5px solid #DCE9F6;border-radius:7px 7px 16px 16px;background:#FBFDFF;overflow:hidden;flex:none;box-shadow:inset 0 2px 6px rgba(160,190,215,.18)}',
    '.lh-glass-fill{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(180deg,#CFEAF9,#8FC7E8);transition:height .55s cubic-bezier(.3,.9,.3,1)}',
    '.lh-glass-wave{position:absolute;top:-5px;left:-6%;width:112%;height:10px;background:#8FC7E8;border-radius:50%;opacity:.75}',
    '.lh-glass-goal{position:absolute;left:0;right:0;top:6px;text-align:center;font-size:9px;color:#9BB4C7;letter-spacing:.2px}',
    '.lh-glass-side{display:flex;flex-direction:column;gap:5px;align-items:flex-start}',
    '.lh-glass-num{font-family:"Baloo Bhaijaan 2",Rubik,sans-serif;font-size:22px;color:#3E5566;line-height:1}',
    '.lh-glass-sub{font-size:11px;color:#8FA6B6}',
    '.lh-glass-btn{margin-top:4px;border:1px solid #CFE3F3;background:#F1F8FE;color:#4A6E8F;border-radius:999px;padding:8px 14px;font-family:inherit;font-size:12px;cursor:pointer}',
    '.lh-glass-minus{border:1px solid #EFE3D8;background:#FBF6F0;color:#9A8B80;border-radius:999px;padding:5px 12px;font-family:inherit;font-size:12px;cursor:pointer}',
    '.lh-ring-wrap{display:flex;align-items:center;gap:14px;position:relative}',
    '.lh-ring{width:96px;height:96px;flex:none}',
    '.lh-ring-num{position:absolute;inset-inline-start:0;width:96px;text-align:center;font-family:"Baloo Bhaijaan 2",Rubik,sans-serif;font-size:17px;color:#A8505F}',
    '.lh-ring-lines{flex:1;display:flex;flex-direction:column;gap:6px}',
    '.lh-ring-line{display:flex;justify-content:space-between;font-size:12px;color:#6B5F58;border-bottom:1px dashed #F1E7DA;padding-bottom:4px}',
    '.lh-ring-line b{color:#40353A}',
    '.lh-hg-row{display:flex;align-items:center;gap:4px;margin-top:5px}',
    '.lh-hg-head{margin-top:6px}',
    '.lh-hg-name{flex:1.6;font-size:11.5px;color:#4B4046;display:flex;align-items:center;gap:5px;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}',
    '.lh-hg-dot{width:6px;height:6px;border-radius:99px;flex:none}',
    '.lh-hg-d{flex:1;text-align:center;font-size:9.5px;color:#A7978D}',
    '.lh-hg-d.on{color:#A8505F;font-weight:700}',
    '.lh-hg-c{flex:1;height:22px;border-radius:7px;border:1px solid #F0E5DA;background:#FCFAF6;color:#A8505F;font-size:14px;line-height:1;cursor:pointer;padding:0}',
    '.lh-hg-c.on{background:#FFE9EF;border-color:#F3CDD8}',
    '.lh-hg-c.today{border-color:#E7B9C4}'
  ].join('');

  function ensureCSS() {
    if (document.getElementById('lh-hw-css')) return;
    var s = el('style', { id: 'lh-hw-css' });
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function sleepMinutes(e) {
    if (!e) return 0;
    if (num(e.hours) > 0) return Math.round(num(e.hours) * 60);
    if (!e.bed || !e.wake) return 0;
    var b = String(e.bed).split(':'), w = String(e.wake).split(':');
    var bm = num(b[0]) * 60 + num(b[1]), wm = num(w[0]) * 60 + num(w[1]);
    if (wm <= bm) wm += 24 * 60;
    return wm - bm;
  }
  function fmtMins(m) {
    var h = Math.floor(m / 60), r = m % 60;
    return (h ? h + ' ساعة' : '') + (h && r ? ' و' : '') + (r ? r + ' دقيقة' : '') || '—';
  }

  /* كوب بيتملا: نفس ترتيب الصورة — الكوب في النص، والمقدار والهدف والزراير تحته */
  function waterCard(S, t) {
    var d = (S.days && S.days[t]) || {};
    var cups = num((d.n || {}).water);
    var goal = num((S.settings || {}).waterGoal) || 8;
    var pct = Math.max(0, Math.min(100, Math.round(cups / goal * 100)));
    var card = el('section', { class: 'lh-card lh-hw-watercard' });
    add(card, el('span', { class: 'lh-eyebrow' }, 'مية'));
    add(card, el('h3', { class: 'lh-card-title' }, 'كوباية المية'));
    var stage = el('div', { class: 'lh-glass-wrap' });
    var glass = el('div', { class: 'lh-glass' });
    var fill = el('div', { class: 'lh-glass-fill', style: 'height:' + pct + '%' });
    add(fill, el('span', { class: 'lh-glass-wave' }));
    add(glass, fill);
    var goalMark = el('div', { class: 'lh-glass-goal' });
    add(goalMark, el('span', {}, 'الهدف ' + goal));
    add(glass, goalMark);
    add(stage, glass);
    var side = el('div', { class: 'lh-glass-side' });
    add(side, el('div', { class: 'lh-glass-num' }, cups + ' / ' + goal));
    add(side, el('div', { class: 'lh-glass-sub' }, (cups * CUP_ML) + ' من ' + (goal * CUP_ML) + ' مل'));
    var pill = el('button', { class: 'lh-glass-btn', type: 'button' }, '+ ٢٥٠ مل');
    add(side, pill);
    if (cups > 0) {
      var minus = el('button', { class: 'lh-glass-minus', type: 'button' }, '−');
      add(side, minus);
      minus.addEventListener('click', function () { bumpWater(t, -1); });
    }
    add(stage, side);
    add(card, stage);
    pill.addEventListener('click', function () { bumpWater(t, 1); });
    return card;
  }

  function bumpWater(t, n) {
    var cur = read() || {};
    cur.days = cur.days || {};
    if (!cur.days[t]) cur.days[t] = { c: {}, n: {}, x: {}, note: '', stars: 0 };
    var day = cur.days[t];
    day.n = day.n || {};
    day.n.water = Math.max(0, num(day.n.water) + n);
    write(cur);
    redraw();
  }

  function sleepBlock(S, t) {
    var log = S.sleepLog || {};
    var keys = Object.keys(log).filter(function (k) { return sleepMinutes(log[k]) > 0; }).sort();
    var last = keys.length ? keys[keys.length - 1] : null;
    var goal = num((S.settings || {}).sleepGoal) || 8;
    var b = el('div', { class: 'lh-hw-blk' });
    var top = el('div', { class: 'lh-hw-top' });
    add(top, el('span', { class: 'lh-hw-lbl' }, 'نوم'));
    var e = last ? log[last] : null;
    var mins = sleepMinutes(e);
    add(top, el('span', { class: 'lh-hw-val' }, mins ? fmtMins(mins) + ' · الهدف ' + goal + ' ساعات' : 'لسه مفيش نوم مسجّل'));
    add(b, top);
    if (mins) {
      var pct = Math.min(100, Math.round(mins / (goal * 60) * 100));
      var bar = el('div', { class: 'lh-hw-bar' });
      add(bar, el('i', { style: 'width:' + pct + '%;background:linear-gradient(90deg,#E7C9D4,#B98FA8)' }));
      add(b, bar);
      var meta = el('div', { class: 'lh-hw-btns' });
      if (e.bed || e.wake) add(meta, el('span', { class: 'lh-hw-val', style: 'align-self:center' }, 'من ' + (e.bed || '؟') + ' لـ ' + (e.wake || '؟')));
      add(b, meta);
    }
    var row = el('div', { class: 'lh-hw-btns' });
    add(row, el('button', {
      class: 'lh-hw-btn ghost', type: 'button',
      onclick: function () { if (window.__lhGo) { window.__lhGo('sleep'); } else { location.hash = '#sleep'; } }
    }, mins ? 'افتحي النوم' : 'سجّلي نومك'));
    add(b, row);
    return b;
  }

  function weekStrip(S, t) {
    var base = new Date(t.split('-')[0], +t.split('-')[1] - 1, +t.split('-')[2]);
    var start = new Date(base); start.setDate(base.getDate() - ((base.getDay() + 1) % 7)); /* يبدأ بالاتنين */
    var b = el('div', { class: 'lh-hw-blk' });
    var top = el('div', { class: 'lh-hw-top' });
    add(top, el('span', { class: 'lh-hw-lbl' }, 'الأسبوع'));
    add(top, el('span', { class: 'lh-hw-val' }, AR_DAYS[base.getDay()]));
    add(b, top);
    var row = el('div', { class: 'lh-hw-week' });
    for (var i = 0; i < 7; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      var k = keyOf(d);
      var day = (S.days || {})[k] || {};
      var filled = (day.note && day.note.trim()) || (day.n && Object.keys(day.n).length) || (day.c && Object.keys(day.c).length);
      var cell = el('div', { class: 'lh-hw-day' + (k === t ? ' on' : '') });
      add(cell, el('b', {}, String(d.getDate())));
      add(cell, el('span', {}, filled ? '●' : AR_SHORT[d.getDay()]));
      add(row, cell);
    }
    add(b, row);
    return b;
  }

  function planBlock(S, t) {
    var items = [];
    (S.appts || []).forEach(function (a) { if (a && a.date === t) items.push({ label: a.kind || 'موعد', text: a.note || '' }); });
    (S.assignments || []).forEach(function (a) { if (a && a.due === t && !a.done) items.push({ label: 'تسليم', text: a.title || '' }); });
    (S.exams || []).forEach(function (e) { if (e && e.date === t) items.push({ label: 'امتحان', text: e.subject || e.name || '' }); });
    (S.lectures || []).forEach(function (l) { if (l && l.date === t && !l.done) items.push({ label: 'محاضرة', text: (l.title || '') + (l.mins ? ' · ' + l.mins + ' د' : '') }); });
    var b = el('div', { class: 'lh-hw-blk' });
    var top = el('div', { class: 'lh-hw-top' });
    add(top, el('span', { class: 'lh-hw-lbl' }, 'خطة النهاردة'));
    add(top, el('span', { class: 'lh-hw-val' }, items.length ? items.length + ' حاجة' : 'فاضية'));
    add(b, top);
    if (!items.length) {
      add(b, el('p', { class: 'lh-hw-empty' }, 'مفيش مواعيد ولا تسليمات النهاردة. تحبي تضيفي حاجة؟ من «المواعيد».'));
    } else {
      var tl = el('div', { class: 'lh-hw-tl' });
      items.slice(0, 8).forEach(function (it) {
        var row = el('div', { class: 'lh-hw-it' });
        add(row, el('i'));
        var s = el('div');
        add(s, document.createTextNode(it.text || '—'));
        add(s, el('span', {}, it.label));
        add(row, s);
        add(tl, row);
      });
      add(b, tl);
    }
    return b;
  }

  function ringCard(S, t) {
    var checksDone = 0, checksAll = 0, habitsDone = 0, habitsAll = 0, focus = 0;
    try {
      var d = (S.days && S.days[t]) || {};
      var c = d.c || {}, n = d.n || {}, x = d.x || {};
      checksDone = Object.keys(c).filter(function (k) { return c[k]; }).length;
      Object.keys(n).forEach(function (k) { if (num(n[k]) > 0) checksDone++; });
      Object.keys(x).forEach(function (g) { if (x[g] && Object.keys(x[g]).length) checksDone += Object.keys(x[g]).length; });
      checksAll = Math.max(checksDone, 12);
    } catch (e) { }
    (S.habits || []).forEach(function (h) { habitsAll++; if (h.log && h.log[t]) habitsDone++; });
    (S.studyLog || []).forEach(function (r) { if (r && r.date === t) focus += Math.round(num(r.hours) * 60); });
    var pct = checksAll ? Math.round(checksDone / checksAll * 100) : 0;
    var card = el('section', { class: 'lh-card lh-hw-ringcard' });
    add(card, el('span', { class: 'lh-eyebrow' }, 'تقدّم النهاردة'));
    var body = el('div', { class: 'lh-ring-wrap' });
    var R = 42, C = 2 * Math.PI * R;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 100');
    svg.setAttribute('class', 'lh-ring');
    var bg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    bg.setAttribute('cx', '50'); bg.setAttribute('cy', '50'); bg.setAttribute('r', String(R));
    bg.setAttribute('fill', 'none'); bg.setAttribute('stroke', '#F1E7DA'); bg.setAttribute('stroke-width', '9');
    var fg = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    fg.setAttribute('cx', '50'); fg.setAttribute('cy', '50'); fg.setAttribute('r', String(R));
    fg.setAttribute('fill', 'none'); fg.setAttribute('stroke', '#E7A9B8'); fg.setAttribute('stroke-width', '9');
    fg.setAttribute('stroke-linecap', 'round');
    fg.setAttribute('stroke-dasharray', C.toFixed(1));
    fg.setAttribute('stroke-dashoffset', (C * (1 - pct / 100)).toFixed(1));
    fg.setAttribute('transform', 'rotate(-90 50 50)');
    svg.appendChild(bg); svg.appendChild(fg);
    add(body, svg);
    var center = el('div', { class: 'lh-ring-num' }, pct + '%');
    add(body, center);
    var lines = el('div', { class: 'lh-ring-lines' });
    [['مهام', checksDone], ['عادات', habitsDone + '/' + habitsAll], ['تركيز', focus + ' د']].forEach(function (p) {
      var row = el('div', { class: 'lh-ring-line' });
      add(row, el('span', {}, p[0]));
      add(row, el('b', {}, String(p[1])));
      add(lines, row);
    });
    add(body, lines);
    add(card, body);
    return card;
  }

  function habitsGridCard(S, t) {
    var hs = S.habits || [];
    var card = el('section', { class: 'lh-card lh-hw-habcard' });
    add(card, el('span', { class: 'lh-eyebrow' }, 'عادات الأسبوع'));
    var base = new Date(t.split('-')[0], +t.split('-')[1] - 1, +t.split('-')[2]);
    var start = new Date(base); start.setDate(base.getDate() - ((base.getDay() + 1) % 7));
    var days = [];
    for (var i = 0; i < 7; i++) { var d = new Date(start); d.setDate(start.getDate() + i); days.push(keyOf(d)); }
    var head = el('div', { class: 'lh-hg-row lh-hg-head' });
    add(head, el('span', { class: 'lh-hg-name' }, ''));
    days.forEach(function (k) {
      var dd = new Date(k.split('-')[0], +k.split('-')[1] - 1, +k.split('-')[2]);
      add(head, el('span', { class: 'lh-hg-d' + (k === t ? ' on' : '') }, AR_SHORT[dd.getDay()]));
    });
    add(card, head);
    hs.slice(0, 6).forEach(function (h) {
      var row = el('div', { class: 'lh-hg-row' });
      var nm = el('span', { class: 'lh-hg-name' });
      add(nm, el('i', { class: 'lh-hg-dot', style: 'background:' + (h.color || '#E7B9C4') }));
      add(nm, document.createTextNode(h.name || ''));
      add(row, nm);
      days.forEach(function (k) {
        var on = !!(h.log && h.log[k]);
        var cell = el('button', {
          class: 'lh-hg-c' + (on ? ' on' : '') + (k === t ? ' today' : ''), type: 'button',
          'aria-pressed': on ? 'true' : 'false',
          onclick: function () { toggleHabit(h.id, k); }
        }, on ? '•' : '');
        add(row, cell);
      });
      add(card, row);
    });
    if (!hs.length) add(card, el('p', { class: 'lh-hw-empty' }, 'لسه مفيش عادات. ضيفيها من «العادات».'));
    return card;
  }

  function toggleHabit(id, k) {
    var S = read() || {};
    (S.habits || []).forEach(function (h) {
      if (h.id !== id) return;
      h.log = h.log || {};
      if (h.log[k]) delete h.log[k]; else h.log[k] = 1;
    });
    write(S);
    redraw();
  }

  window.LHHomeWidgets = function () {
    ensureCSS();
    var S = read();
    if (!S) return null;
    var t = today();
    var card = el('section', { class: 'lh-card lh-hw' });
    add(card, el('span', { class: 'lh-eyebrow' }, 'نظرة سريعة'));
    add(card, el('h3', { class: 'lh-card-title' }, 'النهاردة في سطور'));
    add(card, sleepBlock(S, t));
    add(card, weekStrip(S, t));
    add(card, planBlock(S, t));
    var out = document.createDocumentFragment();
    add(out, card);
    add(out, waterCard(S, t));
    add(out, ringCard(S, t));
    add(out, habitsGridCard(S, t));
    return out;
  };
})();
