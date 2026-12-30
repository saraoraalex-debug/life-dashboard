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
    '.lh-hw-empty{font-size:11.5px;color:#A7978D;line-height:1.8}'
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

  function waterBlock(S, t) {
    var d = (S.days && S.days[t]) || {};
    var cups = num((d.n || {}).water);
    var goal = num((S.settings || {}).waterGoal) || 8;
    var pct = Math.min(100, Math.round(cups / goal * 100));
    var b = el('div', { class: 'lh-hw-blk' });
    var top = el('div', { class: 'lh-hw-top' });
    add(top, el('span', { class: 'lh-hw-lbl' }, 'مية'));
    add(top, el('span', { class: 'lh-hw-val' }, cups + ' من ' + goal + ' أكواب · ' + (cups * CUP_ML) + ' مل'));
    add(b, top);
    var bar = el('div', { class: 'lh-hw-bar' });
    add(bar, el('i', { style: 'width:' + pct + '%' }));
    add(b, bar);
    var btns = el('div', { class: 'lh-hw-btns' });
    function bump(n) {
      var cur = read() || {};
      cur.days = cur.days || {};
      if (!cur.days[t]) cur.days[t] = { c: {}, n: {}, x: {}, note: '', stars: 0 };
      var day = cur.days[t];
      day.n = day.n || {};
      day.n.water = Math.max(0, num(day.n.water) + n);
      write(cur);
      redraw();
    }
    add(btns, el('button', { class: 'lh-hw-btn', type: 'button', onclick: function () { bump(1); } }, '+ كوب (٢٥٠ مل)'));
    if (cups > 0) add(btns, el('button', { class: 'lh-hw-btn ghost', type: 'button', onclick: function () { bump(-1); } }, '− كوب'));
    add(b, btns);
    return b;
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

  window.LHHomeWidgets = function () {
    ensureCSS();
    var S = read();
    if (!S) return null;
    var t = today();
    var card = el('section', { class: 'lh-card lh-hw' });
    add(card, el('span', { class: 'lh-eyebrow' }, 'نظرة سريعة'));
    add(card, el('h3', { class: 'lh-card-title' }, 'النهاردة في سطور'));
    add(card, waterBlock(S, t));
    add(card, sleepBlock(S, t));
    add(card, weekStrip(S, t));
    add(card, planBlock(S, t));
    return card;
  };
})();
