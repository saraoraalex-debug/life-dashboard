/* لوحة حياتي — v2 (pastel lemon & bloom) */
(function () {
  'use strict';

  /* ============================ utils ============================ */
  var AR_DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function keyOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return keyOf(new Date()); }
  function parseKey(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(k, n) { var d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); }
  function longDate(k) { var d = parseKey(k); return AR_DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + AR_MONTHS[d.getMonth()]; }
  function shortDate(k) { var d = parseKey(k); return d.getDate() + ' ' + AR_MONTHS[d.getMonth()].slice(0, 3); }
  function num(v) { v = parseFloat(v); return isFinite(v) ? v : 0; }
  function round1(v) { return Math.round(v * 10) / 10; }
  function pct(a, b) { return b > 0 ? Math.round(a / b * 100) : 0; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function money(v) { return Math.round(num(v)).toLocaleString('en-US'); }
  function sum(arr, f) { var t = 0; for (var i = 0; i < arr.length; i++) t += num(f ? f(arr[i]) : arr[i]); return t; }
  function greeting(h) {
    if (h < 5) return 'لسه صاحية؟';
    if (h < 12) return 'صباح الخير يا سارة';
    if (h < 17) return 'نهارك لطيف يا سارة';
    if (h < 21) return 'مساء الخير يا سارة';
    return 'سهرة هادية يا سارة';
  }

  /* tiny DOM builder */
  function el(tag, props) {
    var node = document.createElement(tag);
    if (props) for (var k in props) {
      if (!props.hasOwnProperty(k)) continue;
      var v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'html') node.innerHTML = v;
      else if (k === 'text') node.textContent = v;
      else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'style') node.setAttribute('style', v);
      else if (k === 'value') node.value = v;
      else if (k === 'checked' || k === 'disabled' || k === 'selected') node[k] = !!v;
      else node.setAttribute(k, v);
    }
    for (var i = 2; i < arguments.length; i++) add(node, arguments[i]);
    return node;
  }
  function add(node, child) {
    if (child == null || child === false) return;
    if (Array.isArray(child)) { child.forEach(function (c) { add(node, c); }); return; }
    node.appendChild(child.nodeType ? child : document.createTextNode(String(child)));
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }

  /* ============================ store ============================ */
  var KEY = 'lh2';

  function blankDay() { return { c: {}, n: {}, x: {}, note: '', stars: 0 }; }

  function defaults() {
    return {
      v: 2,
      days: {}, meta: { request: '', since: '' },
      journal: [], dreams: [], bucket: [],
      affirmations: [], gratitude: [],
      subjects: [
        { id: 'eng', name: 'إنجليزي', hours: {} },
        { id: 'ar', name: 'عربي', hours: {} },
        { id: 'math', name: 'رياضيات', hours: {} },
        { id: 'hist', name: 'تاريخ', hours: {} }
      ],
      exams: [], grades: [],
      settings: { studyGoal: 10, waterGoal: 8, sleepGoal: 8, quranGoal: 604, wordGoal: 400, savingsTarget: 0, savingsName: 'التحويش', booksGoal: 2 },
      workouts: [], weights: [], meals: [], supps: [],
      cycle: { last: '', len: 28 },
      products: [], hairLog: [],
      duas: [], sadaqa: [],
      expenses: [], income: [], budgets: {}, subs: [], wishlist: [],
      projects: [], books: [], sessions: []
    };
  }

  function migrate() {
    var d = defaults(), raw, i;
    try {
      raw = JSON.parse(localStorage.getItem('lh1.days') || 'null');
      if (raw && typeof raw === 'object') d.days = raw;
      var m = JSON.parse(localStorage.getItem('lh1.meta') || 'null');
      if (m && typeof m === 'object') { d.meta.request = m.request || ''; d.meta.since = m.since || ''; }
      var j = JSON.parse(localStorage.getItem('lh1.journal') || 'null');
      if (Array.isArray(j)) d.journal = j;
      var dr = JSON.parse(localStorage.getItem('lh1.dreams') || 'null');
      if (Array.isArray(dr)) d.dreams = dr;
      var b = JSON.parse(localStorage.getItem('lh1.bucket') || 'null');
      if (Array.isArray(b)) d.bucket = b;
    } catch (e) { /* keep defaults */ }
    return d;
  }

  function load() {
    var base = defaults(), stored = null;
    try { stored = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { stored = null; }
    if (!stored || typeof stored !== 'object' || !stored.days) stored = migrate();
    var S = base;
    for (var k in stored) if (stored.hasOwnProperty(k) && stored[k] != null) S[k] = stored[k];
    // fill anything added later
    var def = defaults();
    for (var kk in def) if (S[kk] == null) S[kk] = def[kk];
    for (var sk in def.settings) if (S.settings[sk] == null) S.settings[sk] = def.settings[sk];
    return S;
  }

  var S = load();
  var saveNote = '';
  function pruneDays() {
    Object.keys(S.days).forEach(function (k) {
      var d = S.days[k];
      if (!d) return;
      var filled = (d.c && Object.keys(d.c).length) || (d.n && Object.keys(d.n).length) ||
        (d.x && Object.keys(d.x).some(function (g) { return d.x[g] && Object.keys(d.x[g]).length; })) ||
        d.note || d.stars;
      if (!filled) delete S.days[k];
    });
  }
  function save() {
    pruneDays();
    try { localStorage.setItem(KEY, JSON.stringify(S)); saveNote = 'محفوظ على الجهاز ده'; }
    catch (e) { saveNote = 'مش قادرة أحفظ على الجهاز ده'; }
  }

  /* legacy: five prayers were one check */
  function normalizeDay(k) {
    var d = S.days[k]; if (!d) return;
    if (!d.c) d.c = {}; if (!d.n) d.n = {}; if (!d.x) d.x = {};
    if (d.c['soul.pray']) {
      d.x.pray = d.x.pray || {};
      PRAYERS.forEach(function (p) { d.x.pray[p.id] = 1; });
      delete d.c['soul.pray'];
    }
  }
  function day(k) {
    if (!S.days[k]) S.days[k] = blankDay();
    return S.days[k];
  }
  function daySafe(k) { return S.days[k] || blankDay(); }
  function xOf(k) { var d = day(k); if (!d.x) d.x = {}; return d.x; }
  function nOf(k) { var d = day(k); if (!d.n) d.n = {}; return d.n; }

  /* ============================ model ============================ */
  var PRAYERS = [
    { id: 'fajr', label: 'الفجر' }, { id: 'dhuhr', label: 'الظهر' }, { id: 'asr', label: 'العصر' },
    { id: 'maghrib', label: 'المغرب' }, { id: 'isha', label: 'العشا' }
  ];

  var AREAS = [
    {
      key: 'man', name: 'مانيفست', glyph: '✦', line: 'الطلب اللي بتكتبيه كل يوم هو اللي بيتحقق.',
      checks: [['aff', 'قريت الأفيرميشن'], ['vis', 'تخيلت ٥ دقايق'], ['wrote', 'كتبت الطلب'], ['thank', 'شكرت على حاجة']],
      nums: [{ id: 'reps', label: 'عدد التكرارات', unit: 'مرة' }]
    },
    {
      key: 'acad', name: 'أكاديمي', glyph: '✎', line: 'ساعات المذاكرة والدروس اللي خلصتيها.',
      checks: [['lesson', 'درس أو محاضرة خلصت'], ['hw', 'واجب أو مراجعة'], ['cards', 'كروت مراجعة']],
      nums: [{ id: 'study', label: 'ساعات المذاكرة', unit: 'ساعة', step: 0.5 }]
    },
    {
      key: 'body', name: 'جسم', glyph: '❋', line: 'مية، حركة، نوم، وأكل فيه حاجة بتنفع.',
      checks: [['move', 'مشي أو حركة ٢٠ دقيقة'], ['food', 'أكل فيه خضار أو بروتين']],
      nums: [{ id: 'water', label: 'كبايات المية', unit: 'كوب' }, { id: 'sleep', label: 'ساعات النوم', unit: 'ساعة', step: 0.5 }]
    },
    {
      key: 'skin', name: 'بشرة', glyph: '◍', line: 'روتين الصبح والليل، والواقي.',
      checks: [['am', 'روتين الصبح'], ['spf', 'واقي شمس'], ['pm', 'روتين الليل'], ['nopick', 'ملمستش وشي']],
      nums: []
    },
    {
      key: 'hair', name: 'شعر', glyph: '❦', line: 'زيت، ترطيب، وبعد عن الحرارة.',
      checks: [['oil', 'زيت أو مساج للفروة'], ['moist', 'ترطيب أو غسل'], ['noheat', 'من غير حرارة'], ['tie', 'ربط خفيف قبل النوم']],
      nums: []
    },
    {
      key: 'soul', name: 'روحي وديني', glyph: '☾', line: 'صلوات، قرآن، أذكار، و١٠ دقايق سكون.',
      checks: [['azkar', 'أذكار الصبح والمسا'], ['quiet', '١٠ دقايق سكون']],
      nums: [{ id: 'quran', label: 'صفحات قرآن', unit: 'صفحة' }],
      prayers: true
    },
    {
      key: 'money', name: 'فلوس', glyph: '◇', line: 'اللي صرفتيه، واللي حوّلتيه.',
      checks: [['log', 'سجلت اللي صرفته'], ['noimpulse', 'مصرفتش على حاجة مش محتاجاها'], ['moved', 'حوّلت للتحويش']],
      nums: [{ id: 'spent', label: 'صرفت النهاردة', unit: 'جنيه' }, { id: 'saved', label: 'حوّلت للتحويش', unit: 'جنيه' }]
    },
    {
      key: 'write', name: 'كتابة', glyph: '❯', line: 'الكلمات اللي كتبتيها النهاردة.',
      checks: [['session', 'كتبت النهاردة'], ['read', 'قرأت صفحة']],
      nums: [{ id: 'words', label: 'كلمات', unit: 'كلمة', step: 50 }]
    }
  ];
  function areaBy(key) { for (var i = 0; i < AREAS.length; i++) if (AREAS[i].key === key) return AREAS[i]; return null; }

  function checkList(a) {
    if (!a.prayers) return a.checks;
    return PRAYERS.map(function (p) { return ['pray_' + p.id, p.label]; }).concat(a.checks);
  }
  function isOn(k, area, id) {
    if (id.indexOf('pray_') === 0) { var x = xOf(k).pray || {}; return !!x[id.slice(5)]; }
    return !!daySafe(k).c[area + '.' + id];
  }
  function toggle(k, area, id) {
    if (id.indexOf('pray_') === 0) {
      var x = xOf(k); x.pray = x.pray || {};
      var p = id.slice(5);
      if (x.pray[p]) delete x.pray[p]; else x.pray[p] = 1;
    } else {
      var d = day(k); var ck = area + '.' + id;
      if (d.c[ck]) delete d.c[ck]; else d.c[ck] = 1;
    }
    save(); draw();
  }
  function areaDone(k, a) {
    var list = checkList(a), n = 0;
    for (var i = 0; i < list.length; i++) if (isOn(k, a.key, list[i][0])) n++;
    return n;
  }
  function areaPctOf(k, a) { var list = checkList(a); return pct(areaDone(k, a), list.length); }

  var ALL_CHECKS = AREAS.reduce(function (t, a) { return t + checkList(a).length; }, 0);
  function dayDone(k) { var n = 0; AREAS.forEach(function (a) { n += areaDone(k, a); }); return n; }
  function dayPctOf(k) { return pct(dayDone(k), ALL_CHECKS); }

  function streak() {
    var k = today(), n = 0, guard = 0;
    if (dayPctOf(k) === 0) k = addDays(k, -1);
    while (guard++ < 400) {
      if (dayPctOf(k) === 0) break;
      n++; k = addDays(k, -1);
    }
    return n;
  }
  function weekPct() {
    var t = 0, k = today();
    for (var i = 0; i < 7; i++) { t += dayPctOf(addDays(k, -i)); }
    return Math.round(t / 7);
  }

  /* ============================ ui kit ============================ */
  var EXPANDED = {};

  function card(title, hint, eyebrow) {
    var c = el('section', { class: 'lh-card' });
    if (eyebrow) add(c, el('span', { class: 'lh-eyebrow', text: eyebrow }));
    if (title) add(c, el('h3', { class: 'lh-card-title', text: title }));
    if (hint) add(c, el('p', { class: 'lh-card-hint', text: hint }));
    for (var i = 3; i < arguments.length; i++) add(c, arguments[i]);
    return c;
  }
  function moreBtn(id, total, shown) {
    if (total <= shown) return null;
    var open = !!EXPANDED[id];
    return el('button', {
      class: 'lh-more', type: 'button',
      onclick: function () { EXPANDED[id] = !open; draw(); }
    }, open ? 'أقل' : 'عرض الكل (' + total + ')');
  }

  function numStepper(k, spec) {
    var val = num(nOf(k)[spec.id]);
    var step = spec.step || 1;
    var box = el('div', { class: 'lh-field' });
    add(box, el('span', { class: 'lh-field-label', text: spec.label }));
    var row = el('div', { class: 'lh-stepper' });
    add(row, el('button', {
      class: 'lh-step', type: 'button', 'aria-label': 'أنقص',
      onclick: function () { setNum(k, spec.id, Math.max(0, round1(num(nOf(k)[spec.id]) - step))); }
    }, '−'));
    add(row, el('span', { class: 'lh-val' }, String(round1(val)), el('small', { text: spec.unit || '' })));
    add(row, el('button', {
      class: 'lh-step', type: 'button', 'aria-label': 'زوّد',
      onclick: function () { setNum(k, spec.id, round1(num(nOf(k)[spec.id]) + step)); }
    }, '+'));
    add(box, row);
    return box;
  }
  function setNum(k, id, v) {
    var n = nOf(k);
    if (v === null || isNaN(v)) delete n[id]; else n[id] = v;
    save(); draw();
  }

  function checkRow(k, area, id, label, mini) {
    var on = isOn(k, area, id);
    var row = el('button', {
      class: 'lh-row' + (on ? ' lh-row-on' : ''), type: 'button',
      'aria-pressed': on,
      onclick: function () { toggle(k, area, id); }
    });
    add(row, el('span', { class: 'lh-box', 'aria-hidden': 'true', text: on ? '✓' : '' }));
    add(row, el('span', { class: 'lh-row-label', text: label }));
    if (mini) add(row, el('span', { class: 'lh-row-mini', text: mini }));
    return row;
  }
  function pillRow(k, area, items) {
    var wrap = el('div', { class: 'lh-pills' });
    items.forEach(function (it) {
      var on = isOn(k, area, it[0]);
      add(wrap, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button', 'aria-pressed': on,
        onclick: function () { toggle(k, area, it[0]); }
      }, el('span', { class: 'lh-tick', text: on ? '✓' : '' }), it[1]));
    });
    return wrap;
  }

  function seg(value, options, onPick, small) {
    var wrap = el('div', { class: 'lh-seg' + (small ? ' lh-seg-sm' : '') });
    options.forEach(function (o) {
      var v = o[0], lab = o[1];
      add(wrap, el('button', {
        class: value === v ? 'lh-seg-on' : '', type: 'button',
        onclick: function () { onPick(v); }
      }, lab));
    });
    return wrap;
  }

  /* generic list widget */
  function listWidget(opt) {
    var id = opt.id;
    var items = opt.items || [];
    var shown = EXPANDED[id] ? items.length : (opt.limit || 4);
    var c = el('section', { class: 'lh-card' });
    if (opt.eyebrow) add(c, el('span', { class: 'lh-eyebrow', text: opt.eyebrow }));
    if (opt.title) add(c, el('h3', { class: 'lh-card-title', text: opt.title }));
    if (opt.hint) add(c, el('p', { class: 'lh-card-hint', text: opt.hint }));
    if (opt.summary) add(c, opt.summary);

    var ul = el('ul', { class: 'lh-list' });
    if (!items.length && opt.empty) add(ul, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: opt.empty })));
    items.slice(0, shown).forEach(function (it, i) {
      var li = el('li', { class: 'lh-item' });
      var main = el('div', { class: 'lh-item-main' });
      add(main, opt.render(it, i));
      add(li, main);
      if (opt.side) add(li, el('span', { class: 'lh-item-side', text: opt.side(it) }));
      if (opt.toggle) add(li, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'تم',
        onclick: function () { opt.toggle(it); }
      }, it.done || it.answered ? '↺' : '✓'));
      add(li, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { var src = opt.source || items; var ix = src.indexOf(it); if (ix >= 0) src.splice(ix, 1); save(); draw(); }
      }, '×'));
      add(ul, li);
    });
    if (items.length) add(c, ul);
    var mb = moreBtn(id, items.length, shown);
    if (mb) add(c, mb);
    if (opt.fields) add(c, addForm(opt));
    return c;
  }

  function addForm(opt) {
    var form = el('div', { class: 'lh-add' });
    var inputs = [];
    opt.fields.forEach(function (f) {
      var node;
      if (f.type === 'select') {
        node = el('select', { class: 'lh-add-num' });
        (f.options || []).forEach(function (o) {
          var val = Array.isArray(o) ? o[0] : o, lab = Array.isArray(o) ? o[1] : o;
          add(node, el('option', { value: val }, lab));
        });
      } else {
        node = el('input', {
          type: f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text',
          placeholder: f.ph || '',
          inputmode: f.type === 'number' ? 'decimal' : null,
          class: f.type === 'number' ? 'lh-add-num' : f.type === 'date' ? 'lh-add-date' : '',
          value: f.def || ''
        });
      }
      inputs.push({ f: f, node: node });
      add(form, node);
    });
    var btn = el('button', { class: 'lh-btn', type: 'button', text: opt.addLabel || 'ضيفي' });
    btn.addEventListener('click', function () {
      var vals = {};
      inputs.forEach(function (p) { vals[p.f.key] = p.node.value; });
      if (opt.required && !String(vals[opt.required] || '').trim()) { inputs[0].node.focus(); return; }
      opt.add(vals);
      inputs.forEach(function (p) { if (p.f.type !== 'date' && p.f.type !== 'select') p.node.value = ''; });
    });
    add(form, btn);
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter') btn.click(); });
    return form;
  }

  /* charts */
  function miniBars(values, labels, maxv) {
    var wrap = el('div');
    var chart = el('div', { class: 'lh-mini' });
    var m = maxv || Math.max.apply(null, values.concat([1]));
    values.forEach(function (v) {
      var col = el('div', { class: 'lh-mini-col' });
      var h = clamp(v / m * 100, 0, 100);
      add(col, el('div', { class: 'lh-mini-fill', style: 'height:' + (v > 0 ? Math.max(h, 6) : 0) + '%' }));
      add(chart, col);
    });
    add(wrap, chart);
    if (labels) {
      var cap = el('div', { class: 'lh-mini-cap' });
      labels.forEach(function (l) { add(cap, el('span', { text: l })); });
      add(wrap, cap);
    }
    return wrap;
  }
  function strip(days, fn) {
    var wrap = el('div', { class: 'lh-strip' });
    var t = today();
    days.forEach(function (k) {
      add(wrap, el('i', { class: fn(k) + (k === t ? ' today' : ''), title: shortDate(k) }));
    });
    return wrap;
  }
  function progressBar(v, max) {
    var w = clamp(max > 0 ? v / max * 100 : 0, 0, 100);
    var b = el('div', { class: 'lh-progress' });
    add(b, el('div', { class: 'lh-progress-fill', style: 'width:' + w + '%' }));
    return b;
  }
  function lastNDays(n) { var t = today(), out = []; for (var i = n - 1; i >= 0; i--) out.push(addDays(t, -i)); return out; }
  function weekdayCap(days) { return days.map(function (k) { return AR_DAYS[parseKey(k).getDay()].replace('ال', '').slice(0, 3); }); }
  function stat(label, value) {
    var s = el('div', { class: 'lh-stat' });
    add(s, el('b', { text: value }));
    add(s, el('span', { text: label }));
    return s;
  }

  function ringSVG(p, label) {
    var C = 251.3, off = C * (1 - clamp(p, 0, 100) / 100);
    var d = el('div', { class: 'lh-ring' });
    d.innerHTML = '<svg width="94" height="94" viewBox="0 0 96 96" role="img" aria-label="' + esc(label) + '">' +
      '<circle class="lh-ring-track" cx="48" cy="48" r="40"></circle>' +
      '<circle class="lh-ring-fill" cx="48" cy="48" r="40" stroke-dasharray="' + C + '" stroke-dashoffset="' + off + '" transform="rotate(-90 48 48)"></circle>' +
      '<text class="lh-ring-text" x="48" y="54" text-anchor="middle">' + p + '%</text></svg>';
    return d;
  }

  /* ============================ home ============================ */
  function viewHome() {
    var t = today(), d = daySafe(t);
    var wrap = el('div');
    var p = dayPctOf(t);

    var sum = el('section', { class: 'lh-card' });
    var top = el('div', { class: 'lh-summary-top' });
    add(top, ringSVG(p, 'نسبة النهاردة'));
    var figs = el('div', { class: 'lh-summary-figures' });
    [['أيام ورا بعض', String(streak())], ['الأسبوع', weekPct() + '%'], ['النجوم', (d.stars ? d.stars : '—') + '/5']].forEach(function (f) {
      var box = el('div', { class: 'lh-figure' });
      add(box, el('span', { class: 'lh-figure-value', text: f[1] }));
      add(box, el('span', { class: 'lh-figure-label', text: f[0] }));
      add(figs, box);
    });
    add(top, figs);
    add(sum, top);

    var days7 = lastNDays(7);
    var bars = el('div', { class: 'lh-bars' });
    days7.forEach(function (k) {
      var col = el('div', { class: 'lh-bar-col' });
      var track = el('div', { class: 'lh-bar-track' });
      add(track, el('div', { class: 'lh-bar-fill', style: 'height:' + clamp(dayPctOf(k), 2, 100) + '%' }));
      add(col, track);
      add(col, el('span', { class: 'lh-bar-day', text: AR_DAYS[parseKey(k).getDay()].replace('ال', '').slice(0, 3) }));
      add(bars, col);
    });
    add(sum, bars);

    var dots = el('div', { class: 'lh-dots' });
    AREAS.forEach(function (a) {
      var ap = areaPctOf(t, a);
      var dot = el('button', { class: 'lh-dot', type: 'button', onclick: function () { go(a.key); } });
      var hd = el('div', { class: 'lh-dot-head' });
      add(hd, el('span', { class: 'lh-dot-glyph', text: a.glyph }));
      add(hd, el('span', { class: 'lh-dot-label', text: a.name }));
      add(hd, el('span', { class: 'lh-dot-value', text: ap + '%' }));
      add(dot, hd);
      var track = el('span', { class: 'lh-dot-track' });
      add(track, el('span', { class: 'lh-dot-fill', style: 'width:' + ap + '%' }));
      add(dot, track);
      add(dots, dot);
    });
    add(sum, dots);

    var stars = el('div', { class: 'lh-stars' });
    add(stars, el('span', { text: 'النهاردة كانت' }));
    var sr = el('div', { class: 'lh-star-row' });
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        add(sr, el('button', {
          class: 'lh-star' + (d.stars >= v ? ' lh-star-on' : ''), type: 'button', 'aria-label': v + ' من 5',
          onclick: function () { var dd = day(t); dd.stars = dd.stars === v ? 0 : v; save(); draw(); }
        }, '★'));
      })(i);
    }
    add(stars, sr);
    add(sum, stars);
    add(wrap, sum);

    if (S.meta.request) {
      var q = el('p', { class: 'lh-request-line' });
      add(q, el('span', { class: 'lh-request-tag', text: 'طلبي' }));
      add(q, S.meta.request);
      add(wrap, q);
    }

    add(wrap, el('h2', { class: 'lh-section-title', text: 'تسجيل النهاردة' }));
    add(wrap, el('p', { class: 'lh-section-line', text: 'دوسي على اللي عملتيه. مش لازم كل حاجة كل يوم.' }));

    var grid = el('div', { class: 'lh-grid' });
    AREAS.forEach(function (a) {
      var c = el('section', { class: 'lh-card lh-area-card' });
      var hd = el('div', { class: 'lh-area-head' });
      add(hd, el('span', { class: 'lh-glyph', text: a.glyph }));
      add(hd, el('button', { class: 'lh-area-name', type: 'button', onclick: function () { go(a.key); } }, a.name));
      var done = areaDone(t, a), total = checkList(a).length;
      add(hd, el('span', { class: 'lh-count' + (done === total ? ' lh-count-full' : ''), text: done + '/' + total }));
      add(c, hd);
      add(c, pillRow(t, a.key, checkList(a)));
      var ns = a.nums.map(function (n) {
        var v = num(nOf(t)[n.id]);
        return v ? round1(v) + ' ' + n.unit : null;
      }).filter(Boolean);
      if (ns.length) add(c, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: ns.join(' · ') }));
      add(grid, c);
    });
    add(wrap, grid);
    return wrap;
  }

  /* ============================ area shell ============================ */
  function toggleX(k, areaKey, field, label) {
    var x = xOf(k); x[areaKey] = x[areaKey] || {};
    var box = x[areaKey];
    return el('button', {
      class: 'lh-pill' + (box[field] ? ' lh-pill-on' : ''), type: 'button',
      onclick: function () { if (box[field]) delete box[field]; else box[field] = 1; save(); draw(); }
    }, el('span', { class: 'lh-tick', text: box[field] ? '✓' : '' }), label);
  }
  function segX(k, areaKey, field, options) {
    var x = xOf(k); x[areaKey] = x[areaKey] || {};
    var box = x[areaKey];
    return seg(box[field] || '', options, function (v) {
      if (box[field] === v) delete box[field]; else box[field] = v;
      save(); draw();
    }, true);
  }

  function viewArea(a) {
    var t = today();
    var wrap = el('div');
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: a.glyph + ' ' + a.name }));
    add(left, el('h2', { class: 'lh-view-title', text: 'النهاردة في ' + a.name }));
    add(left, el('p', { class: 'lh-view-line', text: a.line }));
    add(hd, left);
    var done = areaDone(t, a), total = checkList(a).length;
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: areaPctOf(t, a) + '%' }));
    add(sc, el('span', { class: 'lh-view-done', text: done + ' من ' + total }));
    add(hd, sc);
    add(wrap, hd);

    /* today card */
    var todayCard = el('section', { class: 'lh-card' });
    add(todayCard, el('h3', { class: 'lh-card-title', text: 'تسجيل النهاردة' }));
    var rows = el('ul', { class: 'lh-rows' });
    if (a.prayers) {
      var pr = el('div', { class: 'lh-pills' });
      PRAYERS.forEach(function (p) {
        var on = isOn(t, a.key, 'pray_' + p.id);
        add(pr, el('button', {
          class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
          onclick: function () { toggle(t, a.key, 'pray_' + p.id); }
        }, el('span', { class: 'lh-tick', text: on ? '✓' : '' }), p.label));
      });
      add(todayCard, pr);
    }
    a.checks.forEach(function (c) { add(rows, checkRow(t, a.key, c[0], c[1])); });
    add(todayCard, rows);
    if (a.nums.length) {
      var nums = el('div', { class: 'lh-nums' });
      a.nums.forEach(function (n) { add(nums, numStepper(t, n)); });
      add(todayCard, nums);
    }
    var extras = dayExtras(a, t);
    if (extras) add(todayCard, extras);
    add(wrap, todayCard);

    var wg = el('div', { class: 'lh-cards2' });
    areaWidgets(a).forEach(function (c) { add(wg, c); });
    add(wrap, wg);

    /* note */
    var nc = el('section', { class: 'lh-card' });
    add(nc, el('h3', { class: 'lh-card-title', text: 'ملاحظة النهاردة' }));
    var noteBox = el('div', { class: 'lh-note' });
    var inp = el('input', { type: 'text', placeholder: 'أي حاجة عايزة تفتكريها عن النهاردة', value: daySafe(t).note || '' });
    inp.addEventListener('input', function () { day(t).note = inp.value; save(); });
    add(noteBox, inp);
    add(nc, noteBox);
    add(wrap, nc);

    add(wrap, historyCard(a));
    return wrap;
  }

  function dayExtras(a, t) {
    var k = a.key;
    if (k === 'man') {
      var box = el('div', { class: 'lh-note' });
      add(box, el('span', { class: 'lh-field-label', text: 'طريقة النهاردة' }));
      add(box, segX(t, 'man', 'method', [['369', '٣٦٩'], ['555', '٥٥×٥'], ['script', 'سكريبتنج'], ['visual', 'تخيل'], ['none', 'مفيش']]));
      return box;
    }
    if (k === 'body') {
      var b = el('div', { class: 'lh-note' });
      add(b, el('span', { class: 'lh-field-label', text: 'إضافات النهاردة' }));
      var chips = el('div', { class: 'lh-pills' });
      add(chips, toggleX(t, 'body', 'stretch', 'تمدد ٥ دقايق'));
      add(chips, toggleX(t, 'body', 'sun', 'شمس شوية'));
      add(chips, toggleX(t, 'body', 'nosugar', 'من غير سكر زيادة'));
      add(b, chips);
      return b;
    }
    if (k === 'skin') {
      var s = el('div', { class: 'lh-note' });
      add(s, el('span', { class: 'lh-field-label', text: 'حالة البشرة النهاردة' }));
      add(s, segX(t, 'skin', 'cond', [['clear', 'صافية'], ['acne', 'بثور'], ['dry', 'جفاف'], ['red', 'احمرار'], ['oily', 'دهنية']]));
      var ch2 = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(ch2, toggleX(t, 'skin', 'mask', 'ماسك'));
      add(ch2, toggleX(t, 'skin', 'exf', 'تقشير'));
      add(s, ch2);
      return s;
    }
    if (k === 'hair') {
      var h = el('div', { class: 'lh-note' });
      add(h, el('span', { class: 'lh-field-label', text: 'التساقط النهاردة' }));
      add(h, segX(t, 'hair', 'fall', [['low', 'قليل'], ['mid', 'متوسط'], ['high', 'كتير']]));
      var ch3 = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(ch3, toggleX(t, 'hair', 'wash', 'غسلة شعر'));
      add(ch3, toggleX(t, 'hair', 'protect', 'حماية من الشمس'));
      add(h, ch3);
      return h;
    }
    if (k === 'soul') {
      var so = el('div', { class: 'lh-note' });
      var ch4 = el('div', { class: 'lh-pills' });
      add(ch4, toggleX(t, 'soul', 'fast', 'صيام النهاردة'));
      add(ch4, toggleX(t, 'soul', 'tahajjud', 'تهجد'));
      add(ch4, toggleX(t, 'soul', 'sadaqa', 'صدقة'));
      add(so, ch4);
      return so;
    }
    if (k === 'acad') {
      var ac = el('div', { class: 'lh-note' });
      add(ac, el('span', { class: 'lh-field-label', text: 'زوّدي ساعة لمادة' }));
      var subj = el('div', { class: 'lh-pills' });
      S.subjects.forEach(function (s) {
        add(subj, el('button', {
          class: 'lh-pill', type: 'button',
          onclick: function () { logStudy(s.id, 0.5); }
        }, '+ ' + s.name));
      });
      add(ac, subj);
      return ac;
    }
    return null;
  }

  function logStudy(subjectId, hours) {
    var t = today();
    var s = null;
    S.subjects.forEach(function (x) { if (x.id === subjectId) s = x; });
    if (!s) return;
    s.hours = s.hours || {};
    s.hours[t] = round1(num(s.hours[t]) + hours);
    var n = nOf(t);
    n.study = round1(num(n.study) + hours);
    save(); draw();
  }

  function historyCard(a) {
    var t = today();
    var c = el('section', { class: 'lh-card' });
    add(c, el('h3', { class: 'lh-card-title', text: 'آخر ٣٠ يوم' }));
    var cells = el('div', { class: 'lh-strip' });
    for (var i = 29; i >= 0; i--) {
      var k = addDays(t, -i);
      var p = areaPctOf(k, a);
      var cls = p === 0 ? '' : p < 50 ? 'mid' : 'on';
      add(cells, el('i', { class: cls + (k === t ? ' today' : ''), title: shortDate(k) + ' — ' + p + '%' }));
    }
    add(c, cells);
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--lemon-2);border:1px solid var(--line-2)' }), el('span', { text: 'مفيش' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'نص' }));
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'كامل' }));
    add(c, lg);
    return c;
  }

  /* ============================ widgets ============================ */
  function byDateDesc(a, b) { return (b.date || '') < (a.date || '') ? -1 : (b.date || '') > (a.date || '') ? 1 : 0; }
  function byDateAsc(a, b) { return (a.date || '') < (b.date || '') ? -1 : (a.date || '') > (b.date || '') ? 1 : 0; }

  function areaWidgets(a) {
    var k = a.key, t = today(), out = [];
    if (k === 'man') out = widgetsMan(t);
    if (k === 'acad') out = widgetsAcad(t);
    if (k === 'body') out = widgetsBody(t);
    if (k === 'skin') out = widgetsSkin(t);
    if (k === 'hair') out = widgetsHair(t);
    if (k === 'soul') out = widgetsSoul(t);
    if (k === 'money') out = widgetsMoney(t);
    if (k === 'write') out = widgetsWrite(t);
    return out;
  }

  /* ---------------- مانيفست ---------------- */
  function affirmCard(t) {
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: 'أفيرميشناتي' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'التكرار' }));
    add(c, el('p', { class: 'lh-card-hint', text: 'دوسي على الأفيرميشن كل ما تقوليها.' }));
    var todayTotal = 0;
    S.affirmations.forEach(function (af) { todayTotal += num((af.reps || {})[t]); });
    var sr = el('div', { class: 'lh-stat-row' });
    add(sr, stat('تكرارات النهاردة', String(todayTotal)));
    add(sr, stat('عدد الأفيرميشنات', String(S.affirmations.length)));
    add(c, sr);
    var ul = el('ul', { class: 'lh-list' });
    if (!S.affirmations.length) add(ul, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: 'اكتبي أول أفيرميشن بجملة واحدة، حاضر.' })));
    S.affirmations.slice(0, EXPANDED.aff ? 50 : 4).forEach(function (af) {
      var li = el('li', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('span', { text: af.text }));
      add(li, m);
      add(li, el('span', { class: 'lh-item-side', text: String(num((af.reps || {})[t])) }));
      add(li, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'زوّدي',
        onclick: function () { af.reps = af.reps || {}; af.reps[t] = num(af.reps[t]) + 1; var n = nOf(t); n.reps = num(n.reps) + 1; save(); draw(); }
      }, '+'));
      add(li, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S.affirmations.splice(S.affirmations.indexOf(af), 1); save(); draw(); }
      }, '×'));
      add(ul, li);
    });
    if (S.affirmations.length) add(c, ul);
    var mb = moreBtn('aff', S.affirmations.length, 4); if (mb) add(c, mb);
    add(c, addForm({
      fields: [{ key: 'text', type: 'text', ph: 'أفيرميشن جديدة' }], addLabel: 'ضيفي',
      required: 'text',
      add: function (v) { S.affirmations.push({ id: uid(), text: v.text.trim(), reps: {} }); save(); draw(); }
    }));
    return c;
  }

  function widgetsMan(t) {
    var out = [];
    out.push(affirmCard(t));

    var rc = el('section', { class: 'lh-card' });
    add(rc, el('span', { class: 'lh-eyebrow', text: 'الطلب' }));
    add(rc, el('h3', { class: 'lh-card-title', text: 'الطلب اللي بيتكرر' }));
    add(rc, el('p', { class: 'lh-card-hint', text: 'لو نفس السطر بيرجعلك كل مرة، ده الطلب الحقيقي. سطر واحد.' }));
    var inp = el('input', { class: 'lh-request-input', type: 'text', placeholder: 'اكتبي طلبك في سطر واحد', value: S.meta.request || '' });
    inp.addEventListener('input', function () { S.meta.request = inp.value; save(); });
    add(rc, inp);
    var since = el('div', { class: 'lh-goal' });
    add(since, el('span', { text: 'بقالي بطلبه من' }));
    var sd = el('input', { type: 'date', value: S.meta.since || '' });
    sd.addEventListener('change', function () { S.meta.since = sd.value; save(); });
    add(since, sd);
    add(rc, since);
    if (S.meta.since) {
      var days = Math.max(0, Math.round((parseKey(t) - parseKey(S.meta.since)) / 86400000));
      add(rc, el('p', { class: 'lh-month-line', text: 'اليوم ' + (days + 1) + ' من الطلب' }));
    }
    out.push(rc);

    var grat = S.gratitude.filter(function (g) { return g.date === t; });
    out.push(listWidget({
      id: 'grat', title: 'امتنان النهاردة', hint: 'تلات حاجات شكرتي عليهم النهاردة، صغيرين أو كبار.',
      items: S.gratitude.slice().sort(byDateDesc), limit: 6,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'شكرًا على…' }], required: 'text',
      add: function (v) { S.gratitude.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      summary: el('p', { class: 'lh-card-hint', text: 'النهاردة: ' + grat.length + ' من ٣' }),
      empty: 'لسه مفيش امتنان النهاردة.'
    }));

    out.push(listWidget({
      id: 'signs', title: 'حاجات عدّت عليّ', hint: 'إشارات، جملة سمعتيها، حاجة شوفتيها وشدتك.',
      items: S.journal.slice().sort(byDateDesc), limit: 5,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'حاجة شوفتيها أو حد قالها' }], required: 'text',
      add: function (v) { S.journal.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      empty: 'مفيش حاجة لسه. أول حاجة تشوفيها اكتبيها هنا.'
    }));

    out.push(listWidget({
      id: 'dreams', title: 'سجل الأحلام', hint: 'كل حلم فاكرة، سطر واحد، وبيتسجل بتاريخه.',
      items: S.dreams.slice().sort(byDateDesc), limit: 5,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'حلمت بإيه؟' }], required: 'text',
      add: function (v) { S.dreams.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      empty: 'لسه مفيش أحلام مسجلة.'
    }));

    var meth = el('section', { class: 'lh-card' });
    add(meth, el('h3', { class: 'lh-card-title', text: 'الطريقة والسلسلة' }));
    var days30 = lastNDays(30);
    var withMethod = days30.filter(function (k) { return xOf(k).man && xOf(k).man.method && xOf(k).man.method !== 'none'; }).length;
    var sr2 = el('div', { class: 'lh-stat-row' });
    add(sr2, stat('أيام فيها طريقة', withMethod + '/30'));
    add(sr2, stat('تكرارات الشهر', String(S.affirmations.reduce(function (n, af) { return n + sum(days30.map(function (k) { return num((af.reps || {})[k]); })); }, 0))));
    add(meth, sr2);
    add(meth, miniBars(days30.slice(-14).map(function (k) { return num(nOf(k).reps); }), weekdayCap(days30.slice(-14))));
    out.push(meth);
    return out;
  }

  /* ---------------- أكاديمي ---------------- */
  function widgetsAcad(t) {
    var out = [];
    var days7 = lastNDays(7);
    var sc = el('section', { class: 'lh-card' });
    add(sc, el('span', { class: 'lh-eyebrow', text: 'موادي' }));
    add(sc, el('h3', { class: 'lh-card-title', text: 'ساعات كل مادة' }));
    add(sc, el('p', { class: 'lh-card-hint', text: 'دوسي + عشان تضيفي نص ساعة للمادة.' }));
    var weekTotal = 0;
    S.subjects.forEach(function (s) {
      var wh = sum(days7.map(function (k) { return num((s.hours || {})[k]); }));
      weekTotal += wh;
      var row = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('span', { text: s.name }));
      add(m, el('span', { class: 'lh-item-meta', text: 'الأسبوع: ' + round1(wh) + ' ساعة' }));
      add(row, m);
      add(row, el('button', { class: 'lh-step', type: 'button', onclick: function () { logStudy(s.id, 0.5); } }, '+'));
      add(row, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S.subjects.splice(S.subjects.indexOf(s), 1); save(); draw(); }
      }, '×'));
      add(sc, row);
    });
    add(sc, el('div', { class: 'lh-goal' },
      el('span', { text: 'هدف الأسبوع' }),
      (function () {
        var i = el('input', { type: 'number', value: S.settings.studyGoal });
        i.addEventListener('change', function () { S.settings.studyGoal = num(i.value) || 10; save(); draw(); });
        return i;
      })(),
      el('span', { text: 'ساعة' })));
    add(sc, progressBar(weekTotal, num(S.settings.studyGoal)));
    add(sc, el('p', { class: 'lh-card-hint', text: 'عملتي ' + round1(weekTotal) + ' من ' + S.settings.studyGoal + ' ساعة الأسبوع ده.' }));
    add(sc, addForm({
      fields: [{ key: 'name', type: 'text', ph: 'مادة جديدة' }], required: 'name',
      add: function (v) { S.subjects.push({ id: uid(), name: v.name.trim(), hours: {} }); save(); draw(); }
    }));
    out.push(sc);

    var ex = S.exams.slice().sort(byDateAsc);
    out.push(listWidget({
      id: 'exams', title: 'الامتحانات', hint: 'عدّاد لكل امتحان، وبتشوفي الباقي كام يوم.',
      items: ex, limit: 4,
      render: function (it) { return [el('b', { text: it.title }), el('span', { class: 'lh-item-meta', text: it.subject + ' · ' + shortDate(it.date) })]; },
      side: function (it) {
        var d = Math.round((parseKey(it.date) - parseKey(t)) / 86400000);
        return d > 0 ? 'باقي ' + d + ' يوم' : d === 0 ? 'النهاردة' : 'خلص';
      },
      fields: [
        { key: 'subject', type: 'select', options: S.subjects.map(function (s) { return [s.name, s.name]; }) },
        { key: 'title', type: 'text', ph: 'اسم الامتحان' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) { S.exams.push({ id: uid(), subject: v.subject, title: v.title.trim() || 'امتحان', date: v.date || t }); save(); draw(); },
      empty: 'مفيش امتحانات مسجلة.'
    }));

    var grades = S.grades.slice().sort(byDateDesc);
    var avg = grades.length ? Math.round(grades.reduce(function (n, g) { return n + (num(g.max) ? num(g.score) / num(g.max) * 100 : 0); }, 0) / grades.length) : 0;
    out.push(listWidget({
      id: 'grades', title: 'درجاتي', hint: 'كل درجة بتتحسب من المية، والمتوسط بيتحدّث لوحده.',
      items: grades, limit: 4,
      summary: el('div', { class: 'lh-stat-row' }, stat('المتوسط', grades.length ? avg + '%' : '—'), stat('عدد الدرجات', String(grades.length))),
      render: function (it) { return [el('b', { text: it.title }), el('span', { class: 'lh-item-meta', text: it.subject + ' · ' + shortDate(it.date) })]; },
      side: function (it) { return it.score + '/' + it.max; },
      fields: [
        { key: 'subject', type: 'select', options: S.subjects.map(function (s) { return [s.name, s.name]; }) },
        { key: 'title', type: 'text', ph: 'اسم الاختبار' },
        { key: 'score', type: 'number', ph: 'الدرجة' },
        { key: 'max', type: 'number', ph: 'من' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        if (!String(v.score).trim()) return;
        S.grades.push({ id: uid(), subject: v.subject, title: v.title.trim() || 'اختبار', score: num(v.score), max: num(v.max) || 100, date: v.date || t });
        save(); draw();
      },
      empty: 'لسه مفيش درجات.'
    }));
    return out;
  }

  /* ---------------- جسم ---------------- */
  function widgetsBody(t) {
    var out = [];
    var goal = num(S.settings.waterGoal) || 8;
    var wc = el('section', { class: 'lh-card' });
    add(wc, el('span', { class: 'lh-eyebrow', text: 'المية' }));
    add(wc, el('h3', { class: 'lh-card-title', text: 'كبايات النهاردة' }));
    var cups = el('div', { class: 'lh-cups' });
    var cur = num(nOf(t).water);
    for (var i = 1; i <= Math.max(goal, 8); i++) {
      (function (n) {
        add(cups, el('button', {
          class: 'lh-cup' + (cur >= n ? ' lh-cup-on' : ''), type: 'button', 'aria-label': n + ' كوب',
          onclick: function () { setNum(t, 'water', cur >= n ? n - 1 : n); }
        }));
      })(i);
    }
    add(wc, cups);
    add(wc, el('div', { class: 'lh-goal' },
      el('span', { text: 'الهدف' }),
      (function () {
        var inp = el('input', { type: 'number', value: goal });
        inp.addEventListener('change', function () { S.settings.waterGoal = num(inp.value) || 8; save(); draw(); });
        return inp;
      })(),
      el('span', { text: 'كوب في اليوم' })));
    add(wc, progressBar(cur, goal));
    out.push(wc);

    var days7 = lastNDays(7);
    var sl = el('section', { class: 'lh-card' });
    add(sl, el('h3', { class: 'lh-card-title', text: 'النوم' }));
    var sleeps = days7.map(function (k) { return num(nOf(k).sleep); });
    var avgS = round1(sum(sleeps) / 7);
    add(sl, el('div', { class: 'lh-stat-row' }, stat('متوسط الأسبوع', avgS + ' ساعة'), stat('الليلة', round1(num(nOf(t).sleep)) + ' ساعة')));
    add(sl, miniBars(sleeps, weekdayCap(days7), Math.max(9, num(S.settings.sleepGoal) + 1)));
    add(sl, el('div', { class: 'lh-goal' },
      el('span', { text: 'هدف النوم' }),
      (function () {
        var inp = el('input', { type: 'number', value: S.settings.sleepGoal });
        inp.addEventListener('change', function () { S.settings.sleepGoal = num(inp.value) || 8; save(); draw(); });
        return inp;
      })(),
      el('span', { text: 'ساعة' })));
    out.push(sl);

    out.push(listWidget({
      id: 'workouts', title: 'التمارين', hint: 'أي حركة عدّت ١٠ دقايق تستاهل تتسجل.',
      items: S.workouts.slice().sort(byDateDesc), limit: 4,
      summary: el('div', { class: 'lh-stat-row' },
        stat('تمارين الأسبوع', String(S.workouts.filter(function (w) { return days7.indexOf(w.date) >= 0; }).length)),
        stat('دقايق الأسبوع', String(sum(S.workouts.filter(function (w) { return days7.indexOf(w.date) >= 0; }), function (w) { return w.mins; })))),
      render: function (it) { return [el('b', { text: it.type }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      side: function (it) { return it.mins ? it.mins + ' د' : ''; },
      fields: [
        { key: 'type', type: 'select', options: ['مشي', 'جيم', 'يوجا', 'بيت', 'سباحة', 'تمدد', 'تاني'] },
        { key: 'mins', type: 'number', ph: 'دقايق' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) { S.workouts.unshift({ id: uid(), type: v.type, mins: num(v.mins) || 20, date: v.date || t }); save(); draw(); },
      empty: 'لسه مفيش تمارين مسجلة.'
    }));

    var ws = S.weights.slice().sort(byDateAsc);
    var lastW = ws.length ? ws[ws.length - 1] : null;
    var firstW = ws.length ? ws[0] : null;
    out.push(listWidget({
      id: 'weights', title: 'الوزن', hint: 'وزنة كل أسبوع كفاية. الفرق بيظهر لوحده.',
      items: ws.slice().reverse(), limit: 4,
      summary: el('div', { class: 'lh-stat-row' },
        stat('آخر وزن', lastW ? lastW.kg + ' كجم' : '—'),
        stat('الفرق', lastW && firstW && ws.length > 1 ? round1(lastW.kg - firstW.kg) + ' كجم' : '—')),
      render: function (it) { return [el('b', { text: it.kg + ' كجم' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'kg', type: 'number', ph: 'الوزن' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.kg).trim()) return; S.weights.push({ id: uid(), kg: num(v.kg), date: v.date || t }); save(); draw(); },
      empty: 'لسه مفيش وزن مسجل.'
    }));

    var cy = el('section', { class: 'lh-card' });
    add(cy, el('h3', { class: 'lh-card-title', text: 'الدورة' }));
    add(cy, el('p', { class: 'lh-card-hint', text: 'بتساعدك تعرفي إنتي في أنهي يوم من الشهر.' }));
    var g1 = el('div', { class: 'lh-goal' });
    add(g1, el('span', { text: 'آخر بداية' }));
    var dIn = el('input', { type: 'date', value: S.cycle.last || '' });
    dIn.addEventListener('change', function () { S.cycle.last = dIn.value; save(); draw(); });
    add(g1, dIn);
    add(cy, g1);
    var g2 = el('div', { class: 'lh-goal' });
    add(g2, el('span', { text: 'طول الدورة' }));
    var lIn = el('input', { type: 'number', value: S.cycle.len || 28 });
    lIn.addEventListener('change', function () { S.cycle.len = num(lIn.value) || 28; save(); draw(); });
    add(g2, lIn);
    add(g2, el('span', { text: 'يوم' }));
    add(cy, g2);
    if (S.cycle.last) {
      var since = Math.round((parseKey(t) - parseKey(S.cycle.last)) / 86400000);
      var len = num(S.cycle.len) || 28;
      var dayN = ((since % len) + len) % len + 1;
      var next = addDays(S.cycle.last, len * (Math.floor(since / len) + 1));
      var phase = dayN <= 5 ? 'أيام الدورة' : dayN <= 13 ? 'بعد الدورة' : dayN <= 16 ? 'أيام التبويض' : 'قبل الدورة';
      add(cy, el('div', { class: 'lh-stat-row' },
        stat('اليوم', String(dayN)),
        stat('المرحلة', phase),
        stat('الجاية', shortDate(next))));
    }
    out.push(cy);

    var mealCard = el('section', { class: 'lh-card' });
    add(mealCard, el('h3', { class: 'lh-card-title', text: 'أكل النهاردة' }));
    add(mealCard, el('p', { class: 'lh-card-hint', text: 'سطر لكل وجبة، بيكفي.' }));
    [['breakfast', 'فطار'], ['lunch', 'غدا'], ['dinner', 'عشا'], ['snack', 'سناك']].forEach(function (slot) {
      var eaten = S.meals.filter(function (m) { return m.date === t && m.slot === slot[0]; });
      var row = el('div', { class: 'lh-add', style: 'margin-top:7px' });
      var inp = el('input', { type: 'text', placeholder: slot[1] + (eaten.length ? ' — ' + eaten.map(function (m) { return m.text; }).join('، ') : ''), value: '' });
      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && inp.value.trim()) {
          S.meals.push({ id: uid(), date: t, slot: slot[0], text: inp.value.trim() }); save(); draw();
        }
      });
      add(row, inp);
      add(row, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button',
        onclick: function () { if (!inp.value.trim()) return; S.meals.push({ id: uid(), date: t, slot: slot[0], text: inp.value.trim() }); save(); draw(); }
      }, '+'));
      add(mealCard, row);
    });
    out.push(mealCard);

    var supCard = el('section', { class: 'lh-card' });
    add(supCard, el('h3', { class: 'lh-card-title', text: 'الفيتامينات' }));
    var xb = xOf(t); xb.body = xb.body || {}; xb.body.supp = xb.body.supp || {};
    var sr = el('div', { class: 'lh-pills' });
    S.supps.forEach(function (s) {
      var on = xb.body.supp[s.id];
      add(sr, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { if (xb.body.supp[s.id]) delete xb.body.supp[s.id]; else xb.body.supp[s.id] = 1; save(); draw(); }
      }, el('span', { class: 'lh-tick', text: on ? '✓' : '' }), s.name,
        el('span', { class: 'lh-del', style: 'width:16px;height:16px;font-size:12px', onclick: function (e) { e.stopPropagation(); S.supps.splice(S.supps.indexOf(s), 1); save(); draw(); } }, '×')));
    });
    if (S.supps.length) add(supCard, sr);
    else add(supCard, el('p', { class: 'lh-empty-line', text: 'ضيفي الفيتامينات اللي بتاخديها.' }));
    add(supCard, addForm({
      fields: [{ key: 'name', type: 'text', ph: 'اسم الفيتامين' }], required: 'name',
      add: function (v) { S.supps.push({ id: uid(), name: v.name.trim() }); save(); draw(); }
    }));
    out.push(supCard);
    return out;
  }

  /* ---------------- بشرة ---------------- */
  function widgetsSkin(t) {
    var out = [];
    var days14 = lastNDays(14);
    var cond = el('section', { class: 'lh-card' });
    add(cond, el('h3', { class: 'lh-card-title', text: 'حالة البشرة' }));
    var map = { clear: 'on', acne: 'mid', dry: 'mid', red: 'mid', oily: 'mid' };
    add(cond, strip(days14, function (k) { var x = xOf(k).skin || {}; return map[x.cond] || ''; }));
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'صافية' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'فيها حاجة' }));
    add(cond, lg);
    var clearN = days14.filter(function (k) { var x = xOf(k).skin || {}; return x.cond === 'clear'; }).length;
    var acneN = days14.filter(function (k) { var x = xOf(k).skin || {}; return x.cond === 'acne'; }).length;
    add(cond, el('div', { class: 'lh-stat-row' }, stat('أيام صافية', clearN + '/14'), stat('أيام بثور', String(acneN))));
    out.push(cond);

    var prod = el('section', { class: 'lh-card' });
    add(prod, el('h3', { class: 'lh-card-title', text: 'روتيني' }));
    add(prod, el('p', { class: 'lh-card-hint', text: 'دوسي على المنتج لما تستخدميه النهاردة.' }));
    var x = xOf(t); x.skin = x.skin || {}; x.skin.steps = x.skin.steps || {};
    var ul = el('ul', { class: 'lh-list' });
    if (!S.products.length) add(ul, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: 'ضيفي منتجاتك، وقسميها صبح وليل.' })));
    S.products.slice(0, EXPANDED.prod ? 40 : 6).forEach(function (p) {
      var li = el('li', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('span', { text: p.name }));
      add(m, el('span', { class: 'lh-item-meta', text: p.step === 'am' ? 'الصبح' : p.step === 'pm' ? 'الليل' : 'أي وقت' }));
      add(li, m);
      var on = x.skin.steps[p.id];
      add(li, el('button', {
        class: 'lh-step', type: 'button',
        onclick: function () { if (x.skin.steps[p.id]) delete x.skin.steps[p.id]; else x.skin.steps[p.id] = 1; save(); draw(); }
      }, on ? '✓' : '+'));
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.products.splice(S.products.indexOf(p), 1); save(); draw(); } }, '×'));
      add(ul, li);
    });
    if (S.products.length) add(prod, ul);
    var mb = moreBtn('prod', S.products.length, 6); if (mb) add(prod, mb);
    add(prod, addForm({
      fields: [
        { key: 'name', type: 'text', ph: 'اسم المنتج' },
        { key: 'step', type: 'select', options: [['am', 'صبح'], ['pm', 'ليل'], ['any', 'أي وقت']] }
      ],
      required: 'name',
      add: function (v) { S.products.push({ id: uid(), name: v.name.trim(), step: v.step }); save(); draw(); }
    }));
    out.push(prod);

    var wk = el('section', { class: 'lh-card' });
    add(wk, el('h3', { class: 'lh-card-title', text: 'العناية الأسبوعية' }));
    var days7 = lastNDays(7);
    var masks = days7.filter(function (k) { return (xOf(k).skin || {}).mask; }).length;
    var exf = days7.filter(function (k) { return (xOf(k).skin || {}).exf; }).length;
    add(wk, el('div', { class: 'lh-stat-row' }, stat('ماسك', masks + '/7'), stat('تقشير', exf + '/7')));
    add(wk, el('p', { class: 'lh-card-hint', text: 'الماسك مرة أو مرتين في الأسبوع، والتقشير كمان.' }));
    out.push(wk);

    out.push(listWidget({
      id: 'skinnote', title: 'مفكرة البشرة', hint: 'إيه اللي بيحصل لما بتغيّري حاجة؟ اكتبيه هنا.',
      items: S.journal.filter(function (j) { return j.area === 'skin'; }).sort(byDateDesc), limit: 4,
      source: S.journal,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'حاجة لاحظتيها على وشك' }], required: 'text',
      add: function (v) { S.journal.unshift({ id: uid(), date: t, area: 'skin', text: v.text.trim() }); save(); draw(); },
      empty: 'لسه مفيش ملاحظات.'
    }));
    return out;
  }

  /* ---------------- شعر ---------------- */
  function widgetsHair(t) {
    var out = [];
    var lastWash = null;
    var keys = Object.keys(S.days).sort().reverse();
    for (var i = 0; i < keys.length; i++) {
      var x = xOf(keys[i]).hair;
      if (x && x.wash) { lastWash = keys[i]; break; }
    }
    var wc = el('section', { class: 'lh-card' });
    add(wc, el('h3', { class: 'lh-card-title', text: 'الغسلة' }));
    if (lastWash) {
      var d = Math.round((parseKey(t) - parseKey(lastWash)) / 86400000);
      add(wc, el('div', { class: 'lh-stat-row' }, stat('آخر غسلة', d === 0 ? 'النهاردة' : 'من ' + d + ' يوم'), stat('غسلات الشهر', String(Object.keys(S.days).filter(function (k) { return k.slice(0, 7) === t.slice(0, 7) && (xOf(k).hair || {}).wash; }).length))));
    } else {
      add(wc, el('p', { class: 'lh-empty-line', text: 'علمي على "غسلة شعر" في تسجيل النهاردة، وهحسبلك الميعاد.' }));
    }
    out.push(wc);

    var days14 = lastNDays(14);
    var fall = el('section', { class: 'lh-card' });
    add(fall, el('h3', { class: 'lh-card-title', text: 'التساقط' }));
    add(fall, strip(days14, function (k) {
      var f = (xOf(k).hair || {}).fall;
      return f === 'high' ? 'mid' : f === 'mid' ? 'mid' : f === 'low' ? 'on' : '';
    }));
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'قليل' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'متوسط/كتير' }));
    add(fall, lg);
    out.push(fall);

    var care = el('section', { class: 'lh-card' });
    add(care, el('h3', { class: 'lh-card-title', text: 'العناية' }));
    var days7 = lastNDays(7);
    add(care, el('div', { class: 'lh-stat-row' },
      stat('زيت/مساج', days7.filter(function (k) { return daySafe(k).c['hair.oil']; }).length + '/7'),
      stat('من غير حرارة', days7.filter(function (k) { return daySafe(k).c['hair.noheat']; }).length + '/7'),
      stat('ترطيب', days7.filter(function (k) { return daySafe(k).c['hair.moist']; }).length + '/7')));
    out.push(care);

    out.push(listWidget({
      id: 'hairlog', title: 'الطول والقصة', hint: 'كل ما تقيسي أو تقصي، سجلي الرقم.',
      items: S.hairLog.slice().sort(byDateDesc), limit: 4,
      render: function (it) { return [el('b', { text: it.cm + ' سم' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [{ key: 'cm', type: 'number', ph: 'الطول سم' }, { key: 'note', type: 'text', ph: 'قصة؟' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.cm).trim()) return; S.hairLog.push({ id: uid(), cm: num(v.cm), note: v.note.trim(), date: v.date || t }); save(); draw(); },
      empty: 'لسه مفيش قياسات.'
    }));
    return out;
  }

  /* ---------------- روحي وديني ---------------- */
  function widgetsSoul(t) {
    var out = [];
    var days7 = lastNDays(7);
    var pr = el('section', { class: 'lh-card' });
    add(pr, el('h3', { class: 'lh-card-title', text: 'الصلوات' }));
    var counts = days7.map(function (k) {
      var x = xOf(k).pray || {}, n = 0;
      PRAYERS.forEach(function (p) { if (x[p.id]) n++; });
      return n;
    });
    add(pr, miniBars(counts, weekdayCap(days7), 5));
    var monthKey = t.slice(0, 7);
    var monthDone = 0, monthPossible = 0;
    Object.keys(S.days).forEach(function (k) {
      if (k.slice(0, 7) !== monthKey) return;
      var x = xOf(k).pray || {};
      PRAYERS.forEach(function (p) { if (x[p.id]) monthDone++; });
    });
    var todayD = new Date();
    monthPossible = todayD.getDate() * 5;
    add(pr, el('div', { class: 'lh-stat-row' }, stat('الشهر', monthDone + '/' + monthPossible), stat('النهاردة', counts[6] + '/5')));
    add(pr, progressBar(monthDone, monthPossible));
    out.push(pr);

    var q = el('section', { class: 'lh-card' });
    add(q, el('h3', { class: 'lh-card-title', text: 'القرآن' }));
    var total = sum(Object.keys(S.days).map(function (k) { return num(nOf(k).quran); }));
    var week = sum(days7.map(function (k) { return num(nOf(k).quran); }));
    add(q, el('div', { class: 'lh-stat-row' },
      stat('النهاردة', round1(num(nOf(t).quran)) + ' صفحة'),
      stat('الأسبوع', round1(week) + ' صفحة'),
      stat('الإجمالي', round1(total) + ' صفحة')));
    add(q, el('div', { class: 'lh-goal' },
      el('span', { text: 'هدف الختمة' }),
      (function () {
        var inp = el('input', { type: 'number', value: S.settings.quranGoal });
        inp.addEventListener('change', function () { S.settings.quranGoal = num(inp.value) || 604; save(); draw(); });
        return inp;
      })(),
      el('span', { text: 'صفحة' })));
    add(q, progressBar(total, num(S.settings.quranGoal)));
    add(q, el('p', { class: 'lh-card-hint', text: 'خلصتي ' + pct(total, num(S.settings.quranGoal)) + '% من الختمة.' }));
    out.push(q);

    out.push(listWidget({
      id: 'duas', title: 'أدعيتي', hint: 'اكتبي الدعوة، وعلّمي عليها لما تتحقق.',
      items: S.duas.slice().sort(byDateDesc), limit: 4,
      summary: el('div', { class: 'lh-stat-row' }, stat('اتحقق', String(S.duas.filter(function (d) { return d.answered; }).length)), stat('كل الأدعية', String(S.duas.length))),
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.answered ? ' · اتحققت' : '') })]; },
      fields: [{ key: 'text', type: 'text', ph: 'دعوة جديدة' }], required: 'text',
      add: function (v) { S.duas.unshift({ id: uid(), date: t, text: v.text.trim(), answered: 0 }); save(); draw(); },
      toggle: function (it) { it.answered = it.answered ? 0 : 1; save(); draw(); },
      empty: 'لسه مفيش أدعية مكتوبة.'
    }));

    out.push(listWidget({
      id: 'sadaqa', title: 'الصدقة', hint: 'اللي اتطلع من قلبك، مش لازم رقم كبير.',
      items: S.sadaqa.slice().sort(byDateDesc), limit: 4,
      summary: (function () {
        var m = S.sadaqa.filter(function (s) { return (s.date || '').slice(0, 7) === monthKey; });
        return el('div', { class: 'lh-stat-row' }, stat('الشهر', money(sum(m, function (s) { return s.amount; })) + ' جنيه'), stat('مرات', String(m.length)));
      })(),
      render: function (it) { return [el('b', { text: money(it.amount) + ' جنيه' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [{ key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'note', type: 'text', ph: 'لحاجة معينة؟' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.amount).trim()) return; S.sadaqa.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), note: v.note.trim() }); save(); draw(); },
      empty: 'لسه مفيش صدقة مسجلة.'
    }));

    var fast = el('section', { class: 'lh-card' });
    add(fast, el('h3', { class: 'lh-card-title', text: 'الصيام والتهجد' }));
    var fDays = Object.keys(S.days).filter(function (k) { return k.slice(0, 7) === monthKey && (xOf(k).soul || {}).fast; }).length;
    var tDays = Object.keys(S.days).filter(function (k) { return k.slice(0, 7) === monthKey && (xOf(k).soul || {}).tahajjud; }).length;
    add(fast, el('div', { class: 'lh-stat-row' }, stat('صيام الشهر', String(fDays)), stat('تهجد الشهر', String(tDays))));
    out.push(fast);
    return out;
  }

  /* ---------------- فلوس ---------------- */
  var CATS = ['أكل', 'مواصلات', 'بيت', 'لبس', 'عناية', 'دراسة', 'خرج', 'تاني'];
  function widgetsMoney(t) {
    var out = [];
    var monthKey = t.slice(0, 7);
    var monthExp = S.expenses.filter(function (e) { return (e.date || '').slice(0, 7) === monthKey; });
    var todayExp = S.expenses.filter(function (e) { return e.date === t; });
    var monthTotal = sum(monthExp, function (e) { return e.amount; });
    var todayTotal = sum(todayExp, function (e) { return e.amount; });
    var monthIn = sum(S.income.filter(function (i) { return (i.date || '').slice(0, 7) === monthKey; }), function (i) { return i.amount; });

    var sumCard = el('section', { class: 'lh-card' });
    add(sumCard, el('span', { class: 'lh-eyebrow', text: 'الشهر' }));
    add(sumCard, el('h3', { class: 'lh-card-title', text: 'فلوس الشهر' }));
    add(sumCard, el('div', { class: 'lh-stat-row' },
      stat('صرفت', money(monthTotal)),
      stat('دخل', money(monthIn)),
      stat('الفاضل', money(monthIn - monthTotal))));
    add(sumCard, el('p', { class: 'lh-card-hint', text: 'النهاردة صرفتي ' + money(todayTotal) + ' جنيه.' }));
    out.push(sumCard);

    var exp = el('section', { class: 'lh-card' });
    add(exp, el('h3', { class: 'lh-card-title', text: 'المصاريف' }));
    add(exp, el('p', { class: 'lh-card-hint', text: 'أول ما تصرفي حاجة، اكتبيها هنا. الرقم بيبقى أوضح.' }));
    var byCat = {};
    monthExp.forEach(function (e) { byCat[e.cat] = num(byCat[e.cat]) + num(e.amount); });
    var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; }).slice(0, 4);
    if (cats.length) {
      var catBox = el('div', { class: 'lh-kv' });
      cats.forEach(function (c) {
        add(catBox, el('span', { text: c }));
        add(catBox, el('b', { text: money(byCat[c]) + ' · ' + pct(byCat[c], monthTotal) + '%' }));
      });
      add(exp, catBox);
      cats.forEach(function (c) {
        var b = progressBar(byCat[c], byCat[cats[0]]);
        add(exp, b);
      });
    }
    var ul = el('ul', { class: 'lh-list' });
    var sorted = S.expenses.slice().sort(byDateDesc);
    if (!sorted.length) add(ul, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: 'لسه مفيش مصاريف مسجلة.' })));
    sorted.slice(0, EXPANDED.exp ? 60 : 5).forEach(function (e) {
      var li = el('li', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: e.cat }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(e.date) + (e.note ? ' · ' + e.note : '') }));
      add(li, m);
      add(li, el('span', { class: 'lh-item-side', text: money(e.amount) }));
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.expenses.splice(S.expenses.indexOf(e), 1); save(); draw(); } }, '×'));
      add(ul, li);
    });
    if (sorted.length) add(exp, ul);
    var mb = moreBtn('exp', sorted.length, 5); if (mb) add(exp, mb);
    add(exp, addForm({
      fields: [
        { key: 'amount', type: 'number', ph: 'المبلغ' },
        { key: 'cat', type: 'select', options: CATS },
        { key: 'note', type: 'text', ph: 'ملاحظة' },
        { key: 'date', type: 'date', def: t }
      ],
      required: 'amount',
      add: function (v) {
        if (!String(v.amount).trim()) return;
        S.expenses.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), cat: v.cat, note: v.note.trim() });
        var n = nOf(t); n.spent = round1(num(n.spent) + num(v.amount));
        save(); draw();
      }
    }));
    out.push(exp);

    out.push(listWidget({
      id: 'income', title: 'الدخل', hint: 'أي مبلغ دخل، من شغل أو هدية.',
      items: S.income.slice().sort(byDateDesc), limit: 4,
      render: function (it) { return [el('b', { text: it.source }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      side: function (it) { return money(it.amount); },
      fields: [{ key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'source', type: 'text', ph: 'من فين' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.amount).trim()) return; S.income.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), source: v.source.trim() || 'دخل' }); save(); draw(); },
      empty: 'لسه مفيش دخل مسجل.'
    }));

    var sav = el('section', { class: 'lh-card' });
    add(sav, el('h3', { class: 'lh-card-title', text: 'التحويش' }));
    var savedTotal = sum(Object.keys(S.days).map(function (k) { return num(nOf(k).saved); }));
    add(sav, el('div', { class: 'lh-stat-row' }, stat('كل اللي حوّلتيه', money(savedTotal) + ' جنيه'), stat('الشهر', money(sum(Object.keys(S.days).filter(function (k) { return k.slice(0, 7) === monthKey; }).map(function (k) { return num(nOf(k).saved); }))) + ' جنيه')));
    var g = el('div', { class: 'lh-goal' });
    add(g, el('span', { text: 'هدف التحويش' }));
    var tIn = el('input', { type: 'number', value: S.settings.savingsTarget || '' });
    tIn.addEventListener('change', function () { S.settings.savingsTarget = num(tIn.value); save(); draw(); });
    add(g, tIn);
    add(sav, g);
    if (num(S.settings.savingsTarget)) {
      add(sav, progressBar(savedTotal, num(S.settings.savingsTarget)));
      add(sav, el('p', { class: 'lh-card-hint', text: pct(savedTotal, num(S.settings.savingsTarget)) + '% من الهدف.' }));
    }
    out.push(sav);

    out.push(listWidget({
      id: 'subs', title: 'الاشتراكات', hint: 'كل اشتراك شهري، عشان تعرفي بيسحبوا كام.',
      items: S.subs.slice(), limit: 4,
      summary: el('div', { class: 'lh-stat-row' }, stat('الشهر', money(sum(S.subs, function (s) { return s.amount; })) + ' جنيه'), stat('عددهم', String(S.subs.length))),
      render: function (it) { return [el('b', { text: it.name }), el('span', { class: 'lh-item-meta', text: 'يوم ' + it.day })]; },
      side: function (it) { return money(it.amount); },
      fields: [{ key: 'name', type: 'text', ph: 'اسم الاشتراك' }, { key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'day', type: 'number', ph: 'يوم السحب' }],
      add: function (v) { if (!v.name.trim()) return; S.subs.push({ id: uid(), name: v.name.trim(), amount: num(v.amount), day: num(v.day) || 1 }); save(); draw(); },
      empty: 'مفيش اشتراكات مسجلة.'
    }));

    var wish = el('section', { class: 'lh-card' });
    add(wish, el('h3', { class: 'lh-card-title', text: 'قائمة الرغبات' }));
    add(wish, el('p', { class: 'lh-card-hint', text: 'حاجة عايزاها بسعرها، وقد إيه اتحوش لها.' }));
    var wl = el('ul', { class: 'lh-list' });
    if (!S.wishlist.length) add(wl, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: 'لسه مفيش حاجة في القائمة.' })));
    S.wishlist.slice(0, EXPANDED.wish ? 40 : 4).forEach(function (w) {
      var li = el('li', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('span', { text: w.text }));
      add(m, el('span', { class: 'lh-item-meta', text: money(w.saved) + ' من ' + money(w.price) + ' جنيه' }));
      add(li, m);
      add(li, el('span', { class: 'lh-item-side', text: pct(num(w.saved), num(w.price)) + '%' }));
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.wishlist.splice(S.wishlist.indexOf(w), 1); save(); draw(); } }, '×'));
      add(wl, li);
    });
    if (S.wishlist.length) add(wish, wl);
    var mb2 = moreBtn('wish', S.wishlist.length, 4); if (mb2) add(wish, mb2);
    add(wish, addForm({
      fields: [{ key: 'text', type: 'text', ph: 'الحاجة' }, { key: 'price', type: 'number', ph: 'السعر' }, { key: 'saved', type: 'number', ph: 'اتحوش' }],
      required: 'text',
      add: function (v) { S.wishlist.push({ id: uid(), text: v.text.trim(), price: num(v.price), saved: num(v.saved) }); save(); draw(); },
      addLabel: 'ضيفي'
    }));
    out.push(wish);
    return out;
  }

  /* ---------------- كتابة ---------------- */
  function widgetsWrite(t) {
    var out = [];
    var days14 = lastNDays(14);
    var days7 = lastNDays(7);
    var sc = el('section', { class: 'lh-card' });
    add(sc, el('span', { class: 'lh-eyebrow', text: 'الكلمات' }));
    add(sc, el('h3', { class: 'lh-card-title', text: 'كتابة آخر أسبوعين' }));
    add(sc, el('div', { class: 'lh-stat-row' },
      stat('النهاردة', String(Math.round(num(nOf(t).words)))),
      stat('الأسبوع', String(Math.round(sum(days7.map(function (k) { return num(nOf(k).words); }))))),
      stat('أيام كتبتي', String(days7.filter(function (k) { return num(nOf(k).words) > 0 || daySafe(k).c['write.session']; }).length) + '/7')));
    add(sc, miniBars(days14.map(function (k) { return num(nOf(k).words); }), weekdayCap(days14)));
    out.push(sc);

    out.push(listWidget({
      id: 'sessions', title: 'جلسات الكتابة', hint: 'كل جلسة، كم كلمة وكم دقيقة.',
      items: S.sessions.slice().sort(byDateDesc), limit: 4,
      summary: el('div', { class: 'lh-stat-row' },
        stat('كلمات الشهر', String(Math.round(sum(S.sessions.filter(function (s) { return (s.date || '').slice(0, 7) === t.slice(0, 7); }), function (s) { return s.words; })))),
        stat('جلسات الشهر', String(S.sessions.filter(function (s) { return (s.date || '').slice(0, 7) === t.slice(0, 7); }).length))),
      render: function (it) { return [el('b', { text: it.project || 'كتابة حرة' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.mins ? ' · ' + it.mins + ' دقيقة' : '') })]; },
      side: function (it) { return it.words ? it.words + ' كلمة' : ''; },
      fields: [
        { key: 'project', type: 'select', options: [['', 'كتابة حرة']].concat(S.projects.map(function (p) { return [p.name, p.name]; })) },
        { key: 'words', type: 'number', ph: 'كلمات' },
        { key: 'mins', type: 'number', ph: 'دقايق' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        S.sessions.unshift({ id: uid(), date: v.date || t, project: v.project, words: num(v.words), mins: num(v.mins) });
        var n = nOf(t); n.words = round1(num(n.words) + num(v.words));
        save(); draw();
      },
      empty: 'لسه مفيش جلسات مسجلة.'
    }));

    out.push(listWidget({
      id: 'projects', title: 'المشاريع', hint: 'رواية، قصة، أي حاجة بتتكتب على مراحل.',
      items: S.projects.slice(), limit: 4,
      render: function (it) {
        return [el('b', { text: it.name }),
          el('span', { class: 'lh-item-meta', text: (it.type || 'مشروع') + ' · ' + it.status + ' · ' + (it.words || 0) + ' كلمة' })];
      },
      fields: [
        { key: 'name', type: 'text', ph: 'اسم المشروع' },
        { key: 'type', type: 'select', options: ['رواية', 'قصة قصيرة', 'مقال', 'سكريبت', 'تاني'] },
        { key: 'status', type: 'select', options: ['فكرة', 'بتتكتب', 'مراجعة', 'خلص'] }
      ],
      required: 'name',
      add: function (v) { S.projects.push({ id: uid(), name: v.name.trim(), type: v.type, status: v.status, words: 0 }); save(); draw(); },
      empty: 'لسه مفيش مشاريع.'
    }));

    out.push(listWidget({
      id: 'books', title: 'القراءة', hint: 'الكتاب اللي بتقرأيه، وصفحاته.',
      items: S.books.slice(), limit: 4,
      summary: el('div', { class: 'lh-stat-row' },
        stat('كتب خلصت', String(S.books.filter(function (b) { return b.status === 'خلص'; }).length)),
        stat('بتتقرا', String(S.books.filter(function (b) { return b.status === 'بتتقرا'; }).length))),
      render: function (it) {
        return [el('b', { text: it.title }),
          el('span', { class: 'lh-item-meta', text: (it.author ? it.author + ' · ' : '') + it.status + (it.total ? ' · ' + it.pages + '/' + it.total : '') })];
      },
      side: function (it) { return it.rating ? '★'.repeat(num(it.rating)) : ''; },
      fields: [
        { key: 'title', type: 'text', ph: 'اسم الكتاب' },
        { key: 'author', type: 'text', ph: 'المؤلف' },
        { key: 'pages', type: 'number', ph: 'صفحات' },
        { key: 'total', type: 'number', ph: 'إجمالي' },
        { key: 'status', type: 'select', options: ['بتتقرا', 'خلص', 'مؤجل'] }
      ],
      required: 'title',
      add: function (v) {
        S.books.push({ id: uid(), title: v.title.trim(), author: v.author.trim(), pages: num(v.pages), total: num(v.total), status: v.status, rating: 0 });
        save(); draw();
      },
      empty: 'لسه مفيش كتب.'
    }));
    return out;
  }

  /* ============================ log ============================ */
  function viewLog() {
    var t = today(), wrap = el('div');
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '✧ السجل' }));
    add(left, el('h2', { class: 'lh-view-title', text: 'سجل الأيام' }));
    add(left, el('p', { class: 'lh-view-line', text: 'كل يوم سجلتيه، ونسبته، واللي كتبتيه فيه.' }));
    add(hd, left);
    var avgAll = 0, cnt = 0, best = null;
    Object.keys(S.days).forEach(function (k) {
      var p = dayPctOf(k);
      if (p > 0) { avgAll += p; cnt++; if (!best || p > best.p) best = { k: k, p: p }; }
    });
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: (cnt ? Math.round(avgAll / cnt) : 0) + '%' }));
    add(sc, el('span', { class: 'lh-view-done', text: 'متوسط الأيام' }));
    add(hd, sc);
    add(wrap, hd);

    var mc = el('section', { class: 'lh-card lh-month' });
    var d = parseKey(t);
    var y = d.getFullYear(), m = d.getMonth();
    var first = new Date(y, m, 1), startDow = first.getDay();
    var dim = new Date(y, m + 1, 0).getDate();
    add(mc, el('h3', { class: 'lh-card-title', text: AR_MONTHS[m] + ' ' + y }));
    var wk = el('div', { class: 'lh-month-week' });
    ['أحد', 'اتنين', 'تلات', 'أربع', 'خميس', 'جمعة', 'سبت'].forEach(function (n) { add(wk, el('span', { text: n })); });
    add(mc, wk);
    var grid = el('div', { class: 'lh-month-grid' });
    for (var i = 0; i < startDow; i++) add(grid, el('div', { class: 'lh-month-cell lh-month-out' }));
    for (var dayN = 1; dayN <= dim; dayN++) {
      var k = y + '-' + pad(m + 1) + '-' + pad(dayN);
      var p = dayPctOf(k);
      var cell = el('div', {
        class: 'lh-month-cell' + (k === t ? ' lh-month-today' : '') + (p > 0 ? ' lh-month-on' : ''),
        style: p > 0 ? 'background:rgba(255,185,193,' + (0.22 + p / 100 * 0.6).toFixed(2) + ')' : '',
        title: shortDate(k) + ' — ' + p + '%'
      }, el('span', { class: 'lh-month-day', text: String(dayN) }));
      add(grid, cell);
    }
    add(mc, grid);
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:rgba(255,185,193,.22)' }), el('span', { text: 'أقل' }));
    add(lg, el('i', { style: 'background:rgba(255,185,193,.45)' }), el('span', { text: 'متوسط' }));
    add(lg, el('i', { style: 'background:rgba(255,185,193,.82)' }), el('span', { text: 'كامل' }));
    add(mc, lg);
    add(mc, el('p', { class: 'lh-month-line', text: 'أحسن يوم: ' + (best ? shortDate(best.k) + ' — ' + best.p + '%' : 'لسه') + ' · أيام مسجلة: ' + cnt }));
    add(wrap, mc);

    var rows = el('section', { class: 'lh-card' });
    add(rows, el('h3', { class: 'lh-card-title', text: 'آخر ١٤ يوم' }));
    var ul = el('ul', { class: 'lh-log-rows' });
    for (var j = 0; j < 14; j++) {
      var kk = addDays(t, -j);
      var p2 = dayPctOf(kk), dd = daySafe(kk);
      var li = el('li', { class: 'lh-log-row' });
      add(li, el('span', { class: 'lh-log-date', text: shortDate(kk) }));
      var track = el('div', { class: 'lh-log-track' });
      add(track, el('span', { class: 'lh-log-fill', style: 'width:' + p2 + '%' }));
      add(li, track);
      add(li, el('span', { class: 'lh-log-percent', text: p2 + '%' }));
      add(li, el('span', { class: 'lh-log-stars', text: dd.stars ? '★'.repeat(dd.stars) : '' }));
      if (dd.note) add(li, el('span', { class: 'lh-log-note', text: dd.note }));
      add(ul, li);
    }
    add(rows, ul);
    add(wrap, rows);

    var bat = el('section', { class: 'lh-card lh-battery' });
    add(bat, el('h3', { class: 'lh-card-title', text: 'طاقتي' }));
    add(bat, el('p', { class: 'lh-card-hint', text: 'إمتى كنتي مليانة وإمتى كنتي مصفّية؟' }));
    var days7 = lastNDays(7);
    var map = { full: 3, half: 2, low: 1 };
    add(bat, miniBars(days7.map(function (k) { return map[nOf(k).battery] || 0; }), weekdayCap(days7), 3));
    var brow = el('div', { class: 'lh-battery-row' });
    [['full', 'مليانة'], ['half', 'نص'], ['low', 'مصفّية']].forEach(function (b) {
      var on = nOf(t).battery === b[0];
      add(brow, el('button', {
        class: 'lh-battery-btn' + (on ? ' lh-battery-on' : ''), type: 'button',
        onclick: function () { var n = nOf(t); if (n.battery === b[0]) delete n.battery; else n.battery = b[0]; save(); draw(); }
      }, b[1]));
    });
    add(bat, brow);
    add(wrap, bat);
    return wrap;
  }

  /* ============================ wish ============================ */
  function viewWish() {
    var t = today(), wrap = el('div');
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '✧ أمنيات' }));
    add(left, el('h2', { class: 'lh-view-title', text: 'قائمة الأمنيات' }));
    add(left, el('p', { class: 'lh-view-line', text: 'كل حاجة نفسك فيها، وعلّمي عليها لما تتحقق.' }));
    add(hd, left);
    var done = S.bucket.filter(function (b) { return b.done; }).length;
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: done + '/' + S.bucket.length }));
    add(sc, el('span', { class: 'lh-view-done', text: 'اتحقق' }));
    add(hd, sc);
    add(wrap, hd);

    var c = el('section', { class: 'lh-card' });
    var ul = el('ul', { class: 'lh-wish-list' });
    if (!S.bucket.length) add(ul, el('li', { class: 'lh-empty', text: 'لسه مفيش أمنيات. أول حاجة في بالك اكتبيها.' }));
    S.bucket.forEach(function (b) {
      var li = el('li', { class: b.done ? 'done' : '' });
      add(li, el('button', {
        class: 'lh-box', type: 'button', style: 'cursor:pointer',
        onclick: function () { b.done = !b.done; save(); draw(); }
      }, b.done ? '✓' : ''));
      add(li, el('span', { class: 'lh-wish-text', text: b.text }));
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.bucket.splice(S.bucket.indexOf(b), 1); save(); draw(); } }, '×'));
      add(ul, li);
    });
    add(c, ul);
    add(c, addForm({
      fields: [{ key: 'text', type: 'text', ph: 'حاجة نفسك فيها' }], required: 'text',
      add: function (v) { S.bucket.push({ id: uid(), text: v.text.trim(), done: false }); save(); draw(); }
    }));
    add(wrap, c);
    return wrap;
  }

  /* ============================ shell ============================ */
  var NAV = [{ key: 'home', name: 'الرئيسية' }].concat(AREAS.map(function (a) { return { key: a.key, name: a.name }; }))
    .concat([{ key: 'log', name: 'السجل' }, { key: 'wish', name: 'أمنيات' }]);

  var root = document.getElementById('root');
  var contentEl = null, navEl = null, statusEl = null;
  var route = 'home';

  function routeFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return 'home';
    if (h === 'home' || h === 'log' || h === 'wish') return h;
    return areaBy(h) ? h : 'home';
  }
  function go(k) {
    if (route === k) { draw(); return; }
    location.hash = k;
  }

  function buildShell() {
    var lh = el('div', { class: 'lh' });
    var shell = el('div', { class: 'lh-shell' });
    var side = el('aside', { class: 'lh-side' });
    var brand = el('div', { class: 'lh-brand' });
    add(brand, el('span', { class: 'lh-brand-mark', text: '✦' }));
    var bn = el('div');
    add(bn, el('span', { class: 'lh-brand-name', text: 'لوحة حياتي' }));
    add(bn, el('span', { class: 'lh-brand-sub', text: 'كل جهة في مكان واحد' }));
    add(brand, bn);
    add(side, brand);
    navEl = el('nav', { class: 'lh-nav', 'aria-label': 'جهات حياتك' });
    add(side, navEl);
    add(side, el('p', { class: 'lh-side-note', text: 'البيانات بتتحفظ على الجهاز ده بس. لو مسحتي بيانات المتصفح، مش هتلاقيها.' }));
    add(shell, side);

    var main = el('main', { class: 'lh-main' });
    var head = el('header', { class: 'lh-head' });
    var hl = el('div');
    add(hl, el('h1', { class: 'lh-hello', text: greeting(new Date().getHours()) }));
    add(hl, el('p', { class: 'lh-date', text: longDate(today()) }));
    add(head, hl);
    statusEl = el('p', { class: 'lh-status', text: 'محفوظ على الجهاز ده' });
    add(head, statusEl);
    add(main, head);
    add(main, el('div', { class: 'lh-ornament', 'aria-hidden': 'true' }, el('span'), el('i', { text: '✦' }), el('span')));
    contentEl = el('div');
    add(main, contentEl);
    var foot = el('footer', { class: 'lh-foot' });
    add(foot, el('span', { class: 'lh-foot-line' }));
    add(foot, el('p', { text: 'كل حاجة بتتحفظ في المتصفح ده بس. لو مسحتي بيانات المتصفح أو فتحتي من جهاز تاني، مش هتلاقيها.' }));
    add(main, foot);
    add(shell, main);
    add(lh, shell);
    clear(root); add(root, lh);
  }

  function draw() {
    if (!contentEl) buildShell();
    route = routeFromHash();
    // nav
    clear(navEl);
    NAV.forEach(function (n) {
      add(navEl, el('button', {
        class: 'lh-nav-item' + (route === n.key ? ' lh-nav-on' : ''), type: 'button',
        onclick: function () { go(n.key); }
      }, n.name));
    });
    clear(contentEl);
    var view;
    if (route === 'home') view = viewHome();
    else if (route === 'log') view = viewLog();
    else if (route === 'wish') view = viewWish();
    else view = viewArea(areaBy(route));
    add(contentEl, view);
    statusEl.textContent = saveNote || 'محفوظ على الجهاز ده';
  }

  window.addEventListener('hashchange', function () { draw(); window.scrollTo(0, 0); });

  var lastDay = today();
  function roll() {
    var now = today();
    if (now !== lastDay) { lastDay = now; draw(); }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { roll(); draw(); } });
  window.addEventListener('focus', function () { roll(); });

  /* migrate legacy prayer check + boot */
  Object.keys(S.days).forEach(function (k) { try { normalizeDay(k); } catch (e) { } });
  save();
  draw();
})();
