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
      v: 3,
      days: {},
      meta: { request: '', since: '', who: '', send: '' },
      journal: [], dreams: [], bucket: [],
      affirmations: [], gratitude: [], vision: [], scriptLog: [], wins: [],
      subjects: [
        { id: 'eng', name: 'إنجليزي', hours: {} },
        { id: 'ar', name: 'عربي', hours: {} },
        { id: 'math', name: 'رياضيات', hours: {} },
        { id: 'hist', name: 'تاريخ', hours: {} }
      ],
      subjectTargets: {},
      exams: [], grades: [], assignments: [], lectures: [], studyLog: [],
      settings: {
        studyGoal: 10, waterGoal: 8, sleepGoal: 8, quranGoal: 604, wordGoal: 400,
        savingsTarget: 0, savingsName: 'التحويش', booksGoal: 2,
        quranDay: 4, wordDay: 500, pagesDay: 10, tasbeehGoal: 100, hairTarget: 60,
        fastGoal: 8, sadaqaGoal: 200, stepsGoal: 6000, moveGoal: 30, saveWeek: 100, affGoal: 3,
        yogaGoal: 3, workoutGoal: 3, subMins: 10, supraMins: 10, theme: 'lemon', bg: 'plain',
        hairCurl: '3b-3c', hairPorosity: 'low', hairTrimWeeks: 10, hairWash: '', hairDeep: '', hairProtein: '', hairTrim: '',
        hairClarify: '', hairWashPerWeek: 1, hairClarifyWeeks: 3, hairDeepWeeks: 2
      },
      workouts: [], weights: [], measure: [], meals: [], supps: [],
      cycle: { last: '', len: 28, history: [] },
      periodDays: {}, periodCycles: [], moonNotes: {},
      med: { blood: '', height: '', weight: '', allergies: [], meds: [], conditions: [{ id: 'hypermob', name: 'فرط حركة المفاصل (HSD / hEDS)', since: '', note: 'تشخيص مؤكد' }], surgeries: [], vaccines: [], labs: [], family: [], doctors: [], appts: [], visits: [], symptoms: [] },
      habits: habitSeed(), sleepLog: {}, trackers: { aff: { log: {} }, day: { log: {} } },
      german: { vocab: [], routine: [], log: {} },
      products: [], hairLog: [], washLog: [],
      duas: [], sadaqa: [], fastLog: [], memorized: [],
      expenses: [], income: [], budgets: {}, subs: [], wishlist: [], savingsLog: [], moneyGoals: [],
      projects: [], books: [], sessions: [], ideas: [], quotes: [], posts: [],
      appts: [], yoga: [], angelLog: [], angelDefs: {}, subliminals: [], subLog: [], supraliminals: [], supraLog: []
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
      checks: [['aff', 'قريت الأفيرميشن'], ['vis', 'تخيلت ٥ دقايق'], ['wrote', 'كتبت الطلب'], ['thank', 'شكرت على حاجة'], ['addr', 'حددت اسم واحد'], ['sign', 'سجلت علامة']],
      nums: [{ id: 'reps', label: 'عدد التكرارات', unit: 'مرة' }, { id: 'scriptMin', label: 'دقايق سكريبتنج', unit: 'دقيقة', step: 5 }]
    },
    {
      key: 'acad', name: 'أكاديمي', glyph: '✎', line: 'ساعات المذاكرة والدروس اللي خلصتيها.',
      checks: [['lesson', 'درس أو محاضرة خلصت'], ['hw', 'واجب أو مراجعة'], ['cards', 'كروت مراجعة'], ['lect', 'محاضرة اتفرجت عليها']],
      nums: [{ id: 'study', label: 'ساعات المذاكرة', unit: 'ساعة', step: 0.5 }, { id: 'cardsN', label: 'كروت راجعتها', unit: 'كرت', step: 5 }]
    },
    {
      key: 'body', name: 'جسم', glyph: '❋', line: 'مية، حركة، نوم، وأكل فيه حاجة بتنفع.',
      checks: [['move', 'مشي أو حركة ٢٠ دقيقة'], ['food', 'أكل فيه خضار أو بروتين'], ['steps', '٦ آلاف خطوة']],
      nums: [{ id: 'water', label: 'كبايات المية', unit: 'كوب' }, { id: 'sleep', label: 'ساعات النوم', unit: 'ساعة', step: 0.5 }, { id: 'moveMin', label: 'دقايق الحركة', unit: 'دقيقة', step: 10 }, { id: 'stepsN', label: 'الخطوات', unit: 'خطوة', step: 500 }]
    },
    {
      key: 'skin', name: 'بشرة', glyph: '◍', line: 'روتين الصبح والليل، والواقي.',
      checks: [['am', 'روتين الصبح'], ['spf', 'واقي شمس'], ['pm', 'روتين الليل'], ['nopick', 'ملمستش وشي'], ['hyd', 'رطّبت وشي']],
      nums: []
    },
    {
      key: 'hair', name: 'شعر', glyph: '❦', line: 'زيت، ترطيب، وبعد عن الحرارة.',
      checks: [['warm', 'بللت شعري بمية دافية قبل المنتج'], ['sulfate', 'غسل بشامبو من غير سلفات'], ['cowash', 'كو-واش أو ريفريش بين الغسلات'], ['clarify', 'كلاريفاي'], ['deepheat', 'ديب كونديشنر مع حرارة'], ['lco', 'LCO: مية ثم ليف-إن خفيف ثم زيت خفيف'], ['sections', 'اشتغلت على أجزاء'], ['diffuse', 'دفيوزر على حرارة منخفضة'], ['protect', 'تصفيفة حماية'], ['noheat', 'من غير حرارة'], ['scalp', 'مساج للفروة']],
      nums: []
    },
    {
      key: 'soul', name: 'روحي وديني', glyph: '☾', line: 'صلوات، قرآن، أذكار، و١٠ دقايق سكون.',
      checks: [['azkar', 'أذكار الصبح والمسا'], ['quiet', '١٠ دقايق سكون'], ['istighfar', 'استغفار ١٠٠']],
      nums: [{ id: 'quran', label: 'صفحات قرآن', unit: 'صفحة' }, { id: 'tasbeeh', label: 'تسبيح', unit: 'تسبيحة', step: 10 }],
      prayers: true
    },
    {
      key: 'money', name: 'فلوس', glyph: '◇', line: 'اللي صرفتيه، واللي حوّلتيه.',
      checks: [['log', 'سجلت اللي صرفته'], ['noimpulse', 'مصرفتش على حاجة مش محتاجاها'], ['moved', 'حوّلت للتحويش'], ['budget', 'عرفت فاضل كام']],
      nums: [{ id: 'spent', label: 'صرفت النهاردة', unit: 'جنيه', step: 10 }, { id: 'saved', label: 'حوّلت للتحويش', unit: 'جنيه', step: 10 }]
    },
    {
      key: 'write', name: 'كتابة', glyph: '❯', line: 'الكلمات اللي كتبتيها النهاردة.',
      checks: [['session', 'كتبت النهاردة'], ['read', 'قرأت صفحة'], ['idea', 'سجلت فكرة']],
      nums: [{ id: 'words', label: 'كلمات', unit: 'كلمة', step: 50 }, { id: 'pages', label: 'صفحات قراءة', unit: 'صفحة', step: 5 }]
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

  var ICO_ATTR = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"';
  var AREA_ICONS = {
    man: '<svg ' + ICO_ATTR + '><path d="M12 3.4l1.7 4.5 4.5 1.7-4.5 1.7L12 15.8l-1.7-4.5L5.8 9.6l4.5-1.7z"/><path d="M18.2 15.4l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/><path d="M5.6 16.6l.5 1.3 1.3.5-1.3.5-.5 1.3-.5-1.3-1.3-.5 1.3-.5z"/></svg>',
    acad: '<svg ' + ICO_ATTR + '><path d="M3 5.6c2.6-1.1 5.5-1.1 9 .8v11.9c-3.5-1.9-6.4-1.9-9-.8z"/><path d="M21 5.6c-2.6-1.1-5.5-1.1-9 .8v11.9c3.5-1.9 6.4-1.9 9-.8z"/><path d="M12 6.4v11.9"/></svg>',
    body: '<svg ' + ICO_ATTR + '><path d="M12 4.2c2.1 2.3 2.8 4.7 2.8 6.7 0 1.8-1.2 3-2.8 3s-2.8-1.2-2.8-3c0-2 .7-4.4 2.8-6.7z"/><path d="M4.4 9.6c2.5.3 4.6 1.5 5.9 3.3M19.6 9.6c-2.5.3-4.6 1.5-5.9 3.3"/><path d="M5.4 17.4c4.1 1.9 9.1 1.9 13.2 0"/></svg>',
    skin: '<svg ' + ICO_ATTR + '><path d="M12 3.9c3.1 3.5 4.8 6.1 4.8 8.3a4.8 4.8 0 1 1-9.6 0c0-2.2 1.7-4.8 4.8-8.3z"/><path d="M9.7 12.4c.2 1.6 1.2 2.6 2.7 2.9"/></svg>',
    hair: '<svg ' + ICO_ATTR + '><path d="M4.8 7.2c2.5-2.1 5.2-2.1 7.2 0s4.7 2.1 7.2 0"/><path d="M4.8 12c2.5-2.1 5.2-2.1 7.2 0s4.7 2.1 7.2 0"/><path d="M4.8 16.8c2.5-2.1 5.2-2.1 7.2 0s4.7 2.1 7.2 0"/></svg>',
    soul: '<svg ' + ICO_ATTR + '><path d="M15.4 4.1a7.7 7.7 0 1 0 4.2 12.7 6.2 6.2 0 0 1-4.2-12.7z"/><path d="M18.6 5.3l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>',
    money: '<svg ' + ICO_ATTR + '><circle cx="12" cy="12" r="7.6"/><path d="M12 8.4l2.7 3.6L12 15.6 9.3 12z"/></svg>',
    write: '<svg ' + ICO_ATTR + '><path d="M12 3.4l5.7 5.7-6.5 9.5-2.7-2.7z"/><path d="M6.2 20.6l3.7-3.7"/><circle cx="12" cy="10.3" r="1.1"/></svg>'
  };
  function areaIcon(key, size) {
    var w = el('span', { class: 'lh-ico' + (size ? ' lh-ico-' + size : '') });
    w.innerHTML = AREA_ICONS[key] || AREA_ICONS.man;
    return w;
  }
  function artBand(glyph, mark, cls) {
    var band = el('div', { class: 'lh-art' + (cls ? ' ' + cls : '') });
    if (mark) add(band, el('span', { class: 'lh-art-mark', text: mark }));
    add(band, el('span', { class: 'lh-art-glyph', text: glyph || '\u2726' }));
    return band;
  }
  function withArt(node, glyph, mark, cls) {
    node.insertBefore(artBand(glyph, mark, cls), node.firstChild);
    return node;
  }

  /* ---- home card order & visibility, saved on her device ---- */
  var HOME_DEFAULT = ['summary', 'daytrack', 'daily', 'sentence', 'habits', 'quick', 'month', 'goals', 'up', 'note'];
  var CARD_NAMES = { summary: '\u0646\u0638\u0631\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629', daily: '\u0643\u0627\u0631\u062a \u0627\u0644\u064a\u0648\u0645', daytrack: '\u062a\u0631\u0627\u0643\u0631 \u0627\u0644\u064a\u0648\u0645', sentence: '\u062c\u0645\u0644\u0629 \u0627\u0644\u064a\u0648\u0645', habits: '\u0639\u0627\u062f\u0627\u062a', quick: '\u0642\u0648\u0627\u0626\u0645', month: '\u0627\u0644\u0634\u0647\u0631', goals: '\u0623\u0647\u062f\u0627\u0641\u064a', up: '\u0642\u0631\u064a\u0628', note: '\u0645\u0644\u0627\u062d\u0638\u0629' };
  function homeOrder(ids) {
    var stored = (S.settings.homeOrder || []).filter(function (x) { return ids.indexOf(x) >= 0; });
    ids.forEach(function (x) { if (stored.indexOf(x) < 0) stored.push(x); });
    return stored;
  }
  function moveHomeCard(id, dir) {
    var ids = homeOrder(HOME_DEFAULT);
    var i = ids.indexOf(id), j = i + dir;
    if (i < 0 || j < 0 || j >= ids.length) return;
    ids[i] = ids[j]; ids[j] = id;
    S.settings.homeOrder = ids; save(); draw();
  }
  function hideHomeCard(id) {
    var h = (S.settings.homeHidden || []).slice();
    if (h.indexOf(id) < 0) h.push(id);
    S.settings.homeHidden = h; save(); draw();
  }
  function showHomeCard(id) {
    S.settings.homeHidden = (S.settings.homeHidden || []).filter(function (x) { return x !== id; });
    save(); draw();
  }
  function resetHome() {
    delete S.settings.homeOrder; delete S.settings.homeHidden; save(); draw();
  }
  function homeCardShell(c) {
    var box = el('div', { class: 'lh-home-card' });
    add(box, c.node);
    var open = !!EXPANDED['bar-' + c.id];
    var bar = el('div', { class: 'lh-card-bar' + (open ? ' open' : '') });
    var ctrl = el('div', { class: 'lh-bar-ctrl' });
    add(ctrl, el('button', { class: 'lh-bar-btn', type: 'button', 'aria-label': '\u0641\u0648\u0642', onclick: function () { moveHomeCard(c.id, -1); } }, '\u2191 \u0641\u0648\u0642'));
    add(ctrl, el('button', { class: 'lh-bar-btn', type: 'button', 'aria-label': '\u062a\u062d\u062a', onclick: function () { moveHomeCard(c.id, 1); } }, '\u2193 \u062a\u062d\u062a'));
    add(ctrl, el('button', { class: 'lh-bar-btn', type: 'button', onclick: function () { hideHomeCard(c.id); } }, '\u0625\u062e\u0641\u0627\u0621'));
    add(bar, ctrl);
    add(bar, el('button', {
      class: 'lh-bar-toggle', type: 'button', 'aria-label': '\u062e\u064a\u0627\u0631\u0627\u062a \u0627\u0644\u0643\u0627\u0631\u062a',
      onclick: function () { EXPANDED['bar-' + c.id] = !open; draw(); }
    }, '\u22ef'));
    add(box, bar);
    return box;
  }

  /* ---- the daily card ---- */
  var DAILY_LINES = [
    '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u0645\u0634 \u0645\u062d\u062a\u0627\u062c\u0629 \u062a\u0639\u0645\u0644\u064a \u0643\u0644 \u062d\u0627\u062c\u0629. \u062d\u0627\u062c\u0629 \u0648\u0627\u062d\u062f\u0629 \u0643\u0641\u0627\u064a\u0629.'
  ];
  DAILY_LINES = [
    'النهاردة مش محتاجة تعملي كل حاجة. حاجة واحدة كفاية.',
    'اليوم اللي فيه راحة، هو كمان جزء من الشغل.',
    'ابدئي بالحاجة اللي بتحبيها، قبل أي حاجة تانية.',
    'خطوة صغيرة أحسن من خطة كبيرة مركونة.',
    'إنتي بتتقدّمي حتى في الأيام اللي مش باينة.',
    'بلاش مقارنة. كل واحدة بتمشي بسرعتها.',
    'اختاري حاجة واحدة، وخلّصيها النهاردة.',
    'اللي فات مش محتاج يتصلّح، محتاج يتساب.',
    'خدي نفس عميق، وابدئي من المكان اللي إنتي فيه.',
    'حتى ٥ دقايق اهتمام بيفرقوا.',
    'مفيش يوم مثالي، فيه يوم كفاية.',
    'اللي بتكتبيه بيتحقق باللي بتعملينه عليه.',
    'افتكري ليه بدأتي، مش بس إنتي فين دلوقتي.',
    'الراحة جزء من الخطة، مش استثناء منها.'
  ];
  function dailyLine(k) {
    var n = Math.floor((parseKey(k) - parseKey('2026-01-01')) / 86400000);
    var i = ((n % DAILY_LINES.length) + DAILY_LINES.length) % DAILY_LINES.length;
    return DAILY_LINES[i];
  }
  function viewDailyCard() {
    var t = today();
    var c = el('section', { class: 'lh-card' });
    withArt(c, '\u2600', '', 'lh-art-thin');
    add(c, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' }));
    add(c, el('p', { class: 'lh-daily-line', text: dailyLine(t) }));
    var on = isOn(t, 'man', 'thank');
    var act = el('div', { class: 'lh-daily-act' });
    add(act, el('button', {
      class: 'lh-daily-btn' + (on ? ' on' : ''), type: 'button',
      onclick: function () { toggle(t, 'man', 'thank'); }
    }, on ? '\u2713 \u0634\u0643\u0631\u062a \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' : '\u0634\u0643\u0631\u062a \u0639\u0644\u0649 \u062d\u0627\u062c\u0629'));
    add(act, el('span', { class: 'lh-daily-note', text: on ? '\u0627\u062a\u0633\u062c\u0644\u062a \u0641\u064a \u0645\u0627\u0646\u064a\u0641\u0633\u062a' : '\u062f\u0648\u0633\u0629 \u0648\u0627\u062d\u062f\u0629' }));
    add(c, act);
    var celC = S.celine && S.celine.check && S.celine.check[t];
    var celLv = celC && typeof celC.level === 'number' && celC.level >= 0 ? celC.level : -1;
    var celRow = el('div', { class: 'lh-daily-cel' });
    add(celRow, el('span', { class: 'lh-daily-cel-t', text: '\u0633\u064a\u0644\u064a\u0646 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629: ' + (celLv >= 0 ? (celLv + 1) + '/4' : '\u2014') }));
    add(celRow, el('button', {
      class: 'lh-daily-cel-b', type: 'button', onclick: function () { go('selina'); }
    }, celLv >= 0 ? '\u0627\u0641\u062a\u062d\u064a' : '\u0633\u062c\u0651\u0644\u064a'));
    add(c, celRow);
    add(c, el('button', {
      class: 'lh-daily-hard', type: 'button', onclick: function () { go('selina'); }
    }, '\u064a\u0648\u0645 \u0635\u0639\u0628'));
    return c;
  }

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

    /* ============================ extra ui ============================ */
  function dayNum(k, id) { return num(nOf(k)[id]); }
  function monthPrefix(t) { return String(t).slice(0, 7); }
  function inMonth(dateStr, mp) { return String(dateStr || '').slice(0, 7) === mp; }
  function countDays(days, fn) { var n = 0; days.forEach(function (k) { if (fn(k)) n++; }); return n; }
  function sumDays(days, id) { return sum(days.map(function (k) { return dayNum(k, id); })); }
  function bestDay(days, fn) {
    var b = null;
    days.forEach(function (k) { var v = fn(k); if (v > 0 && (!b || v > b.v)) b = { k: k, v: v }; });
    return b;
  }
  function seqDays(fn) {
    var k = today(), n = 0, guard = 0;
    if (!fn(k)) k = addDays(k, -1);
    while (guard++ < 400) { if (!fn(k)) break; n++; k = addDays(k, -1); }
    return n;
  }
  function subHead(title, note) {
    var w = el('div', { class: 'lh-subhead' });
    add(w, el('h4', { class: 'lh-subhead-title', text: title }));
    if (note) add(w, el('p', { class: 'lh-subhead-note', text: note }));
    return w;
  }
  function kv(rows) {
    var b = el('div', { class: 'lh-kv' });
    rows.forEach(function (r) {
      add(b, el('span', { text: r[0] }));
      add(b, el('b', { text: String(r[1]) }));
    });
    return b;
  }
  function rateRow(value, onPick) {
    var row = el('div', { class: 'lh-rate' });
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        add(row, el('button', {
          class: 'lh-rate-btn' + (num(value) >= v ? ' lh-rate-on' : ''), type: 'button', 'aria-label': v + ' من ٥',
          onclick: function () { onPick(num(value) === v ? 0 : v); }
        }, '★'));
      })(i);
    }
    return row;
  }
  function chipsX(k, areaKey, field, items) {
    var x = xOf(k); x[areaKey] = x[areaKey] || {};
    var box = x[areaKey][field] = x[areaKey][field] || {};
    var wrap = el('div', { class: 'lh-pills' });
    items.forEach(function (it) {
      var on = !!box[it[0]];
      add(wrap, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button', 'aria-pressed': on,
        onclick: function () { if (box[it[0]]) delete box[it[0]]; else box[it[0]] = 1; save(); draw(); }
      }, el('span', { class: 'lh-tick', text: on ? '✓' : '' }), it[1]));
    });
    return wrap;
  }
  function goalLine(label, value, max, unitText) {
    var row = el('div', { class: 'lh-goal-row' });
    var head = el('div', { class: 'lh-goal-head' });
    add(head, el('span', { text: label }));
    add(head, el('b', { text: round1(value) + ' من ' + round1(max) + ' ' + (unitText || '') }));
    add(row, head);
    add(row, progressBar(value, max));
    return row;
  }
  function goalInput(label, value, onSet, unitText, step) {
    var g = el('div', { class: 'lh-goal' });
    add(g, el('span', { text: label }));
    var inp = el('input', { type: 'number', value: value, step: step || 1 });
    inp.addEventListener('change', function () { onSet(num(inp.value)); save(); draw(); });
    add(g, inp);
    if (unitText) add(g, el('span', { text: unitText }));
    return g;
  }
  function sparkBars(values, labels) {
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var range = (max - min) || 1;
    var wrap = el('div');
    var chart = el('div', { class: 'lh-mini' });
    values.forEach(function (v) {
      var col = el('div', { class: 'lh-mini-col' });
      add(col, el('div', { class: 'lh-mini-fill', style: 'height:' + (35 + (v - min) / range * 65) + '%' }));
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
  function emptyLine(text) { return el('p', { class: 'lh-empty-line', text: text }); }
  function compressPhoto(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 640, w = img.width, h = img.height;
        if (w > max || h > max) { var sc = max / Math.max(w, h); w = Math.round(w * sc); h = Math.round(h * sc); }
        var cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        try { cb(cv.toDataURL('image/jpeg', 0.68)); } catch (e) { cb(''); }
      };
      img.onerror = function () { cb(''); };
      img.src = reader.result;
    };
    reader.onerror = function () { cb(''); };
    reader.readAsDataURL(file);
  }
  function statRow() {
    var r = el('div', { class: 'lh-stat-row' });
    for (var i = 0; i < arguments.length; i++) if (arguments[i]) add(r, arguments[i]);
    return r;
  }
  function counter(k, id, step, unitText) {
    return numStepper(k, { id: id, label: unitText || '', unit: unitText || '', step: step || 1 });
  }

  /* ============================ home ============================ */
  function viewHome() {
    var t = today(), d = daySafe(t);
    var wrap = el('div');
    var cards = [];
    function put(id, node) { cards.push({ id: id, node: node }); }
    var p = dayPctOf(t);
    var days7 = lastNDays(7), days30 = lastNDays(30), mp = monthPrefix(t);
    var mDays = days30.filter(function (k) { return inMonth(k, mp); });

    /* ---- summary ---- */
    var sum0 = el('section', { class: 'lh-card' });
    var top = el('div', { class: 'lh-summary-top' });
    add(top, ringSVG(p, 'نسبة النهاردة'));
    var figs = el('div', { class: 'lh-summary-figures' });
    [['أيام ورا بعض', String(streak())], ['الأسبوع', weekPct() + '%'], ['النجوم', (d.stars ? String(d.stars) : '—') + ' من ٥']].forEach(function (f) {
      var box = el('div', { class: 'lh-figure' });
      add(box, el('span', { class: 'lh-figure-value', text: f[1] }));
      add(box, el('span', { class: 'lh-figure-label', text: f[0] }));
      add(figs, box);
    });
    add(top, figs);
    add(sum0, top);

    var bars = el('div', { class: 'lh-bars' });
    days7.forEach(function (k) {
      var col = el('div', { class: 'lh-bar-col' });
      var track = el('div', { class: 'lh-bar-track' });
      add(track, el('div', { class: 'lh-bar-fill', style: 'height:' + clamp(dayPctOf(k), 2, 100) + '%' }));
      add(col, track);
      add(col, el('span', { class: 'lh-bar-day', text: AR_DAYS[parseKey(k).getDay()].replace('ال', '').slice(0, 3) }));
      add(bars, col);
    });
    add(sum0, bars);

    var dots = el('div', { class: 'lh-dots' });
    AREAS.forEach(function (a) {
      var ap = areaPctOf(t, a);
      var dot = el('button', { class: 'lh-dot', type: 'button', onclick: function () { go(a.key); } });
      var hd = el('div', { class: 'lh-dot-head' });
      add(hd, areaIcon(a.key, 'sm'));
      add(hd, el('span', { class: 'lh-dot-label', text: a.name }));
      add(hd, el('span', { class: 'lh-dot-value', text: ap + '%' }));
      add(dot, hd);
      var track = el('span', { class: 'lh-dot-track' });
      add(track, el('span', { class: 'lh-dot-fill', style: 'width:' + ap + '%' }));
      add(dot, track);
      add(dots, dot);
    });
    add(sum0, dots);

    var stars = el('div', { class: 'lh-stars' });
    add(stars, el('span', { text: 'النهاردة كانت' }));
    var sr = el('div', { class: 'lh-star-row' });
    for (var i = 1; i <= 5; i++) {
      (function (v) {
        add(sr, el('button', {
          class: 'lh-star' + (d.stars >= v ? ' lh-star-on' : ''), type: 'button', 'aria-label': v + ' من ٥',
          onclick: function () { var dd = day(t); dd.stars = dd.stars === v ? 0 : v; save(); draw(); }
        }, '★'));
      })(i);
    }
    add(stars, sr);
    add(sum0, stars);

    /* battery */
    var batRow = el('div', { class: 'lh-battery-row' });
    [['full', 'مليانة'], ['half', 'نص'], ['low', 'مصفّية']].forEach(function (b) {
      var on = nOf(t).battery === b[0];
      add(batRow, el('button', {
        class: 'lh-battery-btn' + (on ? ' lh-battery-on' : ''), type: 'button',
        onclick: function () { var n = nOf(t); if (n.battery === b[0]) delete n.battery; else n.battery = b[0]; save(); draw(); }
      }, b[1]));
    });
    var batWrap = el('div', { class: 'lh-battery' });
    add(batWrap, el('span', { class: 'lh-field-label', text: 'طاقتي النهاردة' }));
    add(batWrap, batRow);
    add(sum0, batWrap);
    put('summary', withArt(sum0, '\u2726'));
    put('daily', viewDailyCard());
    put('daytrack', dayTracker());
    put('habits', viewHabitsHome());
    put('sentence', withArt(sentenceCard(), '\u270e', '', 'lh-art-thin'));

    /* ---- quick links to the list screens ---- */
    var ql = el('section', { class: 'lh-card' });
    add(ql, el('span', { class: 'lh-eyebrow', text: 'قوائم' }));
    add(ql, el('h3', { class: 'lh-card-title', text: 'حاجات ليها شاشة لوحدها' }));
    add(ql, el('p', { class: 'lh-card-hint', text: 'أرقام ملائكية وسبلمينال وسوبراليمينال بقوا جوه مانيفست كمان، وأي واحدة منهم من هنا على طول.' }));
    var qgrid = el('div', { class: 'lh-quick' });
    [
      ['selina', '✦', 'سيلين', 'The Lady Plotwist'],
      ['goalgrid', '▦', 'شبكة الهدف', '٦٤ خطوة في ٨ محاور'],
      ['sub', '♪', 'سبلمينال', Math.round(listenMinutes(LISTEN.sub, days7)) + ' د الأسبوع'],
      ['supra', '🗣', 'سوبراليمينال', Math.round(listenMinutes(LISTEN.supra, days7)) + ' د الأسبوع'],
      ['angel', '✧', 'أرقام ملائكية', String(S.angelLog.length) + ' مرة'],
      ['habits', '\u273f', '\u0639\u0627\u062f\u0627\u062a', '\u0633\u0644\u0633\u0644\u0629 \u0648\u062a\u0631\u0627\u0643\u0631'],
      ['sleep', '\u263e', '\u0646\u0648\u0645', '\u0633\u0627\u0639\u0627\u062a \u0648\u0637\u0627\u0642\u0629'],
      ['theme', '\u25d0', '\u062a\u062e\u0635\u064a\u0635', '\u0623\u0644\u0648\u0627\u0646 \u0648\u062a\u062b\u0628\u064a\u062a'],
      ['log', '☰', 'السجل', ''],
      ['wish', '☆', 'أمنيات', '']
    ].forEach(function (q) {
      var b = el('button', { class: 'lh-quick-btn', type: 'button', onclick: function () { go(q[0]); } });
      add(b, el('span', { class: 'lh-quick-glyph', text: q[1] }));
      add(b, el('span', { class: 'lh-quick-name', text: q[2] }));
      if (q[3]) add(b, el('span', { class: 'lh-quick-meta', text: q[3] }));
      add(qgrid, b);
    });
    add(ql, qgrid);
    put('quick', withArt(ql, '\u25d0', '', 'lh-art-thin'));

    if (S.meta.request) {
      var q = el('p', { class: 'lh-request-line' });
      add(q, el('span', { class: 'lh-request-tag', text: 'طلبي' }));
      add(q, S.meta.request);
      add(wrap, q);
    }

    /* ---- month ---- */
    var mc = el('section', { class: 'lh-card' });
    add(mc, el('span', { class: 'lh-eyebrow', text: 'الشهر' }));
    add(mc, el('h3', { class: 'lh-card-title', text: AR_MONTHS[parseKey(t).getMonth()] + ' — نظرة سريعة' }));
    var logged = countDays(mDays, function (k) { return dayPctOf(k) > 0; });
    var avgM = mDays.length ? Math.round(sum(mDays.map(dayPctOf)) / mDays.length) : 0;
    var bm = bestDay(mDays, dayPctOf);
    add(mc, statRow(
      stat('أيام مسجلة', logged + '/' + mDays.length),
      stat('المتوسط', avgM + '%'),
      stat('أحسن يوم', bm ? shortDate(bm.k) : '—'),
      stat('نجوم الشهر', String(sum(mDays.map(function (k) { return daySafe(k).stars; }))))));
    add(mc, strip(mDays, function (k) { var v = dayPctOf(k); return v === 0 ? '' : v < 50 ? 'mid' : 'on'; }));
    var lg0 = el('div', { class: 'lh-legend' });
    add(lg0, el('i', { style: 'background:var(--lemon-2);border:1px solid var(--line-2)' }), el('span', { text: 'مفيش' }));
    add(lg0, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'نص' }));
    add(lg0, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'كامل' }));
    add(mc, lg0);
    add(mc, el('p', { class: 'lh-card-hint', text: 'أطول سلسلة أيام: ' + seqDays(function (k) { return dayPctOf(k) > 0; }) + ' يوم.' }));
    put('month', withArt(mc, '\u263e', '', 'lh-art-thin'));

    /* ---- goals ---- */
    var gc = el('section', { class: 'lh-card' });
    add(gc, el('span', { class: 'lh-eyebrow', text: 'أهدافي' }));
    add(gc, el('h3', { class: 'lh-card-title', text: 'فاضل إيه النهاردة' }));
    add(gc, el('p', { class: 'lh-card-hint', text: 'أرقام النهاردة مقابل هدفك في كل حاجة.' }));
    [
      ['مية', dayNum(t, 'water'), num(S.settings.waterGoal) || 8, 'كوب'],
      ['نوم', dayNum(t, 'sleep'), num(S.settings.sleepGoal) || 8, 'ساعة'],
      ['قرآن', dayNum(t, 'quran'), num(S.settings.quranDay) || 4, 'صفحة'],
      ['كلمات', dayNum(t, 'words'), num(S.settings.wordDay) || 500, 'كلمة'],
      ['خطوات', dayNum(t, 'stepsN'), num(S.settings.stepsGoal) || 6000, 'خطوة'],
      ['تسبيح', dayNum(t, 'tasbeeh'), num(S.settings.tasbeehGoal) || 100, 'تسبيحة'],
      ['مذاكرة', dayNum(t, 'study'), round1(num(S.settings.studyGoal) / 7), 'ساعة']
    ].forEach(function (g) { add(gc, goalLine(g[0], g[1], g[2], g[3])); });
    put('goals', withArt(gc, '\u274b', '', 'lh-art-thin'));

    /* ---- coming up ---- */
    var items = [];
    S.exams.forEach(function (e) {
      var dd = Math.round((parseKey(e.date) - parseKey(t)) / 86400000);
      if (dd >= 0) items.push({ d: e.date, t: 'امتحان ' + (e.title || '') + ' — ' + (e.subject || ''), w: dd === 0 ? 'النهاردة' : 'باقي ' + dd + ' يوم' });
    });
    S.assignments.forEach(function (a) {
      if (a.done || !a.due) return;
      var dd = Math.round((parseKey(a.due) - parseKey(t)) / 86400000);
      items.push({ d: a.due, t: 'تسليم ' + a.title + (a.subject ? ' — ' + a.subject : ''), w: dd < 0 ? 'فات' : dd === 0 ? 'النهاردة' : 'باقي ' + dd + ' يوم' });
    });
    S.subs.forEach(function (s) {
      var day = num(s.day) || 1;
      var d2 = parseKey(t);
      var next = new Date(d2.getFullYear(), d2.getMonth(), day);
      if (next < d2) next = new Date(d2.getFullYear(), d2.getMonth() + 1, day);
      items.push({ d: keyOf(next), t: 'اشتراك ' + s.name, w: money(s.amount) + ' جنيه' });
    });
    S.wishlist.slice(0, 3).forEach(function (w) {
      if (num(w.saved) >= num(w.price) && num(w.price) > 0) return;
      items.push({ d: '9999-12-31', t: 'بتحوشي لـ ' + w.text, w: pct(num(w.saved), num(w.price)) + '%' });
    });
    if (S.cycle.last) {
      var sinceC = Math.round((parseKey(t) - parseKey(S.cycle.last)) / 86400000);
      var lenC = num(S.cycle.len) || 28;
      var nextC = addDays(S.cycle.last, lenC * (Math.floor(sinceC / lenC) + 1));
      items.push({ d: nextC, t: 'الدورة الجاية', w: shortDate(nextC) });
    }
    items.sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : 0; });
    if (items.length) {
      var upc = el('section', { class: 'lh-card' });
      add(upc, el('span', { class: 'lh-eyebrow', text: 'قريب' }));
      add(upc, el('h3', { class: 'lh-card-title', text: 'حاجات مستنية' }));
      var ul0 = el('ul', { class: 'lh-list' });
      items.slice(0, 6).forEach(function (it) {
        var li = el('li', { class: 'lh-item' });
        var m = el('div', { class: 'lh-item-main' });
        add(m, el('span', { text: it.t }));
        add(li, m);
        add(li, el('span', { class: 'lh-item-side', text: it.w }));
        add(ul0, li);
      });
      add(upc, ul0);
      put('up', withArt(upc, '\u2727', '', 'lh-art-thin'));
    }

    /* her order, her hidden cards */
    var byId = {};
    cards.forEach(function (c) { byId[c.id] = c; });
    var hidden = S.settings.homeHidden || [];
    homeOrder(cards.map(function (c) { return c.id; })).forEach(function (id) {
      if (hidden.indexOf(id) >= 0 || !byId[id]) return;
      add(wrap, homeCardShell(byId[id]));
    });
    if (hidden.length) {
      var hc = el('section', { class: 'lh-card lh-card-tight' });
      add(hc, el('h3', { class: 'lh-card-title', text: 'كروت مخفية' }));
      add(hc, el('p', { class: 'lh-card-hint', text: 'تقدري ترجّعي أي كارت، أو ترجّعي الترتيب الأصلي كله.' }));
      var rs = el('div', { class: 'lh-restore' });
      hidden.forEach(function (id) {
        if (!byId[id]) return;
        add(rs, el('button', { class: 'lh-restore-btn', type: 'button', onclick: function () { showHomeCard(id); } }, '\u0631\u062c\u0651\u0639\u064a ' + (CARD_NAMES[id] || id)));
      });
      add(rs, el('button', { class: 'lh-restore-btn', type: 'button', onclick: function () { resetHome(); } }, '\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0623\u0635\u0644\u064a'));
      add(hc, rs);
      add(wrap, hc);
    } else {
      add(wrap, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: '\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0643\u0631\u0648\u062a: \u062f\u0648\u0633\u064a \u22ef \u062a\u062d\u062a \u0623\u064a \u0643\u0627\u0631\u062a \u0639\u0634\u0627\u0646 \u062a\u0637\u0644\u0639\u064a\u0647 \u0641\u0648\u0642 \u0623\u0648 \u062a\u062e\u0641\u064a\u0647.' }));
    }

    add(wrap, el('h2', { class: 'lh-section-title', text: 'تسجيل النهاردة' }));
    add(wrap, el('p', { class: 'lh-section-line', text: 'دوسي على اللي عملتيه. مش لازم كل حاجة كل يوم.' }));

    var grid = el('div', { class: 'lh-grid' });
    AREAS.forEach(function (a) {
      var c = el('section', { class: 'lh-card lh-area-card' });
      var hd = el('div', { class: 'lh-area-head' });
      add(hd, areaIcon(a.key));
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
      var wk = el('div', { class: 'lh-strip' });
      days7.forEach(function (k) {
        var ap = areaPctOf(k, a);
        add(wk, el('i', { class: ap === 0 ? '' : ap < 50 ? 'mid' : 'on', title: shortDate(k) + ' — ' + ap + '%' }));
      });
      add(c, wk);
      add(c, el('p', { class: 'lh-card-hint', style: 'margin-top:6px', text: 'الأسبوع: ' + Math.round(sum(days7.map(function (k) { return areaPctOf(k, a); })) / 7) + '% · ' + areaExtraLine(a, t) }));
      add(grid, c);
    });
    add(wrap, grid);

    var nc = el('section', { class: 'lh-card' });
    add(nc, el('h3', { class: 'lh-card-title', text: 'ملاحظة النهاردة' }));
    var nb = el('div', { class: 'lh-note' });
    var inp = el('input', { type: 'text', placeholder: 'أي حاجة عايزة تفتكريها عن النهاردة', value: daySafe(t).note || '' });
    inp.addEventListener('input', function () { day(t).note = inp.value; save(); });
    add(nb, inp);
    add(nc, nb);
    put('note', withArt(nc, '\u270e', '', 'lh-art-thin'));
    return wrap;
  }

  function areaExtraLine(a, t) {
    var k = a.key;
    if (k === 'man') return 'تكرارات: ' + dayNum(t, 'reps');
    if (k === 'acad') return 'ساعات: ' + round1(dayNum(t, 'study'));
    if (k === 'body') return 'مية: ' + round1(dayNum(t, 'water')) + ' · نوم: ' + round1(dayNum(t, 'sleep'));
    if (k === 'skin') { var cm = { clear: 'صافية', acne: 'بثور', dry: 'جفاف', red: 'احمرار', oily: 'دهنية' }; return 'الحالة: ' + (cm[(xOf(t).skin || {}).cond] || '—'); }
    if (k === 'hair') return 'التساقط: ' + ({ low: 'قليل', mid: 'متوسط', high: 'كتير' }[(xOf(t).hair || {}).fall] || '—');
    if (k === 'soul') return 'قرآن: ' + round1(dayNum(t, 'quran')) + ' صفحة';
    if (k === 'money') return 'صرفت: ' + money(dayNum(t, 'spent'));
    return 'كلمات: ' + Math.round(dayNum(t, 'words'));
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
    var vh = el('div', { class: 'lh-view-head-ico' });
    add(vh, areaIcon(a.key, 'lg'));
    add(vh, el('span', { class: 'lh-eyebrow', text: a.name }));
    add(left, vh);
    add(left, el('h2', { class: 'lh-view-title', text: 'النهاردة في ' + a.name }));
    add(left, el('p', { class: 'lh-view-line', text: a.line }));
    add(hd, left);
    var done = areaDone(t, a), total = checkList(a).length;
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: areaPctOf(t, a) + '%' }));
    add(sc, el('span', { class: 'lh-view-done', text: done + ' من ' + total }));
    add(hd, sc);
    add(wrap, hd);
    if (a.key === 'man') add(wrap, manInnerCard());
    if (a.key === 'man') add(wrap, affTracker());
    if (a.key === 'acad') add(wrap, studyTracker());
    if (a.key === 'hair') add(wrap, hairProfileCard());
    if (a.key === 'soul') {
      var mi0 = moonInfo(today()), nx0 = moonNext(today());
      var mEnt = el('section', { class: 'lh-card' });
      withArt(mEnt, '\u263e', '', 'lh-art-thin');
      add(mEnt, el('span', { class: 'lh-eyebrow', text: 'القمر' }));
      add(mEnt, el('h3', { class: 'lh-card-title', text: 'دورة القمر' }));
      add(mEnt, el('p', { class: 'lh-card-hint', text: 'النهاردة ' + mi0.glyph + ' ' + mi0.name + ' · نوره ' + mi0.illum + '% · قمر جديد بعد ' + nx0.newIn + ' يوم.' }));
      add(mEnt, el('button', { class: 'lh-daily-btn', type: 'button', onclick: function () { go('moon'); } }, 'افتحي دورة القمر \u2190'));
      add(wrap, mEnt);
    }
    if (a.key === 'body') {
      var pEnt = el('section', { class: 'lh-card' });
      withArt(pEnt, '\u263e', '', 'lh-art-thin');
      add(pEnt, el('span', { class: 'lh-eyebrow', text: 'الدورة' }));
      add(pEnt, el('h3', { class: 'lh-card-title', text: 'سجل الدورة بالتفصيل' }));
      var ps0 = periodStats();
      add(pEnt, el('p', { class: 'lh-card-hint', text: ps0.last ? 'آخر دورة ' + shortDate(ps0.last) + ' · المتوسط ' + ps0.avg + ' يوم · الجاية ' + shortDate(ps0.next) : 'كل يوم بيتسجل لوحده: النزول، اللون، التقلصات، الأعراض، المنتجات، والنوم.' }));
      add(pEnt, el('button', { class: 'lh-daily-btn', type: 'button', onclick: function () { go('period'); } }, 'افتحي سجل الدورة \u2190'));
      add(wrap, pEnt);
      var mEnt = el('section', { class: 'lh-card' });
      withArt(mEnt, '\u2695', '', 'lh-art-thin');
      add(mEnt, el('span', { class: 'lh-eyebrow', text: 'صحة' }));
      add(mEnt, el('h3', { class: 'lh-card-title', text: 'سجلي الطبي' }));
      add(mEnt, el('p', { class: 'lh-card-hint', text: 'فصيلة الدم، الحساسية، الأدوية، التحاليل، الدكاترة والمواعيد. محفوظ على المتصفح ده بس.' }));
      add(mEnt, el('button', { class: 'lh-daily-btn', type: 'button', onclick: function () { go('med'); } }, '\u0627\u0641\u062a\u062d\u064a \u0627\u0644\u0633\u062c\u0644 \u0627\u0644\u0637\u0628\u064a \u2190'));
      add(wrap, mEnt);
      var sEnt = el('section', { class: 'lh-card' });
      withArt(sEnt, '\u263e', '', 'lh-art-thin');
      add(sEnt, el('span', { class: 'lh-eyebrow', text: '\u0646\u0648\u0645' }));
      add(sEnt, el('h3', { class: 'lh-card-title', text: '\u0627\u0644\u0646\u0648\u0645 \u0648\u0627\u0644\u0637\u0627\u0642\u0629' }));
      var s7 = avgOf(lastNDays(7), sleepHrs);
      add(sEnt, el('p', { class: 'lh-card-hint', text: s7 ? '\u0645\u062a\u0648\u0633\u0637 \u0622\u062e\u0631 7 \u0644\u064a\u0627\u0644\u064a ' + s7 + ' \u0633\u0627\u0639\u0629 \u00b7 \u0627\u0644\u0647\u062f\u0641 ' + num(S.settings.sleepGoal) + ' \u0633\u0627\u0639\u0629.' : '\u0648\u0642\u062a \u0627\u0644\u0646\u0648\u0645 \u0648\u0627\u0644\u0635\u062d\u0648\u0629 \u0648\u0627\u0644\u062c\u0648\u062f\u0629 \u0648\u0627\u0644\u0637\u0627\u0642\u0629 \u0643\u0644 \u0644\u064a\u0644\u0629\u060c \u0648\u0645\u0646\u0647\u0645 \u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u0623\u0633\u0628\u0648\u0639.' }));
      add(sEnt, el('button', { class: 'lh-daily-btn', type: 'button', onclick: function () { go('sleep'); } }, '\u0627\u0641\u062a\u062d\u064a \u0627\u0644\u0646\u0648\u0645 \u2190'));
      add(wrap, sEnt);
    }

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

    add(wrap, weekCard(a, t));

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

  var CURL_TYPES = ['3a', '3b', '3b-3c', '3c', '4a'];
  var POROSITY = [['low', 'منخفضة'], ['mid', 'متوسطة'], ['high', 'عالية']];
  function daysSinceKey(k) {
    if (!S.settings[k]) return null;
    return Math.round((parseKey(today()) - parseKey(S.settings[k])) / 86400000);
  }
  function hairProfileCard() {
    var st = S.settings;
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: 'شعري' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'نوع شعري وروتيني' }));
    add(c, el('p', { class: 'lh-card-hint', text: 'كيرل 3b-3c ومسامية منخفضة، والنوع والمسامية محفوظين هنا وتقدري تغيريهم في أي وقت. الباقي مواعيد بتتسجل، عشان تشوفي الفاصل بين كل حاجة.' }));
    var box = el('div', { class: 'lh-note' });
    add(box, el('span', { class: 'lh-field-label', text: 'نوع الكيرل' }));
    var sel = el('select', { class: 'lh-add-num' });
    CURL_TYPES.forEach(function (x) { add(sel, el('option', { value: x }, x)); });
    sel.value = st.hairCurl || '3b-3c';
    sel.addEventListener('change', function () { st.hairCurl = sel.value; save(); draw(); });
    add(box, sel);
    add(box, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'المسامية' }));
    var sel2 = el('select', { class: 'lh-add-num' });
    POROSITY.forEach(function (x) { add(sel2, el('option', { value: x[0] }, x[1])); });
    sel2.value = st.hairPorosity || 'low';
    sel2.addEventListener('change', function () { st.hairPorosity = sel2.value; save(); draw(); });
    add(box, sel2);
    add(box, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'كل قد إيه ترميم؟ (بالأسابيع)' }));
    var wk = el('input', { type: 'number', class: 'lh-add-num', inputmode: 'decimal', value: String(st.hairTrimWeeks || 10) });
    wk.addEventListener('change', function () { st.hairTrimWeeks = num(wk.value) || 10; save(); draw(); });
    add(box, wk);
    add(c, box);

    var dates = [
      ['hairWash', 'آخر واش داي', 'wash'],
      ['hairClarify', 'آخر كلاريفاي', 'clarify'],
      ['hairDeep', 'آخر ديب كونديشنر', 'deep'],
      ['hairProtein', 'آخر مرة بروتين', 'protein'],
      ['hairTrim', 'آخر ترميم', 'trim']
    ];
    var list = el('div', { class: 'lh-rows' });
    dates.forEach(function (d) {
      var row = el('div', { class: 'lh-row' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: d[1] }));
      var since = daysSinceKey(d[0]);
      add(m, el('span', { class: 'lh-item-meta', text: since == null ? 'لسه مسجلتيهوش' : since === 0 ? 'النهاردة' : 'قبل ' + since + ' يوم' }));
      add(row, m);
      var inp = el('input', { type: 'date', class: 'lh-add-date', value: S.settings[d[0]] || '' });
      inp.addEventListener('change', function () { S.settings[d[0]] = inp.value; save(); draw(); });
      add(row, inp);
      add(list, row);
    });
    add(c, list);

    var trimSince = daysSinceKey('hairTrim');
    var weeks = num(st.hairTrimWeeks) || 10;
    var trimLine = 'حددي تاريخ آخر ترميم عشان أحسبلك الموعد الجاي.';
    if (trimSince != null) {
      var left = weeks * 7 - trimSince;
      trimLine = left > 0 ? 'باقي ' + left + ' يوم على موعد الترميم (' + weeks + ' أسابيع).' : 'فات ' + Math.abs(left) + ' يوم على موعد الترميم اللي حددتيه.';
    }
    /* cadence: one wash a week, clarify every 2-4 weeks, deep on its own clock */
    var weekWashes = lastNDays(7).filter(function (k) { return isOn(k, 'hair', 'sulfate') || isOn(k, 'hair', 'wash'); }).length;
    var weekRefresh = lastNDays(7).filter(function (k) { return isOn(k, 'hair', 'cowash'); }).length;
    var target = num(st.hairWashPerWeek) || 1;
    add(c, goalInput('غسلات في الأسبوع', target, function (v) { st.hairWashPerWeek = v || 1; }, 'غسلة', 1));
    add(c, goalInput('كلاريفاي كل كام أسبوع (٢-٤)', num(st.hairClarifyWeeks) || 3, function (v) { st.hairClarifyWeeks = v || 3; }, 'أسبوع', 1));
    add(c, goalInput('ديب كونديشنر كل كام أسبوع', num(st.hairDeepWeeks) || 2, function (v) { st.hairDeepWeeks = v || 2; }, 'أسبوع', 1));

    function dueLine(key, weeks, label) {
      var since = daysSinceKey(key);
      if (since == null) return label + ': حددي تاريخ آخر مرة.';
      var left = weeks * 7 - since;
      return left > 0 ? label + ': باقي ' + left + ' يوم.' : label + ': فات ' + Math.abs(left) + ' يوم.';
    }
    add(c, statRow(
      stat('واش الأسبوع', weekWashes + '/' + target),
      stat('كو-واش/ريفريش', String(weekRefresh)),
      stat('كلاريفاي', daysSinceKey('hairClarify') == null ? '—' : daysSinceKey('hairClarify') + ' يوم'),
      stat('ديب', daysSinceKey('hairDeep') == null ? '—' : daysSinceKey('hairDeep') + ' يوم')));
    add(c, el('p', { class: 'lh-card-hint', text: dueLine('hairClarify', num(st.hairClarifyWeeks) || 3, 'الكلاريفاي الجاي') + ' ' + dueLine('hairDeep', num(st.hairDeepWeeks) || 2, 'الديب الجاي') }));
    add(c, el('p', { class: 'lh-card-hint', style: 'margin-top:10px', text: trimLine }));
    var deepSince = daysSinceKey('hairDeep'), protSince = daysSinceKey('hairProtein');
    add(c, statRow(
      stat('واش داي', daysSinceKey('hairWash') == null ? '—' : daysSinceKey('hairWash') + ' يوم'),
      stat('ديب', deepSince == null ? '—' : deepSince + ' يوم'),
      stat('بروتين', protSince == null ? '—' : protSince + ' يوم'),
      stat('ترميم', trimSince == null ? '—' : trimSince + ' يوم')));
    return c;
  }

  function weekCard(a, t) {
    var days = lastNDays(7);
    var vals = days.map(function (k) { return areaPctOf(k, a); });
    var avg = Math.round(sum(vals) / 7);
    var b = bestDay(days, function (k) { return areaPctOf(k, a); });
    var c = el('section', { class: 'lh-card' });
    add(c, el('h3', { class: 'lh-card-title', text: 'أسبوعك في ' + a.name }));
    add(c, statRow(
      stat('المتوسط', avg + '%'),
      stat('أيام فيها حاجة', countDays(days, function (k) { return areaPctOf(k, a) > 0; }) + '/7'),
      stat('أحسن يوم', b ? shortDate(b.k) : '—'),
      stat('أيام ورا بعض', String(seqDays(function (k) { return areaPctOf(k, a) > 0; })))));
    add(c, miniBars(vals, weekdayCap(days), 100));
    return c;
  }

  function dayExtras(a, t) {
    var k = a.key;
    if (k === 'man') {
      var box = el('div', { class: 'lh-note' });
      add(box, el('span', { class: 'lh-field-label', text: 'طريقة النهاردة' }));
      add(box, segX(t, 'man', 'method', [['369', '٣٦٩'], ['555', '٥٥×٥'], ['script', 'سكريبتنج'], ['visual', 'تخيل'], ['none', 'مفيش']]));
      var chips = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(chips, toggleX(t, 'man', 'loud', 'قلتها بصوت عالي'));
      add(chips, toggleX(t, 'man', 'write3', 'كتبتها ٣ مرات'));
      add(chips, toggleX(t, 'man', 'listen', 'سمعتها'));
      add(box, chips);
      return box;
    }
    if (k === 'body') {
      var b = el('div', { class: 'lh-note' });
      add(b, el('span', { class: 'lh-field-label', text: 'إضافات النهاردة' }));
      var chips2 = el('div', { class: 'lh-pills' });
      add(chips2, toggleX(t, 'body', 'stretch', 'تمدد ٥ دقايق'));
      add(chips2, toggleX(t, 'body', 'sun', 'شمس شوية'));
      add(chips2, toggleX(t, 'body', 'nosugar', 'من غير سكر زيادة'));
      add(chips2, toggleX(t, 'body', 'early', 'نمتي بدري'));
      add(chips2, toggleX(t, 'body', 'outside', 'أكل برا'));
      add(b, chips2);
      return b;
    }
    if (k === 'skin') {
      var s = el('div', { class: 'lh-note' });
      add(s, el('span', { class: 'lh-field-label', text: 'حالة البشرة النهاردة' }));
      add(s, segX(t, 'skin', 'cond', [['clear', 'صافية'], ['acne', 'بثور'], ['dry', 'جفاف'], ['red', 'احمرار'], ['oily', 'دهنية']]));
      add(s, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'المشاكل' }));
      add(s, chipsX(t, 'skin', 'issues', [['acne', 'بثور'], ['dry', 'جفاف'], ['red', 'احمرار'], ['pores', 'مسام'], ['spots', 'تصبغات'], ['itch', 'حكة']]));
      add(s, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'إضافات النهاردة' }));
      var ch2 = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(ch2, toggleX(t, 'skin', 'mask', 'ماسك'));
      add(ch2, toggleX(t, 'skin', 'exf', 'تقشير'));
      add(ch2, toggleX(t, 'skin', 'patch', 'بلاستر'));
      add(ch2, toggleX(t, 'skin', 'makeup', 'مكياج'));
      add(s, ch2);
      return s;
    }
    if (k === 'hair') {
      var h = el('div', { class: 'lh-note' });
      add(h, el('span', { class: 'lh-field-label', text: 'التساقط النهاردة' }));
      add(h, segX(t, 'hair', 'fall', [['low', 'قليل'], ['mid', 'متوسط'], ['high', 'كتير']]));
      add(h, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'الفروة' }));
      add(h, chipsX(t, 'hair', 'scalpState', [['dand', 'قشرة'], ['itch', 'حكة'], ['oily', 'دهنية'], ['dry', 'جافة']]));
      add(h, el('span', { class: 'lh-field-label', style: 'margin-top:10px', text: 'إضافات النهاردة' }));
      var ch3 = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(ch3, toggleX(t, 'hair', 'wash', 'غسلة شعر (واش داي)'));
      add(ch3, toggleX(t, 'hair', 'cowash2', 'كو-واش'));
      add(ch3, toggleX(t, 'hair', 'deep', 'ديب كونديشنر'));
      add(ch3, toggleX(t, 'hair', 'protein2', 'بروتين'));
      add(ch3, toggleX(t, 'hair', 'butter', 'زبدة تقيلة'));
      add(ch3, toggleX(t, 'hair', 'protect', 'حماية من الشمس'));
      add(ch3, toggleX(t, 'hair', 'heat', 'استخدمت حرارة'));
      add(ch3, toggleX(t, 'hair', 'diffuse2', 'دفيوزر'));
      add(h, ch3);
      return h;
    }
    if (k === 'soul') {
      var so = el('div', { class: 'lh-note' });
      var ch4 = el('div', { class: 'lh-pills' });
      add(ch4, toggleX(t, 'soul', 'fast', 'صيام النهاردة'));
      add(ch4, toggleX(t, 'soul', 'tahajjud', 'تهجد'));
      add(ch4, toggleX(t, 'soul', 'sadaqa', 'صدقة'));
      add(ch4, toggleX(t, 'soul', 'quranBed', 'قرآن قبل النوم'));
      add(ch4, toggleX(t, 'soul', 'azkarBed', 'أذكار النوم'));
      add(so, ch4);
      return so;
    }
    if (k === 'acad') {
      var ac = el('div', { class: 'lh-note' });
      add(ac, el('span', { class: 'lh-field-label', text: 'زوّدي نص ساعة لمادة' }));
      var subj = el('div', { class: 'lh-pills' });
      S.subjects.forEach(function (s2) {
        add(subj, el('button', {
          class: 'lh-pill', type: 'button',
          onclick: function () { logStudy(s2.id, 0.5); }
        }, '+ ' + s2.name));
      });
      add(ac, subj);
      var ch5 = el('div', { class: 'lh-pills', style: 'margin-top:9px' });
      add(ch5, toggleX(t, 'acad', 'revised', 'راجعت امبارح'));
      add(ch5, toggleX(t, 'acad', 'hard', 'حاجة صعبة عديتها'));
      add(ac, ch5);
      return ac;
    }
    if (k === 'money') {
      var mo = el('div', { class: 'lh-note' });
      add(mo, el('span', { class: 'lh-field-label', text: 'إزاي دفعت النهاردة' }));
      var ch6 = el('div', { class: 'lh-pills' });
      add(ch6, toggleX(t, 'money', 'cash', 'كاش'));
      add(ch6, toggleX(t, 'money', 'online', 'أونلاين'));
      add(ch6, toggleX(t, 'money', 'install', 'تقسيط'));
      add(ch6, toggleX(t, 'money', 'nospend', 'يوم من غير صرف'));
      add(mo, ch6);
      return mo;
    }
    if (k === 'write') {
      var wr = el('div', { class: 'lh-note' });
      add(wr, el('span', { class: 'lh-field-label', text: 'إضافات النهاردة' }));
      var ch7 = el('div', { class: 'lh-pills' });
      add(ch7, toggleX(t, 'write', 'edit', 'عدلت مسودة'));
      add(ch7, toggleX(t, 'write', 'outline', 'رسمت خطة'));
      add(ch7, toggleX(t, 'write', 'publish', 'نشرت حاجة'));
      add(ch7, toggleX(t, 'write', 'readBed', 'قرأت قبل النوم'));
      add(wr, ch7);
      return wr;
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
    S.studyLog.unshift({ id: uid(), date: t, subject: s.name, hours: hours });
    if (S.studyLog.length > 400) S.studyLog.length = 400;
    save(); draw();
  }

  function historyCard(a) {
    var t = today();
    var days30 = lastNDays(30), days14 = lastNDays(14);
    var c = el('section', { class: 'lh-card' });
    add(c, el('h3', { class: 'lh-card-title', text: 'آخر ٣٠ يوم' }));
    var b = bestDay(days30, function (k) { return areaPctOf(k, a); });
    add(c, statRow(
      stat('أيام فيها حاجة', countDays(days30, function (k) { return areaPctOf(k, a) > 0; }) + '/30'),
      stat('المتوسط', Math.round(sum(days30.map(function (k) { return areaPctOf(k, a); })) / 30) + '%'),
      stat('أحسن يوم', b ? shortDate(b.k) : '—'),
      stat('أيام كاملة', countDays(days30, function (k) { return areaPctOf(k, a) === 100; }))));
    var cells = el('div', { class: 'lh-strip' });
    days30.forEach(function (k) {
      var p = areaPctOf(k, a);
      var cls = p === 0 ? '' : p < 50 ? 'mid' : 'on';
      add(cells, el('i', { class: cls + (k === t ? ' today' : ''), title: shortDate(k) + ' — ' + p + '%' }));
    });
    add(c, cells);
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--lemon-2);border:1px solid var(--line-2)' }), el('span', { text: 'مفيش' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'نص' }));
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'كامل' }));
    add(c, lg);
    add(c, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'آخر ١٤ يوم' }));
    add(c, miniBars(days14.map(function (k) { return areaPctOf(k, a); }), weekdayCap(days14), 100));
    return c;
  }

  /* ============================ widgets ============================ */
  function byDateDesc(a, b) { return (b.date || '') < (a.date || '') ? -1 : (b.date || '') > (a.date || '') ? 1 : 0; }
  function byDateAsc(a, b) { return (a.date || '') < (b.date || '') ? -1 : (a.date || '') > (b.date || '') ? 1 : 0; }

  function trackRow(title, meta, value, max, onPlus, onDel) {
    var box = el('div', { class: 'lh-track' });
    var head = el('div', { class: 'lh-track-head' });
    var m = el('div', { class: 'lh-item-main' });
    add(m, el('b', { text: title }));
    if (meta) add(m, el('span', { class: 'lh-item-meta', text: meta }));
    add(head, m);
    if (onPlus) add(head, el('button', { class: 'lh-step', type: 'button', 'aria-label': 'زوّدي', onclick: onPlus }, '+'));
    if (onDel) add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: onDel }, '×'));
    add(box, head);
    if (max) add(box, progressBar(value, max));
    return box;
  }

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

  /* ---------------- body: yoga + workouts ---------------- */
  function yogaCard(t) {
    var days7 = lastNDays(7), days14 = lastNDays(14);
    var list = S.yoga.slice().sort(byDateDesc);
    var wk = list.filter(function (s) { return days7.indexOf(s.date) >= 0; });
    var goal = num(S.settings.yogaGoal) || 3;
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: 'يوجا' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'اليوجا' }));
    add(c, statRow(
      stat('النهاردة', String(list.filter(function (s) { return s.date === t; }).length)),
      stat('الأسبوع', wk.length + ' من ' + goal),
      stat('دقايق الأسبوع', String(sum(wk, function (s) { return s.mins; }))),
      stat('أيام ورا بعض', String(seqDays(function (k) { return S.yoga.some(function (s) { return s.date === k; }); })))));
    add(c, progressBar(wk.length, goal));
    add(c, goalInput('هدف الأسبوع', goal, function (v) { S.settings.yogaGoal = v || 3; }, 'جلسة'));
    add(c, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ١٤ يوم' }));
    add(c, strip(days14, function (k) { return S.yoga.some(function (s) { return s.date === k; }) ? 'on' : ''; }));
    var styles = {};
    list.forEach(function (s) { styles[s.style] = (styles[s.style] || 0) + 1; });
    var sk = Object.keys(styles);
    if (sk.length) add(c, kv(sk.map(function (k) { return [k, styles[k] + ' جلسة']; })));
    if (!list.length) add(c, emptyLine('لسه مفيش جلسات يوجا. أول واحدة تسجليها تحت.'));
    list.slice(0, EXPANDED.yoga ? 60 : 4).forEach(function (s) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: s.style }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(s.date) + ' · ' + s.mins + ' دقيقة' + (s.note ? ' · ' + s.note : '') }));
      add(li, m);
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.yoga.splice(S.yoga.indexOf(s), 1); save(); draw(); } }, '×'));
      add(c, li);
    });
    var mb = moreBtn('yoga', list.length, 4); if (mb) add(c, mb);
    add(c, addForm({
      fields: [
        { key: 'style', type: 'select', options: ['هاثا', 'فينياسا', 'ريستوراتيف', 'أشتانجا', 'يين', 'تنفس وتأمل', 'تاني'] },
        { key: 'mins', type: 'number', ph: 'دقايق' },
        { key: 'note', type: 'text', ph: 'ملاحظة' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        S.yoga.unshift({ id: uid(), date: v.date || t, style: v.style, mins: num(v.mins) || 20, note: v.note.trim() });
        save(); draw();
      },
      addLabel: 'سجلي'
    }));
    return c;
  }

  function workoutCard(t) {
    var days7 = lastNDays(7), days14 = lastNDays(14);
    var list = S.workouts.slice().sort(byDateDesc);
    var wk = list.filter(function (w) { return days7.indexOf(w.date) >= 0; });
    var goal = num(S.settings.workoutGoal) || 3;
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: 'تمارين' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'التمارين' }));
    add(c, statRow(
      stat('النهاردة', String(list.filter(function (w) { return w.date === t; }).length)),
      stat('الأسبوع', wk.length + ' من ' + goal),
      stat('دقايق الأسبوع', String(sum(wk, function (w) { return w.mins; }))),
      stat('أيام ورا بعض', String(seqDays(function (k) { return S.workouts.some(function (w) { return w.date === k; }); })))));
    add(c, progressBar(wk.length, goal));
    add(c, goalInput('هدف الأسبوع', goal, function (v) { S.settings.workoutGoal = v || 3; }, 'جلسة'));
    add(c, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ١٤ يوم' }));
    add(c, strip(days14, function (k) { return S.workouts.some(function (w) { return w.date === k; }) ? 'on' : ''; }));
    if (!list.length) add(c, emptyLine('لسه مفيش تمارين مسجلة.'));
    list.slice(0, EXPANDED.wo ? 60 : 4).forEach(function (w) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: w.type }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(w.date) + (w.sets ? ' · ' + w.sets + ' مجموعة' : '') + (w.mins ? ' · ' + w.mins + ' دقيقة' : '') + (w.note ? ' · ' + w.note : '') }));
      add(li, m);
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.workouts.splice(S.workouts.indexOf(w), 1); save(); draw(); } }, '×'));
      add(c, li);
    });
    var mb = moreBtn('wo', list.length, 4); if (mb) add(c, mb);
    add(c, addForm({
      fields: [
        { key: 'type', type: 'select', options: ['جيم', 'مشي', 'جري', 'بيت', 'سباحة', 'دراجة', 'تاني'] },
        { key: 'sets', type: 'number', ph: 'مجموعات' },
        { key: 'mins', type: 'number', ph: 'دقايق' },
        { key: 'note', type: 'text', ph: 'عملتي إيه بالظبط' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        S.workouts.unshift({ id: uid(), date: v.date || t, type: v.type, sets: num(v.sets), mins: num(v.mins) || 20, note: v.note.trim() });
        save(); draw();
      },
      addLabel: 'سجلي'
    }));
    return c;
  }

  function lastTimeCard(t) {
    var seen = {};
    var picks = [];
    S.workouts.slice().sort(byDateDesc).forEach(function (w) {
      if (seen[w.type]) return;
      seen[w.type] = 1; picks.push(w);
    });
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: 'آخر مرة' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'تعيدي إيه' }));
    add(c, el('p', { class: 'lh-card-hint', text: 'آخر جلسة من كل نوع، عشان تكرريها بسرعة.' }));
    if (!picks.length) add(c, emptyLine('لسه مفيش تمارين. أول واحدة تسجليها، هتظهر هنا.'));
    picks.slice(0, 5).forEach(function (w) {
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: w.type }));
      add(m, el('span', { class: 'lh-item-meta', text: (w.sets ? w.sets + ' مجموعة · ' : '') + (w.mins ? w.mins + ' دقيقة · ' : '') + shortDate(w.date) + (w.note ? ' · ' + w.note : '') }));
      add(head, m);
      add(head, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'كرريها',
        onclick: function () {
          S.workouts.unshift({ id: uid(), date: t, type: w.type, sets: num(w.sets), mins: num(w.mins), note: w.note });
          save(); draw();
        }
      }, '↻'));
      add(row, head);
      add(c, row);
    });
    return c;
  }

  /* ---------------- مانيفست ---------------- */
  function widgetsMan(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14), days30 = lastNDays(30);

    /* الطلب */
    var rc = el('section', { class: 'lh-card' });
    add(rc, el('span', { class: 'lh-eyebrow', text: 'الطلب' }));
    add(rc, el('h3', { class: 'lh-card-title', text: 'الطلب اللي بيتكرر' }));
    add(rc, el('p', { class: 'lh-card-hint', text: 'سطر واحد. لو نفس السطر بيرجعلك كل مرة، ده الطلب الحقيقي.' }));
    var inp = el('input', { class: 'lh-request-input', type: 'text', placeholder: 'اكتبي طلبك في سطر واحد', value: S.meta.request || '' });
    inp.addEventListener('input', function () { S.meta.request = inp.value; save(); });
    add(rc, inp);
    var since = el('div', { class: 'lh-goal' });
    add(since, el('span', { text: 'بقالي بطلبه من' }));
    var sd = el('input', { type: 'date', value: S.meta.since || '' });
    sd.addEventListener('change', function () { S.meta.since = sd.value; save(); draw(); });
    add(since, sd);
    add(rc, since);
    if (S.meta.since) {
      var dn = Math.max(0, Math.round((parseKey(t) - parseKey(S.meta.since)) / 86400000));
      add(rc, statRow(
        stat('اليوم', String(dn + 1)),
        stat('أيام كررت فيها', String(countDays(days30, function (k) { return dayNum(k, 'reps') > 0; }))),
        stat('تكرارات الشهر', String(sumDays(days30, 'reps')))));
      add(rc, progressBar(dn + 1, 100));
      add(rc, el('p', { class: 'lh-card-hint', text: '١٠٠ يوم من التكرار. إنتي في اليوم ' + (dn + 1) + '.' }));
    }
    add(rc, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:14px', text: 'الطلب له عنوان — اسم واحد' }));
    var whoInp = el('input', { class: 'lh-request-input', type: 'text', placeholder: 'مين اللي يقدر يديهولك؟ شخص، شركة، مكان', value: S.meta.who || '' });
    whoInp.addEventListener('input', function () { S.meta.who = whoInp.value; save(); });
    add(rc, whoInp);
    var sendInp = el('input', { class: 'lh-request-input', type: 'text', placeholder: 'هتبعتي له إيه؟ رسالة، بورتفوليو، عرض، مكالمة', value: S.meta.send || '' });
    sendInp.addEventListener('input', function () { S.meta.send = sendInp.value; save(); });
    add(rc, sendInp);
    if (S.meta.who) add(rc, el('p', { class: 'lh-month-line', text: 'العنوان: ' + S.meta.who + (S.meta.send ? ' — ' + S.meta.send : '') }));
    out.push(rc);

    /* الأفيرميشنات */
    var affGoal = num(S.settings.affGoal) || 3;
    var ac = el('section', { class: 'lh-card' });
    add(ac, el('span', { class: 'lh-eyebrow', text: 'أفيرميشناتي' }));
    add(ac, el('h3', { class: 'lh-card-title', text: 'التكرار' }));
    add(ac, el('p', { class: 'lh-card-hint', text: 'دوسي + كل ما تقوليها. الهدف ' + affGoal + ' في اليوم لكل واحدة.' }));
    var todayTotal = 0, allTotal = 0;
    S.affirmations.forEach(function (af) {
      todayTotal += num((af.reps || {})[t]);
      Object.keys(af.reps || {}).forEach(function (k) { allTotal += num(af.reps[k]); });
    });
    add(ac, statRow(
      stat('النهاردة', String(todayTotal)),
      stat('الأسبوع', String(S.affirmations.reduce(function (n, af) { return n + sum(days7.map(function (k) { return num((af.reps || {})[k]); })); }, 0))),
      stat('من الأول', String(allTotal))));
    add(ac, progressBar(todayTotal, affGoal * Math.max(1, S.affirmations.length)));
    if (!S.affirmations.length) add(ac, emptyLine('اكتبي أول أفيرميشن بجملة واحدة، حاضر.'));
    S.affirmations.slice(0, EXPANDED.aff ? 100 : 5).forEach(function (af) {
      var reps = num((af.reps || {})[t]);
      add(ac, trackRow(af.text, 'النهاردة ' + reps + ' · الأسبوع ' + sum(days7.map(function (k) { return num((af.reps || {})[k]); })), reps, affGoal,
        function () { af.reps = af.reps || {}; af.reps[t] = num(af.reps[t]) + 1; var n = nOf(t); n.reps = num(n.reps) + 1; save(); draw(); },
        function () { S.affirmations.splice(S.affirmations.indexOf(af), 1); save(); draw(); }));
    });
    var mb = moreBtn('aff', S.affirmations.length, 5); if (mb) add(ac, mb);
    add(ac, addForm({
      fields: [{ key: 'text', type: 'text', ph: 'أفيرميشن جديدة' }], addLabel: 'ضيفي', required: 'text',
      add: function (v) { S.affirmations.push({ id: uid(), text: v.text.trim(), reps: {} }); save(); draw(); }
    }));
    out.push(ac);

    /* لوحة الحلم */
    var vc = el('section', { class: 'lh-card' });
    add(vc, el('span', { class: 'lh-eyebrow', text: 'لوحة الحلم' }));
    add(vc, el('h3', { class: 'lh-card-title', text: 'اللي بتشوفيه لنفسك' }));
    add(vc, el('p', { class: 'lh-card-hint', text: 'حاجة واحدة في كل سطر، وبعدين دوسي شوفتها كل ما تتخيليها.' }));
    var cats = {};
    S.vision.forEach(function (v) { cats[v.cat || 'تاني'] = (cats[v.cat || 'تاني'] || 0) + 1; });
    var ck = Object.keys(cats);
    if (ck.length) add(vc, kv(ck.map(function (c) { return [c, cats[c]]; })));
    add(vc, statRow(
      stat('حاجات في اللوحة', String(S.vision.length)),
      stat('مرات التخيل', String(S.vision.reduce(function (n, v) { return n + Object.keys(v.seen || {}).length; }, 0)))));
    if (!S.vision.length) add(vc, emptyLine('ابدئي بحاجة واحدة نفسك فيها السنة دي.'));
    S.vision.slice(0, EXPANDED.vis ? 60 : 5).forEach(function (v) {
      var seen = num((v.seen || {})[t]);
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      if (v.photo) add(head, el('img', { class: 'lh-thumb', src: v.photo, alt: '' }));
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: v.text }));
      add(m, el('span', { class: 'lh-item-meta', text: (v.cat || 'تاني') + ' · شوفتها ' + Object.keys(v.seen || {}).length + ' مرة' }));
      add(head, m);
      add(head, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'شوفتها',
        onclick: function () { v.seen = v.seen || {}; v.seen[t] = num(v.seen[t]) + 1; save(); draw(); }
      }, '+'));
      add(head, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S.vision.splice(S.vision.indexOf(v), 1); save(); draw(); }
      }, '×'));
      add(row, head);
      add(row, progressBar(seen, 3));
      var tools = el('div', { class: 'lh-photo-row' });
      var lab = el('label', { class: 'lh-photo-btn' }, v.photo ? 'غيّري الصورة' : '+ صورة');
      var inp = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
      inp.addEventListener('change', function () {
        var f = inp.files && inp.files[0];
        if (!f) return;
        compressPhoto(f, function (data) {
          if (!data) { alert('مش عرفت أقرا الصورة دي. جربي صورة تانية.'); return; }
          if (data.length > photoRoom()) { alert('مساحة المتصفح قربت تخلص. امسحي صورة قديمة من اللوحة الأول.'); return; }
          v.photo = data; save(); draw();
        });
      });
      add(lab, inp);
      add(tools, lab);
      if (v.photo) add(tools, el('button', {
        class: 'lh-photo-btn', type: 'button',
        onclick: function () { delete v.photo; save(); draw(); }
      }, 'امسحيها'));
      add(row, tools);
      add(vc, row);
    });
    var mbv = moreBtn('vis', S.vision.length, 5); if (mbv) add(vc, mbv);
    add(vc, addForm({
      fields: [
        { key: 'text', type: 'text', ph: 'حاجة نفسك فيها' },
        { key: 'cat', type: 'select', options: ['بيت', 'شغل', 'جسم', 'سفر', 'فلوس', 'دراسة', 'شكل', 'تاني'] }
      ],
      required: 'text',
      add: function (v) { S.vision.unshift({ id: uid(), text: v.text.trim(), cat: v.cat, seen: {} }); save(); draw(); }
    }));
    out.push(vc);

    /* الامتنان */
    var gratToday = S.gratitude.filter(function (g) { return g.date === t; });
    var gratWeek = S.gratitude.filter(function (g) { return days7.indexOf(g.date) >= 0; });
    out.push(listWidget({
      id: 'grat', title: 'امتنان النهاردة', eyebrow: 'امتنان', hint: 'تلات حاجات شكرتي عليهم، صغيرين أو كبار.',
      items: S.gratitude.slice().sort(byDateDesc), limit: 6,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'شكرًا على…' }], required: 'text',
      add: function (v) { S.gratitude.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      summary: (function () {
        var w = el('div');
        add(w, statRow(stat('النهاردة', gratToday.length + '/3'), stat('الأسبوع', String(gratWeek.length)), stat('من الأول', String(S.gratitude.length))));
        add(w, progressBar(gratToday.length, 3));
        return w;
      })(),
      empty: 'لسه مفيش امتنان النهاردة.'
    }));

    /* العلامات */
    var signs = S.journal.filter(function (j) { return !j.area; });
    out.push(listWidget({
      id: 'signs', title: 'حاجات عدّت عليّ', eyebrow: 'علامات', hint: 'إشارات، جملة سمعتيها، حاجة شوفتيها وشدتك.',
      items: signs.slice().sort(byDateDesc), limit: 5, source: S.journal,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'حاجة شوفتيها أو حد قالها' }], required: 'text',
      add: function (v) { S.journal.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      summary: statRow(stat('هذا الأسبوع', String(countDays(days7, function (k) { return signs.some(function (s) { return s.date === k; }); }))), stat('من الأول', String(signs.length))),
      empty: 'مفيش حاجة لسه. أول حاجة تشوفيها اكتبيها هنا.'
    }));

    /* الأحلام */
    var dreamsM = S.dreams.filter(function (d) { return inMonth(d.date, mp); });
    out.push(listWidget({
      id: 'dreams', title: 'سجل الأحلام', eyebrow: 'أحلام', hint: 'كل حلم فاكرة، سطر واحد، وبيتسجل بتاريخه.',
      items: S.dreams.slice().sort(byDateDesc), limit: 5,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'حلمت بإيه؟' }], required: 'text',
      add: function (v) { S.dreams.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      summary: statRow(stat('الشهر', String(dreamsM.length)), stat('من الأول', String(S.dreams.length))),
      empty: 'لسه مفيش أحلام مسجلة.'
    }));

    /* السكريبتنج */
    out.push(listWidget({
      id: 'script', title: 'جلسات السكريبتنج', eyebrow: 'سكريبتنج', hint: 'كل مرة كتبتي فيها كأنها حصلت، سجلي الدقايق.',
      items: S.scriptLog.slice().sort(byDateDesc), limit: 4,
      summary: statRow(
        stat('دقايق الأسبوع', String(sum(S.scriptLog.filter(function (s) { return days7.indexOf(s.date) >= 0; }), function (s) { return s.mins; }))),
        stat('جلسات الأسبوع', String(S.scriptLog.filter(function (s) { return days7.indexOf(s.date) >= 0; }).length)),
        stat('النهاردة', String(round1(dayNum(t, 'scriptMin')) + ' د'))),
      render: function (it) { return [el('b', { text: (it.mins || 0) + ' دقيقة' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [{ key: 'mins', type: 'number', ph: 'دقايق' }, { key: 'note', type: 'text', ph: 'عن إيه؟' }, { key: 'date', type: 'date', def: t }],
      add: function (v) {
        if (!String(v.mins).trim()) return;
        S.scriptLog.unshift({ id: uid(), date: v.date || t, mins: num(v.mins), note: v.note.trim() });
        var n = nOf(t); n.scriptMin = round1(num(n.scriptMin) + num(v.mins));
        save(); draw();
      },
      empty: 'لسه مفيش جلسات سكريبتنج.'
    }));

    /* الطرق */
    var meth = el('section', { class: 'lh-card' });
    add(meth, el('span', { class: 'lh-eyebrow', text: 'الطرق' }));
    add(meth, el('h3', { class: 'lh-card-title', text: 'الطريقة والسلسلة' }));
    var withMethod = countDays(days30, function (k) { var m2 = xOf(k).man || {}; return m2.method && m2.method !== 'none'; });
    add(meth, statRow(
      stat('أيام فيها طريقة', withMethod + '/30'),
      stat('تكرارات الشهر', String(S.affirmations.reduce(function (n, af) { return n + sum(days30.map(function (k) { return num((af.reps || {})[k]); })); }, 0))),
      stat('سلسلة', String(seqDays(function (k) { var m2 = xOf(k).man || {}; return m2.method && m2.method !== 'none'; })))));
    var methodCount = { '369': 0, '555': 0, script: 0, visual: 0 };
    days30.forEach(function (k) { var m2 = (xOf(k).man || {}).method; if (m2 && methodCount[m2] != null) methodCount[m2]++; });
    add(meth, kv([['٣٦٩', methodCount['369'] + ' يوم'], ['٥٥×٥', methodCount['555'] + ' يوم'], ['سكريبتنج', methodCount.script + ' يوم'], ['تخيل', methodCount.visual + ' يوم']]));
    add(meth, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'تكرارات آخر ١٤ يوم' }));
    add(meth, miniBars(days14.map(function (k) { return dayNum(k, 'reps'); }), weekdayCap(days14)));
    out.push(meth);

    /* اللي اتحقق */
    out.push(listWidget({
      id: 'wins', title: 'طلبات اتحققت', eyebrow: 'اتحقق', hint: 'كل طلب وصلك، سجليه هنا عشان تشوفيه في يوم صعب.',
      items: S.wins.slice().sort(byDateDesc), limit: 4,
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'إيه اللي حصل؟' }], required: 'text',
      add: function (v) { S.wins.unshift({ id: uid(), date: t, text: v.text.trim() }); save(); draw(); },
      summary: statRow(stat('اتحقق', String(S.wins.length)), stat('الشهر', String(S.wins.filter(function (w) { return inMonth(w.date, mp); }).length))),
      empty: 'لسه مفيش حاجة مسجلة. أول حاجة تتحقق اكتبيها.'
    }));
    return out;
  }

  /* ---------------- أكاديمي ---------------- */
  function widgetsAcad(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14);

    /* المواد */
    var sc = el('section', { class: 'lh-card' });
    add(sc, el('span', { class: 'lh-eyebrow', text: 'موادي' }));
    add(sc, el('h3', { class: 'lh-card-title', text: 'ساعات كل مادة' }));
    add(sc, el('p', { class: 'lh-card-hint', text: 'دوسي + عشان تضيفي نص ساعة. حددي هدف أسبوعي لكل مادة.' }));
    var weekTotal = 0;
    S.subjects.forEach(function (s) {
      var wh = sum(days7.map(function (k) { return num((s.hours || {})[k]); }));
      var all = sum(Object.keys(s.hours || {}).map(function (k) { return num(s.hours[k]); }));
      var target = num(S.subjectTargets[s.id]) || 0;
      weekTotal += wh;
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: s.name }));
      add(m, el('span', { class: 'lh-item-meta', text: 'الأسبوع ' + round1(wh) + ' ساعة · من الأول ' + round1(all) + ' ساعة' }));
      add(head, m);
      add(head, el('button', { class: 'lh-step', type: 'button', onclick: function () { logStudy(s.id, 0.5); } }, '+'));
      add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: function () { S.subjects.splice(S.subjects.indexOf(s), 1); save(); draw(); } }, '×'));
      add(row, head);
      var tRow = el('div', { class: 'lh-goal' });
      add(tRow, el('span', { text: 'الهدف الأسبوعي' }));
      var tin = el('input', { type: 'number', value: target || '', placeholder: '0' });
      tin.addEventListener('change', function () { S.subjectTargets[s.id] = num(tin.value); save(); draw(); });
      add(tRow, tin);
      add(tRow, el('span', { text: 'ساعة' }));
      add(row, tRow);
      if (target) add(row, progressBar(wh, target));
      add(sc, row);
    });
    add(sc, goalInput('هدف الأسبوع كله', S.settings.studyGoal, function (v) { S.settings.studyGoal = v || 10; }, 'ساعة'));
    add(sc, progressBar(weekTotal, num(S.settings.studyGoal)));
    add(sc, el('p', { class: 'lh-card-hint', text: 'عملتي ' + round1(weekTotal) + ' من ' + S.settings.studyGoal + ' ساعة الأسبوع ده.' }));
    add(sc, addForm({
      fields: [{ key: 'name', type: 'text', ph: 'مادة جديدة' }], required: 'name',
      add: function (v) { S.subjects.push({ id: uid(), name: v.name.trim(), hours: {} }); save(); draw(); }
    }));
    out.push(sc);

    /* خطة الأسبوع */
    var plan = el('section', { class: 'lh-card' });
    add(plan, el('span', { class: 'lh-eyebrow', text: 'الأسبوع' }));
    add(plan, el('h3', { class: 'lh-card-title', text: 'ساعات المذاكرة' }));
    var hours7 = days7.map(function (k) { return dayNum(k, 'study'); });
    add(plan, statRow(
      stat('النهاردة', round1(hours7[6]) + ' س'),
      stat('الأسبوع', round1(sum(hours7)) + ' س'),
      stat('متوسط اليوم', round1(sum(hours7) / 7) + ' س'),
      stat('أيام ذاكرتي', countDays(days7, function (k) { return dayNum(k, 'study') > 0; }) + '/7')));
    add(plan, miniBars(hours7, weekdayCap(days7), Math.max(4, num(S.settings.studyGoal) / 7 * 2)));
    add(plan, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ١٤ يوم' }));
    add(plan, miniBars(days14.map(function (k) { return dayNum(k, 'study'); }), weekdayCap(days14)));
    out.push(plan);

    /* المهام */
    var openAsg = S.assignments.filter(function (a) { return !a.done; });
    var lateAsg = openAsg.filter(function (a) { return a.due && a.due < t; });
    out.push(listWidget({
      id: 'asg', title: 'المهام والتسليمات', eyebrow: 'مهام', hint: 'كل واجب أو تسليم، وعلّمي عليه لما يخلص.',
      items: S.assignments.slice().sort(byDateAsc), limit: 5,
      summary: statRow(stat('مفتوحة', String(openAsg.length)), stat('فات ميعادها', String(lateAsg.length)), stat('خلصت', String(S.assignments.length - openAsg.length))),
      render: function (it) {
        var dd = it.due ? Math.round((parseKey(it.due) - parseKey(t)) / 86400000) : null;
        return [el('b', { text: it.title }),
          el('span', { class: 'lh-item-meta', text: (it.subject ? it.subject + ' · ' : '') + (it.due ? shortDate(it.due) : 'من غير ميعاد') + (it.done ? ' · خلصت' : '') })];
      },
      side: function (it) {
        if (it.done) return '✓';
        if (!it.due) return '';
        var dd = Math.round((parseKey(it.due) - parseKey(t)) / 86400000);
        return dd < 0 ? 'فات' : dd === 0 ? 'النهاردة' : dd + ' يوم';
      },
      toggle: function (it) { it.done = it.done ? 0 : 1; save(); draw(); },
      fields: [
        { key: 'title', type: 'text', ph: 'اسم المهمة' },
        { key: 'subject', type: 'select', options: S.subjects.map(function (s) { return [s.name, s.name]; }) },
        { key: 'due', type: 'date', def: t }
      ],
      required: 'title',
      add: function (v) { S.assignments.unshift({ id: uid(), title: v.title.trim(), subject: v.subject, due: v.due || '', done: 0 }); save(); draw(); },
      empty: 'مفيش مهام. أول واحدة تكتبيها هنا.'
    }));

    /* المحاضرات */
    out.push(listWidget({
      id: 'lect', title: 'المحاضرات', eyebrow: 'محاضرات', hint: 'كل محاضرة بتتفرجي عليها، سجلي مدتها وعلّمي عليها.',
      items: S.lectures.slice().sort(byDateDesc), limit: 4,
      summary: statRow(
        stat('خلصت', String(S.lectures.filter(function (l) { return l.done; }).length)),
        stat('فاضلة', String(S.lectures.filter(function (l) { return !l.done; }).length)),
        stat('دقايق الشهر', String(sum(S.lectures.filter(function (l) { return l.done && inMonth(l.date, mp); }), function (l) { return l.mins; })))),
      render: function (it) { return [el('b', { text: it.title }), el('span', { class: 'lh-item-meta', text: (it.subject ? it.subject + ' · ' : '') + (it.mins ? it.mins + ' دقيقة' : '') + (it.done ? ' · اتفرجت' : '') })]; },
      toggle: function (it) { it.done = it.done ? 0 : 1; save(); draw(); },
      fields: [
        { key: 'title', type: 'text', ph: 'اسم المحاضرة' },
        { key: 'subject', type: 'select', options: S.subjects.map(function (s) { return [s.name, s.name]; }) },
        { key: 'mins', type: 'number', ph: 'دقايق' }
      ],
      required: 'title',
      add: function (v) { S.lectures.unshift({ id: uid(), title: v.title.trim(), subject: v.subject, mins: num(v.mins), done: 0, date: t }); save(); draw(); },
      empty: 'مفيش محاضرات مسجلة.'
    }));

    /* جلسات المذاكرة */
    var sessWeek = S.studyLog.filter(function (s) { return days7.indexOf(s.date) >= 0; });
    out.push(listWidget({
      id: 'studylog', title: 'جلسات المذاكرة', eyebrow: 'جلسات', hint: 'كل جلسة بتتسجل لوحدها، عشان تعرفي إمتى بتركزّي.',
      items: S.studyLog.slice().sort(byDateDesc), limit: 5,
      summary: statRow(
        stat('جلسات الأسبوع', String(sessWeek.length)),
        stat('ساعات الأسبوع', round1(sum(sessWeek, function (s) { return s.hours; }))),
        stat('متوسط الجلسة', sessWeek.length ? round1(sum(sessWeek, function (s) { return s.hours; }) / sessWeek.length) + ' س' : '—')),
      render: function (it) { return [el('b', { text: it.subject }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      side: function (it) { return round1(it.hours) + ' س'; },
      fields: [
        { key: 'subject', type: 'select', options: S.subjects.map(function (s) { return [s.name, s.name]; }) },
        { key: 'hours', type: 'number', ph: 'ساعات' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        if (!String(v.hours).trim()) return;
        S.studyLog.unshift({ id: uid(), date: v.date || t, subject: v.subject, hours: num(v.hours) });
        var n = nOf(t); n.study = round1(num(n.study) + num(v.hours));
        var sub = null;
        S.subjects.forEach(function (x) { if (x.name === v.subject) sub = x; });
        if (sub) { sub.hours = sub.hours || {}; sub.hours[v.date || t] = round1(num(sub.hours[v.date || t]) + num(v.hours)); }
        save(); draw();
      },
      empty: 'لسه مفيش جلسات.'
    }));

    /* الامتحانات */
    out.push(listWidget({
      id: 'exams', title: 'الامتحانات', eyebrow: 'امتحانات', hint: 'عدّاد لكل امتحان، وساعات المادة اللي ذاكرتيها الأسبوع ده.',
      items: S.exams.slice().sort(byDateAsc), limit: 4,
      render: function (it) {
        var sub = null;
        S.subjects.forEach(function (x) { if (x.name === it.subject) sub = x; });
        var wh = sub ? sum(days7.map(function (k) { return num((sub.hours || {})[k]); })) : 0;
        return [el('b', { text: it.title }), el('span', { class: 'lh-item-meta', text: it.subject + ' · ' + shortDate(it.date) + ' · ' + round1(wh) + ' ساعة الأسبوع' })];
      },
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

    /* الدرجات */
    var grades = S.grades.slice().sort(byDateDesc);
    var avg = grades.length ? Math.round(grades.reduce(function (n, g) { return n + (num(g.max) ? num(g.score) / num(g.max) * 100 : 0); }, 0) / grades.length) : 0;
    var bySub = {};
    grades.forEach(function (g) {
      var p = num(g.max) ? num(g.score) / num(g.max) * 100 : 0;
      bySub[g.subject] = bySub[g.subject] || { n: 0, sum: 0 };
      bySub[g.subject].n++; bySub[g.subject].sum += p;
    });
    out.push(listWidget({
      id: 'grades', title: 'درجاتي', eyebrow: 'درجات', hint: 'كل درجة بتتحسب من المية، والمتوسط بيتحدّث لوحده.',
      items: grades, limit: 4,
      summary: (function () {
        var w = el('div');
        add(w, statRow(stat('المتوسط', grades.length ? avg + '%' : '—'), stat('عدد الدرجات', String(grades.length)), stat('أعلى درجة', grades.length ? Math.max.apply(null, grades.map(function (g) { return Math.round(num(g.max) ? num(g.score) / num(g.max) * 100 : 0); })) + '%' : '—')));
        var ks = Object.keys(bySub);
        if (ks.length) add(w, kv(ks.map(function (k2) { return [k2, Math.round(bySub[k2].sum / bySub[k2].n) + '% (' + bySub[k2].n + ')']; })));
        return w;
      })(),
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

    /* كروت المراجعة */
    var rv = el('section', { class: 'lh-card' });
    add(rv, el('span', { class: 'lh-eyebrow', text: 'مراجعة' }));
    add(rv, el('h3', { class: 'lh-card-title', text: 'كروت المراجعة' }));
    add(rv, el('p', { class: 'lh-card-hint', text: 'كام كرت راجعتي النهاردة، وكام يوم راجعتي الأسبوع ده.' }));
    add(rv, statRow(
      stat('النهاردة', String(Math.round(dayNum(t, 'cardsN')))),
      stat('الأسبوع', String(Math.round(sumDays(days7, 'cardsN')))),
      stat('أيام راجعت', countDays(days7, function (k) { return dayNum(k, 'cardsN') > 0 || daySafe(k).c['acad.cards']; }) + '/7')));
    add(rv, miniBars(days14.map(function (k) { return dayNum(k, 'cardsN'); }), weekdayCap(days14)));
    out.push(rv);
    return out;
  }

  /* ---------------- جسم ---------------- */
  function widgetsBody(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14), days30 = lastNDays(30);
    var goal = num(S.settings.waterGoal) || 8;

    /* المية */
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
    add(wc, goalInput('الهدف', goal, function (v) { S.settings.waterGoal = v || 8; }, 'كوب في اليوم'));
    add(wc, progressBar(cur, goal));
    add(wc, statRow(
      stat('الأسبوع', round1(sumDays(days7, 'water')) + ' كوب'),
      stat('متوسط اليوم', round1(sumDays(days7, 'water') / 7) + ' كوب'),
      stat('أيام كملتي الهدف', countDays(days7, function (k) { return dayNum(k, 'water') >= goal; }) + '/7')));
    add(wc, miniBars(days14.map(function (k) { return dayNum(k, 'water'); }), weekdayCap(days14), Math.max(goal, 10)));
    out.push(wc);

    /* النوم */
    var sl = el('section', { class: 'lh-card' });
    add(sl, el('span', { class: 'lh-eyebrow', text: 'النوم' }));
    add(sl, el('h3', { class: 'lh-card-title', text: 'نوم آخر أسبوعين' }));
    var sleeps = days14.map(function (k) { return dayNum(k, 'sleep'); });
    var sleeps7 = days7.map(function (k) { return dayNum(k, 'sleep'); });
    var bS = bestDay(days14, function (k) { return dayNum(k, 'sleep'); });
    add(sl, statRow(
      stat('الليلة', round1(dayNum(t, 'sleep')) + ' س'),
      stat('متوسط الأسبوع', round1(sum(sleeps7) / 7) + ' س'),
      stat('أطول نوم', bS ? round1(bS.v) + ' س' : '—'),
      stat('أيام ٨+', countDays(days7, function (k) { return dayNum(k, 'sleep') >= 8; }) + '/7')));
    add(sl, miniBars(sleeps, weekdayCap(days14), Math.max(10, num(S.settings.sleepGoal) + 2)));
    add(sl, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'نومك كان' }));
    add(sl, segX(t, 'body', 'sleepQ', [['good', 'حلو'], ['ok', 'مقبول'], ['bad', 'وحش']]));
    add(sl, goalInput('هدف النوم', S.settings.sleepGoal, function (v) { S.settings.sleepGoal = v || 8; }, 'ساعة'));
    out.push(sl);

    /* الخطوات والحركة */
    var st = el('section', { class: 'lh-card' });
    add(st, el('span', { class: 'lh-eyebrow', text: 'الحركة' }));
    add(st, el('h3', { class: 'lh-card-title', text: 'الخطوات والدقايق' }));
    add(st, el('div', { class: 'lh-nums' },
      numStepper(t, { id: 'stepsN', label: 'الخطوات', unit: 'خطوة', step: 500 }),
      numStepper(t, { id: 'moveMin', label: 'دقايق الحركة', unit: 'دقيقة', step: 10 })));
    add(st, statRow(
      stat('الأسبوع', String(Math.round(sumDays(days7, 'stepsN')))),
      stat('متوسط اليوم', String(Math.round(sumDays(days7, 'stepsN') / 7))),
      stat('دقايق الحركة', String(Math.round(sumDays(days7, 'moveMin'))))));
    add(st, goalInput('هدف الخطوات', S.settings.stepsGoal, function (v) { S.settings.stepsGoal = v || 6000; }, 'خطوة'));
    add(st, progressBar(dayNum(t, 'stepsN'), num(S.settings.stepsGoal) || 6000));
    add(st, miniBars(days14.map(function (k) { return dayNum(k, 'stepsN'); }), weekdayCap(days14)));
    out.push(st);

    out.push(yogaCard(t));
    out.push(workoutCard(t));
    out.push(lastTimeCard(t));

    /* الوزن */
    var ws = S.weights.slice().sort(byDateAsc);
    var lastW = ws.length ? ws[ws.length - 1] : null;
    var firstW = ws.length ? ws[0] : null;
    var wt = el('section', { class: 'lh-card' });
    add(wt, el('span', { class: 'lh-eyebrow', text: 'الوزن' }));
    add(wt, el('h3', { class: 'lh-card-title', text: 'الوزن في الوقت' }));
    add(wt, statRow(
      stat('آخر وزن', lastW ? lastW.kg + ' كجم' : '—'),
      stat('الفرق', lastW && firstW && ws.length > 1 ? round1(lastW.kg - firstW.kg) + ' كجم' : '—'),
      stat('عدد الوزنات', String(ws.length))));
    if (ws.length > 1) add(wt, sparkBars(ws.slice(-10).map(function (w) { return w.kg; }), ws.slice(-10).map(function (w) { return shortDate(w.date).split(' ')[0]; })));
    add(wt, goalInput('الوزن اللي عايزاه', S.settings.weightGoal || 0, function (v) { S.settings.weightGoal = v; }, 'كجم'));
    if (num(S.settings.weightGoal) && lastW) {
      add(wt, progressBar(Math.abs(lastW.kg - num(S.settings.weightGoal)) < 0.1 ? 100 : 100 - Math.min(100, Math.abs(lastW.kg - num(S.settings.weightGoal)) * 10), 100));
      add(wt, el('p', { class: 'lh-card-hint', text: 'فاضل ' + round1(Math.abs(lastW.kg - num(S.settings.weightGoal))) + ' كجم على الهدف.' }));
    }
    add(wt, addForm({
      fields: [{ key: 'kg', type: 'number', ph: 'الوزن' }, { key: 'date', type: 'date', def: t }],
      required: 'kg',
      add: function (v) { if (!String(v.kg).trim()) return; S.weights.push({ id: uid(), kg: num(v.kg), date: v.date || t }); save(); draw(); }
    }));
    ws.slice().reverse().slice(0, EXPANDED.wt ? 30 : 4).forEach(function (w) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: w.kg + ' كجم' }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(w.date) }));
      add(li, m);
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.weights.splice(S.weights.indexOf(w), 1); save(); draw(); } }, '×'));
      add(wt, li);
    });
    var mbw = moreBtn('wt', S.weights.length, 4); if (mbw) add(wt, mbw);
    out.push(wt);

    /* القياسات */
    out.push(listWidget({
      id: 'measure', title: 'القياسات', eyebrow: 'قياسات', hint: 'الوسط والهيبس كل شهر مرة، عشان تشوفي الفرق مش بس في الميزان.',
      items: S.measure.slice().sort(byDateDesc), limit: 3,
      render: function (it) { return [el('b', { text: 'وسط ' + (it.waist || '—') + ' · هيبس ' + (it.hip || '—') }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      side: function (it) { return it.cm || ''; },
      fields: [
        { key: 'waist', type: 'number', ph: 'الوسط' },
        { key: 'hip', type: 'number', ph: 'الهيبس' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) { if (!String(v.waist).trim() && !String(v.hip).trim()) return; S.measure.push({ id: uid(), waist: num(v.waist), hip: num(v.hip), date: v.date || t }); save(); draw(); },
      empty: 'لسه مفيش قياسات.'
    }));

    /* الدورة */
    var cy = el('section', { class: 'lh-card' });
    add(cy, el('span', { class: 'lh-eyebrow', text: 'الدورة' }));
    add(cy, el('h3', { class: 'lh-card-title', text: 'الدورة والمراحل' }));
    var g1 = el('div', { class: 'lh-goal' });
    add(g1, el('span', { text: 'آخر بداية' }));
    var dIn = el('input', { type: 'date', value: S.cycle.last || '' });
    dIn.addEventListener('change', function () { S.cycle.last = dIn.value; save(); draw(); });
    add(g1, dIn);
    add(cy, g1);
    add(cy, goalInput('طول الدورة', S.cycle.len || 28, function (v) { S.cycle.len = v || 28; }, 'يوم'));
    if (S.cycle.last) {
      var since = Math.round((parseKey(t) - parseKey(S.cycle.last)) / 86400000);
      var len = num(S.cycle.len) || 28;
      var dayN = ((since % len) + len) % len + 1;
      var next = addDays(S.cycle.last, len * (Math.floor(since / len) + 1));
      var phase = dayN <= 5 ? 'أيام الدورة' : dayN <= 13 ? 'بعد الدورة' : dayN <= 16 ? 'أيام التبويض' : 'قبل الدورة';
      add(cy, statRow(stat('اليوم', String(dayN)), stat('المرحلة', phase), stat('الجاية', shortDate(next)), stat('باقي', Math.round((parseKey(next) - parseKey(t)) / 86400000) + ' يوم')));
      add(cy, progressBar(dayN, len));
    }
    add(cy, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'أعراض النهاردة' }));
    add(cy, chipsX(t, 'body', 'sym', [['cramp', 'تقلصات'], ['head', 'صداع'], ['tired', 'تعب'], ['bloat', 'انتفاخ'], ['mood', 'مزاج'], ['back', 'ضهر']]));
    add(cy, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'سجل الدورات' }));
    if (S.cycle.history && S.cycle.history.length) {
      var hs = S.cycle.history.slice().sort(function (a, b) { return a.start < b.start ? 1 : -1; });
      add(cy, kv(hs.slice(0, 6).map(function (h, ix) {
        var prev = hs[ix + 1];
        var gap = prev ? Math.round((parseKey(h.start) - parseKey(prev.start)) / 86400000) : null;
        return [shortDate(h.start), gap ? gap + ' يوم' : '—'];
      })));
    } else {
      add(cy, emptyLine('لسه مفيش سجل. أول ما تبدأ، اضغطي تحت.'));
    }
    add(cy, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
      onclick: function () {
        S.cycle.history = S.cycle.history || [];
        S.cycle.history.push({ start: t });
        S.cycle.last = t; save(); draw();
      }
    }, 'بدأت النهاردة'));
    out.push(cy);

    /* الأكل */
    var mealCard = el('section', { class: 'lh-card' });
    add(mealCard, el('span', { class: 'lh-eyebrow', text: 'الأكل' }));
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
    add(mealCard, statRow(
      stat('وجبات النهاردة', String(S.meals.filter(function (m) { return m.date === t; }).length)),
      stat('وجبات الأسبوع', String(S.meals.filter(function (m) { return days7.indexOf(m.date) >= 0; }).length)),
      stat('أيام فيها ٣ وجبات', countDays(days7, function (k) { return S.meals.filter(function (m) { return m.date === k; }).length >= 3; }) + '/7')));
    out.push(mealCard);

    /* المواعيد */
    out.push(listWidget({
      id: 'appts', title: 'مواعيد صحية', eyebrow: 'مواعيد', hint: 'دكتور، تحاليل، أسنان، جلدية. عشان ميعادش يعدي عليك.',
      items: S.appts.slice().sort(byDateAsc), limit: 4,
      render: function (it) { return [el('b', { text: it.kind }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      side: function (it) {
        var d = Math.round((parseKey(it.date) - parseKey(t)) / 86400000);
        return d < 0 ? 'فات' : d === 0 ? 'النهاردة' : 'باقي ' + d + ' يوم';
      },
      fields: [
        { key: 'kind', type: 'select', options: ['دكتور', 'أسنان', 'جلدية', 'تحاليل', 'عين', 'تاني'] },
        { key: 'note', type: 'text', ph: 'ملاحظة' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) { S.appts.push({ id: uid(), kind: v.kind, note: v.note.trim(), date: v.date || t }); save(); draw(); },
      empty: 'مفيش مواعيد مسجلة.'
    }));

    /* الفيتامينات */
    var supCard = el('section', { class: 'lh-card' });
    add(supCard, el('span', { class: 'lh-eyebrow', text: 'فيتامينات' }));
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
    else add(supCard, emptyLine('ضيفي الفيتامينات اللي بتاخديها.'));
    if (S.supps.length) {
      var hit = 0;
      days7.forEach(function (k) {
        var box = (xOf(k).body || {}).supp || {};
        S.supps.forEach(function (s) { if (box[s.id]) hit++; });
      });
      add(supCard, statRow(stat('التزام الأسبوع', pct(hit, S.supps.length * 7) + '%'), stat('مرات الأسبوع', String(hit))));
      add(supCard, progressBar(hit, S.supps.length * 7));
    }
    add(supCard, addForm({
      fields: [{ key: 'name', type: 'text', ph: 'اسم الفيتامين' }], required: 'name',
      add: function (v) { S.supps.push({ id: uid(), name: v.name.trim() }); save(); draw(); }
    }));
    out.push(supCard);
    return out;
  }

  /* ---------------- بشرة ---------------- */
  function widgetsSkin(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14), days30 = lastNDays(30);
    var map = { clear: 'on', acne: 'mid', dry: 'mid', red: 'mid', oily: 'mid' };

    /* الحالة */
    var cond = el('section', { class: 'lh-card' });
    add(cond, el('span', { class: 'lh-eyebrow', text: 'الحالة' }));
    add(cond, el('h3', { class: 'lh-card-title', text: 'حالة البشرة' }));
    add(cond, strip(days14, function (k) { var x = xOf(k).skin || {}; return map[x.cond] || ''; }));
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'صافية' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'فيها حاجة' }));
    add(cond, lg);
    var clearN = countDays(days30, function (k) { return (xOf(k).skin || {}).cond === 'clear'; });
    var acneN = countDays(days30, function (k) { return (xOf(k).skin || {}).cond === 'acne'; });
    var dryN = countDays(days30, function (k) { return (xOf(k).skin || {}).cond === 'dry'; });
    add(cond, statRow(
      stat('صافية', clearN + '/30'),
      stat('بثور', String(acneN)),
      stat('جفاف', String(dryN)),
      stat('أيام سجلتي', String(countDays(days30, function (k) { return !!(xOf(k).skin || {}).cond; })))));
    add(cond, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ٣٠ يوم' }));
    add(cond, strip(days30, function (k) { var x = xOf(k).skin || {}; return map[x.cond] || ''; }));
    out.push(cond);

    /* الروتين */
    var prod = el('section', { class: 'lh-card' });
    add(prod, el('span', { class: 'lh-eyebrow', text: 'الروتين' }));
    add(prod, el('h3', { class: 'lh-card-title', text: 'روتيني' }));
    add(prod, el('p', { class: 'lh-card-hint', text: 'دوسي على المنتج لما تستخدميه النهاردة، وقيّمي كل واحد.' }));
    var x = xOf(t); x.skin = x.skin || {}; x.skin.steps = x.skin.steps || {};
    var amN = 0, pmN = 0;
    if (!S.products.length) add(prod, emptyLine('ضيفي منتجاتك، وقسميها صبح وليل.'));
    S.products.slice(0, EXPANDED.prod ? 40 : 6).forEach(function (p) {
      var used = countDays(days7, function (k) { return ((xOf(k).skin || {}).steps || {})[p.id]; });
      var on = x.skin.steps[p.id];
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: p.name }));
      add(m, el('span', { class: 'lh-item-meta', text: (p.step === 'am' ? 'الصبح' : p.step === 'pm' ? 'الليل' : 'أي وقت') + ' · استخدمتيه ' + used + '/7' }));
      add(head, m);
      add(head, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'استخدمته',
        onclick: function () { if (x.skin.steps[p.id]) delete x.skin.steps[p.id]; else x.skin.steps[p.id] = 1; save(); draw(); }
      }, on ? '✓' : '+'));
      add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: function () { S.products.splice(S.products.indexOf(p), 1); save(); draw(); } }, '×'));
      add(row, head);
      add(row, rateRow(p.rating, function (v) { p.rating = v; save(); draw(); }));
      add(prod, row);
      if (on && p.step === 'am') amN++;
      if (on && p.step === 'pm') pmN++;
    });
    var mb = moreBtn('prod', S.products.length, 6); if (mb) add(prod, mb);
    add(prod, addForm({
      fields: [
        { key: 'name', type: 'text', ph: 'اسم المنتج' },
        { key: 'step', type: 'select', options: [['am', 'صبح'], ['pm', 'ليل'], ['any', 'أي وقت']] }
      ],
      required: 'name',
      add: function (v) { S.products.push({ id: uid(), name: v.name.trim(), step: v.step, rating: 0 }); save(); draw(); }
    }));
    out.push(prod);

    /* التزام الروتين */
    var adh = el('section', { class: 'lh-card' });
    add(adh, el('span', { class: 'lh-eyebrow', text: 'الالتزام' }));
    add(adh, el('h3', { class: 'lh-card-title', text: 'روتين الصبح والليل' }));
    add(adh, el('p', { class: 'lh-card-hint', text: 'اليوم بيتحسب كامل لو عملتي الاتنين.' }));
    add(adh, strip(days14, function (k) {
      var c2 = daySafe(k).c;
      var am = c2['skin.am'], pm = c2['skin.pm'];
      return am && pm ? 'on' : am || pm ? 'mid' : '';
    }));
    add(adh, statRow(
      stat('أيام كاملة', countDays(days7, function (k) { return daySafe(k).c['skin.am'] && daySafe(k).c['skin.pm']; }) + '/7'),
      stat('واقي الشمس', countDays(days7, function (k) { return daySafe(k).c['skin.spf']; }) + '/7'),
      stat('ملمستش وشي', countDays(days7, function (k) { return daySafe(k).c['skin.nopick']; }) + '/7'),
      stat('النهاردة', (amN ? amN + ' صبح' : '—') + ' · ' + (pmN ? pmN + ' ليل' : '—'))));
    out.push(adh);

    /* المشاكل */
    var iss = el('section', { class: 'lh-card' });
    add(iss, el('span', { class: 'lh-eyebrow', text: 'المشاكل' }));
    add(iss, el('h3', { class: 'lh-card-title', text: 'إيه اللي مزعجك' }));
    add(iss, el('p', { class: 'lh-card-hint', text: 'علّمي على اللي موجود النهاردة، وشوفي بيتكرر إمتى.' }));
    var counts = {};
    days30.forEach(function (k) {
      var b = (xOf(k).skin || {}).issues || {};
      Object.keys(b).forEach(function (id) { counts[id] = (counts[id] || 0) + 1; });
    });
    var labelMap = { acne: 'بثور', dry: 'جفاف', red: 'احمرار', pores: 'مسام', spots: 'تصبغات', itch: 'حكة' };
    var ks = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    if (ks.length) add(iss, kv(ks.map(function (k2) { return [labelMap[k2] || k2, counts[k2] + '/30 يوم']; })));
    else add(iss, emptyLine('لسه مفيش حاجة مسجلة. علّمي من فوق في تسجيل النهاردة.'));
    out.push(iss);

    /* العناية الأسبوعية */
    var wk = el('section', { class: 'lh-card' });
    add(wk, el('span', { class: 'lh-eyebrow', text: 'أسبوعي' }));
    add(wk, el('h3', { class: 'lh-card-title', text: 'العناية الأسبوعية' }));
    var masks = countDays(days7, function (k) { return (xOf(k).skin || {}).mask; });
    var exf = countDays(days7, function (k) { return (xOf(k).skin || {}).exf; });
    add(wk, goalLine('ماسك', masks, 2, 'مرة'));
    add(wk, goalLine('تقشير', exf, 2, 'مرة'));
    add(wk, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ١٤ يوم' }));
    add(wk, strip(days14, function (k) { var b = xOf(k).skin || {}; return b.mask && b.exf ? 'on' : b.mask || b.exf ? 'mid' : ''; }));
    add(wk, el('p', { class: 'lh-card-hint', text: 'الماسك مرة أو مرتين في الأسبوع، والتقشير كمان.' }));
    out.push(wk);

    /* المفكرة */
    out.push(listWidget({
      id: 'skinnote', title: 'مفكرة البشرة', eyebrow: 'ملاحظات', hint: 'إيه اللي بيحصل لما بتغيّري حاجة؟ اكتبيه هنا.',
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
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14), days30 = lastNDays(30);

    /* الغسلة */
    var lastWash = null;
    var keys = Object.keys(S.days).sort().reverse();
    for (var i = 0; i < keys.length; i++) {
      var x = xOf(keys[i]).hair;
      if (x && x.wash) { lastWash = keys[i]; break; }
    }
    var wc = el('section', { class: 'lh-card' });
    add(wc, el('span', { class: 'lh-eyebrow', text: 'الغسلة' }));
    add(wc, el('h3', { class: 'lh-card-title', text: 'الغسلة والفواصل' }));
    if (lastWash) {
      var dd = Math.round((parseKey(t) - parseKey(lastWash)) / 86400000);
      var washes = Object.keys(S.days).filter(function (k) { return inMonth(k, mp) && (xOf(k).hair || {}).wash; }).sort();
      var gaps = [];
      for (var g = 1; g < washes.length; g++) gaps.push(Math.round((parseKey(washes[g]) - parseKey(washes[g - 1])) / 86400000));
      add(wc, statRow(
        stat('آخر غسلة', dd === 0 ? 'النهاردة' : 'من ' + dd + ' يوم'),
        stat('غسلات الشهر', String(washes.length)),
        stat('متوسط الفاصل', gaps.length ? round1(sum(gaps) / gaps.length) + ' يوم' : '—')));
      add(wc, strip(days30, function (k) { return (xOf(k).hair || {}).wash ? 'on' : ''; }));
      add(wc, el('p', { class: 'lh-card-hint', text: 'كل مربع يوم، والمربع الملوّن يوم غسلة.' }));
    } else {
      add(wc, emptyLine('علمي على "غسلة شعر" في تسجيل النهاردة، وهحسبلك الميعاد.'));
    }
    out.push(wc);

    /* سجل الغسلات */
    out.push(listWidget({
      id: 'washlog', title: 'سجل الغسلات', eyebrow: 'غسلات', hint: 'إيه اللي استخدمتيه، وإيه اللي ناسب شعرك.',
      items: S.washLog.slice().sort(byDateDesc), limit: 4,
      render: function (it) { return [el('b', { text: it.product || 'غسلة' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [{ key: 'product', type: 'text', ph: 'المنتج' }, { key: 'note', type: 'text', ph: 'ملاحظة' }, { key: 'date', type: 'date', def: t }],
      add: function (v) {
        S.washLog.unshift({ id: uid(), date: v.date || t, product: v.product.trim(), note: v.note.trim() });
        var x2 = xOf(v.date || t); x2.hair = x2.hair || {}; x2.hair.wash = 1;
        save(); draw();
      },
      empty: 'لسه مفيش غسلات مسجلة.'
    }));

    /* التساقط */
    var fall = el('section', { class: 'lh-card' });
    add(fall, el('span', { class: 'lh-eyebrow', text: 'التساقط' }));
    add(fall, el('h3', { class: 'lh-card-title', text: 'التساقط في الوقت' }));
    add(fall, strip(days14, function (k) {
      var f = (xOf(k).hair || {}).fall;
      return f === 'high' ? 'mid' : f === 'mid' ? 'mid' : f === 'low' ? 'on' : '';
    }));
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:var(--bloom-3)' }), el('span', { text: 'قليل' }));
    add(lg, el('i', { style: 'background:var(--lemon-3)' }), el('span', { text: 'متوسط أو كتير' }));
    add(fall, lg);
    add(fall, statRow(
      stat('أيام قليل', countDays(days30, function (k) { return (xOf(k).hair || {}).fall === 'low'; }) + '/30'),
      stat('أيام كتير', String(countDays(days30, function (k) { return (xOf(k).hair || {}).fall === 'high'; }))),
      stat('النهاردة', ({ low: 'قليل', mid: 'متوسط', high: 'كتير' }[(xOf(t).hair || {}).fall] || '—'))));
    out.push(fall);

    /* خطة العناية */
    var care = el('section', { class: 'lh-card' });
    add(care, el('span', { class: 'lh-eyebrow', text: 'خطة الأسبوع' }));
    add(care, el('h3', { class: 'lh-card-title', text: 'عناية الشعر' }));
    add(care, goalLine('زيت أو مساج', countDays(days7, function (k) { return daySafe(k).c['hair.oil']; }), 2, 'مرة'));
    add(care, goalLine('ترطيب', countDays(days7, function (k) { return daySafe(k).c['hair.moist']; }), 2, 'مرة'));
    add(care, goalLine('ماسك عميق', countDays(days7, function (k) { return (xOf(k).hair || {}).deep; }), 1, 'مرة'));
    add(care, goalLine('من غير حرارة', countDays(days7, function (k) { return daySafe(k).c['hair.noheat']; }), 7, 'يوم'));
    add(care, goalLine('ربط خفيف', countDays(days7, function (k) { return daySafe(k).c['hair.tie']; }), 7, 'يوم'));
    add(care, statRow(stat('استخدمت حرارة', countDays(days7, function (k) { return (xOf(k).hair || {}).heat; }) + '/7'), stat('اهتميت بالفروة', countDays(days7, function (k) { return daySafe(k).c['hair.scalp']; }) + '/7')));
    out.push(care);

    /* الفروة */
    var sc2 = el('section', { class: 'lh-card' });
    add(sc2, el('span', { class: 'lh-eyebrow', text: 'الفروة' }));
    add(sc2, el('h3', { class: 'lh-card-title', text: 'حالة الفروة' }));
    var scounts = {};
    days30.forEach(function (k) {
      var b = (xOf(k).hair || {}).scalpState || {};
      Object.keys(b).forEach(function (id) { scounts[id] = (scounts[id] || 0) + 1; });
    });
    var lmap = { dand: 'قشرة', itch: 'حكة', oily: 'دهنية', dry: 'جافة' };
    var sk = Object.keys(scounts);
    if (sk.length) add(sc2, kv(sk.map(function (k2) { return [lmap[k2] || k2, scounts[k2] + '/30']; })));
    else add(sc2, emptyLine('لسه مفيش حاجة مسجلة عن الفروة.'));
    add(sc2, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'النهاردة' }));
    add(sc2, chipsX(t, 'hair', 'scalpState', [['dand', 'قشرة'], ['itch', 'حكة'], ['oily', 'دهنية'], ['dry', 'جافة']]));
    out.push(sc2);

    /* الطول */
    var hl = S.hairLog.slice().sort(byDateAsc);
    var lastL = hl.length ? hl[hl.length - 1] : null;
    var firstL = hl.length ? hl[0] : null;
    var len = el('section', { class: 'lh-card' });
    add(len, el('span', { class: 'lh-eyebrow', text: 'الطول' }));
    add(len, el('h3', { class: 'lh-card-title', text: 'الطول والقصة' }));
    add(len, statRow(
      stat('آخر قياس', lastL ? lastL.cm + ' سم' : '—'),
      stat('الفرق', lastL && firstL && hl.length > 1 ? round1(lastL.cm - firstL.cm) + ' سم' : '—'),
      stat('عدد القياسات', String(hl.length))));
    if (num(S.settings.hairTarget) && lastL) {
      add(len, goalLine('طول الهدف', lastL.cm, num(S.settings.hairTarget), 'سم'));
    }
    add(len, goalInput('الطول اللي عايزاه', S.settings.hairTarget || 0, function (v) { S.settings.hairTarget = v; }, 'سم'));
    if (hl.length > 1) add(len, sparkBars(hl.slice(-10).map(function (h) { return h.cm; }), hl.slice(-10).map(function (h) { return shortDate(h.date).split(' ')[0]; })));
    add(len, addForm({
      fields: [{ key: 'cm', type: 'number', ph: 'الطول سم' }, { key: 'note', type: 'text', ph: 'قصة؟' }, { key: 'date', type: 'date', def: t }],
      required: 'cm',
      add: function (v) { if (!String(v.cm).trim()) return; S.hairLog.push({ id: uid(), cm: num(v.cm), note: v.note.trim(), date: v.date || t }); save(); draw(); }
    }));
    hl.slice().reverse().slice(0, EXPANDED.hl ? 20 : 3).forEach(function (h) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: h.cm + ' سم' }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(h.date) + (h.note ? ' · ' + h.note : '') }));
      add(li, m);
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.hairLog.splice(S.hairLog.indexOf(h), 1); save(); draw(); } }, '×'));
      add(len, li);
    });
    var mbh = moreBtn('hl', S.hairLog.length, 3); if (mbh) add(len, mbh);
    out.push(len);
    return out;
  }

  /* ---------------- روحي وديني ---------------- */
  function widgetsSoul(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14);

    /* الصلوات */
    var pr = el('section', { class: 'lh-card' });
    add(pr, el('span', { class: 'lh-eyebrow', text: 'الصلوات' }));
    add(pr, el('h3', { class: 'lh-card-title', text: 'الصلوات الخمس' }));
    var counts = days7.map(function (k) {
      var x = xOf(k).pray || {}, n = 0;
      PRAYERS.forEach(function (p) { if (x[p.id]) n++; });
      return n;
    });
    add(pr, miniBars(counts, weekdayCap(days7), 5));
    var monthDone = 0, monthPossible = 0;
    Object.keys(S.days).forEach(function (k) {
      if (!inMonth(k, mp)) return;
      var x = xOf(k).pray || {};
      PRAYERS.forEach(function (p) { if (x[p.id]) monthDone++; });
    });
    monthPossible = new Date().getDate() * 5;
    add(pr, statRow(stat('الشهر', monthDone + '/' + monthPossible), stat('النهاردة', counts[6] + '/5'), stat('أيام كاملة', countDays(days7, function (k) { var x = xOf(k).pray || {}, n = 0; PRAYERS.forEach(function (p) { if (x[p.id]) n++; }); return n === 5; }) + '/7')));
    add(pr, progressBar(monthDone, monthPossible));
    add(pr, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'كل صلاة في الشهر' }));
    add(pr, kv(PRAYERS.map(function (p) {
      var n = 0;
      Object.keys(S.days).forEach(function (k) { if (inMonth(k, mp) && (xOf(k).pray || {})[p.id]) n++; });
      return [p.label, n + ' يوم'];
    })));
    out.push(pr);

    /* القرآن */
    var q = el('section', { class: 'lh-card' });
    add(q, el('span', { class: 'lh-eyebrow', text: 'القرآن' }));
    add(q, el('h3', { class: 'lh-card-title', text: 'الورد والختمة' }));
    var total = sum(Object.keys(S.days).map(function (k) { return num(nOf(k).quran); }));
    var week = sum(days7.map(function (k) { return dayNum(k, 'quran'); }));
    add(q, statRow(
      stat('النهاردة', round1(dayNum(t, 'quran')) + ' صفحة'),
      stat('الأسبوع', round1(week) + ' صفحة'),
      stat('الإجمالي', round1(total) + ' صفحة'),
      stat('أيام قرأت', countDays(days7, function (k) { return dayNum(k, 'quran') > 0; }) + '/7')));
    add(q, miniBars(days14.map(function (k) { return dayNum(k, 'quran'); }), weekdayCap(days14)));
    add(q, goalInput('هدف الختمة', S.settings.quranGoal, function (v) { S.settings.quranGoal = v || 604; }, 'صفحة'));
    add(q, progressBar(total, num(S.settings.quranGoal)));
    add(q, el('p', { class: 'lh-card-hint', text: 'خلصتي ' + pct(total, num(S.settings.quranGoal)) + '% من الختمة، يعني حوالي ' + round1(total / 20) + ' جزء.' }));
    add(q, goalInput('وردك اليومي', S.settings.quranDay, function (v) { S.settings.quranDay = v || 4; }, 'صفحة'));
    add(q, progressBar(dayNum(t, 'quran'), num(S.settings.quranDay) || 4));
    out.push(q);

    /* الورد والتسبيح */
    var wr = el('section', { class: 'lh-card' });
    add(wr, el('span', { class: 'lh-eyebrow', text: 'الورد' }));
    add(wr, el('h3', { class: 'lh-card-title', text: 'الأذكار والتسبيح' }));
    add(wr, el('div', { class: 'lh-nums' },
      numStepper(t, { id: 'tasbeeh', label: 'تسبيح النهاردة', unit: 'مرة', step: 10 })));
    add(wr, goalInput('هدف التسبيح', S.settings.tasbeehGoal, function (v) { S.settings.tasbeehGoal = v || 100; }, 'في اليوم', 10));
    add(wr, progressBar(dayNum(t, 'tasbeeh'), num(S.settings.tasbeehGoal) || 100));
    add(wr, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'أذكار النهاردة' }));
    var az = el('div', { class: 'lh-pills' });
    [['morning', 'أذكار الصبح'], ['evening', 'أذكار المسا'], ['sleep', 'أذكار النوم'], ['istighfar', 'استغفار ١٠٠'], ['salawat', 'صلاة على النبي']].forEach(function (a) {
      add(az, toggleX(t, 'soul', a[0], a[1]));
    });
    add(wr, az);
    add(wr, statRow(
      stat('أيام الاستغفار', countDays(days7, function (k) { return (xOf(k).soul || {}).istighfar; }) + '/7'),
      stat('أيام أذكار الصبح', countDays(days7, function (k) { return (xOf(k).soul || {}).morning; }) + '/7'),
      stat('تسبيح الأسبوع', String(Math.round(sumDays(days7, 'tasbeeh'))))));
    out.push(wr);

    /* الأدعية */
    out.push(listWidget({
      id: 'duas', title: 'أدعيتي', eyebrow: 'أدعية', hint: 'اكتبي الدعوة، وعلّمي عليها لما تتحقق.',
      items: S.duas.slice().sort(byDateDesc), limit: 4,
      summary: statRow(stat('اتحقق', String(S.duas.filter(function (d) { return d.answered; }).length)), stat('كل الأدعية', String(S.duas.length)), stat('لسه', String(S.duas.filter(function (d) { return !d.answered; }).length))),
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.answered ? ' · اتحققت' : '') })]; },
      fields: [{ key: 'text', type: 'text', ph: 'دعوة جديدة' }], required: 'text',
      add: function (v) { S.duas.unshift({ id: uid(), date: t, text: v.text.trim(), answered: 0 }); save(); draw(); },
      toggle: function (it) { it.answered = it.answered ? 0 : 1; save(); draw(); },
      empty: 'لسه مفيش أدعية مكتوبة.'
    }));

    /* الصدقة */
    var sadM = S.sadaqa.filter(function (s) { return inMonth(s.date, mp); });
    out.push(listWidget({
      id: 'sadaqa', title: 'الصدقة', eyebrow: 'صدقة', hint: 'اللي اتطلع من قلبك، مش لازم رقم كبير.',
      items: S.sadaqa.slice().sort(byDateDesc), limit: 4,
      summary: (function () {
        var w = el('div');
        add(w, statRow(
          stat('الشهر', money(sum(sadM, function (s) { return s.amount; })) + ' جنيه'),
          stat('مرات', String(sadM.length)),
          stat('من الأول', money(sum(S.sadaqa, function (s) { return s.amount; })) + ' جنيه')));
        if (num(S.settings.sadaqaGoal)) {
          add(w, goalLine('هدف الشهر', sum(sadM, function (s) { return s.amount; }), num(S.settings.sadaqaGoal), 'جنيه'));
        }
        return w;
      })(),
      render: function (it) { return [el('b', { text: money(it.amount) + ' جنيه' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [{ key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'note', type: 'text', ph: 'لحاجة معينة؟' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.amount).trim()) return; S.sadaqa.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), note: v.note.trim() }); save(); draw(); },
      empty: 'لسه مفيش صدقة مسجلة.'
    }));

    /* الصيام */
    var fastM = S.fastLog.filter(function (f) { return inMonth(f.date, mp); });
    var fastDays = countDays(lastNDays(30), function (k) { return (xOf(k).soul || {}).fast; });
    out.push(listWidget({
      id: 'fast', title: 'الصيام', eyebrow: 'صيام', hint: 'كل يوم صمتي فيه، ونوعه.',
      items: S.fastLog.slice().sort(byDateDesc), limit: 4,
      summary: (function () {
        var w = el('div');
        add(w, statRow(
          stat('الشهر', String(fastM.length)),
          stat('آخر ٣٠ يوم', String(fastDays)),
          stat('تهجد الشهر', String(Object.keys(S.days).filter(function (k) { return inMonth(k, mp) && (xOf(k).soul || {}).tahajjud; }).length))));
        if (num(S.settings.fastGoal)) add(w, goalLine('هدف الشهر', fastM.length, num(S.settings.fastGoal), 'يوم'));
        return w;
      })(),
      render: function (it) { return [el('b', { text: it.type || 'صيام' }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.note ? ' · ' + it.note : '') })]; },
      fields: [
        { key: 'type', type: 'select', options: ['تطوع', 'قضاء', 'اثنين', 'خميس', 'أيام البيض'] },
        { key: 'note', type: 'text', ph: 'ملاحظة' },
        { key: 'date', type: 'date', def: t }
      ],
      add: function (v) {
        S.fastLog.unshift({ id: uid(), date: v.date || t, type: v.type, note: v.note.trim() });
        var x3 = xOf(v.date || t); x3.soul = x3.soul || {}; x3.soul.fast = 1;
        save(); draw();
      },
      empty: 'لسه مفيش صيام مسجل.'
    }));

    /* الحفظ */
    out.push(listWidget({
      id: 'mem', title: 'الحفظ', eyebrow: 'حفظ', hint: 'السور اللي بتحفظيها، وكل واحدة فين.',
      items: S.memorized.slice(), limit: 4,
      summary: statRow(
        stat('خلصت', String(S.memorized.filter(function (m) { return m.status === 'خلص'; }).length)),
        stat('بتتحفظ', String(S.memorized.filter(function (m) { return m.status === 'بتتحفظ'; }).length))),
      render: function (it) { return [el('b', { text: it.surah }), el('span', { class: 'lh-item-meta', text: it.status + (it.note ? ' · ' + it.note : '') })]; },
      fields: [
        { key: 'surah', type: 'text', ph: 'اسم السورة' },
        { key: 'status', type: 'select', options: ['بتتحفظ', 'خلص', 'مراجعة'] },
        { key: 'note', type: 'text', ph: 'ملاحظة' }
      ],
      required: 'surah',
      add: function (v) { S.memorized.push({ id: uid(), surah: v.surah.trim(), status: v.status, note: v.note.trim() }); save(); draw(); },
      empty: 'لسه مفيش سور مسجلة.'
    }));
    return out;
  }

  /* ---------------- فلوس ---------------- */
  var CATS = ['أكل', 'مواصلات', 'بيت', 'لبس', 'عناية', 'دراسة', 'خرج', 'هدايا', 'تاني'];
  function widgetsMoney(t) {
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14);
    var monthExp = S.expenses.filter(function (e) { return inMonth(e.date, mp); });
    var todayExp = S.expenses.filter(function (e) { return e.date === t; });
    var monthTotal = sum(monthExp, function (e) { return e.amount; });
    var todayTotal = sum(todayExp, function (e) { return e.amount; });
    var monthIn = sum(S.income.filter(function (i) { return inMonth(i.date, mp); }), function (i) { return i.amount; });
    var spentDays = {};
    monthExp.forEach(function (e) { spentDays[e.date] = num(spentDays[e.date]) + num(e.amount); });
    var dayCount = Object.keys(spentDays).length;
    var biggest = monthExp.slice().sort(function (a, b) { return num(b.amount) - num(a.amount); })[0];

    /* الشهر */
    var sumCard = el('section', { class: 'lh-card' });
    add(sumCard, el('span', { class: 'lh-eyebrow', text: 'الشهر' }));
    add(sumCard, el('h3', { class: 'lh-card-title', text: 'فلوس الشهر' }));
    add(sumCard, statRow(
      stat('صرفت', money(monthTotal)),
      stat('دخل', money(monthIn)),
      stat('الفاضل', money(monthIn - monthTotal)),
      stat('النهاردة', money(todayTotal))));
    add(sumCard, kv([
      ['متوسط الصرف في اليوم', money(dayCount ? monthTotal / dayCount : 0) + ' جنيه'],
      ['أيام صرفت فيها', dayCount + ' يوم'],
      ['أكبر مصروف', biggest ? money(biggest.amount) + ' · ' + biggest.cat : '—'],
      ['عدد العمليات', monthExp.length + ' عملية']
    ]));
    add(sumCard, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'صرف آخر ١٤ يوم' }));
    add(sumCard, miniBars(days14.map(function (k) { return num(spentDays[k]); }), weekdayCap(days14)));
    out.push(sumCard);

    /* الميزانية */
    var bud = el('section', { class: 'lh-card' });
    add(bud, el('span', { class: 'lh-eyebrow', text: 'الميزانية' }));
    add(bud, el('h3', { class: 'lh-card-title', text: 'لكل حاجة حد' }));
    add(bud, el('p', { class: 'lh-card-hint', text: 'حددي مبلغ شهري لكل فئة، والبروجرس هيتحسب لوحده.' }));
    var byCat = {};
    monthExp.forEach(function (e) { byCat[e.cat] = num(byCat[e.cat]) + num(e.amount); });
    var cats = Object.keys(byCat).sort(function (a, b) { return byCat[b] - byCat[a]; });
    CATS.forEach(function (c) {
      var limit = num(S.budgets[c]) || 0;
      var used = num(byCat[c]) || 0;
      if (!limit && !used) return;
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: c }));
      add(m, el('span', { class: 'lh-item-meta', text: money(used) + (limit ? ' من ' + money(limit) + ' جنيه · ' + (used > limit ? 'زيادة ' + money(used - limit) : 'فاضل ' + money(limit - used)) : ' جنيه') }));
      add(head, m);
      add(row, head);
      var gRow = el('div', { class: 'lh-goal' });
      add(gRow, el('span', { text: 'الميزانية' }));
      var bi = el('input', { type: 'number', value: limit || '', placeholder: '0' });
      bi.addEventListener('change', function () { S.budgets[c] = num(bi.value); save(); draw(); });
      add(gRow, bi);
      add(row, gRow);
      if (limit) add(row, progressBar(used, limit));
      add(bud, row);
    });
    add(bud, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'فئات من غير حركة الشهر ده' }));
    var rest = CATS.filter(function (c) { return !(num(S.budgets[c]) || num(byCat[c])); });
    var restRow = el('div', { class: 'lh-pills' });
    rest.forEach(function (c) {
      add(restRow, el('button', {
        class: 'lh-pill', type: 'button',
        onclick: function () { S.budgets[c] = 500; save(); draw(); }
      }, '+ ' + c));
    });
    add(bud, restRow);
    add(bud, el('p', { class: 'lh-card-hint', text: 'دوسي على الفئة عشان تفتحي لها ميزانية، وبعدها عدّلي الرقم.' }));
    out.push(bud);

    /* المصاريف */
    var exp = el('section', { class: 'lh-card' });
    add(exp, el('span', { class: 'lh-eyebrow', text: 'المصاريف' }));
    add(exp, el('h3', { class: 'lh-card-title', text: 'كل جنيه في مكانه' }));
    add(exp, el('p', { class: 'lh-card-hint', text: 'أول ما تصرفي حاجة، اكتبيها هنا. الرقم بيبقى أوضح.' }));
    if (cats.length) {
      var catBox = el('div', { class: 'lh-kv' });
      cats.slice(0, 6).forEach(function (c) {
        add(catBox, el('span', { text: c }));
        add(catBox, el('b', { text: money(byCat[c]) + ' · ' + pct(byCat[c], monthTotal) + '%' }));
      });
      add(exp, catBox);
      cats.slice(0, 6).forEach(function (c) { add(exp, progressBar(byCat[c], byCat[cats[0]])); });
    }
    var ul = el('ul', { class: 'lh-list' });
    var sorted = S.expenses.slice().sort(byDateDesc);
    if (!sorted.length) add(ul, el('li', { class: 'lh-item lh-empty' }, el('span', { class: 'lh-item-main', text: 'لسه مفيش مصاريف مسجلة.' })));
    sorted.slice(0, EXPANDED.exp ? 80 : 5).forEach(function (e) {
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
        var n = nOf(v.date || t); n.spent = round1(num(n.spent) + num(v.amount));
        save(); draw();
      }
    }));
    out.push(exp);

    /* الدخل */
    var bySrc = {};
    S.income.forEach(function (i) { bySrc[i.source] = num(bySrc[i.source]) + num(i.amount); });
    out.push(listWidget({
      id: 'income', title: 'الدخل', eyebrow: 'دخل', hint: 'أي مبلغ دخل، من شغل أو هدية.',
      items: S.income.slice().sort(byDateDesc), limit: 4,
      summary: (function () {
        var w = el('div');
        add(w, statRow(stat('الشهر', money(monthIn)), stat('من الأول', money(sum(S.income, function (i) { return i.amount; }))), stat('عدد المرات', String(S.income.length))));
        var ks = Object.keys(bySrc);
        if (ks.length) add(w, kv(ks.map(function (k) { return [k, money(bySrc[k])]; })));
        return w;
      })(),
      render: function (it) { return [el('b', { text: it.source }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) })]; },
      side: function (it) { return money(it.amount); },
      fields: [{ key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'source', type: 'text', ph: 'من فين' }, { key: 'date', type: 'date', def: t }],
      add: function (v) { if (!String(v.amount).trim()) return; S.income.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), source: v.source.trim() || 'دخل' }); save(); draw(); },
      empty: 'لسه مفيش دخل مسجل.'
    }));

    /* التحويش */
    var sav = el('section', { class: 'lh-card' });
    add(sav, el('span', { class: 'lh-eyebrow', text: 'التحويش' }));
    add(sav, el('h3', { class: 'lh-card-title', text: 'اللي بيتبني' }));
    var savedTotal = sum(Object.keys(S.days).map(function (k) { return num(nOf(k).saved); }));
    var savedMonth = sum(Object.keys(S.days).filter(function (k) { return inMonth(k, mp); }).map(function (k) { return num(nOf(k).saved); }));
    var weekNo = Math.min(52, Math.max(1, Math.ceil((parseKey(t) - parseKey(t.slice(0, 4) + '-01-01')) / 86400000 / 7)));
    add(sav, statRow(
      stat('من الأول', money(savedTotal) + ' جنيه'),
      stat('الشهر', money(savedMonth) + ' جنيه'),
      stat('الأسبوع', money(sumDays(days7, 'saved')) + ' جنيه')));
    add(sav, goalInput('هدف التحويش', S.settings.savingsTarget || 0, function (v) { S.settings.savingsTarget = v; }, 'جنيه'));
    if (num(S.settings.savingsTarget)) {
      add(sav, progressBar(savedTotal, num(S.settings.savingsTarget)));
      add(sav, el('p', { class: 'lh-card-hint', text: pct(savedTotal, num(S.settings.savingsTarget)) + '% من الهدف، فاضل ' + money(num(S.settings.savingsTarget) - savedTotal) + ' جنيه.' }));
    }
    add(sav, el('div', { class: 'lh-quote' }, 'تحدي التحويش: إنتي في الأسبوع ' + weekNo + ' من السنة. لو حوشتي ' + money(num(S.settings.saveWeek) || 100) + ' جنيه كل أسبوع، يبقى معاك ' + money((num(S.settings.saveWeek) || 100) * weekNo) + ' جنيه لحد دلوقتي.'));
    add(sav, goalInput('تحويش الأسبوع', S.settings.saveWeek, function (v) { S.settings.saveWeek = v; }, 'جنيه', 50));
    if (!S.savingsLog.length) add(sav, emptyLine('سجلي أول تحويلة، وهتظهر هنا بالتاريخ.'));
    S.savingsLog.slice(0, EXPANDED.sav ? 40 : 4).forEach(function (s) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: money(s.amount) + ' جنيه' }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(s.date) + (s.note ? ' · ' + s.note : '') }));
      add(li, m);
      add(li, el('button', { class: 'lh-del', type: 'button', onclick: function () { S.savingsLog.splice(S.savingsLog.indexOf(s), 1); save(); draw(); } }, '×'));
      add(sav, li);
    });
    var mbs = moreBtn('sav', S.savingsLog.length, 4); if (mbs) add(sav, mbs);
    add(sav, addForm({
      fields: [{ key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'note', type: 'text', ph: 'ملاحظة' }, { key: 'date', type: 'date', def: t }],
      required: 'amount',
      add: function (v) {
        if (!String(v.amount).trim()) return;
        S.savingsLog.unshift({ id: uid(), date: v.date || t, amount: num(v.amount), note: v.note.trim() });
        var n = nOf(v.date || t); n.saved = round1(num(n.saved) + num(v.amount));
        save(); draw();
      }
    }));
    out.push(sav);

    /* الاشتراكات */
    out.push(listWidget({
      id: 'subs', title: 'الاشتراكات', eyebrow: 'اشتراكات', hint: 'كل اشتراك شهري، عشان تعرفي بيسحبوا كام.',
      items: S.subs.slice(), limit: 4,
      summary: statRow(
        stat('الشهر', money(sum(S.subs, function (s) { return s.amount; })) + ' جنيه'),
        stat('عددهم', String(S.subs.length)),
        stat('في السنة', money(sum(S.subs, function (s) { return s.amount; }) * 12) + ' جنيه')),
      render: function (it) { return [el('b', { text: it.name }), el('span', { class: 'lh-item-meta', text: 'بيتسحب يوم ' + it.day })]; },
      side: function (it) { return money(it.amount); },
      fields: [{ key: 'name', type: 'text', ph: 'اسم الاشتراك' }, { key: 'amount', type: 'number', ph: 'المبلغ' }, { key: 'day', type: 'number', ph: 'يوم السحب' }],
      add: function (v) { if (!v.name.trim()) return; S.subs.push({ id: uid(), name: v.name.trim(), amount: num(v.amount), day: num(v.day) || 1 }); save(); draw(); },
      empty: 'مفيش اشتراكات مسجلة.'
    }));

    /* أهداف مالية */
    var mg = el('section', { class: 'lh-card' });
    add(mg, el('span', { class: 'lh-eyebrow', text: 'أهداف' }));
    add(mg, el('h3', { class: 'lh-card-title', text: 'أهداف مالية' }));
    add(mg, el('p', { class: 'lh-card-hint', text: 'لابتوب، كورس، رحلة. كل هدف بمبلغه، وشوفي وصلتي لفين.' }));
    if (!S.moneyGoals.length) add(mg, emptyLine('لسه مفيش أهداف. أول حاجة بتحوشي لها اكتبيها.'));
    S.moneyGoals.forEach(function (g) {
      add(mg, trackRow(g.name, money(g.saved) + ' من ' + money(g.target) + ' جنيه',
        num(g.saved), num(g.target) || 1,
        function () { g.saved = num(g.saved) + 100; save(); draw(); },
        function () { S.moneyGoals.splice(S.moneyGoals.indexOf(g), 1); save(); draw(); }));
    });
    add(mg, addForm({
      fields: [{ key: 'name', type: 'text', ph: 'اسم الهدف' }, { key: 'target', type: 'number', ph: 'المبلغ' }, { key: 'saved', type: 'number', ph: 'اتحوش' }],
      required: 'name',
      add: function (v) { S.moneyGoals.push({ id: uid(), name: v.name.trim(), target: num(v.target), saved: num(v.saved) }); save(); draw(); }
    }));
    out.push(mg);

    /* الرغبات */
    var wish = el('section', { class: 'lh-card' });
    add(wish, el('span', { class: 'lh-eyebrow', text: 'رغبات' }));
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
      add(li, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'حوشت لها',
        onclick: function () { w.saved = num(w.saved) + 50; save(); draw(); }
      }, '+'));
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
    var out = [], mp = monthPrefix(t), days7 = lastNDays(7), days14 = lastNDays(14);
    var wordDay = num(S.settings.wordDay) || 500;

    /* الكلمات */
    var sc = el('section', { class: 'lh-card' });
    add(sc, el('span', { class: 'lh-eyebrow', text: 'الكلمات' }));
    add(sc, el('h3', { class: 'lh-card-title', text: 'كتابة آخر أسبوعين' }));
    add(sc, statRow(
      stat('النهاردة', String(Math.round(dayNum(t, 'words')))),
      stat('الأسبوع', String(Math.round(sumDays(days7, 'words')))),
      stat('أيام كتبتي', countDays(days7, function (k) { return dayNum(k, 'words') > 0 || daySafe(k).c['write.session']; }) + '/7'),
      stat('أيام ورا بعض', String(seqDays(function (k) { return dayNum(k, 'words') > 0 || daySafe(k).c['write.session']; })))));
    add(sc, goalInput('هدف اليوم', wordDay, function (v) { S.settings.wordDay = v || 500; }, 'كلمة', 50));
    add(sc, progressBar(dayNum(t, 'words'), wordDay));
    add(sc, miniBars(days14.map(function (k) { return dayNum(k, 'words'); }), weekdayCap(days14)));
    out.push(sc);

    /* الجلسات */
    var sessM = S.sessions.filter(function (s) { return inMonth(s.date, mp); });
    out.push(listWidget({
      id: 'sessions', title: 'جلسات الكتابة', eyebrow: 'جلسات', hint: 'كل جلسة، كم كلمة وكم دقيقة.',
      items: S.sessions.slice().sort(byDateDesc), limit: 4,
      summary: statRow(
        stat('كلمات الشهر', String(Math.round(sum(sessM, function (s) { return s.words; })))),
        stat('جلسات الشهر', String(sessM.length)),
        stat('أحسن جلسة', sessM.length ? Math.round(Math.max.apply(null, sessM.map(function (s) { return num(s.words); }))) + ' كلمة' : '—')),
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
        var n = nOf(v.date || t); n.words = round1(num(n.words) + num(v.words));
        save(); draw();
      },
      empty: 'لسه مفيش جلسات مسجلة.'
    }));

    /* المشاريع */
    var pc = el('section', { class: 'lh-card' });
    add(pc, el('span', { class: 'lh-eyebrow', text: 'المشاريع' }));
    add(pc, el('h3', { class: 'lh-card-title', text: 'اللي بتتكتب' }));
    add(pc, el('p', { class: 'lh-card-hint', text: 'رواية، قصة، مقال. حددي عدد كلمات وهدف، والبروجرس بيتحسب من الجلسات.' }));
    if (!S.projects.length) add(pc, emptyLine('لسه مفيش مشاريع.'));
    S.projects.forEach(function (p) {
      var written = sum(S.sessions.filter(function (s) { return s.project === p.name; }), function (s) { return s.words; });
      var target = num(p.target) || 0;
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: p.name }));
      add(m, el('span', { class: 'lh-item-meta', text: (p.type || 'مشروع') + ' · ' + p.status + ' · ' + Math.round(written) + ' كلمة' + (target ? ' من ' + money(target) : '') + (p.deadline ? ' · ' + shortDate(p.deadline) : '') }));
      add(head, m);
      add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: function () { S.projects.splice(S.projects.indexOf(p), 1); save(); draw(); } }, '×'));
      add(row, head);
      add(row, el('div', { class: 'lh-goal' },
        (function () {
          var si = el('select', { class: 'lh-add-num' });
          ['فكرة', 'بتتكتب', 'مراجعة', 'خلص'].forEach(function (o) {
            add(si, el('option', { value: o, selected: p.status === o ? 'selected' : null }, o));
          });
          si.addEventListener('change', function () { p.status = si.value; save(); draw(); });
          return si;
        })(),
        (function () {
          var ti = el('input', { type: 'number', value: target || '', placeholder: 'هدف الكلمات', style: 'width:96px' });
          ti.addEventListener('change', function () { p.target = num(ti.value); save(); draw(); });
          return ti;
        })()));
      if (target) add(row, progressBar(written, target));
      add(pc, row);
    });
    add(pc, addForm({
      fields: [
        { key: 'name', type: 'text', ph: 'اسم المشروع' },
        { key: 'type', type: 'select', options: ['رواية', 'قصة قصيرة', 'مقال', 'سكريبت', 'تاني'] },
        { key: 'status', type: 'select', options: ['فكرة', 'بتتكتب', 'مراجعة', 'خلص'] },
        { key: 'target', type: 'number', ph: 'هدف الكلمات' }
      ],
      required: 'name',
      add: function (v) { S.projects.push({ id: uid(), name: v.name.trim(), type: v.type, status: v.status, words: 0, target: num(v.target) }); save(); draw(); }
    }));
    out.push(pc);

    /* الأفكار */
    out.push(listWidget({
      id: 'ideas', title: 'بنك الأفكار', eyebrow: 'أفكار', hint: 'أي فكرة بتعدي في دماغك، سجليها قبل ما تطير.',
      items: S.ideas.slice().sort(byDateDesc), limit: 5,
      summary: statRow(stat('كل الأفكار', String(S.ideas.length)), stat('الشهر', String(S.ideas.filter(function (i) { return inMonth(i.date, mp); }).length))),
      render: function (it) { return [el('span', { text: it.text }), el('span', { class: 'lh-item-meta', text: shortDate(it.date) + (it.tag ? ' · ' + it.tag : '') })]; },
      fields: [{ key: 'text', type: 'text', ph: 'الفكرة' }, { key: 'tag', type: 'select', options: ['قصة', 'مقال', 'سكريبت', 'فيديو', 'مشروع', 'تاني'] }],
      required: 'text',
      add: function (v) { S.ideas.unshift({ id: uid(), date: t, text: v.text.trim(), tag: v.tag }); save(); draw(); },
      empty: 'لسه مفيش أفكار مسجلة.'
    }));

    /* الاقتباسات */
    out.push(listWidget({
      id: 'quotes', title: 'اقتباسات', eyebrow: 'اقتباسات', hint: 'جملة قريتيها وحبيتيها، عشان ترجعي لها.',
      items: S.quotes.slice().sort(byDateDesc), limit: 4,
      render: function (it) { return [el('span', { text: '«' + it.text + '»' }), el('span', { class: 'lh-item-meta', text: (it.src || 'من غير مصدر') + ' · ' + shortDate(it.date) })]; },
      fields: [{ key: 'text', type: 'text', ph: 'الاقتباس' }, { key: 'src', type: 'text', ph: 'من فين' }],
      required: 'text',
      add: function (v) { S.quotes.unshift({ id: uid(), date: t, text: v.text.trim(), src: v.src.trim() }); save(); draw(); },
      empty: 'لسه مفيش اقتباسات.'
    }));

    /* استوديو المحتوى */
    var st2 = S.posts.filter(function (x) { return inMonth(x.date, mp); });
    out.push(listWidget({
      id: 'posts', title: 'كابشنات وسكربتات', eyebrow: 'محتوى', hint: 'كل كابشن أو سكربت بتكتبيه لتيك توك أو انستجرام، وعلّمي لما ينزل.',
      items: S.posts.slice().sort(byDateDesc), limit: 5,
      summary: statRow(
        stat('الشهر', String(st2.length)),
        stat('اتنشر', String(S.posts.filter(function (x) { return x.status === 'اتنشر'; }).length)),
        stat('جاهز', String(S.posts.filter(function (x) { return x.status === 'جاهز'; }).length))),
      render: function (it) { return [el('b', { text: it.type }), el('span', { class: 'lh-item-meta', text: it.text + ' · ' + it.status + ' · ' + shortDate(it.date) })]; },
      fields: [
        { key: 'type', type: 'select', options: ['كابشن', 'سكربت', 'هوك', 'فكرة فيديو'] },
        { key: 'text', type: 'text', ph: 'النص أو الفكرة' },
        { key: 'status', type: 'select', options: ['مسودة', 'جاهز', 'اتنشر'] },
        { key: 'date', type: 'date', def: t }
      ],
      required: 'text',
      add: function (v) { S.posts.unshift({ id: uid(), date: v.date || t, type: v.type, text: v.text.trim(), status: v.status }); save(); draw(); },
      empty: 'لسه مفيش كابشنات. أول واحدة تكتبيها هنا.'
    }));

    /* القراءة */
    var bk = el('section', { class: 'lh-card' });
    add(bk, el('span', { class: 'lh-eyebrow', text: 'القراءة' }));
    add(bk, el('h3', { class: 'lh-card-title', text: 'كتبي' }));
    var doneBooks = S.books.filter(function (b) { return b.status === 'خلص'; }).length;
    add(bk, statRow(
      stat('كتب خلصت', String(doneBooks)),
      stat('بتتقرا', String(S.books.filter(function (b) { return b.status === 'بتتقرا'; }).length)),
      stat('هدف السنة', doneBooks + '/' + num(S.settings.booksGoal))));
    add(bk, progressBar(doneBooks, num(S.settings.booksGoal) || 2));
    add(bk, goalInput('هدف الكتب', S.settings.booksGoal, function (v) { S.settings.booksGoal = v || 2; }, 'كتاب'));
    add(bk, statRow(
      stat('صفحات النهاردة', String(Math.round(dayNum(t, 'pages')))),
      stat('صفحات الأسبوع', String(Math.round(sumDays(days7, 'pages')))),
      stat('أيام قرأت', countDays(days7, function (k) { return dayNum(k, 'pages') > 0 || daySafe(k).c['write.read']; }) + '/7')));
    add(bk, goalInput('ورد القراءة', S.settings.pagesDay, function (v) { S.settings.pagesDay = v || 10; }, 'صفحة', 5));
    add(bk, progressBar(dayNum(t, 'pages'), num(S.settings.pagesDay) || 10));
    S.books.slice(0, EXPANDED.books ? 40 : 4).forEach(function (b) {
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: b.title }));
      add(m, el('span', { class: 'lh-item-meta', text: (b.author ? b.author + ' · ' : '') + b.status + (b.total ? ' · ' + b.pages + '/' + b.total : '') }));
      add(head, m);
      add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: function () { S.books.splice(S.books.indexOf(b), 1); save(); draw(); } }, '×'));
      add(row, head);
      add(row, rateRow(b.rating, function (v) { b.rating = v; save(); draw(); }));
      if (b.total) add(row, progressBar(b.pages, b.total));
      add(bk, row);
    });
    var mbb = moreBtn('books', S.books.length, 4); if (mbb) add(bk, mbb);
    add(bk, addForm({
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
      }
    }));
    out.push(bk);
    return out;
  }

  /* ============================ log ============================ */
  function viewLog() {
    var t = today(), wrap = el('div');
    var days7 = lastNDays(7), days30 = lastNDays(30), mp = monthPrefix(t);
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

    /* month heatmap */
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
      add(grid, el('div', {
        class: 'lh-month-cell' + (k === t ? ' lh-month-today' : '') + (p > 0 ? ' lh-month-on' : ''),
        style: p > 0 ? 'background:rgba(255,185,193,' + (0.22 + p / 100 * 0.6).toFixed(2) + ')' : '',
        title: shortDate(k) + ' — ' + p + '%'
      }, el('span', { class: 'lh-month-day', text: String(dayN) })));
    }
    add(mc, grid);
    var lg = el('div', { class: 'lh-legend' });
    add(lg, el('i', { style: 'background:rgba(255,185,193,.22)' }), el('span', { text: 'أقل' }));
    add(lg, el('i', { style: 'background:rgba(255,185,193,.45)' }), el('span', { text: 'متوسط' }));
    add(lg, el('i', { style: 'background:rgba(255,185,193,.82)' }), el('span', { text: 'كامل' }));
    add(mc, lg);
    add(mc, el('p', { class: 'lh-month-line', text: 'أحسن يوم: ' + (best ? shortDate(best.k) + ' — ' + best.p + '%' : 'لسه') + ' · أيام مسجلة: ' + cnt }));
    add(wrap, mc);

    /* totals */
    var tot = el('section', { class: 'lh-card' });
    add(tot, el('h3', { class: 'lh-card-title', text: 'الأرقام كلها' }));
    var starsAll = sum(Object.keys(S.days).map(function (k) { return daySafe(k).stars; }));
    add(tot, statRow(
      stat('أيام مسجلة', String(cnt)),
      stat('أطول سلسلة', seqDays(function (k) { return dayPctOf(k) > 0; }) + ' يوم'),
      stat('نجوم', String(starsAll)),
      stat('نوتات', String(Object.keys(S.days).filter(function (k) { return daySafe(k).note; }).length))));
    add(tot, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'الأسبوع ده مقابل اللي فات' }));
    var thisWeek = days7.map(dayPctOf), lastWeek = [];
    for (var w = 7; w < 14; w++) lastWeek.push(dayPctOf(addDays(t, -w)));
    var avgThis = Math.round(sum(thisWeek) / 7), avgLast = Math.round(sum(lastWeek) / 7);
    add(tot, kv([
      ['متوسط الأسبوع ده', avgThis + '%'],
      ['متوسط الأسبوع اللي فات', avgLast + '%'],
      ['الفرق', avgThis === avgLast ? 'زي الأسبوع اللي فات' : (avgThis > avgLast ? 'أكتر بـ ' : 'أقل بـ ') + Math.abs(avgThis - avgLast) + '%'],
      ['أحسن يوم الأسبوع ده', (bestDay(days7, dayPctOf) ? shortDate(bestDay(days7, dayPctOf).k) : '—')]
    ]));
    add(tot, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'متوسط كل جهة — آخر ٣٠ يوم' }));
    add(tot, kv(AREAS.map(function (a) {
      return [a.glyph + ' ' + a.name, Math.round(sum(days30.map(function (k2) { return areaPctOf(k2, a); })) / 30) + '%'];
    })));
    add(wrap, tot);

    /* last 14 days */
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

    /* notes archive */
    var notes = Object.keys(S.days).filter(function (k) { return daySafe(k).note; }).sort().reverse();
    var nc = el('section', { class: 'lh-card' });
    add(nc, el('h3', { class: 'lh-card-title', text: 'ملاحظات الأيام' }));
    if (!notes.length) add(nc, emptyLine('لسه مفيش ملاحظات. أي حاجة تكتبيها في يوم هتتجمع هنا.'));
    notes.slice(0, EXPANDED.notes ? 100 : 6).forEach(function (k) {
      var li = el('div', { class: 'lh-item' });
      var mm = el('div', { class: 'lh-item-main' });
      add(mm, el('span', { text: daySafe(k).note }));
      add(mm, el('span', { class: 'lh-item-meta', text: shortDate(k) }));
      add(li, mm);
      add(nc, li);
    });
    var mbn = moreBtn('notes', notes.length, 6); if (mbn) add(nc, mbn);
    add(wrap, nc);

    /* battery */
    var bat = el('section', { class: 'lh-card lh-battery' });
    add(bat, el('h3', { class: 'lh-card-title', text: 'طاقتي' }));
    add(bat, el('p', { class: 'lh-card-hint', text: 'إمتى كنتي مليانة وإمتى كنتي مصفّية؟' }));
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
    add(bat, statRow(
      stat('أيام مليانة', countDays(days30, function (k) { return nOf(k).battery === 'full'; }) + '/30'),
      stat('أيام مصفّية', countDays(days30, function (k) { return nOf(k).battery === 'low'; }) + '/30')));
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

  function backToMan() {
    var row = el('div', { class: 'lh-pills' });
    add(row, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('man'); } },
      '\u2192 \u0631\u062c\u0648\u0639\u064a \u0644\u0645\u0627\u0646\u064a\u0641\u0633\u062a'));
    return row;
  }

  /* the way in, from the top of manifestation */
  function manInnerCard() {
    var days7 = lastNDays(7);
    var c = el('section', { class: 'lh-card' });
    withArt(c, '\u2726', '', 'lh-art-thin');
    add(c, el('span', { class: 'lh-eyebrow', text: '\u062c\u0648\u0651\u0647 \u0627\u0644\u0645\u0627\u0646\u064a\u0641\u0633\u062a' }));
    add(c, el('h3', { class: 'lh-card-title', text: 'السماع والأرقام' }));
    add(c, el('p', { class: 'lh-card-hint', text: 'تلات شاشات جوه المانيفست: أرقامك المتكررة، وسماع السبلمينال، وسماع السوبراليمينال.' }));
    var g = el('div', { class: 'lh-inner-grid' });
    [
      ['angel', '\u2727', 'أرقام ملائكية', S.angelLog.length ? S.angelLog.length + ' \u0645\u0631\u0629 \u0645\u0633\u062c\u0644\u0629' : '\u0644\u0633\u0647 \u0645\u0641\u064a\u0634'],
      ['sub', '\u266a', 'سبلمينال', Math.round(listenMinutes(LISTEN.sub, days7)) + ' \u062f \u0627\u0644\u0623\u0633\u0628\u0648\u0639'],
      ['supra', '\ud83d\udde3', 'سوبراليمينال', Math.round(listenMinutes(LISTEN.supra, days7)) + ' \u062f \u0627\u0644\u0623\u0633\u0628\u0648\u0639']
    ].forEach(function (x) {
      var b = el('button', { class: 'lh-inner-btn', type: 'button', onclick: function () { go(x[0]); } });
      add(b, el('span', { class: 'lh-inner-glyph', text: x[1] }));
      add(b, el('span', { class: 'lh-inner-name', text: x[2] }));
      add(b, el('span', { class: 'lh-inner-meta', text: x[3] }));
      add(b, el('span', { class: 'lh-inner-go', text: '\u2190' }));
      add(g, b);
    });
    add(c, g);
    return c;
  }

  /* ============================ angel numbers ============================ */
  var ANGEL_BASE = [
    ['111', 'بداية جديدة. القراءة الشائعة إنها بتلفت نظرك لأفكارك دلوقتي، فخلي بالك إنتي مركزة على إيه.'],
    ['222', 'توازن وصبر. بتتقرا كإنك في نص الطريق، ومحتاجة تمشي بخطوة ثابتة.'],
    ['333', 'تشجيع. بتتقرا كإن حد أو حاجة بتدعمك، ووقت تكملي اللي بدأتيه.'],
    ['444', 'ثبات وأمان. بتتقرا كإن الأساس اللي بتبنيه بيتقوى.'],
    ['555', 'تغيير جاي وحركة. بتتقرا كإن حاجة في روتينك أو شكلك على وشك تتغير.'],
    ['666', 'خلل في التوازن. القراءة الشائعة إنها دعوة تراجعي تركيزك، مش فأل وحش.'],
    ['777', 'توفيق وتعلّم. بتتقرا كوقت تتعلمي فيه حاجة جديدة وتثقي في نفسك.'],
    ['888', 'رزق وتوازن مادي. بتتقرا كإن فلوسك ومجهودك بيتحركوا في نفس الاتجاه.'],
    ['999', 'ختام دورة. بتتقرا كإن حاجة بتخلص عشان تبدأ حاجة تانية.'],
    ['1111', 'بوابة وبداية كبيرة. بتتقرا كتأكيد على نيتك، خصوصًا لو كنتي بتفكري في حاجة مهمة.']
  ];

  var AR_DIG = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  var FA_DIG = '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9';
  function toLatinDigits(v) {
    return String(v == null ? '' : v)
      .replace(/[\u0660-\u0669]/g, function (c) { return String(AR_DIG.indexOf(c)); })
      .replace(/[\u06f0-\u06f9]/g, function (c) { return String(FA_DIG.indexOf(c)); });
  }
  /* a clock time stays a clock time: 11:22 is its own number, not 1122 */
  function angelKey(raw) {
    var t = toLatinDigits(raw).trim();
    var m = t.match(/(\d{1,2})\s*[:.\u066b\u060c]\s*(\d{1,2})/);
    if (m) {
      var mm = m[2].length === 1 ? '0' + m[2] : m[2];
      return m[1] + ':' + mm;
    }
    return t.replace(/[^0-9]/g, '');
  }
  function isClockKey(k) { return String(k).indexOf(':') >= 0; }

  function angelMap() {
    var m = {};
    ANGEL_BASE.forEach(function (a) { m[a[0]] = a[1]; });
    var d = S.angelDefs || {};
    Object.keys(d).forEach(function (k) { if (d[k]) m[k] = d[k]; });
    S.angelLog.forEach(function (x) { if (m[x.num] == null) m[x.num] = ''; });
    return m;
  }
  function angelTotal(num) {
    var n = 0;
    S.angelLog.forEach(function (x) { if (x.num === num) n++; });
    return n;
  }
  function angelDayTotal(num, dayKey) {
    var n = 0;
    S.angelLog.forEach(function (x) { if (x.num === num && x.date === dayKey) n++; });
    return n;
  }
  function angelSeenDays(num) {
    var seen = {};
    S.angelLog.forEach(function (x) { if (x.num === num) seen[x.date] = 1; });
    return Object.keys(seen).length;
  }
  function logAngel(num) {
    num = angelKey(num);
    if (!num) return;
    S.angelLog.unshift({ id: uid(), num: String(num), date: today() });
    if (S.angelLog.length > 1200) S.angelLog.length = 1200;
    save(); draw();
  }

  function viewAngels() {
    var t = today(), days7 = lastNDays(7), days14 = lastNDays(14), mp = monthPrefix(t);
    var wrap = el('div');
    var map = angelMap();
    var baseNums = ANGEL_BASE.map(function (a) { return a[0]; });
    var nums = baseNums.slice();
    Object.keys(map).forEach(function (k) { if (nums.indexOf(k) < 0) nums.push(k); });

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '✧ أرقام' }));
    add(left, el('h2', { class: 'lh-view-title', text: 'أرقام ملائكية' }));
    add(left, el('p', { class: 'lh-view-line', text: 'كل رقم شوفتيه متكرر، سجليه. والتكرار بيرسملك صورة.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: String(S.angelLog.length) }));
    add(sc, el('span', { class: 'lh-view-done', text: 'مرة سجلتي' }));
    add(hd, sc);
    add(wrap, hd);
    add(wrap, backToMan());

    /* quick tap */
    var quick = el('section', { class: 'lh-card' });
    add(quick, el('span', { class: 'lh-eyebrow', text: 'بسرعة' }));
    add(quick, el('h3', { class: 'lh-card-title', text: 'شوفتي رقم؟ دوسي عليه' }));
    add(quick, el('p', { class: 'lh-card-hint', text: 'كل دوسة بتتسجل بالتاريخ والوقت، والعدد بيزيد لوحده.' }));
    var grid = el('div', { class: 'lh-numgrid' });
    nums.forEach(function (n) {
      var todayN = angelDayTotal(n, t);
      var btn = el('button', {
        class: 'lh-numbtn' + (todayN ? ' lh-numbtn-on' : ''), type: 'button',
        onclick: function () { logAngel(n); }
      });
      add(btn, el('b', { text: n }));
      add(btn, el('span', { text: todayN ? 'النهاردة ' + todayN : 'اضغطي' }));
      add(grid, btn);
    });
    add(quick, grid);
    add(quick, el('p', { class: 'lh-card-hint', style: 'margin-top:13px', text: 'شوفتيها على الساعة؟ الساعة بتتسجل زي ما هي (11:22) وبتتحسب لوحدها، مش 1122.' }));
    var clocks = el('div', { class: 'lh-pills' });
    ['11:11', '12:12', '10:10', '22:22', '11:22', '12:34', '23:23', '00:00'].forEach(function (ck) {
      var on = angelDayTotal(ck, t);
      add(clocks, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { logAngel(ck); }
      }, '\u231a ' + ck));
    });
    add(quick, clocks);
    add(quick, addForm({
      fields: [{ key: 'num', type: 'text', ph: 'أو اكتبي رقم: 1010 أو 11:22' }],
      required: 'num',
      addLabel: 'سجلي',
      add: function (v) { var n = angelKey(v.num); if (n) logAngel(n); }
    }));
    add(wrap, quick);

    /* stats */
    var counts = nums.map(function (n) { return { n: n, c: angelTotal(n), d: angelSeenDays(n) }; })
      .filter(function (x) { return x.c > 0; })
      .sort(function (a, b) { return b.c - a.c; });
    var st = el('section', { class: 'lh-card' });
    add(st, el('span', { class: 'lh-eyebrow', text: 'الأرقام' }));
    add(st, el('h3', { class: 'lh-card-title', text: 'إيه اللي بيتكرر' }));
    add(st, statRow(
      stat('كل المرات', String(S.angelLog.length)),
      stat('أرقام مختلفة', String(counts.length)),
      stat('الأسبوع', String(S.angelLog.filter(function (x) { return days7.indexOf(x.date) >= 0; }).length)),
      stat('الشهر', String(S.angelLog.filter(function (x) { return inMonth(x.date, mp); }).length))));
    if (counts.length) {
      add(st, kv(counts.slice(0, 5).map(function (x) { return [x.n, x.c + ' مرة · ' + x.d + ' يوم']; })));
      add(st, el('p', { class: 'lh-card-hint', text: 'أكتر رقم بيتكرر معاك: ' + counts[0].n + '.' }));
    } else {
      add(st, emptyLine('لسه مفيش أرقام مسجلة. أول رقم تشوفيه دوسي عليه من فوق.'));
    }
    add(st, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'آخر ١٤ يوم' }));
    add(st, miniBars(days14.map(function (k) { return S.angelLog.filter(function (x) { return x.date === k; }).length; }), weekdayCap(days14)));
    add(wrap, st);

    /* meanings */
    var mc = el('section', { class: 'lh-card' });
    add(mc, el('span', { class: 'lh-eyebrow', text: 'المعاني' }));
    add(mc, el('h3', { class: 'lh-card-title', text: 'كل رقم وقراءته' }));
    add(mc, el('p', { class: 'lh-card-hint', text: 'دي القراءة الشائعة لكل رقم، مش وعد بحاجة هتحصل. خديها كإشارة تفكري فيها.' }));
    var order = counts.map(function (x) { return x.n; });
    nums.forEach(function (n) { if (order.indexOf(n) < 0) order.push(n); });
    order.slice(0, EXPANDED.angels ? 60 : 6).forEach(function (n) {
      var c = angelTotal(n);
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: n }));
      add(m, el('span', { class: 'lh-item-meta', text: c ? c + ' مرة · ' + angelSeenDays(n) + ' يوم' : 'لسه مسجلتيهوش' }));
      add(head, m);
      add(head, el('button', { class: 'lh-step', type: 'button', 'aria-label': 'سجلي', onclick: function () { logAngel(n); } }, '+'));
      add(row, head);
      add(row, el('p', { class: 'lh-angel-mean', text: map[n] || (isClockKey(n) ? 'الساعة دي متسجلة لوحدها. لو ليها قراءة عندك، ضيفيها تحت.' : 'اكتبي إنتي قراءتك للرقم ده.') }));
      add(mc, row);
    });
    var mb = moreBtn('angels', order.length, 6); if (mb) add(mc, mb);
    add(mc, addForm({
      fields: [{ key: 'num', type: 'text', ph: 'رقم جديد، مثل 1010 أو 11:22' }, { key: 'mean', type: 'text', ph: 'قراءته عندك' }],
      required: 'num',
      addLabel: 'ضيفي',
      add: function (v) {
        var n = angelKey(v.num);
        if (!n) return;
        S.angelDefs[n] = v.mean.trim() || (angelMap()[n] || '');
        save(); draw();
      }
    }));
    add(wrap, mc);

    /* history */
    var hc = el('section', { class: 'lh-card' });
    add(hc, el('span', { class: 'lh-eyebrow', text: 'السجل' }));
    add(hc, el('h3', { class: 'lh-card-title', text: 'كل مرة' }));
    if (!S.angelLog.length) add(hc, emptyLine('السجل فاضي. أول دوسة هتظهر هنا.'));
    S.angelLog.slice(0, EXPANDED.anghist ? 200 : 8).forEach(function (x) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: x.num }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(x.date) }));
      add(li, m);
      add(li, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S.angelLog.splice(S.angelLog.indexOf(x), 1); save(); draw(); }
      }, '×'));
      add(hc, li);
    });
    var mbh = moreBtn('anghist', S.angelLog.length, 8); if (mbh) add(hc, mbh);
    add(wrap, hc);
    return wrap;
  }

  /* ============================ medical record ============================ */
  var BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'مش عارفة'];
  function med() {
    if (!S.med) S.med = { blood: '', height: '', weight: '', allergies: [], meds: [], conditions: [], surgeries: [], vaccines: [], labs: [], family: [], doctors: [], appts: [], visits: [] };
    return S.med;
  }
  function medList(card, title, key, fields, empty, render) {
    var m = med();
    m[key] = m[key] || [];
    add(card, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:13px', text: title }));
    if (!m[key].length) add(card, emptyLine(empty));
    m[key].slice().reverse().forEach(function (item) {
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var box = el('div', { class: 'lh-item-main' });
      add(box, el('b', { text: render(item)[0] }));
      add(box, el('span', { class: 'lh-item-meta', text: render(item)[1] || '—' }));
      add(head, box);
      add(head, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { m[key].splice(m[key].indexOf(item), 1); save(); draw(); }
      }, '×'));
      add(row, head);
      add(card, row);
    });
    add(card, addForm({
      fields: fields,
      required: fields[0].key,
      addLabel: 'ضيفي',
      add: function (v) {
        var item = { id: uid() };
        fields.forEach(function (f) { item[f.key] = String(v[f.key] || '').trim(); });
        if (!item[fields[0].key]) return;
        m[key].push(item); save(); draw();
      }
    }));
  }
  function viewMed() {
    var t = today();
    var m = med();
    var wrap = el('div');
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    var vh = el('div', { class: 'lh-view-head-ico' });
    add(vh, areaIcon('body', 'lg'));
    add(vh, el('span', { class: 'lh-eyebrow', text: 'صحة' }));
    add(left, vh);
    add(left, el('h2', { class: 'lh-view-title', text: 'سجلي الطبي' }));
    add(left, el('p', { class: 'lh-view-line', text: 'فصيلة الدم، الحساسية، الأدوية، الأمراض، العمليات، التطعيمات، التحاليل، التاريخ العائلي، الدكاترة والمواعيد، وسجل الزيارات.' }));
    add(hd, left);
    add(wrap, hd);

    add(wrap, el('p', { class: 'lh-card-hint', style: 'margin:8px 2px 0', text: 'الملف بيتبني مع الوقت. مش لازم تكمليه النهاردة — أي حاجة تضيفيها بتقعد هنا وبتظهر في الملخص.' }));
    var priv = el('div', { class: 'lh-pills' });
    add(priv, el('span', { class: 'lh-pill lh-pill-soft', style: 'border-style:solid', text: 'محفوظ على المتصفح ده بس — مش مرفوع على الموقع.' }));
    add(wrap, priv);
    var bl = el('div', { class: 'lh-pills' });
    add(bl, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('body'); } }, '\u2192 \u0631\u062c\u0648\u0639\u064a \u0644\u062c\u0633\u0645'));
    add(wrap, bl);

    /* basics */
    var bc = el('section', { class: 'lh-card' });
    withArt(bc, '\u2695', '', 'lh-art-thin');
    add(bc, el('span', { class: 'lh-eyebrow', text: 'الأساسيات' }));
    add(bc, el('h3', { class: 'lh-card-title', text: 'فصيلة الدم والقياسات' }));
    var b1 = el('div', { class: 'lh-note' });
    add(b1, el('span', { class: 'lh-field-label', text: 'فصيلة الدم' }));
    var sel = el('select', { class: 'lh-add-num' });
    BLOOD.forEach(function (b) { add(sel, el('option', { value: b }, b)); });
    sel.value = m.blood || 'مش عارفة';
    sel.addEventListener('change', function () { m.blood = sel.value; save(); draw(); });
    add(b1, sel);
    add(bc, b1);
    add(bc, goalInput('الطول', num(m.height) || 0, function (v) { m.height = v; }, 'سم', 1));
    add(bc, goalInput('الوزن', num(m.weight) || 0, function (v) { m.weight = v; }, 'كجم', 1));
    if (num(m.height) > 0 && num(m.weight) > 0) {
      var bmi = num(m.weight) / Math.pow(num(m.height) / 100, 2);
      add(bc, el('p', { class: 'lh-card-hint', text: 'مؤشر كتلة الجسم: ' + round1(bmi) + ' (محسوب من الطول والوزن اللي كتبتيهم).' }));
    }
    add(wrap, bc);

    /* allergies, meds, conditions */
    var ac = el('section', { class: 'lh-card' });
    add(ac, el('span', { class: 'lh-eyebrow', text: 'مهم' }));
    add(ac, el('h3', { class: 'lh-card-title', text: 'حساسية وأدوية وحالات' }));
    medList(ac, 'الحساسية', 'allergies', [{ key: 'name', type: 'text', ph: 'من إيه' }, { key: 'reaction', type: 'text', ph: 'إيه اللي بيحصل' }], 'لسه مفيش حساسية مسجلة.', function (x) { return [x.name, x.reaction]; });
    medList(ac, 'أدوية باخدها دلوقتي', 'meds', [{ key: 'name', type: 'text', ph: 'اسم الدوا' }, { key: 'dose', type: 'text', ph: 'الجرعة' }, { key: 'freq', type: 'text', ph: 'كل قد إيه' }], 'لسه مفيش أدوية.', function (x) { return [x.name, [x.dose, x.freq].filter(Boolean).join(' · ')]; });
    medList(ac, 'أمراض أو حالات مزمنة', 'conditions', [{ key: 'name', type: 'text', ph: 'الحالة' }, { key: 'since', type: 'text', ph: 'من إمتى' }, { key: 'note', type: 'text', ph: 'ملاحظة' }], 'لسه مفيش حالات مسجلة.', function (x) { return [x.name, [x.since, x.note].filter(Boolean).join(' · ')]; });
    add(wrap, ac);

    /* surgeries + vaccines */
    var sc2 = el('section', { class: 'lh-card' });
    add(sc2, el('span', { class: 'lh-eyebrow', text: 'تاريخ' }));
    add(sc2, el('h3', { class: 'lh-card-title', text: 'عمليات وتطعيمات' }));
    medList(sc2, 'عمليات', 'surgeries', [{ key: 'name', type: 'text', ph: 'اسم العملية' }, { key: 'date', type: 'date' }, { key: 'hospital', type: 'text', ph: 'المستشفى' }], 'لسه مفيش عمليات.', function (x) { return [x.name, [x.date ? shortDate(x.date) : '', x.hospital].filter(Boolean).join(' · ')]; });
    medList(sc2, 'تطعيمات', 'vaccines', [{ key: 'name', type: 'text', ph: 'التطعيم' }, { key: 'date', type: 'date' }, { key: 'dose', type: 'text', ph: 'الجرعة' }], 'لسه مفيش تطعيمات مسجلة.', function (x) { return [x.name, [x.date ? shortDate(x.date) : '', x.dose].filter(Boolean).join(' · ')]; });
    add(wrap, sc2);

    /* labs */
    var lc = el('section', { class: 'lh-card' });
    add(lc, el('span', { class: 'lh-eyebrow', text: 'تحاليل' }));
    add(lc, el('h3', { class: 'lh-card-title', text: 'نتايج التحاليل' }));
    add(lc, el('p', { class: 'lh-card-hint', text: 'اسم التحليل، النتيجة، والوحدة أو المعدل الطبيعي لو مكتوب.' }));
    medList(lc, 'التحاليل', 'labs', [{ key: 'name', type: 'text', ph: 'اسم التحليل' }, { key: 'date', type: 'date' }, { key: 'result', type: 'text', ph: 'النتيجة' }, { key: 'ref', type: 'text', ph: 'المعدل الطبيعي' }], 'لسه مفيش تحاليل.', function (x) { return [x.name, [x.result, x.ref].filter(Boolean).join(' · ') + (x.date ? ' · ' + shortDate(x.date) : '')]; });
    add(wrap, lc);

    /* family */
    var fc = el('section', { class: 'lh-card' });
    add(fc, el('span', { class: 'lh-eyebrow', text: 'العيلة' }));
    add(fc, el('h3', { class: 'lh-card-title', text: 'التاريخ العائلي' }));
    medList(fc, 'التاريخ العائلي', 'family', [{ key: 'who', type: 'text', ph: 'مين (أم، أب، جدّة...)' }, { key: 'condition', type: 'text', ph: 'الحالة' }], 'لسه مفيش تاريخ عائلي مسجل.', function (x) { return [x.who, x.condition]; });
    add(wrap, fc);

    /* doctors */
    var dc = el('section', { class: 'lh-card' });
    add(dc, el('span', { class: 'lh-eyebrow', text: 'الدكاترة' }));
    add(dc, el('h3', { class: 'lh-card-title', text: 'دكاترتي' }));
    medList(dc, 'الدكاترة', 'doctors', [{ key: 'name', type: 'text', ph: 'اسم الدكتور' }, { key: 'spec', type: 'text', ph: 'التخصص' }, { key: 'phone', type: 'text', ph: 'التليفون' }], 'لسه مفيش دكاترة.', function (x) { return [x.name + (x.spec ? ' · ' + x.spec : ''), x.phone]; });
    add(wrap, dc);

    /* appointments + visits */
    var vc = el('section', { class: 'lh-card' });
    add(vc, el('span', { class: 'lh-eyebrow', text: 'المواعيد' }));
    add(vc, el('h3', { class: 'lh-card-title', text: 'مواعيد جاية وزيارات' }));
    medList(vc, 'مواعيد جاية', 'appts', [{ key: 'date', type: 'date' }, { key: 'with', type: 'text', ph: 'مع مين' }, { key: 'note', type: 'text', ph: 'ملاحظة' }], 'لسه مفيش مواعيد.', function (x) {
      var dd = x.date ? Math.round((parseKey(x.date) - parseKey(t)) / 86400000) : null;
      return [x.with, (x.date ? shortDate(x.date) : '') + (dd == null ? '' : dd === 0 ? ' · النهاردة' : dd > 0 ? ' · باقي ' + dd + ' يوم' : ' · فات ' + Math.abs(dd) + ' يوم')];
    });
    medList(vc, 'سجل الزيارات', 'visits', [{ key: 'date', type: 'date' }, { key: 'doctor', type: 'text', ph: 'عند مين' }, { key: 'reason', type: 'text', ph: 'السبب' }, { key: 'note', type: 'text', ph: 'اللي اتقال' }], 'لسه مفيش زيارات.', function (x) { return [x.doctor + (x.reason ? ' · ' + x.reason : ''), x.date ? shortDate(x.date) : '']; });
    add(wrap, vc);

    /* symptom log */
    var sy = el('section', { class: 'lh-card' });
    add(sy, el('span', { class: 'lh-eyebrow', text: 'أعراض' }));
    add(sy, el('h3', { class: 'lh-card-title', text: 'سجل الأعراض' }));
    add(sy, el('p', { class: 'lh-card-hint', text: 'كل مرة تحسي فيها بحاجة: النوع، إمتى، شدته، قد إيه قعد، كنتي بتعملي إيه، وإيه اللي خففه.' }));
    m.symptoms = m.symptoms || [];
    var quick = el('div', { class: 'lh-pills' });
    ['غثيان', 'ضيق تنفس', 'دوخة', 'صداع', 'تقلصات', 'خفقان'].forEach(function (nm) {
      add(quick, el('button', {
        class: 'lh-pill', type: 'button',
        onclick: function () {
          m.symptoms.push({ id: uid(), type: nm, date: t, time: '', severity: '', dur: '', trigger: '', helped: '', note: '' });
          save(); draw();
        }
      }, '+ ' + nm));
    });
    add(sy, quick);
    add(sy, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'دوسة على النوع بتسجل حلقة بتاريخ النهاردة، وتقدري تكملي التفاصيل من القايمة تحت.' }));
    if (!m.symptoms.length) add(sy, emptyLine('لسه مفيش حلقات مسجلة.'));
    m.symptoms.slice().reverse().forEach(function (x) {
      var open = !!EXPANDED['sym' + x.id];
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var box = el('div', { class: 'lh-item-main' });
      add(box, el('b', { text: x.type }));
      add(box, el('span', { class: 'lh-item-meta', text: [x.date ? shortDate(x.date) : '', x.time, x.severity ? 'شدة ' + x.severity : '', x.dur ? x.dur + ' دقيقة' : ''].filter(Boolean).join(' · ') }));
      add(head, box);
      add(head, el('button', { class: 'lh-bar-btn', type: 'button', onclick: function () { EXPANDED['sym' + x.id] = !open; draw(); } }, open ? 'أقل' : 'تفاصيل'));
      add(head, el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: function () { m.symptoms.splice(m.symptoms.indexOf(x), 1); save(); draw(); } }, '×'));
      add(row, head);
      if (open) {
        var eb = el('div', { class: 'lh-note' });
        add(eb, el('span', { class: 'lh-field-label', text: 'الشدة (١-٥)' }));
        var sev = el('div', { class: 'lh-pills' });
        ['1', '2', '3', '4', '5'].forEach(function (v) {
          add(sev, el('button', {
            class: 'lh-pill' + (String(x.severity) === v ? ' lh-pill-on' : ''), type: 'button',
            onclick: function () { x.severity = String(x.severity) === v ? '' : v; save(); draw(); }
          }, v));
        });
        add(eb, sev);
        [['time', 'الوقت', 'text'], ['dur', 'قعد كام دقيقة', 'number'], ['trigger', 'كنتي بتعملي إيه', 'text'], ['helped', 'إيه اللي خففه', 'text'], ['note', 'ملاحظات', 'text']].forEach(function (f) {
          var line = el('div', { class: 'lh-note', style: 'margin-top:8px' });
          add(line, el('span', { class: 'lh-field-label', text: f[1] }));
          var i2 = el('input', { type: f[2] === 'number' ? 'number' : 'text', class: 'lh-add-num', value: x[f[0]] || '', placeholder: f[1] });
          i2.addEventListener('change', function () { x[f[0]] = i2.value; save(); draw(); });
          add(line, i2);
          add(eb, line);
        });
        var dt = el('input', { type: 'date', class: 'lh-add-date', value: x.date || '' });
        dt.addEventListener('change', function () { x.date = dt.value; save(); draw(); });
        add(eb, dt);
        add(row, eb);
      }
      add(sy, row);
    });
    add(sy, el('button', {
      class: 'lh-daily-btn', type: 'button', style: 'margin-top:12px',
      onclick: function () { window.print(); }
    }, 'اطبعي ملخص للطبيب'));
    add(sy, el('p', { class: 'lh-card-hint', style: 'margin-top:6px', text: 'الملخص بيطلع فصيلة الدم والحساسية والأدوية والحالات، وبعده كل حلقات الأعراض بالتفاصيل.' }));
    add(wrap, sy);

    /* printable summary */
    var pr = el('div', { class: 'lh-print' });
    add(pr, el('h2', { text: 'ملخص طبي — ' + 'لوحة حياتي' }));
    add(pr, el('p', { text: 'اتطبع في ' + longDate(t) }));
    add(pr, el('p', { text: 'فصيلة الدم: ' + (m.blood || '—') + ' · الطول: ' + (m.height || '—') + ' سم · الوزن: ' + (m.weight || '—') + ' كجم' }));
    add(pr, el('p', { text: 'الحساسية: ' + ((m.allergies || []).map(function (a) { return a.name + (a.reaction ? ' (' + a.reaction + ')' : ''); }).join('، ') || '—') }));
    add(pr, el('p', { text: 'أدوية: ' + ((m.meds || []).map(function (a) { return a.name + (a.dose ? ' ' + a.dose : ''); }).join('، ') || '—') }));
    add(pr, el('p', { text: 'حالات مزمنة: ' + ((m.conditions || []).map(function (a) { return a.name; }).join('، ') || '—') }));
    add(pr, el('h3', { text: 'حلقات الأعراض' }));
    (m.symptoms || []).slice().sort(function (a, b) { return (a.date || '') < (b.date || '') ? -1 : 1; }).forEach(function (x) {
      add(pr, el('p', { text: [x.date ? shortDate(x.date) : '', x.time, x.type, x.severity ? 'شدة ' + x.severity + '/5' : '', x.dur ? x.dur + ' دقيقة' : '', x.trigger ? 'وقت: ' + x.trigger : '', x.helped ? 'خففه: ' + x.helped : '', x.note ? 'ملاحظات: ' + x.note : ''].filter(Boolean).join(' — ') }));
    });
    add(wrap, pr);
    return wrap;
  }

  /* ============================ moon ============================ */
  var MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
  var SYN = 29.530588853;
  var MOON_PHASES = [
    ['محاق', '\ud83c\udf11'],
    ['هلال أول', '\ud83c\udf12'],
    ['تربيع أول', '\ud83c\udf13'],
    ['أحدب أول', '\ud83c\udf14'],
    ['بدر', '\ud83c\udf15'],
    ['أحدب أخير', '\ud83c\udf16'],
    ['تربيع أخير', '\ud83c\udf17'],
    ['هلال أخير', '\ud83c\udf18']
  ];
  var MOON_MEAN = [
    'محاق: بداية هادية. بيتقال إنه وقت تخطيط ونية جديدة، مش وقت تنفيذ.',
    'هلال أول: حركة. بيتقال إنه وقت أول خطوة صغيرة ناحية اللي ناويه.',
    'تربيع أول: دفع. بيتقال إنه وقت عقبات بسيطة بتخليكي تشدي حيلك.',
    'أحدب أول: تعديل. بيتقال إنه وقت مراجعة وتظبيط قبل الذروة.',
    'بدر: ذروة ووضوح. بيتقال إنه وقت طاقة عالية ونتايج باينة.',
    'أحدب أخير: تنظيم. بيتقال إنه وقت شكر وترتيب وتخفيف اللي مش محتاجاه.',
    'تربيع أخير: مراجعة. بيتقال إنه وقت تسألي نفسك إيه اللي نفع وإيه اللي لأ.',
    'هلال أخير: راحة. بيتقال إنه وقت تفريغ وسكون قبل بداية جديدة.'
  ];
  function moonAge(dateKey) {
    var ms = parseKey(dateKey).getTime() - MOON_REF;
    var d = ms / 86400000;
    return ((d % SYN) + SYN) % SYN;
  }
  function moonInfo(dateKey) {
    var age = moonAge(dateKey);
    var f = age / SYN;
    var ix = Math.floor(f * 8 + 0.5) % 8;
    return {
      age: age,
      ix: ix,
      name: MOON_PHASES[ix][0],
      glyph: MOON_PHASES[ix][1],
      illum: Math.round((1 - Math.cos(2 * Math.PI * f)) / 2 * 100)
    };
  }
  function moonNext(dateKey) {
    var age = moonAge(dateKey);
    var toNew = SYN - age;
    var toFull = age <= SYN / 2 ? SYN / 2 - age : SYN - age + SYN / 2;
    return { newIn: Math.round(toNew), fullIn: Math.round(toFull) };
  }
  function viewMoon() {
    var t = today();
    var wrap = el('div');
    var mi = moonInfo(t), nx = moonNext(t);

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    var vh = el('div', { class: 'lh-view-head-ico' });
    add(vh, areaIcon('soul', 'lg'));
    add(vh, el('span', { class: 'lh-eyebrow', text: 'روحي وديني' }));
    add(left, vh);
    add(left, el('h2', { class: 'lh-view-title', text: 'دورة القمر' }));
    add(left, el('p', { class: 'lh-view-line', text: 'القمر النهاردة، والمرحلة اللي جاية، والشهر القمري. وبتسجلي إحساسك في كل مرحلة لو حبيتي.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: mi.illum + '%' }));
    add(sc, el('span', { class: 'lh-view-done', text: 'نور القمر' }));
    add(hd, sc);
    add(wrap, hd);

    var bl = el('div', { class: 'lh-pills' });
    add(bl, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('soul'); } }, '\u2192 \u0631\u062c\u0648\u0639\u064a \u0644\u0631\u0648\u062d\u064a'));
    add(wrap, bl);

    /* today */
    var tc = el('section', { class: 'lh-card' });
    withArt(tc, '\u263e', '', 'lh-art-thin');
    add(tc, el('span', { class: 'lh-eyebrow', text: 'النهاردة' }));
    add(tc, el('h3', { class: 'lh-card-title', text: mi.glyph + ' ' + mi.name }));
    add(tc, el('p', { class: 'lh-card-hint', text: 'عمر القمر ' + Math.floor(mi.age) + ' يوم من ' + Math.round(SYN) + '، ونوره ' + mi.illum + '%.' }));
    add(tc, statRow(
      stat('المرحلة', mi.name),
      stat('عمر القمر', Math.floor(mi.age) + ' يوم'),
      stat('قمر جديد بعد', nx.newIn + ' يوم'),
      stat('بدر بعد', nx.fullIn + ' يوم')));
    add(tc, el('p', { class: 'lh-card-hint', text: 'قمر جديد: ' + shortDate(addDays(t, nx.newIn)) + ' · بدر: ' + shortDate(addDays(t, nx.fullIn)) + '.' }));
    add(wrap, tc);

    /* 30 day strip */
    var sc2 = el('section', { class: 'lh-card' });
    add(sc2, el('span', { class: 'lh-eyebrow', text: 'الشهر القمري' }));
    add(sc2, el('h3', { class: 'lh-card-title', text: 'التلاتين يوم الجايين' }));
    var strip = el('div', { class: 'lh-moonstrip' });
    for (var i = 0; i < 30; i++) {
      var k = addDays(t, i);
      var m = moonInfo(k);
      var cell = el('div', { class: 'lh-mooncell' + (i === 0 ? ' on' : '') });
      add(cell, el('span', { class: 'lh-moonglyph', text: m.glyph }));
      add(cell, el('span', { class: 'lh-moonday', text: String(parseKey(k).getDate()) }));
      strip.appendChild(cell);
    }
    add(sc2, strip);
    var legend = el('div', { class: 'lh-legend' });
    [['محاق', 0], ['تربيع أول', 2], ['بدر', 4], ['تربيع أخير', 6]].forEach(function (x) {
      add(legend, el('i', { text: MOON_PHASES[x[1]][1] }), el('span', { text: x[0] }));
    });
    add(sc2, legend);
    add(wrap, sc2);

    /* her own cycle starts, against the moon (facts, no claims) */
    var cs = (S.periodCycles || []).slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    var cc = el('section', { class: 'lh-card' });
    add(cc, el('span', { class: 'lh-eyebrow', text: 'دورتك والقمر' }));
    add(cc, el('h3', { class: 'lh-card-title', text: 'كل دورة بدأت في أنهي مرحلة' }));
    add(cc, el('p', { class: 'lh-card-hint', text: 'ده مجرد ربط بالتاريخ: كل بداية دورة سجلتيها، والقمر كان في أنهي مرحلة اليوم ده.' }));
    if (!cs.length) {
      add(cc, emptyLine('سجلي دورتك في جسم، وهنا هيبان القمر كان في أنهي مرحلة.'));
    } else {
      add(cc, kv(cs.slice(-6).reverse().map(function (c) {
        var mm = moonInfo(c.start);
        return [shortDate(c.start), mm.glyph + ' ' + mm.name];
      })));
    }
    add(wrap, cc);

    /* her last start, and the pattern across starts */
    var pat = el('section', { class: 'lh-card' });
    add(pat, el('span', { class: 'lh-eyebrow', text: 'الربط بدورتك' }));
    add(pat, el('h3', { class: 'lh-card-title', text: 'آخر دورة والقمر' }));
    if (cs.length) {
      var lastC = cs[cs.length - 1];
      var lm = moonInfo(lastC.start);
      add(pat, el('p', { class: 'lh-daily-line', text: lm.glyph + ' ' + lm.name }));
      add(pat, el('p', { class: 'lh-card-hint', text: 'دورتك اللي بدأت ' + shortDate(lastC.start) + ' كان القمر فيها ' + lm.name + ' (نوره ' + lm.illum + '%).' }));
      add(pat, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: MOON_MEAN[lm.ix] }));
      var tally = {};
      cs.forEach(function (c) {
        var mm3 = moonInfo(c.start);
        tally[mm3.name] = (tally[mm3.name] || 0) + 1;
      });
      var top = Object.keys(tally).sort(function (a, b) { return tally[b] - tally[a]; })[0];
      if (cs.length >= 2) {
        add(pat, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'أكتر مرحلة تكررت مع بداية دورتك: ' + top + ' (' + tally[top] + ' من ' + cs.length + ').' }));
      } else {
        add(pat, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'سجلي دورتين أو أكتر عشان النمط يبان.' }));
      }
      add(pat, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'ده ربط بالتاريخ مش سبب: القمر مش بيمنع أو بيسبب حاجة، بس بيسهل إنك تشوفي لو في نمط ثابت عندك.' }));
    } else {
      add(pat, emptyLine('أول ما تسجلي بداية دورة في جسم، هقولك القمر كان في أنهي مرحلة اليوم ده.'));
    }
    add(wrap, pat);

    /* how each phase felt */
    var nc = el('section', { class: 'lh-card' });
    add(nc, el('span', { class: 'lh-eyebrow', text: 'إحساسي' }));
    add(nc, el('h3', { class: 'lh-card-title', text: 'المرحلة دي حسيت إيه' }));
    add(nc, el('p', { class: 'lh-card-hint', text: 'دوسة على اللي وصلك في المرحلة الحالية. بتتحفظ بالتاريخ، وبترجعي تشوفيها في السجل.' }));
    var d = S.moonNotes[t] || (S.moonNotes[t] = {});
    d.tags = d.tags || [];
    var chips = el('div', { class: 'lh-pills' });
    [['energy', 'طاقة عالية'], ['calm', 'هدوء'], ['tension', 'توتر'], ['withdraw', 'انسحاب'], ['grateful', 'امتنان'], ['sleepy', 'نوم كتير'], ['clear', 'صفاء ذهني'], ['heavy', 'تقيل']].forEach(function (x) {
      var on = d.tags.indexOf(x[0]) >= 0;
      add(chips, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () {
          var i2 = d.tags.indexOf(x[0]);
          if (i2 >= 0) d.tags.splice(i2, 1); else d.tags.push(x[0]);
          save(); draw();
        }
      }, x[1]));
    });
    add(nc, chips);
    var nb = el('div', { class: 'lh-note', style: 'margin-top:10px' });
    var inp = el('input', { type: 'text', placeholder: 'ملاحظة عن اليوم', value: d.note || '' });
    inp.addEventListener('input', function () { d.note = inp.value; save(); });
    add(nb, inp);
    add(nc, nb);
    var keys = Object.keys(S.moonNotes || {}).filter(function (k2) { return (S.moonNotes[k2].tags || []).length || S.moonNotes[k2].note; }).sort().reverse().slice(0, 8);
    if (keys.length) {
      add(nc, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:12px', text: 'آخر المرات' }));
      add(nc, kv(keys.map(function (k2) {
        var x = S.moonNotes[k2];
        var mm2 = moonInfo(k2);
        var labs = x.tags.map(function (tg) {
          return { energy: 'طاقة', calm: 'هدوء', tension: 'توتر', withdraw: 'انسحاب', grateful: 'امتنان', sleepy: 'نوم', clear: 'صفاء', heavy: 'تقيل' }[tg] || tg;
        }).join(' · ');
        return [shortDate(k2) + ' ' + mm2.glyph, labs || x.note || ''];
      })));
    }
    add(wrap, nc);
    return wrap;
  }

  /* ============================ period ============================ */
  var FLOWS = [['spot', 'نقطة'], ['light', 'خفيف'], ['med', 'متوسط'], ['heavy', 'غزير']];
  var PCOLORS = [['red', 'أحمر'], ['dark', 'غامق'], ['brown', 'بني'], ['pink', 'وردي']];
  var CLOTS = [['none', 'مفيش'], ['small', 'صغيرة'], ['big', 'كبيرة']];
  var CRAMPS = [['0', 'مفيش'], ['1', 'خفيف'], ['2', 'متوسط'], ['3', 'شديد']];
  var PSYMS = [['head', 'صداع'], ['back', 'ضهر'], ['nausea', 'غثيان'], ['tired', 'تعب'], ['crave', 'شهية'], ['acne', 'حب شباب'], ['mood', 'مزاج'], ['bloat', 'انتفاخ']];
  var MOODS = [['up', 'مبسوطة'], ['ok', 'عادية'], ['low', 'متضايقة'], ['sens', 'حساسة']];
  var ENERG = [['high', 'عالي'], ['mid', 'متوسط'], ['low', 'واطي']];
  var PRODS = [['pad', 'فوط'], ['tampon', 'تامبون'], ['cup', 'كامن'], ['cloth', 'فوط قماش']];

  function pday(date) {
    if (!S.periodDays) S.periodDays = {};
    if (!S.periodDays[date]) S.periodDays[date] = {};
    return S.periodDays[date];
  }
  function pdays() { if (!S.periodCycles) S.periodCycles = []; return S.periodCycles; }
  function pSeg(date, key, items) {
    var d = pday(date), row = el('div', { class: 'lh-pills' });
    items.forEach(function (it) {
      var on = String(d[key] || '') === String(it[0]);
      add(row, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { if (on) delete d[key]; else d[key] = it[0]; save(); draw(); }
      }, it[1]));
    });
    return row;
  }
  function pMulti(date, key, items) {
    var d = pday(date);
    d[key] = d[key] || [];
    var row = el('div', { class: 'lh-pills' });
    items.forEach(function (it) {
      var on = d[key].indexOf(it[0]) >= 0;
      add(row, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () {
          var i = d[key].indexOf(it[0]);
          if (i >= 0) d[key].splice(i, 1); else d[key].push(it[0]);
          save(); draw();
        }
      }, it[1]));
    });
    return row;
  }
  function pStat(date) {
    var n = 0;
    Object.keys(pday(date)).forEach(function (k) { if (k !== 'syms' && k !== 'mood' && k !== 'energy') n++; });
    return n;
  }
  function periodStats() {
    var cs = pdays().slice().sort(function (a, b) { return a.start < b.start ? -1 : 1; });
    var gaps = [];
    for (var i = 1; i < cs.length; i++) {
      var g = Math.round((parseKey(cs[i].start) - parseKey(cs[i - 1].start)) / 86400000);
      if (g > 10 && g < 90) gaps.push(g);
    }
    var avg = gaps.length ? Math.round(sum(gaps) / gaps.length) : (num(S.cycle.len) || 28);
    var short = gaps.length ? Math.min.apply(null, gaps) : avg;
    var long = gaps.length ? Math.max.apply(null, gaps) : avg;
    var last = cs.length ? cs[cs.length - 1].start : (S.cycle.last || '');
    var next = last ? addDays(last, avg) : '';
    return { list: cs, gaps: gaps, avg: avg, short: short, long: long, last: last, next: next };
  }
  function viewPeriod() {
    var t = today();
    var wrap = el('div');
    var st = periodStats();

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    var vh = el('div', { class: 'lh-view-head-ico' });
    add(vh, areaIcon('body', 'lg'));
    add(vh, el('span', { class: 'lh-eyebrow', text: 'الدورة' }));
    add(left, vh);
    add(left, el('h2', { class: 'lh-view-title', text: 'الدورة بالتفصيل' }));
    add(left, el('p', { class: 'lh-view-line', text: 'كل يوم بيتسجل لوحده: النزول واللون والتقلصات والأعراض والمنتجات والنوم. ومنه بحسبلك الدورة الجاية والتبويض.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: st.avg + ' يوم' }));
    add(sc, el('span', { class: 'lh-view-done', text: 'متوسط الدورة' }));
    add(hd, sc);
    add(wrap, hd);

    var bl = el('div', { class: 'lh-pills' });
    add(bl, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('body'); } }, '\u2192 \u0631\u062c\u0648\u0639\u064a \u0644\u062c\u0633\u0645'));
    add(wrap, bl);

    /* prediction */
    var pc = el('section', { class: 'lh-card' });
    withArt(pc, '\u263e', '', 'lh-art-thin');
    add(pc, el('span', { class: 'lh-eyebrow', text: 'التوقعات' }));
    add(pc, el('h3', { class: 'lh-card-title', text: 'الجاية إمتى' }));
    if (st.last) {
      var next = st.next;
      var lo = addDays(st.last, st.short), hi = addDays(st.last, st.long);
      var ov = addDays(next, -14);
      var ovS = addDays(ov, -2), ovE = addDays(ov, 2);
      var pmsS = addDays(next, -5);
      var toNext = Math.round((parseKey(next) - parseKey(t)) / 86400000);
      add(pc, statRow(
        stat('الجاية', shortDate(next)),
        stat('باقي', (toNext >= 0 ? toNext : Math.abs(toNext) + ' فات') + (toNext >= 0 ? ' يوم' : '')),
        stat('المدى', shortDate(lo) + ' — ' + shortDate(hi)),
        stat('المتوسط', st.avg + ' يوم')));
      add(pc, el('p', { class: 'lh-card-hint', text: 'المدى مبني على أقصر وأطول دورة سجلتيها (' + st.short + ' و' + st.long + ' يوم)، فممكن تيجي في أي يوم بينهم.' }));
      add(pc, statRow(
        stat('تبويض متوقع', shortDate(ov)),
        stat('نافذة التبويض', shortDate(ovS) + ' — ' + shortDate(ovE)),
        stat('أيام PMS', shortDate(pmsS) + ' — ' + shortDate(next)),
        stat('أقصر/أطول', st.short + '/' + st.long)));
    } else {
      add(pc, emptyLine('سجلي أول دورة تحت، وبعدها التوقعات هتظهر لوحدها.'));
    }
    add(wrap, pc);

    add(wrap, periodTracker());

    /* log a cycle */
    var lc = el('section', { class: 'lh-card' });
    add(lc, el('span', { class: 'lh-eyebrow', text: 'تسجيل' }));
    add(lc, el('h3', { class: 'lh-card-title', text: 'سجلي دورة' }));
    add(lc, el('p', { class: 'lh-card-hint', text: 'البداية والنهاية، وبعدها تسجلي كل يوم من تحت.' }));
    add(lc, addForm({
      fields: [
        { key: 'start', type: 'date', def: t },
        { key: 'end', type: 'date' }
      ],
      required: 'start',
      addLabel: 'ضيفي الدورة',
      add: function (v) {
        if (!v.start) return;
        pdays().push({ id: uid(), start: v.start, end: v.end || '' });
        S.cycle.last = v.start;
        S.cycle.history = S.cycle.history || [];
        if (!S.cycle.history.some(function (h) { return h.start === v.start; })) S.cycle.history.push({ start: v.start });
        save(); draw();
      }
    }));
    add(lc, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
      onclick: function () {
        pdays().push({ id: uid(), start: t, end: '' });
        S.cycle.last = t;
        save(); draw();
      }
    }, 'بدأت النهاردة'));
    add(wrap, lc);

    /* per-day logging for the newest cycle */
    var cur = st.list.length ? st.list[st.list.length - 1] : null;
    var dc = el('section', { class: 'lh-card' });
    add(dc, el('span', { class: 'lh-eyebrow', text: 'يوم بيوم' }));
    add(dc, el('h3', { class: 'lh-card-title', text: cur ? 'أيام دورة ' + shortDate(cur.start) : 'أيام الدورة' }));
    if (!cur) {
      add(dc, emptyLine('سجلي دورة الأول عشان تقدري تكتبي يوم بيوم.'));
    } else {
      var days = [];
      for (var i = 0; i < 10; i++) {
        var k = addDays(cur.start, i);
        if (parseKey(k) > parseKey(t)) break;
        days.push(k);
      }
      days.forEach(function (k) {
        var d = pday(k);
        var open = !!EXPANDED['pd' + k];
        var row = el('div', { class: 'lh-track' });
        var head = el('div', { class: 'lh-track-head' });
        var m = el('div', { class: 'lh-item-main' });
        add(m, el('b', { text: shortDate(k) + ' · يوم ' + (Math.round((parseKey(k) - parseKey(cur.start)) / 86400000) + 1) }));
        var bits = [];
        if (d.flow) bits.push('النزول: ' + (FLOWS.filter(function (f) { return f[0] === d.flow; })[0] || ['', ''])[1]);
        if (d.cramps) bits.push('تقلصات ' + d.cramps + '/3');
        if (d.syms && d.syms.length) bits.push(d.syms.length + ' عرض');
        add(m, el('span', { class: 'lh-item-meta', text: bits.length ? bits.join(' · ') : 'لسه فاضي' }));
        add(head, m);
        add(head, el('button', {
          class: 'lh-bar-btn', type: 'button',
          onclick: function () { EXPANDED['pd' + k] = !open; draw(); }
        }, open ? 'أقل' : 'تفاصيل'));
        add(row, head);
        if (open) {
          var box = el('div', { class: 'lh-note' });
          add(box, el('span', { class: 'lh-field-label', text: 'النزول' }));
          add(box, pSeg(k, 'flow', FLOWS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'اللون' }));
          add(box, pSeg(k, 'color', PCOLORS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'التجلطات' }));
          add(box, pSeg(k, 'clots', CLOTS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'التقلصات' }));
          add(box, pSeg(k, 'cramps', CRAMPS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'أعراض تانية' }));
          add(box, pMulti(k, 'syms', PSYMS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'المزاج' }));
          add(box, pSeg(k, 'mood', MOODS));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'الطاقة' }));
          add(box, pSeg(k, 'energy', ENERG));
          add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: 'المنتجات' }));
          add(box, pMulti(k, 'prods', PRODS));
          var nums = el('div', { class: 'lh-nums', style: 'margin-top:9px' });
          [['changes', 'تغيير المنتج', 'مرة'], ['sleep', 'ساعات النوم', 'ساعة'], ['pk', 'مسكنات', 'مرة']].forEach(function (f) {
            var cell = el('div', { class: 'lh-field' });
            add(cell, el('span', { class: 'lh-field-label', text: f[1] }));
            var stp = el('div', { class: 'lh-stepper' });
            add(stp, el('button', {
              class: 'lh-step', type: 'button', onclick: function () { pday(k)[f[0]] = Math.max(0, num(pday(k)[f[0]]) - 1); save(); draw(); }
            }, '−'));
            add(stp, el('span', { class: 'lh-step-val', text: String(num(pday(k)[f[0]])) }));
            add(stp, el('button', {
              class: 'lh-step', type: 'button', onclick: function () { pday(k)[f[0]] = num(pday(k)[f[0]]) + 1; save(); draw(); }
            }, '+'));
            add(cell, stp);
            add(nums, cell);
          });
          add(box, nums);
          add(row, box);
        }
        add(dc, row);
      });
    }
    add(wrap, dc);

    /* cycles, month by month */
    var hc = el('section', { class: 'lh-card' });
    add(hc, el('span', { class: 'lh-eyebrow', text: 'السجل' }));
    add(hc, el('h3', { class: 'lh-card-title', text: 'دورة دورة' }));
    if (!st.list.length) add(hc, emptyLine('لسه مفيش دورات مسجلة.'));
    st.list.slice().reverse().forEach(function (c) {
      var ix = st.list.indexOf(c);
      var prev = ix > 0 ? st.list[ix - 1] : null;
      var gap = prev ? Math.round((parseKey(c.start) - parseKey(prev.start)) / 86400000) : null;
      var dur = c.end ? Math.round((parseKey(c.end) - parseKey(c.start)) / 86400000) + 1 : null;
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: shortDate(c.start) + ' — ' + AR_MONTHS[parseKey(c.start).getMonth()] }));
      add(m, el('span', { class: 'lh-item-meta', text: (gap ? 'الدورة ' + gap + ' يوم' : 'أول دورة مسجلة') + (dur ? ' · النزول ' + dur + ' يوم' : '') }));
      add(head, m);
      add(head, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S.periodCycles.splice(S.periodCycles.indexOf(c), 1); save(); draw(); }
      }, '×'));
      add(row, head);
      var eds = el('div', { class: 'lh-pills' });
      var sIn = el('input', { type: 'date', class: 'lh-add-date', value: c.start || '' });
      sIn.addEventListener('change', function () { c.start = sIn.value; save(); draw(); });
      var eIn = el('input', { type: 'date', class: 'lh-add-date', value: c.end || '' });
      eIn.addEventListener('change', function () { c.end = eIn.value; save(); draw(); });
      add(eds, sIn); add(eds, eIn);
      add(row, eds);
      add(hc, row);
    });
    add(wrap, hc);
    return wrap;
  }

  /* ============================ listening: subliminal & supraliminal ============================ */
  var LISTEN = {
    sub: {
      key: 'sub', eyebrow: '✧ سبلمينال', title: 'سماع السبلمينال',
      line: 'إيه اللي سمعتيه، قد إيه، وإمتى. والالتزام بيبان لوحده.',
      itemsKey: 'subliminals', logKey: 'subLog', minsKey: 'subMins',
      chip: '♪', namePh: 'اسم السبلمينال',
      listTitle: 'السبلمينال بتاعي',
      listHint: 'كل واحد باسمه وهدفه، عشان تعرفي كل واحد بتحققي بيه إيه.',
      emptyChips: 'ضيفي أسماء السبلمينال بتاعتك الأول، وبعدها دوسة واحدة تسجل الجلسة.',
      emptyList: 'لسه مفيش أسماء. اكتبي أول واحد تحت.',
      emptyLog: 'لسه مفيش جلسات. أول جلسة تظهر هنا.',
      other: 'supra', otherName: 'سوبراليمينال'
    },
    supra: {
      key: 'supra', eyebrow: '✧ سوبراليمينال', title: 'سماع السوبراليمينال',
      line: 'الأفيرميشن بصوت مسموع. جلساتها وأرقامها لوحدها، منفصلة عن السبلمينال.',
      itemsKey: 'supraliminals', logKey: 'supraLog', minsKey: 'supraMins',
      chip: '🗣', namePh: 'اسم السوبراليمينال',
      listTitle: 'السوبراليمينال بتاعي',
      listHint: 'كل واحد باسمه وهدفه، وده اللي بتسمعيه بصوت مسموع.',
      emptyChips: 'ضيفي أسماء السوبراليمينال بتاعتك الأول (أفيرميشن بصوت مسموع)، وبعدها دوسة واحدة تسجل الجلسة.',
      emptyList: 'لسه مفيش أسماء. اكتبي أول واحد تحت.',
      emptyLog: 'لسه مفيش جلسات. أول جلسة تظهر هنا.',
      other: 'sub', otherName: 'سبلمينال'
    }
  };

  function listenItems(cfg) { if (!S[cfg.itemsKey]) S[cfg.itemsKey] = []; return S[cfg.itemsKey]; }
  function listenLog(cfg) { if (!S[cfg.logKey]) S[cfg.logKey] = []; return S[cfg.logKey]; }
  function listenDefault(cfg) { return num(S.settings[cfg.minsKey]) || 10; }
  function listenMinutes(cfg, days) {
    var n = 0;
    listenLog(cfg).forEach(function (x) { if (!days || days.indexOf(x.date) >= 0) n += num(x.mins); });
    return n;
  }
  function listenSessions(cfg, days) {
    return listenLog(cfg).filter(function (x) { return !days || days.indexOf(x.date) >= 0; });
  }

  function viewListen(cfg) {
    var t = today(), days7 = lastNDays(7), days14 = lastNDays(14), days30 = lastNDays(30), mp = monthPrefix(t);
    var wrap = el('div');
    var defaultMins = listenDefault(cfg);
    var items = listenItems(cfg), log = listenLog(cfg);

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: cfg.eyebrow }));
    add(left, el('h2', { class: 'lh-view-title', text: cfg.title }));
    add(left, el('p', { class: 'lh-view-line', text: cfg.line }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: Math.round(listenMinutes(cfg, days7)) + ' د' }));
    add(sc, el('span', { class: 'lh-view-done', text: 'دقايق الأسبوع' }));
    add(hd, sc);
    add(wrap, hd);

    add(wrap, backToMan());

    /* cross link to the other one */
    var xl = el('div', { class: 'lh-pills' });
    add(xl, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go(cfg.other); } },
      'شوفي كمان: ' + cfg.otherName + ' →'));
    add(wrap, xl);

    /* quick log */
    var qc = el('section', { class: 'lh-card' });
    add(qc, el('span', { class: 'lh-eyebrow', text: 'بسرعة' }));
    add(qc, el('h3', { class: 'lh-card-title', text: 'سمعتي إيه النهاردة؟' }));
    add(qc, el('p', { class: 'lh-card-hint', text: 'دوسي على الاسم وبتتسجل جلسة ' + defaultMins + ' دقايق. تقدري تعدلي المدة تحت.' }));
    if (items.length) {
      var chips = el('div', { class: 'lh-pills' });
      items.forEach(function (s) {
        add(chips, el('button', {
          class: 'lh-pill', type: 'button',
          onclick: function () {
            log.unshift({ id: uid(), date: t, name: s.name, mins: defaultMins });
            save(); draw();
          }
        }, cfg.chip + ' ' + s.name));
      });
      add(qc, chips);
    } else {
      add(qc, emptyLine(cfg.emptyChips));
    }
    add(qc, goalInput('مدة الجلسة الافتراضية', defaultMins, function (v) { S.settings[cfg.minsKey] = v || 10; }, 'دقيقة', 5));
    add(wrap, qc);

    /* stats */
    var st = el('section', { class: 'lh-card' });
    add(st, el('span', { class: 'lh-eyebrow', text: 'الأرقام' }));
    add(st, el('h3', { class: 'lh-card-title', text: 'قد إيه سمعتي' }));
    var inMonthMins = 0;
    log.forEach(function (x) { if (inMonth(x.date, mp)) inMonthMins += num(x.mins); });
    add(st, statRow(
      stat('النهاردة', Math.round(listenMinutes(cfg, [t])) + ' د'),
      stat('الأسبوع', Math.round(listenMinutes(cfg, days7)) + ' د'),
      stat('الشهر', Math.round(inMonthMins) + ' د'),
      stat('أيام ورا بعض', String(seqDays(function (k) { return log.some(function (x) { return x.date === k; }); })))));
    add(st, statRow(
      stat('جلسات الأسبوع', String(listenSessions(cfg, days7).length)),
      stat('جلسات الشهر', String(log.filter(function (x) { return inMonth(x.date, mp); }).length)),
      stat('كل الدقايق', String(Math.round(listenMinutes(cfg, null))) + ' د'),
      stat('أيام سمعتي', String(countDays(days30, function (k) { return log.some(function (x) { return x.date === k; }); })) + '/30')));
    add(st, el('span', { class: 'lh-field-label', style: 'display:block;margin-top:10px', text: 'آخر ١٤ يوم — دقايق' }));
    add(st, miniBars(days14.map(function (k) {
      var n = 0;
      log.forEach(function (x) { if (x.date === k) n += num(x.mins); });
      return n;
    }), weekdayCap(days14)));
    add(wrap, st);

    /* her list */
    var list = el('section', { class: 'lh-card' });
    add(list, el('span', { class: 'lh-eyebrow', text: 'قايمتي' }));
    add(list, el('h3', { class: 'lh-card-title', text: cfg.listTitle }));
    add(list, el('p', { class: 'lh-card-hint', text: cfg.listHint }));
    if (!items.length) add(list, emptyLine(cfg.emptyList));
    items.forEach(function (s) {
      var sess = log.filter(function (x) { return x.name === s.name; });
      var mins = sum(sess, function (x) { return x.mins; });
      var last = sess.slice().sort(byDateDesc)[0];
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: s.name }));
      add(m, el('span', { class: 'lh-item-meta', text: (s.goal || 'من غير هدف مكتوب') + ' · ' + sess.length + ' جلسة · ' + Math.round(mins) + ' دقيقة' + (last ? ' · آخر مرة ' + shortDate(last.date) : '') }));
      add(head, m);
      add(head, el('button', {
        class: 'lh-step', type: 'button', 'aria-label': 'سمعت',
        onclick: function () { log.unshift({ id: uid(), date: t, name: s.name, mins: defaultMins }); save(); draw(); }
      }, '+'));
      add(head, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S[cfg.itemsKey].splice(S[cfg.itemsKey].indexOf(s), 1); save(); draw(); }
      }, '×'));
      add(row, head);
      add(list, row);
    });
    add(list, addForm({
      fields: [{ key: 'name', type: 'text', ph: cfg.namePh }, { key: 'goal', type: 'text', ph: 'هدفه' }],
      required: 'name',
      add: function (v) { listenItems(cfg).push({ id: uid(), name: v.name.trim(), goal: v.goal.trim() }); save(); draw(); }
    }));
    add(wrap, list);

    /* sessions */
    var sessC = el('section', { class: 'lh-card' });
    add(sessC, el('span', { class: 'lh-eyebrow', text: 'الجلسات' }));
    add(sessC, el('h3', { class: 'lh-card-title', text: 'كل جلسة' }));
    if (!log.length) add(sessC, emptyLine(cfg.emptyLog));
    log.slice().sort(byDateDesc).slice(0, EXPANDED[cfg.key + 'log'] ? 200 : 8).forEach(function (x) {
      var li = el('div', { class: 'lh-item' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: x.name }));
      add(m, el('span', { class: 'lh-item-meta', text: shortDate(x.date) + ' · ' + x.mins + ' دقيقة' }));
      add(li, m);
      add(li, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { S[cfg.logKey].splice(S[cfg.logKey].indexOf(x), 1); save(); draw(); }
      }, '×'));
      add(sessC, li);
    });
    var mbs = moreBtn(cfg.key + 'log', log.length, 8); if (mbs) add(sessC, mbs);
    add(sessC, addForm({
      fields: [
        { key: 'name', type: 'select', options: items.length ? items.map(function (s) { return [s.name, s.name]; }) : [['', 'اكتبي الاسم']] },
        { key: 'mins', type: 'number', ph: 'دقايق' },
        { key: 'date', type: 'date', def: t }
      ],
      required: 'name',
      addLabel: 'سجلي',
      add: function (v) {
        if (!String(v.name).trim()) return;
        listenLog(cfg).unshift({ id: uid(), date: v.date || t, name: String(v.name).trim(), mins: num(v.mins) || defaultMins });
        save(); draw();
      }
    }));
    add(wrap, sessC);
    return wrap;
  }

  function viewSub() { return viewListen(LISTEN.sub); }
  function viewSupra() { return viewListen(LISTEN.supra); }

  /* ============================ look & storage ============================ */
  var THEMES = [
    { id: 'lemon', name: 'ليمون وبلوم', hint: 'الأصلي', a: '#faffc7', b: '#ffd1d5', c: '#d2727f' },
    { id: 'rose', name: 'ورد ولبن', hint: 'دافي', a: '#ffe8ec', b: '#f3b8c6', c: '#b85c6e' },
    { id: 'mint', name: 'نعناع', hint: 'هادي', a: '#e8f7e4', b: '#bfe3d2', c: '#4f8f78' },
    { id: 'night', name: 'ليل', hint: 'غامق', a: '#3a3440', b: '#6d4a55', c: '#f3b6c0' }
  ];
  var BGS = [['plain', 'سادة'], ['dots', 'دوتس'], ['glow', 'إضاءة']];

  function applyLook() {
    var st = S.settings || {};
    var th = st.theme || 'lemon';
    var bg = st.bg || 'plain';
    document.documentElement.setAttribute('data-theme', th);
    document.documentElement.setAttribute('data-bg', bg);
    var mt = document.querySelector('meta[name=theme-color]');
    if (mt) mt.setAttribute('content', th === 'night' ? '#211d24' : '#FDFEF6');
  }
  function storeSize() {
    try { return JSON.stringify(S).length; } catch (e) { return 0; }
  }
  function photoRoom() { return 3200000 - storeSize(); }

  function viewTheme() {
    var t = today();
    var wrap = el('div');
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '✧ تخصيص' }));
    add(left, el('h2', { class: 'lh-view-title', text: 'شكل اللوحة' }));
    add(left, el('p', { class: 'lh-view-line', text: 'غيّري الألوان والخلفية، وزوّدي اللوحة على شاشة موبايلك.' }));
    add(hd, left);
    add(wrap, hd);

    var tc = el('section', { class: 'lh-card' });
    add(tc, el('span', { class: 'lh-eyebrow', text: 'الألوان' }));
    add(tc, el('h3', { class: 'lh-card-title', text: 'الثيم' }));
    var grid = el('div', { class: 'lh-themes' });
    THEMES.forEach(function (th) {
      var on = (S.settings.theme || 'lemon') === th.id;
      var b = el('button', {
        class: 'lh-theme' + (on ? ' lh-theme-on' : ''), type: 'button',
        onclick: function () { S.settings.theme = th.id; save(); applyLook(); draw(); }
      });
      var sw = el('span', { class: 'lh-theme-sw' });
      add(sw, el('i', { style: 'background:' + th.a }));
      add(sw, el('i', { style: 'background:' + th.b }));
      add(sw, el('i', { style: 'background:' + th.c }));
      add(b, sw);
      add(b, el('b', { text: th.name }));
      add(b, el('span', { class: 'lh-theme-hint', text: on ? 'مختار' : th.hint }));
      add(grid, b);
    });
    add(tc, grid);
    add(wrap, tc);

    var bc = el('section', { class: 'lh-card' });
    add(bc, el('span', { class: 'lh-eyebrow', text: 'الخلفية' }));
    add(bc, el('h3', { class: 'lh-card-title', text: 'شكل الصفحة' }));
    var bgRow = el('div', { class: 'lh-pills' });
    BGS.forEach(function (b) {
      var on = (S.settings.bg || 'plain') === b[0];
      add(bgRow, el('button', {
        class: 'lh-pill' + (on ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { S.settings.bg = b[0]; save(); applyLook(); draw(); }
      }, el('span', { class: 'lh-tick', text: on ? '✓' : '' }), b[1]));
    });
    add(bc, bgRow);
    add(wrap, bc);

    var sc = el('section', { class: 'lh-card' });
    add(sc, el('span', { class: 'lh-eyebrow', text: 'المساحة' }));
    add(sc, el('h3', { class: 'lh-card-title', text: 'مساحة المتصفح' }));
    var used = storeSize();
    add(sc, el('p', { class: 'lh-card-hint', text: 'كل حاجة بتتحفظ على جهازك. الصور بتاخد أكبر مساحة، والحد حوالي ٥ ميجا.' }));
    add(sc, statRow(
      stat('المستخدم', round1(used / 1024) + ' ك.ب'),
      stat('الفاضي للصور', round1(Math.max(0, photoRoom()) / 1024) + ' ك.ب'),
      stat('صور في اللوحة', String(S.vision.filter(function (v) { return v.photo; }).length))));
    add(sc, progressBar(used, 3200000));
    if (S.vision.some(function (v) { return v.photo; })) {
      add(sc, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
        onclick: function () {
          S.vision.forEach(function (v) { delete v.photo; });
          save(); draw();
        }
      }, 'امسحي صور لوحة الحلم'));
    }
    add(wrap, sc);

    var ic = el('section', { class: 'lh-card' });
    add(ic, el('span', { class: 'lh-eyebrow', text: 'على الموبايل' }));
    add(ic, el('h3', { class: 'lh-card-title', text: 'زوّديها كأبليكيشن' }));
    add(ic, el('p', { class: 'lh-card-hint', text: 'اللوحة بقت قابلة تتثبت على الشاشة الرئيسية وتفتح لوحدها زي أي أبليكيشن.' }));
    add(ic, kv([
      ['آيفون (سفاري)', 'زرار المشاركة ← إضافة إلى الشاشة الرئيسية'],
      ['أندرويد (كروم)', 'قائمة النقط ← تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية'],
      ['بعد التثبيت', 'بتفتح من غير شريط المتصفح، وبتشتغل من غير نت بعد أول فتحة']
    ]));
    add(wrap, ic);
    return wrap;
  }

  /* ============================ trackers (year grid) ============================ */
  var HABIT_COLORS = ['#7fa8d8', '#9a8fd0', '#8fbf8a', '#e2a05c', '#d98a95', '#6fb5ae', '#b9a35e', '#cf8fa6'];
  var YYEAR = {};
  var LEVEL_ALPHA = [0, 0.28, 0.5, 0.74, 1];

  function habitSeed() {
    return [
      { id: 'hab-water', name: '\u0645\u064a\u0629 8 \u0643\u0628\u0627\u064a\u0627\u062a', color: '#7fa8d8', goal: 7, log: {} },
      { id: 'hab-quran', name: '\u0642\u0631\u0622\u0646', color: '#9a8fd0', goal: 7, log: {} },
      { id: 'hab-move', name: '\u062d\u0631\u0643\u0629 20 \u062f\u0642\u064a\u0642\u0629', color: '#8fbf8a', goal: 4, log: {} },
      { id: 'hab-study', name: '\u0645\u0630\u0627\u0643\u0631\u0629 \u0633\u0627\u0639\u0629', color: '#e2a05c', goal: 5, log: {} },
      { id: 'hab-sleep', name: '\u0646\u0648\u0645 \u0642\u0628\u0644 12', color: '#d98a95', goal: 5, log: {} }
    ];
  }
  function habits() {
    if (!Array.isArray(S.habits)) S.habits = habitSeed();
    S.habits.forEach(function (h, i) {
      if (!h.log) h.log = {};
      if (!h.color) h.color = HABIT_COLORS[i % HABIT_COLORS.length];
      if (!h.goal) h.goal = 7;
    });
    return S.habits;
  }
  function habitOn(h, k) { return !!(h.log && h.log[k]); }
  function habitToggle(h, k) {
    if (!h.log) h.log = {};
    if (h.log[k]) delete h.log[k]; else h.log[k] = 1;
    save(); draw();
  }
  function habitStreak(h) {
    var k = today(), n = 0, guard = 0;
    if (!habitOn(h, k)) k = addDays(k, -1);
    while (guard++ < 900) { if (!habitOn(h, k)) break; n++; k = addDays(k, -1); }
    return n;
  }
  function weekStartOf(k) { return addDays(k, -((parseKey(k).getDay() + 1) % 7)); }
  function habitWeek(h) {
    var s = weekStartOf(today()), n = 0;
    for (var i = 0; i < 7; i++) if (habitOn(h, addDays(s, i))) n++;
    return n;
  }
  function habitsDoneToday() {
    return habits().filter(function (h) { return habitOn(h, today()); }).length;
  }

  function trackersBox() {
    if (!S.trackers || typeof S.trackers !== 'object') S.trackers = {};
    ['aff', 'day'].forEach(function (k) {
      if (!S.trackers[k] || typeof S.trackers[k] !== 'object') S.trackers[k] = { log: {} };
      if (!S.trackers[k].log) S.trackers[k].log = {};
    });
    return S.trackers;
  }
  function tLog(key) { return trackersBox()[key].log; }

  function dimOf(y, m) { return new Date(y, m + 1, 0).getDate(); }
  function shade(hex, a) {
    var h = String(hex).replace('#', '');
    return 'rgba(' + parseInt(h.slice(0, 2), 16) + ',' + parseInt(h.slice(2, 4), 16) + ',' + parseInt(h.slice(4, 6), 16) + ',' + a + ')';
  }
  function alphasFor(steps) { return steps === 1 ? [0, 1] : LEVEL_ALPHA; }

  function yearGrid(cfg) {
    var y = cfg.year, t = today(), steps = cfg.steps || 4;
    var al = alphasFor(steps);
    var wrap = el('div', { class: 'lh-ywrap' });
    var head = el('div', { class: 'lh-yhead' });
    add(head, el('span', { class: 'lh-yhead-sp' }));
    for (var m = 0; m < 12; m++) add(head, el('span', { class: 'lh-ymon', text: AR_MONTHS[m].slice(0, 3) }));
    add(wrap, head);
    var body = el('div', { class: 'lh-ybody' });
    var labels = el('div', { class: 'lh-ylabels' });
    for (var d = 1; d <= 31; d++) {
      add(labels, el('span', { class: 'lh-ylab', text: (d === 1 || d % 5 === 0) ? String(d) : '' }));
    }
    add(body, labels);
    var grid = el('div', { class: 'lh-ygrid' });
    for (var dd = 1; dd <= 31; dd++) {
      for (var mm = 0; mm < 12; mm++) {
        (function (dd, mm) {
          if (dd > dimOf(y, mm)) { add(grid, el('span', { class: 'lh-ycell lh-ycell-pad' })); return; }
          var k = keyOf(new Date(y, mm, dd));
          var lv = clamp(num(cfg.level(k)), 0, steps);
          var future = parseKey(k) > parseKey(t);
          var bg = lv > 0 ? shade(cfg.color, al[lv]) : '';
          add(grid, el('button', {
            class: 'lh-ycell' + (lv > 0 ? ' on' : '') + (k === t ? ' today' : '') + (future ? ' future' : ''),
            type: 'button',
            style: lv > 0 ? 'background:' + bg + ';border-color:' + bg : '',
            'aria-label': longDate(k) + (lv > 0 ? ' \u2014 ' + lv : ''),
            onclick: future ? null : function () { cfg.set(k, (lv + 1) % (steps + 1)); }
          }));
        })(dd, mm);
      }
    }
    add(body, grid);
    add(wrap, body);
    return wrap;
  }

  function yearLegend(cfg) {
    var box = el('div', { class: 'lh-ylegend' });
    var al = alphasFor(cfg.steps || 4);
    for (var i = 1; i <= (cfg.steps || 4); i++) {
      var item = el('span', { class: 'lh-yleg' });
      add(item, el('i', { style: 'background:' + shade(cfg.color, al[i]) }));
      add(item, el('span', { text: (cfg.legend && cfg.legend[i - 1]) || String(i) }));
      add(box, item);
    }
    add(box, el('span', { class: 'lh-yleg' }, el('i', {}), el('span', { text: '\u0645\u0641\u064a\u0634' })));
    return box;
  }

  function trackerStats(cfg, y) {
    var t = today(), n = 0, best = 0, run = 0, prev = null;
    var start = y + '-01-01', end = y + '-12-31';
    for (var k = start; k <= end; k = addDays(k, 1)) {
      if (num(cfg.level(k)) > 0) {
        n++;
        run = (prev && addDays(prev, 1) === k) ? run + 1 : 1;
        if (run > best) best = run;
        prev = k;
      } else { run = 0; }
    }
    var st = 0, kk = t, g = 0;
    if (num(cfg.level(kk)) === 0) kk = addDays(kk, -1);
    while (g++ < 500) { if (num(cfg.level(kk)) === 0) break; st++; kk = addDays(kk, -1); }
    var mc = 0;
    for (var k2 = t.slice(0, 7) + '-01'; k2 <= t; k2 = addDays(k2, 1)) if (num(cfg.level(k2)) > 0) mc++;
    return statRow(
      stat('\u0627\u0644\u0633\u0644\u0633\u0644\u0629', st + ' \u064a\u0648\u0645'),
      stat('\u0623\u0637\u0648\u0644 \u0633\u0644\u0633\u0644\u0629', best + ' \u064a\u0648\u0645'),
      stat('\u0627\u0644\u0634\u0647\u0631 \u062f\u0647', mc + ' \u064a\u0648\u0645'),
      stat('\u0627\u0644\u0633\u0646\u0629', n + ' \u064a\u0648\u0645'));
  }

  function trackerCard(cfg) {
    var y = YYEAR[cfg.id] || 2027;
    var c = el('section', { class: 'lh-card' });
    var head = el('div', { class: 'lh-card-head' });
    var hb = el('div');
    var row0 = el('div', { class: 'lh-view-head-ico' });
    add(row0, el('span', { class: 'lh-hdot', style: 'background:' + cfg.color }));
    add(row0, el('span', { class: 'lh-eyebrow', text: cfg.eyebrow || '\u062a\u0631\u0627\u0643\u0631' }));
    add(hb, row0);
    add(hb, el('h3', { class: 'lh-card-title', text: cfg.title }));
    add(head, hb);
    if (cfg.headBtn) add(head, cfg.headBtn);
    add(c, head);
    if (cfg.hint) add(c, el('p', { class: 'lh-card-hint', text: cfg.hint }));

    var st = el('div', { class: 'lh-start' });
    add(st, el('span', { class: 'lh-start-lab', text: '\u0628\u062f\u0627\u064a\u0629 \u0645\u0646 \u062f\u0644\u0648\u0642\u062a\u064a \u2014 \u062f\u064a\u0633\u0645\u0628\u0631 2026' }));
    var al0 = alphasFor(cfg.steps || 4);
    [30, 31].forEach(function (d) {
      var k = keyOf(new Date(2026, 11, d));
      var lv = clamp(num(cfg.level(k)), 0, cfg.steps || 4);
      var bg = lv > 0 ? shade(cfg.color, al0[lv]) : '';
      add(st, el('button', {
        class: 'lh-ycell lh-ycell-start' + (lv > 0 ? ' on' : '') + (k === today() ? ' today' : ''),
        type: 'button',
        style: lv > 0 ? 'background:' + bg + ';border-color:' + bg : '',
        'aria-label': longDate(k),
        onclick: function () { cfg.set(k, (lv + 1) % ((cfg.steps || 4) + 1)); }
      }, String(d)));
    });
    add(c, st);
    add(c, el('div', { class: 'lh-hmonth' }, el('b', { text: '\u0627\u0644\u0633\u0646\u0629 \u0627\u0644\u062c\u062f\u064a\u062f\u0629 \u2014 ' + String(y) })));

    add(c, yearGrid({ color: cfg.color, level: cfg.level, set: cfg.set, steps: cfg.steps || 4, year: y }));
    add(c, yearLegend(cfg));
    add(c, trackerStats(cfg, y));
    if (cfg.extra) add(c, cfg.extra());
    return c;
  }

  /* ---- the five trackers ---- */
  function affTracker() {
    var cfg = {
      id: 'aff', color: '#a173c9', eyebrow: '\u0645\u0627\u0646\u064a\u0641\u0633\u062a', title: '\u0623\u064a\u0627\u0645 \u0627\u0644\u062a\u0623\u0643\u064a\u062f\u0627\u062a',
      hint: '\u0643\u0644 \u062f\u0648\u0633\u0629 \u062a\u0632\u0648\u062f \u0627\u0644\u0639\u062f\u062f: \u0661 \u062b\u0645 \u0662 \u062b\u0645 \u0663 \u062b\u0645 \u0664\u060c \u0648\u0628\u0639\u062f \u0664 \u0628\u062a\u0631\u062c\u0639 \u0635\u0641\u0631. \u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u063a\u0627\u0645\u0642 \u064a\u0639\u0646\u064a \u0642\u0644\u062a\u064a\u0647\u0627 \u0623\u0643\u062a\u0631.',
      steps: 4, legend: ['\u0645\u0631\u0629', '\u0662', '\u0663', '\u0664+'],
      level: function (k) { return clamp(num(tLog('aff')[k]), 0, 4); },
      set: function (k, lv) { var L = tLog('aff'); if (lv) L[k] = lv; else delete L[k]; save(); draw(); }
    };
    return trackerCard(cfg);
  }
  function studyTracker() {
    var cfg = {
      id: 'study', color: '#d98b4a', eyebrow: '\u0623\u0643\u0627\u062f\u064a\u0645\u064a', title: '\u0623\u064a\u0627\u0645 \u0627\u0644\u0645\u0630\u0627\u0643\u0631\u0629',
      hint: '\u0627\u0644\u0644\u0648\u0646 \u0645\u0646 \u0633\u0627\u0639\u0627\u062a \u0627\u0644\u0645\u0630\u0627\u0643\u0631\u0629 \u0627\u0644\u0644\u064a \u0628\u062a\u0633\u062c\u0644\u064a\u0647\u0627 \u0641\u064a \u0627\u0644\u0623\u0643\u0627\u062f\u064a\u0645\u064a. \u0627\u0644\u062f\u0648\u0633\u0629 \u0628\u062a\u062d\u0637 \u0646\u0635 \u0633\u0627\u0639\u0629\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0633\u0627\u0639\u0629\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0633\u0627\u0639\u062a\u064a\u0646\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0664.',
      steps: 4, legend: ['\u0623\u0642\u0644 \u0645\u0646 \u0633\u0627\u0639\u0629', '\u0661-\u0662 \u0633', '\u0662-\u0664 \u0633', '\u0623\u0643\u062a\u0631 \u0645\u0646 \u0664'],
      level: function (k) { var h0 = num(dayNum(k, 'study')); return h0 <= 0 ? 0 : h0 < 1 ? 1 : h0 < 2 ? 2 : h0 < 4 ? 3 : 4; },
      set: function (k, lv) {
        var hrs = [0, 0.5, 1, 2, 4][lv];
        if (hrs > 0) nOf(k).study = hrs; else if (S.days[k] && S.days[k].n) delete S.days[k].n.study;
        save(); draw();
      }
    };
    return trackerCard(cfg);
  }
  function periodTracker() {
    var cfg = {
      id: 'period', color: '#c2607a', eyebrow: '\u0627\u0644\u062f\u0648\u0631\u0629', title: '\u0623\u064a\u0627\u0645 \u0627\u0644\u062f\u0648\u0631\u0629',
      hint: '\u062f\u0648\u0633\u0629 \u0639\u0644\u0649 \u0627\u0644\u064a\u0648\u0645 \u062a\u0639\u0644\u0645\u064a\u0647: \u0646\u0642\u0637\u0629\u060c \u062e\u0641\u064a\u0641\u060c \u0645\u062a\u0648\u0633\u0637\u060c \u063a\u0632\u064a\u0631\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u062a\u062a\u0634\u0627\u0644. \u0646\u0641\u0633 \u0627\u0644\u0646\u0632\u0648\u0644 \u0627\u0644\u0644\u064a \u0628\u062a\u0633\u062c\u0644\u064a\u0647 \u062a\u062d\u062a \u0641\u064a \u0627\u0644\u064a\u0648\u0645 \u0628\u064a\u0648\u0645.',
      steps: 4, legend: ['\u0646\u0642\u0637\u0629', '\u062e\u0641\u064a\u0641', '\u0645\u062a\u0648\u0633\u0637', '\u063a\u0632\u064a\u0631'],
      level: function (k) {
        var f = (S.periodDays && S.periodDays[k] && S.periodDays[k].flow) || '';
        var ix = ['spot', 'light', 'med', 'heavy'].indexOf(f);
        return ix < 0 ? 0 : ix + 1;
      },
      set: function (k, lv) {
        if (!S.periodDays) S.periodDays = {};
        if (!lv) {
          if (S.periodDays[k]) {
            delete S.periodDays[k].flow;
            if (!Object.keys(S.periodDays[k]).length) delete S.periodDays[k];
          }
        } else { pday(k).flow = ['spot', 'light', 'med', 'heavy'][lv - 1]; }
        save(); draw();
      }
    };
    return trackerCard(cfg);
  }
  function dayTracker() {
    var cfg = {
      id: 'daytrack', color: '#6f9e7a', eyebrow: '\u0627\u0644\u064a\u0648\u0645', title: '\u0627\u0644\u064a\u0648\u0645 \u0639\u062f\u0651\u0649 \u0625\u0632\u0627\u064a',
      hint: '\u0639\u0644\u0627\u0645\u0629 \u0648\u0627\u062d\u062f\u0629 \u0644\u0643\u0644 \u064a\u0648\u0645: \u0635\u0639\u0628\u060c \u0639\u0627\u062f\u064a\u060c \u0643\u0648\u064a\u0633\u060c \u062d\u0644\u0648. \u062f\u0648\u0633\u0629 \u0639\u0644\u0649 \u0627\u0644\u062e\u0644\u064a\u0629 \u0628\u062a\u0646\u0642\u0644\u0647\u0627 \u0644\u0644\u0645\u0633\u062a\u0648\u0649 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647.',
      steps: 4, legend: ['\u0635\u0639\u0628', '\u0639\u0627\u062f\u064a', '\u0643\u0648\u064a\u0633', '\u062d\u0644\u0648'],
      level: function (k) { return clamp(num(tLog('day')[k]), 0, 4); },
      set: function (k, lv) { var L = tLog('day'); if (lv) L[k] = lv; else delete L[k]; save(); draw(); }
    };
    return trackerCard(cfg);
  }

  function viewHabitsHome() {
    var t = today();
    var hs = habits();
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: '\u0639\u0627\u062f\u0627\u062a' }));
    add(c, el('h3', { class: 'lh-card-title', text: '\u0639\u0627\u062f\u0627\u062a \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' }));
    add(c, el('p', {
      class: 'lh-card-hint',
      text: hs.length
        ? habitsDoneToday() + ' \u0645\u0646 ' + hs.length + ' \u0627\u062a\u0633\u062c\u0644\u0648\u0627'
        : '\u0636\u064a\u0641\u064a \u0623\u0648\u0644 \u0639\u0627\u062f\u0629 \u0645\u0646 \u0634\u0627\u0634\u0629 \u0627\u0644\u0639\u0627\u062f\u0627\u062a.'
    }));
    hs.forEach(function (h) {
      var on = habitOn(h, t);
      var row = el('div', { class: 'lh-hrow' });
      add(row, el('span', { class: 'lh-hdot', style: 'background:' + h.color }));
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: h.name }));
      add(m, el('span', { class: 'lh-item-meta', text: habitStreak(h) + ' \u064a\u0648\u0645 \u0648\u0631\u0627 \u0628\u0639\u0636 \u00b7 ' + habitWeek(h) + '/' + num(h.goal) + ' \u0627\u0644\u0623\u0633\u0628\u0648\u0639' }));
      add(row, m);
      add(row, el('button', {
        class: 'lh-htick' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on,
        style: on ? 'background:' + h.color : '',
        onclick: function () { habitToggle(h, t); }
      }, on ? '\u2713' : ''));
      add(c, row);
    });
    add(c, el('button', { class: 'lh-daily-btn', type: 'button', onclick: function () { go('habits'); } }, '\u0627\u0641\u062a\u062d\u064a \u0627\u0644\u0639\u0627\u062f\u0627\u062a \u2190'));
    return withArt(c, '\u273f', '', 'lh-art-thin');
  }

  function viewHabits() {
    var t = today();
    var hs = habits();
    var wrap = el('div');

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '\u2736 \u0639\u0627\u062f\u0627\u062a' }));
    add(left, el('h2', { class: 'lh-view-title', text: '\u0639\u0627\u062f\u0627\u062a\u064a' }));
    add(left, el('p', { class: 'lh-view-line', text: '\u0643\u0644 \u0639\u0627\u062f\u0629 \u0628\u062a\u0631\u0627\u0643\u0631 \u0628\u062a\u0627\u0639\u0647\u0627 \u0648\u0644\u0648\u0646\u0647\u0627\u060c \u0633\u0646\u0629 \u0643\u0627\u0645\u0644\u0629 \u0642\u062f\u0627\u0645 \u0639\u064a\u0646\u0643: \u0627\u0644\u0634\u0647\u0648\u0631 \u0628\u0627\u0644\u0623\u0641\u0642 \u0648\u0627\u0644\u0623\u064a\u0627\u0645 \u0628\u0627\u0644\u0631\u0623\u0633.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: habitsDoneToday() + ' \u0645\u0646 ' + hs.length }));
    add(sc, el('span', { class: 'lh-view-done', text: '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' }));
    add(hd, sc);
    add(wrap, hd);

    var tc = el('section', { class: 'lh-card' });
    withArt(tc, '\u273f', '', 'lh-art-thin');
    add(tc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' }));
    add(tc, el('h3', { class: 'lh-card-title', text: '\u062f\u0648\u0633\u0629 \u0644\u0643\u0644 \u0639\u0627\u062f\u0629' }));
    if (!hs.length) add(tc, emptyLine('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0639\u0627\u062f\u0627\u062a. \u0636\u064a\u0641\u064a \u0623\u0648\u0644 \u0648\u0627\u062d\u062f\u0629 \u0645\u0646 \u062a\u062d\u062a.'));
    hs.forEach(function (h) {
      var on = habitOn(h, t);
      var row = el('div', { class: 'lh-hrow' });
      add(row, el('span', { class: 'lh-hdot', style: 'background:' + h.color }));
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: h.name }));
      var st0 = habitStreak(h);
      add(m, el('span', { class: 'lh-item-meta', text: (st0 ? st0 + ' \u064a\u0648\u0645 \u0648\u0631\u0627 \u0628\u0639\u0636' : '\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0633\u0644\u0633\u0644\u0629') + ' \u00b7 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 ' + habitWeek(h) + ' \u0645\u0646 ' + num(h.goal) }));
      add(row, m);
      add(row, el('button', {
        class: 'lh-htick' + (on ? ' on' : ''), type: 'button', 'aria-pressed': on,
        style: on ? 'background:' + h.color : '',
        onclick: function () { habitToggle(h, t); }
      }, on ? '\u2713' : ''));
      add(tc, row);
    });
    add(wrap, tc);

    add(wrap, subHead('\u0643\u0644 \u0639\u0627\u062f\u0629 \u0648\u062a\u0631\u0627\u0643\u0631\u0647\u0627', '\u0627\u0644\u0634\u0647\u0631 \u0639\u0645\u0648\u062f \u0648\u0627\u0644\u064a\u0648\u0645 \u0635\u0641\u060c \u0648\u0643\u0644 \u0639\u0627\u062f\u0629 \u0628\u0644\u0648\u0646\u0647\u0627. \u062f\u0648\u0633\u0629 \u0639\u0644\u0649 \u0623\u064a \u064a\u0648\u0645 \u0645\u0646 \u0627\u0644\u0633\u0646\u0629 \u062a\u0639\u0644\u0645\u0647.'));

    hs.forEach(function (h) {
      var cfg = {
        id: 'hab-' + h.id, color: h.color, eyebrow: '\u0639\u0627\u062f\u0629', title: h.name,
        hint: '\u062f\u0648\u0633\u0629 \u062a\u0633\u062c\u0644 \u0627\u0644\u064a\u0648\u0645\u060c \u0648\u062f\u0648\u0633\u0629 \u062a\u0627\u0646\u064a\u0629 \u062a\u0634\u064a\u0644\u0647.',
        steps: 1, legend: ['\u0627\u062a\u0633\u062c\u0644'],
        level: function (k) { return habitOn(h, k) ? 1 : 0; },
        set: function (k, lv) { if (lv) h.log[k] = 1; else delete h.log[k]; save(); draw(); },
        headBtn: el('button', {
          class: 'lh-bar-btn', type: 'button',
          onclick: function () { EXPANDED['hab' + h.id] = !EXPANDED['hab' + h.id]; draw(); }
        }, EXPANDED['hab' + h.id] ? '\u0623\u0642\u0644' : '\u062a\u0639\u062f\u064a\u0644'),
        extra: function () {
          var box = el('div');
          add(box, el('p', { class: 'lh-card-hint', style: 'margin-top:9px', text: '\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639: ' + habitWeek(h) + ' \u0645\u0646 ' + num(h.goal) + ' \u064a\u0648\u0645' + (habitWeek(h) >= num(h.goal) ? ' \u2014 \u0627\u062a\u062d\u0642\u0642 \u2713' : '') }));
          var bar = el('div', { class: 'lh-progress' });
          add(bar, el('div', { class: 'lh-progress-fill', style: 'width:' + clamp(num(h.goal) > 0 ? habitWeek(h) / num(h.goal) * 100 : 0, 0, 100) + '%;background:' + h.color }));
          add(box, bar);
          if (EXPANDED['hab' + h.id]) {
            var ed = el('div', { class: 'lh-note' });
            var nameIn = el('input', { type: 'text', placeholder: '\u0627\u0633\u0645 \u0627\u0644\u0639\u0627\u062f\u0629', value: h.name });
            nameIn.addEventListener('change', function () {
              var v = nameIn.value.trim();
              if (v) h.name = v;
              save(); draw();
            });
            add(ed, nameIn);
            add(ed, el('span', { class: 'lh-field-label', text: '\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639' }));
            var gr = el('div', { class: 'lh-pills' });
            [1, 2, 3, 4, 5, 6, 7].forEach(function (g) {
              add(gr, el('button', {
                class: 'lh-pill' + (num(h.goal) === g ? ' lh-pill-on' : ''), type: 'button',
                onclick: function () { h.goal = g; save(); draw(); }
              }, g + ' \u0623\u064a\u0627\u0645'));
            });
            add(ed, gr);
            add(ed, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0644\u0648\u0646 \u0627\u0644\u0639\u0627\u062f\u0629' }));
            var sw = el('div', { class: 'lh-hcolors' });
            HABIT_COLORS.forEach(function (col) {
              add(sw, el('button', {
                class: 'lh-hsw' + (h.color === col ? ' lh-hsw-on' : ''), type: 'button',
                style: 'background:' + col, 'aria-label': '\u0644\u0648\u0646',
                onclick: function () { h.color = col; save(); draw(); }
              }));
            });
            add(ed, sw);
            add(ed, el('button', {
              class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
              onclick: function () {
                var ix = S.habits.indexOf(h);
                if (ix >= 0) S.habits.splice(ix, 1);
                save(); draw();
              }
            }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0639\u0627\u062f\u0629'));
            add(box, ed);
          }
          return box;
        }
      };
      add(wrap, trackerCard(cfg));
    });

    var ac = el('section', { class: 'lh-card' });
    add(ac, el('span', { class: 'lh-eyebrow', text: '\u062c\u062f\u064a\u062f\u0629' }));
    add(ac, el('h3', { class: 'lh-card-title', text: '\u0636\u064a\u0641\u064a \u0639\u0627\u062f\u0629' }));
    add(ac, el('p', { class: 'lh-card-hint', text: '\u0627\u0644\u0627\u0633\u0645\u060c \u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639\u060c \u0648\u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u0644\u064a \u0647\u062a\u062a\u0639\u0631\u0641 \u0628\u064a\u0647 \u0641\u064a \u0627\u0644\u062a\u0631\u0627\u0643\u0631.' }));
    var newColor = HABIT_COLORS[hs.length % HABIT_COLORS.length];
    var goalPick = 7;
    var nameInput = el('input', { type: 'text', class: 'lh-request-input', placeholder: '\u0627\u0633\u0645 \u0627\u0644\u0639\u0627\u062f\u0629 (\u0645\u062b\u0627\u0644: \u0645\u0634\u064a 30 \u062f\u0642\u064a\u0642\u0629)' });
    add(ac, nameInput);
    add(ac, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639' }));
    var goalWrap = el('div', { class: 'lh-pills' });
    var goalVals = [3, 4, 5, 6, 7];
    goalVals.forEach(function (g) {
      add(goalWrap, el('button', {
        class: 'lh-pill' + (g === 7 ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () {
          goalPick = g;
          Array.prototype.forEach.call(goalWrap.children, function (b, i) {
            b.className = 'lh-pill' + (goalVals[i] === g ? ' lh-pill-on' : '');
          });
        }
      }, g + ' \u0623\u064a\u0627\u0645 \u0641\u064a \u0627\u0644\u0623\u0633\u0628\u0648\u0639'));
    });
    add(ac, goalWrap);
    add(ac, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0627\u0644\u0644\u0648\u0646' }));
    var newSw = el('div', { class: 'lh-hcolors' });
    HABIT_COLORS.forEach(function (col) {
      add(newSw, el('button', {
        class: 'lh-hsw' + (col === newColor ? ' lh-hsw-on' : ''), type: 'button',
        style: 'background:' + col, 'aria-label': '\u0644\u0648\u0646',
        onclick: function () {
          newColor = col;
          Array.prototype.forEach.call(newSw.children, function (b, j) {
            b.className = 'lh-hsw' + (HABIT_COLORS[j] === col ? ' lh-hsw-on' : '');
          });
        }
      }));
    });
    add(ac, newSw);
    add(ac, el('button', {
      class: 'lh-btn', type: 'button', style: 'margin-top:11px',
      onclick: function () {
        var v = nameInput.value.trim();
        if (!v) { nameInput.focus(); return; }
        habits().push({ id: 'hab-' + uid(), name: v, color: newColor, goal: goalPick, log: {} });
        save(); draw();
      }
    }, '\u0636\u064a\u0641\u064a \u0627\u0644\u0639\u0627\u062f\u0629'));
    add(wrap, ac);

    return wrap;
  }
  /* ============================ sleep ============================ */
  function sleepLog() {
    if (!S.sleepLog || typeof S.sleepLog !== 'object') S.sleepLog = {};
    return S.sleepLog;
  }
  function sleepAt(k) {
    var e = sleepLog()[k];
    if (!e) return null;
    return (e.bed || e.wake || num(e.hours) > 0 || num(e.q) > 0 || num(e.e) > 0) ? e : null;
  }
  function sleepSet(k) {
    var L = sleepLog();
    if (!L[k]) L[k] = { bed: '', wake: '', hours: 0, q: 0, e: 0, note: '' };
    return L[k];
  }
  function sleepHours(bed, wake) {
    if (!bed || !wake) return 0;
    var b = String(bed).split(':'), w = String(wake).split(':');
    var bm = num(b[0]) * 60 + num(b[1]), wm = num(w[0]) * 60 + num(w[1]);
    var diff = wm - bm;
    if (diff <= 0) diff += 1440;
    return round1(diff / 60);
  }
  function sleepHrs(k) {
    var e = sleepAt(k);
    if (e && num(e.hours) > 0) return num(e.hours);
    return num(dayNum(k, 'sleep'));
  }
  function bedClock(bed) {
    var p = String(bed).split(':');
    var m = num(p[0]) * 60 + num(p[1]);
    return m < 720 ? m + 1440 : m;
  }
  function clockLabel(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }
  function avgOf(days, f) {
    var v = days.map(f).filter(function (x) { return x > 0; });
    return v.length ? round1(sum(v) / v.length) : 0;
  }
  function timeField(label, k, key, after) {
    var lab = el('label');
    add(lab, el('span', { text: label }));
    var e = sleepAt(k) || {};
    var inp = el('input', { type: 'time', value: e[key] || '' });
    inp.addEventListener('change', function () {
      var en = sleepSet(k);
      en[key] = inp.value;
      en.hours = sleepHours(en.bed, en.wake);
      if (en.hours > 0) nOf(k).sleep = en.hours;
      save(); draw();
    });
    add(lab, inp);
    return lab;
  }

  function viewSleep() {
    var t = today();
    var wrap = el('div');
    var d7 = lastNDays(7), d14 = lastNDays(14), d30 = lastNDays(30);
    var e0 = sleepAt(t) || {};
    var avg7 = avgOf(d7, sleepHrs);
    var q7 = avgOf(d7, function (k) { var e = sleepAt(k); return e ? num(e.q) : 0; });
    var en7 = avgOf(d7, function (k) { var e = sleepAt(k); return e ? num(e.e) : 0; });
    var bed7 = avgOf(d7, function (k) { var e = sleepAt(k); return e && e.bed ? bedClock(e.bed) : 0; });

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '\u2736 \u0646\u0648\u0645' }));
    add(left, el('h2', { class: 'lh-view-title', text: '\u0627\u0644\u0646\u0648\u0645 \u0648\u0627\u0644\u0637\u0627\u0642\u0629' }));
    add(left, el('p', { class: 'lh-view-line', text: '\u0625\u0645\u062a\u0649 \u0646\u0645\u062a\u064a\u060c \u0625\u0645\u062a\u0649 \u0635\u062d\u064a\u062a\u064a\u060c \u062c\u0648\u062f\u0629 \u0627\u0644\u0646\u0648\u0645 \u0648\u0637\u0627\u0642\u062a\u0643 \u0627\u0644\u0635\u0628\u062d\u060c \u0648\u0645\u0646 \u0647\u0646\u0627 \u062a\u0628\u0627\u0646 \u0639\u0644\u0627\u0642\u0629 \u0627\u0644\u0646\u0648\u0645 \u0628\u0627\u0644\u062f\u0648\u0631\u0629 \u0648\u0627\u0644\u0623\u0639\u0631\u0627\u0636.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: avg7 ? avg7 + ' \u0633' : '\u2014' }));
    add(sc, el('span', { class: 'lh-view-done', text: '\u0645\u062a\u0648\u0633\u0637 7 \u0644\u064a\u0627\u0644\u064a' }));
    add(hd, sc);
    add(wrap, hd);

    var ec = el('section', { class: 'lh-card' });
    withArt(ec, '\u263e', '', 'lh-art-thin');
    add(ec, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0644\u064a\u0644\u0629' }));
    add(ec, el('h3', { class: 'lh-card-title', text: '\u0646\u0648\u0645 ' + shortDate(t) }));
    add(ec, el('p', { class: 'lh-card-hint', text: '\u0627\u0643\u062a\u0628\u064a \u0648\u0642\u062a \u0627\u0644\u0646\u0648\u0645 \u0648\u0627\u0644\u0635\u062d\u0648\u0629\u060c \u0648\u0627\u0644\u0633\u0627\u0639\u0627\u062a \u0628\u062a\u062a\u062d\u0633\u0628 \u0644\u0648\u062d\u062f\u0647\u0627.' }));
    var tm = el('div', { class: 'lh-time' });
    add(tm, timeField('\u0646\u0645\u062a \u0627\u0644\u0633\u0627\u0639\u0629', t, 'bed'));
    add(tm, timeField('\u0635\u062d\u064a\u062a \u0627\u0644\u0633\u0627\u0639\u0629', t, 'wake'));
    add(ec, tm);
    var hrs0 = num(e0.hours) || sleepHours(e0.bed, e0.wake);
    add(ec, el('p', { class: 'lh-hrs', html: hrs0 > 0 ? '\u0646\u0648\u0645\u0643 \u0643\u0627\u0646 <b>' + round1(hrs0) + '</b> \u0633\u0627\u0639\u0629' : '\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0633\u0627\u0639\u0627\u062a \u0645\u062d\u0633\u0648\u0628\u0629 \u0644\u0644\u064a\u0644\u0629 \u062f\u064a.' }));
    add(ec, el('span', { class: 'lh-field-label', style: 'margin-top:11px', text: '\u062c\u0648\u062f\u0629 \u0627\u0644\u0646\u0648\u0645' }));
    add(ec, rateRow(num(e0.q), function (v) { sleepSet(t).q = v; save(); draw(); }));
    add(ec, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0637\u0627\u0642\u062a\u0643 \u0627\u0644\u0635\u0628\u062d' }));
    add(ec, rateRow(num(e0.e), function (v) { sleepSet(t).e = v; save(); draw(); }));
    add(wrap, ec);

    var wc = el('section', { class: 'lh-card' });
    add(wc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0623\u0633\u0628\u0648\u0639' }));
    add(wc, el('h3', { class: 'lh-card-title', text: '\u0622\u062e\u0631 7 \u0644\u064a\u0627\u0644\u064a' }));
    add(wc, statRow(
      stat('\u0645\u062a\u0648\u0633\u0637 \u0627\u0644\u0633\u0627\u0639\u0627\u062a', avg7 ? avg7 + ' \u0633' : '\u2014'),
      stat('\u0627\u0644\u062c\u0648\u062f\u0629', q7 ? q7 + '/5' : '\u2014'),
      stat('\u0627\u0644\u0637\u0627\u0642\u0629', en7 ? en7 + '/5' : '\u2014'),
      stat('\u0628\u062a\u0646\u0627\u0645\u064a', bed7 ? clockLabel(bed7) : '\u2014')));
    add(wc, el('p', { class: 'lh-card-hint', text: '\u0627\u0644\u0644\u064a\u0627\u0644\u064a \u0627\u0644\u0645\u0633\u062c\u0644\u0629: ' + d7.filter(function (k) { return sleepHrs(k) > 0; }).length + ' \u0645\u0646 7 \u00b7 \u0627\u0644\u0647\u062f\u0641 ' + num(S.settings.sleepGoal) + ' \u0633\u0627\u0639\u0629.' }));
    var sg = el('div', { class: 'lh-sgrid' });
    var goalH = num(S.settings.sleepGoal) || 8;
    d14.forEach(function (k) {
      var hh = sleepHrs(k);
      var cls = hh >= goalH ? ' s3' : hh >= goalH - 1.5 ? ' s2' : '';
      var cell = el('div', { class: 'lh-scell' + cls + (k === t ? ' today' : '') });
      add(cell, el('b', { text: hh > 0 ? String(round1(hh)) : '\u2014' }));
      add(cell, el('span', { text: AR_DAYS[parseKey(k).getDay()].replace('\u0627\u0644', '').slice(0, 3) }));
      add(sg, cell);
    });
    add(wc, sg);
    add(wc, el('p', { class: 'lh-card-hint', style: 'margin-top:7px', text: '\u0627\u0644\u0631\u0642\u0645 = \u0633\u0627\u0639\u0627\u062a \u0627\u0644\u0646\u0648\u0645. \u0627\u0644\u063a\u0627\u0645\u0642 \u064a\u0639\u0646\u064a \u0642\u0631\u064a\u0628 \u0645\u0646 \u0627\u0644\u0647\u062f\u0641\u060c \u0648\u0627\u0644\u0641\u0627\u062a\u062d \u0623\u0642\u0644.' }));
    add(wrap, wc);

    var cc = el('section', { class: 'lh-card' });
    withArt(cc, '\u263e', '', 'lh-art-thin');
    add(cc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0631\u0628\u0637' }));
    add(cc, el('h3', { class: 'lh-card-title', text: '\u0646\u0648\u0645\u0643 \u0648\u0627\u0644\u062f\u0648\u0631\u0629 \u0648\u0627\u0644\u0623\u0639\u0631\u0627\u0636' }));
    var pd = {};
    (S.periodCycles || []).forEach(function (c0) {
      if (!c0.start) return;
      var len = c0.end ? Math.round((parseKey(c0.end) - parseKey(c0.start)) / 86400000) + 1 : 5;
      for (var i = 0; i < len; i++) pd[addDays(c0.start, i)] = 1;
    });
    Object.keys(S.periodDays || {}).forEach(function (k) { pd[k] = 1; });
    var sd = {};
    (((S.med || {}).symptoms) || []).forEach(function (s0) { if (s0.date) sd[s0.date] = 1; });
    var inP = d30.filter(function (k) { return pd[k] && sleepHrs(k) > 0; });
    var outP = d30.filter(function (k) { return !pd[k] && sleepHrs(k) > 0; });
    var inS = d30.filter(function (k) { return sd[k] && sleepHrs(k) > 0; });
    var outS = d30.filter(function (k) { return !sd[k] && sleepHrs(k) > 0; });
    var rows = [];
    if (inP.length && outP.length) {
      rows.push(['\u0644\u064a\u0627\u0644\u064a \u0627\u0644\u062f\u0648\u0631\u0629', avgOf(inP, sleepHrs) + ' \u0633 \u00b7 ' + inP.length + ' \u0644\u064a\u0644\u0629']);
      rows.push(['\u0628\u0627\u0642\u064a \u0627\u0644\u0634\u0647\u0631', avgOf(outP, sleepHrs) + ' \u0633 \u00b7 ' + outP.length + ' \u0644\u064a\u0644\u0629']);
    }
    if (inS.length && outS.length) {
      rows.push(['\u0644\u064a\u0627\u0644\u064a \u0641\u064a\u0647\u0627 \u0639\u0631\u0636', avgOf(inS, sleepHrs) + ' \u0633 \u00b7 ' + inS.length + ' \u0644\u064a\u0644\u0629']);
      rows.push(['\u0644\u064a\u0627\u0644\u064a \u0645\u0646 \u063a\u064a\u0631 \u0639\u0631\u0636', avgOf(outS, sleepHrs) + ' \u0633 \u00b7 ' + outS.length + ' \u0644\u064a\u0644\u0629']);
    }
    if (rows.length) {
      add(cc, kv(rows));
      add(cc, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: '\u062f\u0647 \u0631\u0628\u0637 \u0628\u0627\u0644\u062a\u0627\u0631\u064a\u062e \u0645\u0634 \u0633\u0628\u0628. \u0644\u0648 \u0627\u0644\u0646\u0648\u0645 \u0642\u0644 \u0641\u064a \u0644\u064a\u0627\u0644\u064a \u0627\u0644\u062f\u0648\u0631\u0629 \u0623\u0648 \u0627\u0644\u0623\u0639\u0631\u0627\u0636\u060c \u0627\u0644\u0623\u0631\u0642\u0627\u0645 \u0628\u062a\u0642\u0648\u0644\u0647.' }));
    } else {
      add(cc, emptyLine('\u0644\u0633\u0647 \u0645\u062d\u062a\u0627\u062c\u0629 \u0643\u0627\u0645 \u0644\u064a\u0644\u0629 \u0645\u0633\u062c\u0644\u0629 \u0648\u062f\u0648\u0631\u0629 \u0645\u0633\u062c\u0644\u0629 \u0639\u0634\u0627\u0646 \u0627\u0644\u0645\u0642\u0627\u0631\u0646\u0629 \u062a\u0628\u0627\u0646\u060c \u0648\u0647\u062a\u0638\u0647\u0631 \u0644\u0648\u062d\u062f\u0647\u0627.'));
    }
    var lk = el('div', { class: 'lh-pills' });
    add(lk, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('period'); } }, '\u2190 \u0633\u062c\u0644 \u0627\u0644\u062f\u0648\u0631\u0629'));
    add(lk, el('button', { class: 'lh-pill lh-pill-soft', type: 'button', onclick: function () { go('med'); } }, '\u2190 \u0633\u062c\u0644 \u0627\u0644\u0623\u0639\u0631\u0627\u0636'));
    add(cc, lk);
    add(wrap, cc);

    var lc = el('section', { class: 'lh-card' });
    add(lc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0633\u062c\u0644' }));
    add(lc, el('h3', { class: 'lh-card-title', text: '\u0644\u064a\u0644\u0629 \u0644\u064a\u0644\u0629' }));
    var keys = Object.keys(sleepLog()).filter(function (k) { return sleepAt(k); }).sort().reverse();
    if (!keys.length) add(lc, emptyLine('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0644\u064a\u0627\u0644\u064a \u0645\u0633\u062c\u0644\u0629. \u0623\u0648\u0644 \u0644\u064a\u0644\u0629 \u062a\u062a\u0633\u062c\u0644 \u0645\u0646 \u0641\u0648\u0642.'));
    var shown = EXPANDED['sleeplog'] ? keys.length : 8;
    keys.slice(0, shown).forEach(function (k) {
      var e = sleepAt(k);
      var open = !!EXPANDED['sl' + k];
      var row = el('div', { class: 'lh-track' });
      var head = el('div', { class: 'lh-track-head' });
      var m = el('div', { class: 'lh-item-main' });
      add(m, el('b', { text: shortDate(k) + ' \u00b7 ' + AR_DAYS[parseKey(k).getDay()] }));
      var bits = [];
      if (num(e.hours) > 0) bits.push(round1(num(e.hours)) + ' \u0633\u0627\u0639\u0629');
      if (e.bed) bits.push('\u0646\u0648\u0645 ' + e.bed);
      if (e.wake) bits.push('\u0635\u062d\u0648\u0629 ' + e.wake);
      if (num(e.q)) bits.push('\u062c\u0648\u062f\u0629 ' + num(e.q) + '/5');
      if (num(e.e)) bits.push('\u0637\u0627\u0642\u0629 ' + num(e.e) + '/5');
      add(m, el('span', { class: 'lh-item-meta', text: bits.join(' \u00b7 ') }));
      add(head, m);
      add(head, el('button', { class: 'lh-bar-btn', type: 'button', onclick: function () { EXPANDED['sl' + k] = !open; draw(); } }, open ? '\u0623\u0642\u0644' : '\u062a\u0639\u062f\u064a\u0644'));
      add(head, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': '\u0645\u0633\u062d',
        onclick: function () {
          delete sleepLog()[k];
          if (S.days[k] && S.days[k].n) delete S.days[k].n.sleep;
          save(); draw();
        }
      }, '\u00d7'));
      add(row, head);
      if (open) {
        var box = el('div', { class: 'lh-note' });
        var trow = el('div', { class: 'lh-time' });
        add(trow, timeField('\u0646\u0648\u0645', k, 'bed'));
        add(trow, timeField('\u0635\u062d\u0648\u0629', k, 'wake'));
        add(box, trow);
        add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0627\u0644\u062c\u0648\u062f\u0629' }));
        add(box, rateRow(num(e.q), function (v) { sleepSet(k).q = v; save(); draw(); }));
        add(box, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0627\u0644\u0637\u0627\u0642\u0629' }));
        add(box, rateRow(num(e.e), function (v) { sleepSet(k).e = v; save(); draw(); }));
        add(row, box);
      }
      add(lc, row);
    });
    if (keys.length > 8) {
      add(lc, el('button', {
        class: 'lh-more', type: 'button',
        onclick: function () { EXPANDED['sleeplog'] = !EXPANDED['sleeplog']; draw(); }
      }, EXPANDED['sleeplog'] ? '\u0623\u0642\u0644' : '\u0643\u0644 \u0627\u0644\u0644\u064a\u0627\u0644\u064a (' + keys.length + ')'));
    }
    add(wrap, lc);

    return wrap;
  }

  /* ============================ german ============================ */
  function germanBox() {
    if (!S.german || typeof S.german !== 'object') S.german = {};
    if (!S.german.log || typeof S.german.log !== 'object') S.german.log = {};
    if (!Array.isArray(S.german.vocab)) S.german.vocab = [];
    if (!Array.isArray(S.german.routine)) S.german.routine = [];
    if (!S.german.quiz || typeof S.german.quiz !== 'object') S.german.quiz = { best: 0, last: null };
    return S.german;
  }
  function germanTracker() {
    var g = germanBox();
    var cfg = {
      id: 'german', color: '#3f8f86', eyebrow: '\u0623\u0644\u0645\u0627\u0646\u064a', title: '\u0623\u064a\u0627\u0645 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a',
      hint: '\u062f\u0648\u0633\u0629 \u0639\u0644\u0649 \u0627\u0644\u064a\u0648\u0645 \u0627\u0644\u0644\u064a \u0630\u0627\u0643\u0631\u062a\u064a \u0641\u064a\u0647 \u0623\u0644\u0645\u0627\u0646\u064a\u060c \u0648\u062f\u0648\u0633\u0629 \u062a\u0627\u0646\u064a\u0629 \u062a\u0634\u064a\u0644\u0647. \u0627\u0644\u0644\u0648\u0646 \u0627\u0644\u063a\u0627\u0645\u0642 \u0645\u0639\u0646\u0627\u0647 \u0627\u0644\u064a\u0648\u0645 \u0645\u062a\u0633\u062c\u0644.',
      steps: 1, legend: ['\u0630\u0627\u0643\u0631\u062a \u0623\u0644\u0645\u0627\u0646\u064a'],
      level: function (k) { return g.log[k] ? 1 : 0; },
      set: function (k, lv) { if (lv) g.log[k] = 1; else delete g.log[k]; save(); draw(); }
    };
    return trackerCard(cfg);
  }
  var GERMAN_ROUTINE = [
    { mins: 5, title: '\u0645\u0631\u0627\u062c\u0639\u0629 \u0643\u0644\u0645\u0627\u062a \u0627\u0645\u0628\u0627\u0631\u062d',
      what: '\u0641\u0644\u0627\u0634 \u0643\u0627\u0631\u062f\u0632: \u0643\u0644\u0645\u0627\u062a \u0627\u0645\u0628\u0627\u0631\u062d \u0628\u0633\u060c \u0644\u063a\u0627\u064a\u0629 \u0645\u0627 \u062a\u0641\u062a\u0643\u0631\u064a\u0647\u0627 \u0645\u0646 \u063a\u064a\u0631 \u0645\u0627 \u062a\u0641\u0643\u0631\u064a.',
      why: '\u0645\u0631\u0627\u062c\u0639\u0629 \u0645\u062a\u0628\u0627\u0639\u062f\u0629 \u062a\u0631\u062c\u0651\u0639 \u0627\u0644\u0643\u0644\u0645\u0627\u062a \u0627\u0644\u0642\u062f\u064a\u0645\u0629 \u0642\u0628\u0644 \u0623\u064a \u062d\u0627\u062c\u0629 \u062c\u062f\u064a\u062f\u0629.' },
    { mins: 10, title: '\u062d\u0644\u0642\u0629 \u0648\u0627\u062d\u062f\u0629 \u0645\u0646 Nicos Weg',
      what: '\u062d\u0644\u0642\u0629 \u0648\u0627\u062d\u062f\u0629\u060c \u0645\u0631\u0629 \u0628\u062a\u0631\u062c\u0645\u0629 \u0623\u0644\u0645\u0627\u0646\u064a \u0648\u0645\u0631\u0629 \u0645\u0646 \u063a\u064a\u0631\u0647\u0627. \u0627\u0644\u062d\u0644\u0642\u0629 \u062f\u0642\u064a\u0642\u062a\u064a\u0646\u060c \u0641\u062a\u062f\u062e\u0644 \u0645\u0631\u062a\u064a\u0646 \u0648\u062a\u0644\u0627\u062a\u0629.',
      why: '\u0627\u0644\u0647\u062f\u0641 \u062a\u0641\u0647\u0645\u064a \u0627\u0644\u0645\u0634\u0647\u062f \u0645\u0634 \u0643\u0644 \u0643\u0644\u0645\u0629.' },
    { mins: 10, title: '\u0642\u0631\u0627\u064a\u0629 \u0665 \u0635\u0641\u062d\u0627\u062a',
      what: '\u0665 \u0635\u0641\u062d\u0627\u062a \u0645\u0646 \u0642\u0635\u0629 \u0645\u0633\u062a\u0648\u0649 A1 \u0623\u0648 \u0645\u0646 \u0646\u0635 \u0627\u0644\u062d\u0644\u0642\u0629 \u0627\u0644\u0645\u0643\u062a\u0648\u0628. \u0642\u0631\u0627\u064a\u0629 \u0628\u0635\u0648\u062a \u0648\u0627\u0637\u064a \u0648\u0645\u0646 \u063a\u064a\u0631 \u062a\u0631\u062c\u0645\u0629 \u0623\u0648\u0644\u0627\u064b\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u062a\u0631\u062c\u0645\u064a \u0627\u0644\u0644\u064a \u0645\u0634 \u0641\u0627\u0647\u0645\u0627\u0647.',
      why: '\u0627\u0644\u0642\u0631\u0627\u064a\u0629 \u0628\u062a\u0628\u0646\u064a \u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a \u0628\u062a\u0643\u0631\u0627\u0631\u0647\u0627 \u0641\u064a \u0633\u064a\u0627\u0642\u060c \u0648\u0628\u062a\u062e\u0644\u064a\u0643 \u062a\u0634\u0648\u0641\u064a \u0627\u0644\u062a\u0631\u0627\u0643\u064a\u0628 \u0645\u0631\u0629 \u062a\u0627\u0646\u064a\u0629 \u0628\u0639\u062f \u0627\u0644\u062d\u0644\u0642\u0629.' },
    { mins: 10, title: '\u0643\u0644\u0627\u0645 \u0628\u0635\u0648\u062a \u0639\u0627\u0644\u064a',
      what: '\u062a\u0633\u0645\u064a\u0639 \u0628\u0635\u0648\u062a \u0639\u0627\u0644\u064a \u0628\u0639\u062f \u0643\u0644 \u062c\u0645\u0644\u0629\u060c \u0648\u0622\u062e\u0631 \u0665 \u062f\u0642\u0627\u064a\u0642 \u0641\u0648\u064a\u0633 \u0646\u0648\u062a \u062f\u0642\u064a\u0642\u0629 \u0645\u0646 \u063a\u064a\u0631 \u0648\u0631\u0642 \u0639\u0646 \u0645\u0648\u0636\u0648\u0639 \u0627\u0644\u062d\u0644\u0642\u0629.',
      why: '\u0623\u0648\u0644 \u0625\u0646\u062a\u0627\u062c \u0643\u0644\u0627\u0645\u064a\u060c \u0648\u0627\u0644\u062a\u0633\u062c\u064a\u0644 \u0628\u062a\u0633\u0645\u0639\u064a\u0647 \u0628\u0639\u062f \u0634\u0647\u0631 \u0648\u062a\u0634\u0648\u0641\u064a \u0627\u0644\u0641\u0631\u0642.' },
    { mins: 20, title: '\u062c\u0648\u0631\u0646\u0627\u0644 \u0628\u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a',
      what: '\u0627\u0642\u0631\u0623\u064a \u0645\u0644\u0627\u062d\u0638\u0629 \u0627\u0644\u0642\u0648\u0627\u0639\u062f \u0662-\u0663 \u062f\u0642\u0627\u064a\u0642\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0665-\u0668 \u062c\u0645\u0644 \u0628\u062e\u0637 \u0625\u064a\u062f\u0643 \u0639\u0646 \u0646\u0641\u0633\u0643 \u0628\u0646\u0641\u0633 \u062a\u0631\u0627\u0643\u064a\u0628 \u0627\u0644\u062f\u0631\u0633. \u0627\u0644\u0648\u0631\u0642 \u0645\u0634 \u0627\u0644\u0643\u064a\u0628\u0648\u0631\u062f\u060c \u0648\u0627\u0644\u0642\u0627\u0645\u0648\u0633 \u0644\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0646\u0627\u0642\u0635\u0629 \u0628\u0633.',
      why: '\u0647\u0646\u0627 \u0628\u062a\u0638\u0647\u0631 \u0627\u0644\u0641\u062c\u0648\u0627\u062a\u060c \u0648\u0627\u0644\u0643\u062a\u0627\u0628\u0629 \u0628\u062a\u062b\u0628\u062a \u0627\u0644\u062a\u0631\u0627\u0643\u064a\u0628 \u0623\u0643\u062a\u0631 \u0645\u0646 \u0627\u0644\u0642\u0631\u0627\u064a\u0629.' },
    { mins: 5, title: '\u0643\u0644\u0645\u0627\u062a \u062c\u062f\u064a\u062f\u0629 \u0643\u0641\u0644\u0627\u0634 \u0643\u0627\u0631\u062f\u0632',
      what: '\u0666-\u0668 \u0643\u0644\u0645\u0627\u062a \u0623\u0648 \u062a\u0639\u0628\u064a\u0631\u0627\u062a \u0645\u0646 \u0627\u0644\u062d\u0644\u0642\u0629\u060c \u0643\u0644 \u0648\u0627\u062d\u062f\u0629 \u0628\u062c\u0645\u0644\u0629 \u0643\u0627\u0645\u0644\u0629 \u0645\u0634 \u0643\u0644\u0645\u0629 \u0644\u0648\u062d\u062f\u0647\u0627.',
      why: '\u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a \u0641\u064a \u0633\u064a\u0627\u0642\u0647\u0627 \u0628\u062a\u062a\u062b\u0628\u062a \u0623\u0643\u062a\u0631\u060c \u0648\u0628\u062a\u0628\u0642\u0649 \u0623\u0648\u0644 \u062d\u0627\u062c\u0629 \u062a\u0631\u0627\u062c\u0639\u064a\u0647\u0627 \u0628\u0643\u0631\u0629.' }
  ];
  var GERMAN_NOTES = {
    why: '\u0644\u064a\u0647 \u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u062f\u0647: \u0641\u0647\u0645 \u0642\u0628\u0644 \u0625\u0646\u062a\u0627\u062c\u060c \u0641\u0627\u0644\u0643\u062a\u0627\u0628\u0629 \u0628\u062a\u0628\u0642\u0649 \u0645\u0628\u0646\u064a\u0629 \u0639\u0644\u0649 \u062d\u0627\u062c\u0629 \u0645\u0641\u0647\u0648\u0645\u0629. \u0648\u0646\u0641\u0633 \u0627\u0644\u062d\u0644\u0642\u0629 \u0628\u062a\u062a\u0633\u062a\u062e\u062f\u0645 \u062a\u0644\u0627\u062a \u0645\u0631\u0627\u062a (\u062a\u062a\u0641\u0631\u062c\u064a\u060c \u062a\u062a\u0643\u0644\u0645\u064a\u060c \u062a\u0643\u062a\u0628\u064a) \u0641\u0627\u0644\u0645\u0641\u0631\u062f\u0627\u062a \u0628\u062a\u062f\u0648\u0631 \u062a\u0644\u0627\u062a \u0645\u0631\u0627\u062a \u0641\u064a \u0627\u0644\u062c\u0644\u0633\u0629\u060c \u0648\u0627\u0644\u0641\u0644\u0627\u0634 \u0643\u0627\u0631\u062f\u0632 \u0628\u064a\u0642\u0641\u0644\u0648\u0627 \u0627\u0644\u062c\u0644\u0633\u0629 \u0648\u064a\u0641\u062a\u062d\u0648\u0647\u0627.',
    short: '\u0646\u0633\u062e\u0629 \u0627\u0644\u0623\u064a\u0627\u0645 \u0627\u0644\u0632\u062d\u0645\u0629: \u0662\u0660 \u062f\u0642\u064a\u0642\u0629 = \u0665 \u0645\u0631\u0627\u062c\u0639\u0629 + \u0661\u0660 \u062d\u0644\u0642\u0629 + \u0665 \u0643\u062a\u0627\u0628\u0629.',
    rhythm: '\u0627\u0644\u0625\u064a\u0642\u0627\u0639: Nicos Weg A1 \u0641\u064a\u0647 \u0667\u0666 \u062f\u0631\u0633\u060c \u0641\u062f\u0631\u0633 \u0641\u064a \u0627\u0644\u064a\u0648\u0645 \u064a\u062e\u0644\u0635 A1 \u0641\u064a \u062d\u0648\u0627\u0644\u064a \u0661\u0661 \u0623\u0633\u0628\u0648\u0639\u060c \u0648\u0644\u0648 \u062d\u0644\u0642\u0629 \u062a\u0642\u0644\u062a \u062a\u062a\u0642\u0633\u0645 \u0639\u0644\u0649 \u064a\u0648\u0645\u064a\u0646.',
    sources: [
      { name: 'Nicos Weg \u2014 DW', url: 'https://learngerman.dw.com/en/nicos-weg/c-36519789' },
      { name: '\u0642\u0627\u0645\u0648\u0633 Leo', url: 'https://dict.leo.org' }
    ]
  };
  function germanSeed() {
    if (!S.german || typeof S.german !== 'object') S.german = {};
    if (num(S.german.rv) < 2 || !Array.isArray(S.german.routine) || !S.german.routine.length) {
      S.german.routine = GERMAN_ROUTINE.slice();
      S.german.rv = 2;
    }
    if (!S.german.notes || !S.german.notes.why) S.german.notes = { why: GERMAN_NOTES.why, short: GERMAN_NOTES.short, rhythm: GERMAN_NOTES.rhythm, sources: GERMAN_NOTES.sources.slice() };
    if (!Array.isArray(S.german.vocab)) S.german.vocab = [];
    if (!S.german.log || typeof S.german.log !== 'object') S.german.log = {};
  }

  /* ---- german corner: lesson plan, notes, vocab, sessions, recordings ---- */
  var VSEARCH = '';

  function lessonDone(n) { var g = germanBox(); return (g.done || []).indexOf(n) >= 0; }
  function germanCurrent() {
    var g = germanBox();
    if (num(g.lesson) > 0 && num(g.lesson) <= 76) return num(g.lesson);
    for (var i = 1; i <= 76; i++) if (!lessonDone(i)) return i;
    return 76;
  }
  function germanProgress() { var g = germanBox(); return pct((g.done || []).length, 76); }
  function germanWeek() {
    var g = germanBox(), s = weekStartOf(today()), n = 0;
    for (var i = 0; i < 7; i++) if (g.log[addDays(s, i)]) n++;
    return n;
  }
  function germanStreak() {
    var g = germanBox(), k = today(), n = 0, guard = 0;
    if (!g.log[k]) k = addDays(k, -1);
    while (guard++ < 800) { if (!g.log[k]) break; n++; k = addDays(k, -1); }
    return n;
  }
  function germanSessionMins() {
    var g = germanBox();
    return sum(g.sessions || [], function (s0) { return num(s0.mins); });
  }

  function germanCard() {
    var g = germanBox();
    var t = today();
    g.done = g.done || [];
    g.gram = g.gram || [];
    g.sessions = g.sessions || [];
    g.recs = g.recs || [];
    if (!num(g.goal)) g.goal = 5;
    var cur = germanCurrent();
    var wrap = el('div');

    /* ---------- head: progress to A1 ---------- */
    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '\u0623\u0644\u0645\u0627\u0646\u064a \u00b7 A1' }));
    add(left, el('h2', { class: 'lh-view-title', text: '\u0631\u0643\u0646 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a' }));
    add(left, el('p', { class: 'lh-view-line', text: '\u062f\u0631\u0633 \u0641\u064a \u0627\u0644\u064a\u0648\u0645\u060c \u0648\u0631\u0648\u062a\u064a\u0646 \u0666\u0660 \u062f\u0642\u064a\u0642\u0629\u060c \u0648\u0643\u0644 \u062d\u0627\u062c\u0629 \u0628\u062a\u062a\u0639\u0644\u0645\u064a\u0647\u0627 \u0645\u062d\u0641\u0648\u0638\u0629 \u0647\u0646\u0627.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: germanProgress() + '%' }));
    add(sc, el('span', { class: 'lh-view-done', text: (g.done || []).length + ' \u0645\u0646 76 \u062d\u0644\u0642\u0629' }));
    add(hd, sc);
    add(wrap, hd);

    /* ---------- lesson plan ---------- */
    var lc = el('section', { class: 'lh-card' });
    withArt(lc, '\u270e', '', 'lh-art-thin');
    add(lc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u062e\u0637\u0629' }));
    add(lc, el('h3', { class: 'lh-card-title', text: '\u062e\u0637\u0629 \u0627\u0644\u0640 76 \u062d\u0644\u0642\u0629' }));
    add(lc, el('p', { class: 'lh-card-hint', text: 'Nicos Weg A1 \u0641\u064a\u0647 76 \u062d\u0644\u0642\u0629. \u062d\u0644\u0642\u0629 \u0641\u064a \u0627\u0644\u064a\u0648\u0645 = A1 \u0641\u064a \u062d\u0648\u0627\u0644\u064a 11 \u0623\u0633\u0628\u0648\u0639.' }));
    add(lc, statRow(
      stat('\u0627\u0644\u062d\u0644\u0642\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629', String(cur)),
      stat('\u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647\u0627', String(Math.min(76, cur + 1))),
      stat('\u062e\u0644\u0635\u062a', (g.done || []).length + '/76'),
      stat('\u0628\u0627\u0642\u064a', Math.max(0, 76 - (g.done || []).length) + ' \u062d\u0644\u0642\u0629')));
    var pb = el('div', { class: 'lh-progress' });
    add(pb, el('div', { class: 'lh-progress-fill', style: 'width:' + germanProgress() + '%;background:#3f8f86' }));
    add(lc, pb);
    var row = el('div', { class: 'lh-pills' });
    add(row, el('button', {
      class: 'lh-daily-btn', type: 'button',
      onclick: function () {
        var n = germanCurrent();
        if (g.done.indexOf(n) < 0) g.done.push(n);
        g.lesson = Math.min(76, n + 1);
        g.log[t] = 1;
        g.sessions.unshift({ id: uid(), date: t, mins: 60, lesson: n, what: '\u062d\u0644\u0642\u0629 ' + n + ' + \u0627\u0644\u0631\u0648\u062a\u064a\u0646', hard: '' });
        save(); draw();
      }
    }, '\u062e\u0644\u0635\u062a \u0627\u0644\u062d\u0644\u0642\u0629 \u2190'));
    add(row, el('button', {
      class: 'lh-pill lh-pill-soft', type: 'button',
      onclick: function () { g.log[t] ? delete g.log[t] : (g.log[t] = 1); save(); draw(); }
    }, g.log[t] ? '\u0634\u064a\u0644\u064a \u0639\u0644\u0627\u0645\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629' : '\u0639\u0644\u0645\u062a \u0623\u0644\u0645\u0627\u0646\u064a \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629'));
    add(lc, row);
    var grid = el('div', { class: 'lh-lgrid' });
    for (var i = 1; i <= 76; i++) {
      (function (n) {
        var dn = lessonDone(n);
        var cell = el('button', {
          class: 'lh-lcell' + (dn ? ' on' : '') + (n === cur ? ' now' : ''),
          type: 'button', 'aria-label': '\u062d\u0644\u0642\u0629 ' + n,
          onclick: function () {
            var ix = g.done.indexOf(n);
            if (ix >= 0) g.done.splice(ix, 1); else g.done.push(n);
            g.lesson = germanCurrent();
            save(); draw();
          }
        }, String(n));
        add(grid, cell);
      })(i);
    }
    add(lc, grid);
    add(lc, el('p', { class: 'lh-card-hint', style: 'margin-top:7px', text: '\u062f\u0648\u0633\u0629 \u0639\u0644\u0649 \u0623\u064a \u062d\u0644\u0642\u0629 \u062a\u0639\u0644\u0645\u0647\u0627 \u062e\u0644\u0635\u062a\u060c \u0648\u062f\u0648\u0633\u0629 \u062a\u0627\u0646\u064a\u0629 \u062a\u0634\u064a\u0644\u0647\u0627. \u0627\u0644\u062d\u0644\u0642\u0629 \u0627\u0644\u062d\u0627\u0644\u064a\u0629 \u0645\u062d\u062f\u062f\u0629 \u0628\u0625\u0637\u0627\u0631.' }));
    add(wrap, lc);

    /* ---------- week + streak ---------- */
    var wc = el('section', { class: 'lh-card' });
    add(wc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0623\u0633\u0628\u0648\u0639' }));
    add(wc, el('h3', { class: 'lh-card-title', text: '\u0627\u0644\u062a\u0632\u0627\u0645 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a' }));
    add(wc, statRow(
      stat('\u0627\u0644\u0633\u0644\u0633\u0644\u0629', germanStreak() + ' \u064a\u0648\u0645'),
      stat('\u0627\u0644\u0623\u0633\u0628\u0648\u0639', germanWeek() + '/' + num(g.goal)),
      stat('\u0627\u0644\u062c\u0644\u0633\u0627\u062a', String((g.sessions || []).length)),
      stat('\u062f\u0642\u0627\u064a\u0642', String(Math.round(germanSessionMins())))));
    var gb = el('div', { class: 'lh-progress' });
    add(gb, el('div', { class: 'lh-progress-fill', style: 'width:' + clamp(num(g.goal) > 0 ? germanWeek() / num(g.goal) * 100 : 0, 0, 100) + '%;background:#3f8f86' }));
    add(wc, gb);
    add(wc, el('span', { class: 'lh-field-label', style: 'margin-top:9px', text: '\u0647\u062f\u0641 \u0627\u0644\u0623\u0633\u0628\u0648\u0639 (\u0623\u064a\u0627\u0645)' }));
    var gr = el('div', { class: 'lh-pills' });
    [3, 4, 5, 6, 7].forEach(function (n0) {
      add(gr, el('button', {
        class: 'lh-pill' + (num(g.goal) === n0 ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { g.goal = n0; save(); draw(); }
      }, n0 + ' \u0623\u064a\u0627\u0645'));
    });
    add(wc, gr);
    add(wrap, wc);

    /* ---------- routine ---------- */
    var rc = el('section', { class: 'lh-card' });
    withArt(rc, '\u270e', '', 'lh-art-thin');
    add(rc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0631\u0648\u062a\u064a\u0646' }));
    add(rc, el('h3', { class: 'lh-card-title', text: '\u0631\u0648\u062a\u064a\u0646 \u0627\u0644\u0640 60 \u062f\u0642\u064a\u0642\u0629' }));
    add(rc, el('p', { class: 'lh-card-hint', text: '\u0627\u0644\u062a\u0631\u062a\u064a\u0628 \u0627\u0644\u0644\u064a \u0628\u062a\u0645\u0634\u064a \u0639\u0644\u064a\u0647 \u0643\u0644 \u064a\u0648\u0645\u060c \u0628\u0627\u0644\u062f\u0642\u0627\u064a\u0642.' }));
    var total = 0;
    g.routine.forEach(function (r0) {
      total += num(r0.mins);
      var rw = el('div', { class: 'lh-track' });
      var rh = el('div', { class: 'lh-track-head' });
      var rm = el('div', { class: 'lh-item-main' });
      add(rm, el('b', { text: num(r0.mins) + ' \u062f\u0642\u064a\u0642\u0629 \u00b7 ' + (r0.title || '') }));
      if (r0.what) add(rm, el('span', { class: 'lh-item-meta', text: r0.what }));
      add(rh, rm);
      add(rw, rh);
      if (r0.why) add(rw, el('p', { class: 'lh-card-hint', style: 'margin-top:6px', text: r0.why }));
      add(rc, rw);
    });
    add(rc, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: '\u0627\u0644\u0645\u062c\u0645\u0648\u0639: ' + total + ' \u062f\u0642\u064a\u0642\u0629.' }));
    var gn = g.notes || {};
    if (gn.short) {
      var sw = el('div', { class: 'lh-track' });
      add(sw, el('div', { class: 'lh-track-head' }, el('div', { class: 'lh-item-main' }, el('b', { text: '\u0644\u0648 \u0627\u0644\u064a\u0648\u0645 \u0632\u062d\u0645\u0629' }))));
      add(sw, el('p', { class: 'lh-card-hint', style: 'margin-top:6px', text: gn.short }));
      add(rc, sw);
    }
    if (gn.rhythm) add(rc, el('p', { class: 'lh-card-hint', style: 'margin-top:9px', text: gn.rhythm }));
    if (gn.why) add(rc, el('p', { class: 'lh-card-hint', style: 'margin-top:7px', text: gn.why }));
    add(wrap, rc);

    /* ---------- grammar notes ---------- */
    var gc = el('section', { class: 'lh-card' });
    add(gc, el('span', { class: 'lh-eyebrow', text: '\u0642\u0648\u0627\u0639\u062f' }));
    add(gc, el('h3', { class: 'lh-card-title', text: '\u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0627\u0644\u0642\u0648\u0627\u0639\u062f' }));
    add(gc, el('p', { class: 'lh-card-hint', text: '\u0643\u0644 \u0645\u0644\u0627\u062d\u0638\u0629 \u0628\u062d\u0644\u0642\u062a\u0647\u0627\u060c \u0639\u0634\u0627\u0646 \u062a\u0631\u062c\u0639\u064a \u0644\u064a\u0647\u0627 \u0648\u0642\u062a \u0627\u0644\u0643\u062a\u0627\u0628\u0629.' }));
    if (!g.gram.length) add(gc, emptyLine('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0645\u0644\u0627\u062d\u0638\u0627\u062a. \u0623\u0648\u0644 \u0642\u0627\u0639\u062f\u0629 \u062a\u062a\u0636\u0627\u0641 \u0645\u0646 \u062a\u062d\u062a.'));
    g.gram.slice().reverse().forEach(function (n0) {
      var rw = el('div', { class: 'lh-track' });
      var rh = el('div', { class: 'lh-track-head' });
      var rm = el('div', { class: 'lh-item-main' });
      add(rm, el('b', { text: (n0.title || '\u0645\u0644\u0627\u062d\u0638\u0629') + (n0.lesson ? ' \u00b7 \u062d\u0644\u0642\u0629 ' + n0.lesson : '') }));
      add(rm, el('span', { class: 'lh-item-meta', text: n0.body || '' }));
      add(rh, rm);
      add(rh, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': '\u0645\u0633\u062d',
        onclick: function () { var ix = g.gram.indexOf(n0); if (ix >= 0) g.gram.splice(ix, 1); save(); draw(); }
      }, '\u00d7'));
      add(rw, rh);
      add(gc, rw);
    });
    add(gc, addForm({
      fields: [
        { key: 'lesson', type: 'number', ph: '\u062d\u0644\u0642\u0629' },
        { key: 'title', ph: '\u0627\u0644\u0642\u0627\u0639\u062f\u0629 (\u0645\u062b\u0627\u0644: \u0627\u0644\u0641\u0639\u0644 \u0641\u064a \u0627\u0644\u0645\u0627\u0636\u064a)' },
        { key: 'body', ph: '\u0627\u0644\u0645\u0644\u0627\u062d\u0638\u0629 \u0648\u0627\u0644\u0645\u062b\u0627\u0644' }
      ],
      required: 'title',
      addLabel: '\u0636\u064a\u0641\u064a \u0645\u0644\u0627\u062d\u0638\u0629',
      add: function (v) {
        if (!String(v.title || '').trim()) return;
        g.gram.push({ id: uid(), lesson: num(v.lesson) || '', title: String(v.title).trim(), body: String(v.body || '').trim(), date: today() });
        save(); draw();
      }
    }));
    add(wrap, gc);

    /* ---------- vocabulary ---------- */
    var vc = el('section', { class: 'lh-card' });
    add(vc, el('span', { class: 'lh-eyebrow', text: '\u0645\u0641\u0631\u062f\u0627\u062a' }));
    add(vc, el('h3', { class: 'lh-card-title', text: '\u0645\u0641\u0631\u062f\u0627\u062a\u064a \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a\u0629' }));
    add(vc, el('p', { class: 'lh-card-hint', text: '\u0627\u0644\u0643\u0644\u0645\u0629 \u0628\u0645\u0639\u0646\u0627\u0647\u0627 \u0648\u0628\u062c\u0645\u0644\u0629 \u0643\u0627\u0645\u0644\u0629 \u0644\u0648 \u0623\u0645\u0643\u0646\u060c \u0648\u0627\u0644\u0628\u062d\u062b \u0628\u064a\u0644\u0627\u0642\u064a\u0647\u0627 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0623\u0648 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a.' }));
    add(vc, statRow(
      stat('\u0643\u0644\u0645\u0627\u062a', String(g.vocab.length)),
      stat('\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629', String(g.vocab.filter(function (v) { return v.added === t; }).length)),
      stat('\u0623\u064a\u0627\u0645 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a', String(Object.keys(g.log).length))));
    var si = el('input', { type: 'text', class: 'lh-request-input', placeholder: '\u062f\u0648\u0631\u064a \u0639\u0644\u0649 \u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0623\u0648 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a', value: VSEARCH });
    si.addEventListener('input', function () { VSEARCH = si.value; draw(); });
    add(vc, si);
    var q = VSEARCH.trim().toLowerCase();
    var list = g.vocab.filter(function (v) {
      if (!q) return true;
      return (v.de || '').toLowerCase().indexOf(q) >= 0 || (v.ar || '').toLowerCase().indexOf(q) >= 0 || (v.note || '').toLowerCase().indexOf(q) >= 0;
    }).slice().reverse();
    if (!g.vocab.length) add(vc, emptyLine('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u0643\u0644\u0645\u0627\u062a. \u0623\u0648\u0644 \u0643\u0644\u0645\u0629 \u062a\u062a\u0636\u0627\u0641 \u0645\u0646 \u062a\u062d\u062a.'));
    else if (!list.length) add(vc, emptyLine('\u0645\u0641\u064a\u0634 \u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0628\u062d\u062b \u062f\u0647.'));
    var shown = EXPANDED['vocab'] ? 400 : 14;
    list.slice(0, shown).forEach(function (v) {
      var rw = el('div', { class: 'lh-track' });
      var rh = el('div', { class: 'lh-track-head' });
      var rm = el('div', { class: 'lh-item-main' });
      add(rm, el('b', { text: v.de + (v.ar ? ' \u2014 ' + v.ar : '') }));
      var bits = [];
      if (v.note) bits.push(v.note);
      if (v.added) bits.push(shortDate(v.added));
      if (bits.length) add(rm, el('span', { class: 'lh-item-meta', text: bits.join(' \u00b7 ') }));
      add(rh, rm);
      add(rh, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': '\u0645\u0633\u062d',
        onclick: function () { var ix = g.vocab.indexOf(v); if (ix >= 0) g.vocab.splice(ix, 1); save(); draw(); }
      }, '\u00d7'));
      add(rw, rh);
      add(vc, rw);
    });
    if (list.length > 14) {
      add(vc, el('button', {
        class: 'lh-more', type: 'button',
        onclick: function () { EXPANDED['vocab'] = !EXPANDED['vocab']; draw(); }
      }, EXPANDED['vocab'] ? '\u0623\u0642\u0644' : '\u0643\u0644 \u0627\u0644\u0643\u0644\u0645\u0627\u062a (' + list.length + ')'));
    }
    add(vc, addForm({
      fields: [
        { key: 'de', ph: '\u0627\u0644\u0643\u0644\u0645\u0629 \u0628\u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a' },
        { key: 'ar', ph: '\u0627\u0644\u0645\u0639\u0646\u0649 \u0628\u0627\u0644\u0639\u0631\u0628\u064a' },
        { key: 'note', ph: '\u062c\u0645\u0644\u0629 \u0623\u0648 \u0645\u0644\u0627\u062d\u0638\u0629' }
      ],
      required: 'de',
      addLabel: '\u0636\u064a\u0641\u064a \u0643\u0644\u0645\u0629',
      add: function (v) {
        var de = String(v.de || '').trim();
        if (!de) return;
        g.vocab.push({ id: uid(), de: de, ar: String(v.ar || '').trim(), note: String(v.note || '').trim(), added: today() });
        save(); draw();
      }
    }));
    add(wrap, vc);

    /* ---------- sessions ---------- */
    var sc2 = el('section', { class: 'lh-card' });
    add(sc2, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u062c\u0644\u0633\u0627\u062a' }));
    add(sc2, el('h3', { class: 'lh-card-title', text: '\u0633\u062c\u0644 \u0627\u0644\u062c\u0644\u0633\u0627\u062a' }));
    add(sc2, el('p', { class: 'lh-card-hint', text: '\u0643\u0644 \u062c\u0644\u0633\u0629: \u0627\u0644\u062d\u0644\u0642\u0629\u060c \u0627\u0644\u062f\u0642\u0627\u064a\u0642\u060c \u0639\u0645\u0644\u062a\u064a \u0625\u064a\u0647\u060c \u0648\u0627\u0644\u062d\u0627\u062c\u0629 \u0627\u0644\u0644\u064a \u0643\u0627\u0646\u062a \u0635\u0639\u0628\u0629.' }));
    if (!g.sessions.length) add(sc2, emptyLine('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u062c\u0644\u0633\u0627\u062a \u0645\u0633\u062c\u0644\u0629.'));
    g.sessions.slice().reverse().slice(0, EXPANDED['gsess'] ? 400 : 10).forEach(function (s0) {
      var rw = el('div', { class: 'lh-track' });
      var rh = el('div', { class: 'lh-track-head' });
      var rm = el('div', { class: 'lh-item-main' });
      add(rm, el('b', { text: shortDate(s0.date) + (s0.lesson ? ' \u00b7 \u062d\u0644\u0642\u0629 ' + s0.lesson : '') + (num(s0.mins) ? ' \u00b7 ' + num(s0.mins) + ' \u062f\u0642\u064a\u0642\u0629' : '') }));
      var bits = [];
      if (s0.what) bits.push(s0.what);
      if (s0.hard) bits.push('\u0635\u0639\u0628: ' + s0.hard);
      if (bits.length) add(rm, el('span', { class: 'lh-item-meta', text: bits.join(' \u00b7 ') }));
      add(rh, rm);
      add(rh, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': '\u0645\u0633\u062d',
        onclick: function () { var ix = g.sessions.indexOf(s0); if (ix >= 0) g.sessions.splice(ix, 1); save(); draw(); }
      }, '\u00d7'));
      add(rw, rh);
      add(sc2, rw);
    });
    if (g.sessions.length > 10) {
      add(sc2, el('button', {
        class: 'lh-more', type: 'button',
        onclick: function () { EXPANDED['gsess'] = !EXPANDED['gsess']; draw(); }
      }, EXPANDED['gsess'] ? '\u0623\u0642\u0644' : '\u0643\u0644 \u0627\u0644\u062c\u0644\u0633\u0627\u062a (' + g.sessions.length + ')'));
    }
    add(sc2, addForm({
      fields: [
        { key: 'date', type: 'date', def: t },
        { key: 'lesson', type: 'number', ph: '\u062d\u0644\u0642\u0629' },
        { key: 'mins', type: 'number', ph: '\u062f\u0642\u0627\u064a\u0642', def: '60' },
        { key: 'what', ph: '\u0639\u0645\u0644\u062a\u064a \u0625\u064a\u0647' },
        { key: 'hard', ph: '\u0627\u0644\u062d\u0627\u062c\u0629 \u0627\u0644\u0635\u0639\u0628\u0629' }
      ],
      required: 'what',
      addLabel: '\u0633\u062c\u0644\u064a \u062c\u0644\u0633\u0629',
      add: function (v) {
        if (!String(v.what || '').trim()) return;
        g.sessions.push({ id: uid(), date: v.date || today(), lesson: num(v.lesson) || '', mins: num(v.mins) || 0, what: String(v.what).trim(), hard: String(v.hard || '').trim() });
        if (v.date || today()) g.log[v.date || today()] = 1;
        save(); draw();
      }
    }));
    add(wrap, sc2);

    add(wrap, quizCard());

    /* ---------- resources ---------- */
    var src = el('section', { class: 'lh-card' });
    add(src, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0645\u0635\u0627\u062f\u0631' }));
    add(src, el('h3', { class: 'lh-card-title', text: '\u0645\u0635\u0627\u062f\u0631 \u0645\u062c\u0627\u0646\u064a\u0629' }));
    add(src, el('p', { class: 'lh-card-hint', text: '\u0643\u0644\u0647\u0627 \u0628\u0628\u0644\u0627\u0634 \u0648\u0628\u062a\u0641\u062a\u062d \u0645\u0646 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644.' }));
    var pills = el('div', { class: 'lh-pills' });
    ((g.notes && g.notes.sources) || []).forEach(function (s1) {
      add(pills, el('a', { class: 'lh-pill lh-pill-soft', href: s1.url, target: '_blank', rel: 'noopener' }, s1.name));
    });
    add(src, pills);
    add(src, kv([
      ['Nicos Weg', '\u0667\u0666 \u062d\u0644\u0642\u0629 + \u0627\u0644\u0646\u0635 \u0627\u0644\u0645\u0643\u062a\u0648\u0628 + \u062a\u0631\u062c\u0645\u0629 \u0639\u0631\u0628\u064a'],
      ['\u0627\u0644\u0641\u0644\u0627\u0634 \u0643\u0627\u0631\u062f\u0632', '\u062c\u0648\u0647 \u0645\u0648\u0642\u0639 DW \u0646\u0641\u0633\u0647\u060c \u0645\u0646 \u063a\u064a\u0631 \u0623\u064a \u062a\u0637\u0628\u064a\u0642'],
      ['\u0642\u0627\u0645\u0648\u0633 Leo', '\u0644\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0646\u0627\u0642\u0635\u0629 \u0648\u0627\u0644\u0646\u0637\u0642']
    ]));
    add(wrap, src);
    add(wrap, dialoguesCard());

    return wrap;
  }

  /* ---- german: dialogues, sentence of the day, vocab quiz ---- */
  var DIALOGUES = [
    { id: 'd1', title: '\u0627\u0644\u062a\u0639\u0631\u064a\u0641 \u0628\u0646\u0641\u0633\u0643', lines: [
      ['Hallo, ich hei\u00dfe Sara.', '\u0623\u0647\u0644\u0627\u064b\u060c \u0627\u0633\u0645\u064a \u0633\u0627\u0631\u0629.'],
      ['Ich komme aus \u00c4gypten.', '\u0623\u0646\u0627 \u0645\u0646 \u0645\u0635\u0631.'],
      ['Ich lerne Deutsch.', '\u0623\u0646\u0627 \u0628\u062a\u0639\u0644\u0645 \u0623\u0644\u0645\u0627\u0646\u064a.'],
      ['Freut mich!', '\u062a\u0634\u0631\u0651\u0641\u062a!']] },
    { id: 'd2', title: '\u0641\u064a \u0627\u0644\u0633\u0648\u0628\u0631 \u0645\u0627\u0631\u0643\u062a', lines: [
      ['Entschuldigung, wo ist das Brot?', '\u0644\u0648 \u0633\u0645\u062d\u062a\u060c \u0641\u064a\u0646 \u0627\u0644\u0639\u064a\u0634\u061f'],
      ['Im Regal dort hinten.', '\u0639\u0644\u0649 \u0627\u0644\u0631\u0641 \u0647\u0646\u0627\u0643 \u0648\u0631\u0627.'],
      ['Wie viel kostet das?', '\u0628\u0643\u0627\u0645 \u062f\u0647\u061f'],
      ['Zwei Euro f\u00fcnfzig.', '\u0628\u0640\u0662 \u064a\u0648\u0631\u0648 \u0648\u0665\u0660 \u0633\u0646\u062a.'],
      ['Ich nehme es.', '\u0647\u0627\u062e\u062f\u0647.']] },
    { id: 'd3', title: '\u0641\u064a \u0627\u0644\u0645\u0637\u0639\u0645', lines: [
      ['Wir m\u00f6chten bestellen.', '\u0639\u0627\u064a\u0632\u064a\u0646 \u0646\u0637\u0644\u0628.'],
      ['Was empfehlen Sie?', '\u0628\u062a\u0646\u0635\u062d \u0628\u0625\u064a\u0647\u061f'],
      ['Die Suppe ist sehr gut.', '\u0627\u0644\u0634\u0648\u0631\u0628\u0629 \u062d\u0644\u0648\u0629 \u062c\u062f\u0627\u064b.'],
      ['Ich nehme die Suppe, bitte.', '\u0647\u0627\u062e\u062f \u0627\u0644\u0634\u0648\u0631\u0628\u0629 \u0644\u0648 \u0633\u0645\u062d\u062a.'],
      ['Die Rechnung, bitte.', '\u0627\u0644\u062d\u0633\u0627\u0628 \u0644\u0648 \u0633\u0645\u062d\u062a.']] },
    { id: 'd4', title: '\u0639\u0646\u062f \u0627\u0644\u062f\u0643\u062a\u0648\u0631', lines: [
      ['Ich habe Kopfschmerzen.', '\u0639\u0646\u062f\u064a \u0635\u062f\u0627\u0639.'],
      ['Seit wann?', '\u0645\u0646 \u0625\u0645\u062a\u0649\u061f'],
      ['Seit zwei Tagen.', '\u0645\u0646 \u064a\u0648\u0645\u064a\u0646.'],
      ['Nehmen Sie diese Tabletten.', '\u062e\u062f\u064a \u0627\u0644\u062d\u0628\u0648\u0628 \u062f\u064a.'],
      ['Gute Besserung!', '\u0633\u0644\u0627\u0645\u062a\u0643!']] },
    { id: 'd5', title: '\u0641\u064a \u0627\u0644\u0645\u062d\u0637\u0629', lines: [
      ['Wann f\u00e4hrt der Zug nach Berlin?', '\u0627\u0644\u0642\u0637\u0631 \u0644\u0628\u0631\u0644\u064a\u0646 \u0628\u064a\u0645\u0634\u064a \u0625\u0645\u062a\u0649\u061f'],
      ['Um neun Uhr.', '\u0627\u0644\u0633\u0627\u0639\u0629 \u062a\u0633\u0639\u0629.'],
      ['Wie viel kostet eine Fahrkarte?', '\u0627\u0644\u062a\u0630\u0643\u0631\u0629 \u0628\u0643\u0627\u0645\u061f'],
      ['Einfach oder hin und zur\u00fcck?', '\u0627\u062a\u062c\u0627\u0647 \u0648\u0627\u062d\u062f \u0648\u0644\u0627 \u0631\u0627\u064a\u062d \u062c\u0627\u064a\u061f'],
      ['Einfach, bitte.', '\u0627\u062a\u062c\u0627\u0647 \u0648\u0627\u062d\u062f \u0644\u0648 \u0633\u0645\u062d\u062a.']] },
    { id: 'd6', title: '\u0627\u0644\u0633\u0624\u0627\u0644 \u0639\u0646 \u0627\u0644\u0637\u0631\u064a\u0642', lines: [
      ['Entschuldigung, wo ist der Bahnhof?', '\u0644\u0648 \u0633\u0645\u062d\u062a\u060c \u0641\u064a\u0646 \u0627\u0644\u0645\u062d\u0637\u0629\u061f'],
      ['Gehen Sie geradeaus, dann links.', '\u0627\u0645\u0634\u064a \u0639\u0644\u0649 \u0637\u0648\u0644\u060c \u0648\u0628\u0639\u062f\u064a\u0646 \u0634\u0645\u0627\u0644.'],
      ['Ist es weit?', '\u0628\u0639\u064a\u062f\u061f'],
      ['Nein, f\u00fcnf Minuten zu Fu\u00df.', '\u0644\u0623\u060c \u062e\u0645\u0633 \u062f\u0642\u0627\u064a\u0642 \u0645\u0634\u064a.'],
      ['Danke sch\u00f6n!', '\u0634\u0643\u0631\u0627\u064b \u062c\u0632\u064a\u0644\u0627\u064b!']] },
    { id: 'd7', title: '\u0641\u064a \u0627\u0644\u0641\u0646\u062f\u0642', lines: [
      ['Ich habe eine Reservierung.', '\u0639\u0646\u062f\u064a \u062d\u062c\u0632.'],
      ['Wie ist Ihr Name?', '\u0627\u0633\u0645\u0643 \u0625\u064a\u0647\u061f'],
      ['Sara Aql.', '\u0633\u0627\u0631\u0629 \u0639\u0642\u0644.'],
      ['Ihr Zimmer ist Nummer zw\u00f6lf.', '\u0623\u0648\u0636\u062a\u0643 \u0631\u0642\u0645 \u0627\u062a\u0646\u0627\u0634\u0631.'],
      ['Wo ist der Aufzug?', '\u0641\u064a\u0646 \u0627\u0644\u0623\u0633\u0627\u0646\u0633\u064a\u0631\u061f']] },
    { id: 'd8', title: '\u0627\u0644\u0633\u0627\u0639\u0629 \u0643\u0627\u0645', lines: [
      ['Wie sp\u00e4t ist es?', '\u0627\u0644\u0633\u0627\u0639\u0629 \u0643\u0627\u0645\u061f'],
      ['Es ist halb acht.', '\u0627\u0644\u0633\u0627\u0639\u0629 \u0633\u0628\u0639\u0629 \u0648\u0646\u0635.'],
      ['Danke!', '\u0634\u0643\u0631\u0627\u064b!'],
      ['Kein Problem.', '\u0648\u0644\u0627 \u064a\u0647\u0645\u0643.']] },
    { id: 'd9', title: '\u0634\u0631\u0627 \u0645\u0644\u0627\u0628\u0633', lines: [
      ['Ich suche eine Jacke.', '\u0628\u062f\u0648\u0631 \u0639\u0644\u0649 \u062c\u0627\u0643\u064a\u062a.'],
      ['Welche Gr\u00f6\u00dfe?', '\u0645\u0642\u0627\u0633 \u0625\u064a\u0647\u061f'],
      ['Gr\u00f6\u00dfe M.', '\u0645\u0642\u0627\u0633 M.'],
      ['Die Jacke kostet vierzig Euro.', '\u0627\u0644\u062c\u0627\u0643\u064a\u062a \u0628\u0623\u0631\u0628\u0639\u064a\u0646 \u064a\u0648\u0631\u0648.'],
      ['Ich nehme sie.', '\u0647\u0627\u062e\u062f\u0647\u0627.']] },
    { id: 'd10', title: '\u062a\u0639\u0627\u0631\u0641 \u0645\u0639 \u0623\u0635\u062f\u0642\u0627\u0621', lines: [
      ['Wie hei\u00dft du?', '\u0627\u0633\u0645\u0643 \u0625\u064a\u0647\u061f'],
      ['Ich hei\u00dfe Sara. Und du?', '\u0627\u0633\u0645\u064a \u0633\u0627\u0631\u0629\u060c \u0648\u0625\u0646\u062a\u061f'],
      ['Ich bin Tom. Wo wohnst du?', '\u0623\u0646\u0627 \u062a\u0648\u0645. \u0633\u0627\u0643\u0646\u0629 \u0641\u064a\u0646\u061f'],
      ['Ich wohne in Alexandria.', '\u0633\u0627\u0643\u0646\u0629 \u0641\u064a \u0627\u0644\u0625\u0633\u0643\u0646\u062f\u0631\u064a\u0629.'],
      ['Sehr sch\u00f6n!', '\u062c\u0645\u064a\u0644 \u062c\u062f\u0627\u064b!']] }
  ];

  var SENTENCES = [
    ['Ich lerne jeden Tag ein bisschen Deutsch.', '\u0628\u062a\u0639\u0644\u0645 \u0634\u0648\u064a\u0629 \u0623\u0644\u0645\u0627\u0646\u064a \u0643\u0644 \u064a\u0648\u0645.'],
    ['Heute ist ein guter Tag.', '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u064a\u0648\u0645 \u062d\u0644\u0648.'],
    ['Ich m\u00f6chte einen Kaffee, bitte.', '\u0639\u0627\u064a\u0632\u0629 \u0642\u0647\u0648\u0629 \u0644\u0648 \u0633\u0645\u062d\u062a.'],
    ['Wo wohnst du?', '\u0633\u0627\u0643\u0646\u0629 \u0641\u064a\u0646\u061f'],
    ['Ich verstehe das nicht.', '\u0623\u0646\u0627 \u0645\u0634 \u0641\u0627\u0647\u0645\u0629 \u062f\u0647.'],
    ['Kannst du das bitte wiederholen?', '\u0645\u0645\u0643\u0646 \u062a\u0639\u064a\u062f\u0647\u0627 \u0644\u0648 \u0633\u0645\u062d\u062a\u061f'],
    ['Ich spreche ein bisschen Deutsch.', '\u0628\u062a\u0643\u0644\u0645 \u0623\u0644\u0645\u0627\u0646\u064a \u0634\u0648\u064a\u0629.'],
    ['Das Wetter ist heute sch\u00f6n.', '\u0627\u0644\u062c\u0648 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u062d\u0644\u0648.'],
    ['Ich habe Hunger.', '\u0623\u0646\u0627 \u062c\u0639\u0627\u0646\u0629.'],
    ['Wie viel kostet das?', '\u062f\u0647 \u0628\u0643\u0627\u0645\u061f'],
    ['Ich gehe jetzt nach Hause.', '\u0623\u0646\u0627 \u0631\u0627\u064a\u062d\u0629 \u0627\u0644\u0628\u064a\u062a \u062f\u0644\u0648\u0642\u062a\u064a.'],
    ['Bis morgen!', '\u0644\u0628\u0643\u0631\u0629!'],
    ['Meine Familie wohnt in \u00c4gypten.', '\u0639\u064a\u0644\u062a\u064a \u0633\u0627\u0643\u0646\u0629 \u0641\u064a \u0645\u0635\u0631.'],
    ['Ich lese gern B\u00fccher.', '\u0628\u062d\u0628 \u0623\u0642\u0631\u0627 \u0643\u062a\u0628.'],
    ['Ich brauche Hilfe.', '\u0645\u062d\u062a\u0627\u062c\u0629 \u0645\u0633\u0627\u0639\u062f\u0629.'],
    ['Sprechen Sie Englisch?', '\u0628\u062a\u062a\u0643\u0644\u0645 \u0625\u0646\u062c\u0644\u064a\u0632\u064a\u061f'],
    ['Ich bin m\u00fcde.', '\u0623\u0646\u0627 \u062a\u0639\u0628\u0627\u0646\u0629.'],
    ['Alles gut, danke.', '\u0643\u0644\u0647 \u062a\u0645\u0627\u0645\u060c \u0634\u0643\u0631\u0627\u064b.'],
    ['Ich arbeite heute viel.', '\u0628\u0634\u062a\u063a\u0644 \u0643\u062a\u064a\u0631 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629.'],
    ['Das ist sehr interessant.', '\u062f\u0647 \u0645\u0645\u062a\u0639 \u062c\u062f\u0627\u064b.']
  ];

  var QUIZ = { on: false, i: 0, score: 0, items: [], pick: -1, done: false };

  function dayIndex(n) {
    var t = parseKey(today());
    var start = new Date(t.getFullYear(), 0, 1);
    return Math.floor((t - start) / 86400000) % n;
  }
  function sentenceToday() { return SENTENCES[dayIndex(SENTENCES.length)]; }

  function sentenceCard() {
    var c = el('section', { class: 'lh-card' });
    var s0 = sentenceToday();
    add(c, el('span', { class: 'lh-eyebrow', text: '\u0623\u0644\u0645\u0627\u0646\u064a \u00b7 \u062c\u0645\u0644\u0629 \u0627\u0644\u064a\u0648\u0645' }));
    add(c, el('h3', { class: 'lh-card-title', text: '\u062c\u0645\u0644\u0629 \u0627\u0644\u064a\u0648\u0645' }));
    var box = el('div', { class: 'lh-sent' });
    add(box, el('b', { text: s0[0] }));
    add(box, el('span', { text: s0[1] }));
    add(c, box);
    add(c, el('p', { class: 'lh-card-hint', text: '\u062c\u0645\u0644\u0629 \u062c\u062f\u064a\u062f\u0629 \u0643\u0644 \u064a\u0648\u0645\u060c \u0639\u0634\u0627\u0646 \u0627\u0644\u0644\u063a\u0629 \u062a\u0628\u0642\u0649 \u062d\u0648\u0627\u0644\u064a\u0643\u064a \u0645\u0646 \u063a\u064a\u0631 \u062c\u0644\u0633\u0629.' }));
    var open = !!EXPANDED['sent'];
    var past = el('div');
    if (open) {
      var idx = dayIndex(SENTENCES.length);
      var list = [];
      for (var i = 1; i <= 7; i++) list.push(SENTENCES[(idx - i + SENTENCES.length * 2) % SENTENCES.length]);
      list.forEach(function (p0) {
        var rw = el('div', { class: 'lh-track' });
        add(rw, el('div', { class: 'lh-item-main' }, el('b', { text: p0[0] }), el('span', { class: 'lh-item-meta', text: p0[1] })));
        add(past, rw);
      });
    }
    add(c, past);
    add(c, el('button', {
      class: 'lh-bar-btn', type: 'button', style: 'margin-top:9px',
      onclick: function () { EXPANDED['sent'] = !open; draw(); }
    }, open ? '\u0623\u0642\u0644' : '\u0627\u0644\u062c\u0645\u0644 \u0627\u0644\u0644\u064a \u0641\u0627\u062a\u062a'));
    return c;
  }

  function quizCard() {
    var g = germanBox();
    g.quiz = g.quiz || { best: 0, last: null };
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: '\u0643\u0648\u064a\u0632' }));
    add(c, el('h3', { class: 'lh-card-title', text: '\u0643\u0648\u064a\u0632 \u0639\u0644\u0649 \u0643\u0644\u0645\u0627\u062a\u0643' }));
    add(c, el('p', { class: 'lh-card-hint', text: '\u0623\u0633\u0626\u0644\u0629 \u0645\u0646 \u0645\u0641\u0631\u062f\u0627\u062a\u0643 \u0623\u0646\u062a\u064a\u060c \u0645\u0634 \u0643\u0644\u0645\u0627\u062a \u0639\u0627\u0645\u0629: \u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a\u0629 \u0648\u062a\u062e\u062a\u0627\u0631\u064a \u0645\u0639\u0646\u0627\u0647\u0627.' }));
    add(c, statRow(
      stat('\u0623\u0641\u0636\u0644 \u0646\u062a\u064a\u062c\u0629', g.quiz.best ? g.quiz.best + '/5' : '\u2014'),
      stat('\u0622\u062e\u0631 \u0645\u0631\u0629', g.quiz.last ? g.quiz.last.score + '/5' : '\u2014'),
      stat('\u0643\u0644\u0645\u0627\u062a \u062a\u062a\u0633\u0623\u0644', String(Math.min(5, g.vocab.length)))));
    if (g.vocab.length < 4) {
      add(c, emptyLine('\u0645\u062d\u062a\u0627\u062c\u0629 \u0664 \u0643\u0644\u0645\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u0623\u0642\u0644 \u0639\u0634\u0627\u0646 \u0627\u0644\u0643\u0648\u064a\u0632 \u064a\u0634\u062a\u063a\u0644. \u0636\u064a\u0641\u064a \u0643\u0644\u0645\u0627\u062a\u0643 \u0645\u0646 \u0641\u0648\u0642.'));
      return c;
    }
    if (!QUIZ.on) {
      add(c, el('button', {
        class: 'lh-daily-btn', type: 'button', style: 'margin-top:9px',
        onclick: function () { startQuiz(); }
      }, '\u0627\u0628\u062f\u0626\u064a \u0627\u0644\u0643\u0648\u064a\u0632 \u2190'));
      if (QUIZ.done) add(c, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: '\u0622\u062e\u0631 \u062c\u0648\u0644\u0629: ' + QUIZ.score + ' \u0645\u0646 ' + QUIZ.items.length }));
      return c;
    }
    if (QUIZ.i >= QUIZ.items.length) {
      add(c, el('p', { class: 'lh-hrs', html: '\u062e\u0644\u0635\u062a: <b>' + QUIZ.score + '</b> \u0645\u0646 ' + QUIZ.items.length }));
      add(c, el('div', { class: 'lh-pills' }, el('button', {
        class: 'lh-daily-btn', type: 'button',
        onclick: function () { startQuiz(); }
      }, '\u062c\u0648\u0644\u0629 \u062a\u0627\u0646\u064a\u0629')));
      return c;
    }
    var it = QUIZ.items[QUIZ.i];
    add(c, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: '\u0633\u0624\u0627\u0644 ' + (QUIZ.i + 1) + ' \u0645\u0646 ' + QUIZ.items.length + ' \u00b7 \u0646\u062a\u064a\u062c\u0629 ' + QUIZ.score }));
    add(c, el('div', { class: 'lh-sent' }, el('b', { text: it.de })));
    var opts = el('div', { class: 'lh-quiz' });
    it.options.forEach(function (op, ix) {
      var cls = 'lh-qopt';
      if (QUIZ.pick >= 0) {
        if (op === it.answer) cls += ' lh-qopt-ok';
        else if (ix === QUIZ.pick) cls += ' lh-qopt-no';
      }
      add(opts, el('button', {
        class: cls, type: 'button',
        onclick: function () {
          if (QUIZ.pick >= 0) return;
          QUIZ.pick = ix;
          if (op === it.answer) QUIZ.score++;
          draw();
        }
      }, op));
    });
    add(c, opts);
    if (QUIZ.pick >= 0) {
      add(c, el('button', {
        class: 'lh-daily-btn', type: 'button', style: 'margin-top:9px',
        onclick: function () {
          QUIZ.i++; QUIZ.pick = -1;
          if (QUIZ.i >= QUIZ.items.length) {
            QUIZ.on = false; QUIZ.done = true;
            var gg = germanBox();
            gg.quiz.last = { score: QUIZ.score, total: QUIZ.items.length, date: today() };
            if (QUIZ.score > num(gg.quiz.best)) gg.quiz.best = QUIZ.score;
            save();
          }
          draw();
        }
      }, QUIZ.i + 1 >= QUIZ.items.length ? '\u0634\u0648\u0641\u064a \u0627\u0644\u0646\u062a\u064a\u062c\u0629' : '\u0627\u0644\u0633\u0624\u0627\u0644 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647'));
    }
    return c;
  }
  function startQuiz() {
    var g = germanBox();
    var pool = g.vocab.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    var n = Math.min(5, pool.length);
    QUIZ.items = [];
    for (var k = 0; k < n; k++) {
      var w = pool[k];
      var answer = (w.ar || w.de);
      var others = g.vocab.filter(function (v) { return v !== w && (v.ar || v.de) !== answer; }).map(function (v) { return v.ar || v.de; });
      for (var m = others.length - 1; m > 0; m--) { var j2 = Math.floor(Math.random() * (m + 1)); var t2 = others[m]; others[m] = others[j2]; others[j2] = t2; }
      var options = [answer].concat(others.slice(0, 3));
      for (var o = options.length - 1; o > 0; o--) { var j3 = Math.floor(Math.random() * (o + 1)); var t3 = options[o]; options[o] = options[j3]; options[j3] = t3; }
      QUIZ.items.push({ de: w.de, answer: answer, options: options });
    }
    QUIZ.on = true; QUIZ.i = 0; QUIZ.score = 0; QUIZ.pick = -1; QUIZ.done = false;
    draw();
  }

  function dialoguesCard() {
    var g = germanBox();
    var c = el('section', { class: 'lh-card' });
    add(c, el('span', { class: 'lh-eyebrow', text: '\u062d\u0648\u0627\u0631\u0627\u062a' }));
    add(c, el('h3', { class: 'lh-card-title', text: '\u062d\u0648\u0627\u0631\u0627\u062a \u062c\u0627\u0647\u0632\u0629' }));
    add(c, el('p', { class: 'lh-card-hint', text: '\u0639\u0634\u0631 \u0645\u0648\u0627\u0642\u0641 \u0645\u0646 \u0627\u0644\u064a\u0648\u0645\u060c \u0628\u0627\u0644\u062c\u0645\u0644 \u0627\u0644\u0623\u0644\u0645\u0627\u0646\u064a\u0629 \u0648\u0645\u0639\u0646\u0627\u0647\u0627. \u0627\u0642\u0631\u0623\u064a\u0647\u0627 \u0628\u0635\u0648\u062a \u0639\u0627\u0644\u064a\u060c \u0648\u0627\u0644\u0645\u0645\u0627\u0631\u0633\u0629 \u0628\u062a\u062e\u0644\u064a \u0627\u0644\u062c\u0645\u0644 \u062a\u062b\u0628\u062a.' }));
    DIALOGUES.forEach(function (d) {
      var open = !!EXPANDED['dl' + d.id];
      var rw = el('div', { class: 'lh-track' });
      var rh = el('div', { class: 'lh-track-head' });
      var rm = el('div', { class: 'lh-item-main' });
      add(rm, el('b', { text: d.title }));
      add(rm, el('span', { class: 'lh-item-meta', text: d.lines.length + ' \u062c\u0645\u0644' }));
      add(rh, rm);
      add(rh, el('button', {
        class: 'lh-bar-btn', type: 'button',
        onclick: function () { EXPANDED['dl' + d.id] = !open; draw(); }
      }, open ? '\u0623\u0642\u0644' : '\u0627\u0641\u062a\u062d\u064a'));
      add(rw, rh);
      if (open) {
        d.lines.forEach(function (ln) {
          var lr = el('div', { class: 'lh-dline' });
          add(lr, el('b', { text: ln[0] }));
          add(lr, el('span', { text: ln[1] }));
          add(rw, lr);
        });
      }
      add(c, rw);
    });
    return c;
  }

  /* ============================ goal grid (8x8) ============================ */
  var GOAL_ROWS = ['البيت', 'الصحة', 'العقل', 'الروح', 'البشرة', 'الفلوس', 'الحركة', 'الأكل'];

  function goals() {
    if (!Array.isArray(S.goals)) S.goals = [];
    return S.goals;
  }
  function blankCells() {
    var out = [];
    for (var i = 0; i < 64; i++) out.push({ t: '', d: 0 });
    return out;
  }
  function newGoal(title) {
    var g0 = { id: 'goal-' + uid(), title: title || '', rows: GOAL_ROWS.slice(), cells: blankCells(), created: today() };
    goals().push(g0);
    S.goalActive = g0.id;
    return g0;
  }
  function activeGoal() {
    var gs = goals();
    if (!gs.length) return newGoal('');
    for (var i = 0; i < gs.length; i++) if (gs[i].id === S.goalActive) return gs[i];
    S.goalActive = gs[0].id;
    return gs[0];
  }
  function goalDone(g0) {
    return (g0.cells || []).filter(function (c) { return c.d; }).length;
  }
  function goalPct(g0) { return pct(goalDone(g0), 64); }

  function viewGoalGrid() {
    var g0 = activeGoal();
    var wrap = el('div');

    var hd = el('div', { class: 'lh-view-head' });
    var left = el('div');
    add(left, el('span', { class: 'lh-eyebrow', text: '✧ شبكة الهدف' }));
    add(left, el('h2', { class: 'lh-view-title', text: 'شبكة الهدف' }));
    add(left, el('p', { class: 'lh-view-line', text: 'هدف واحد كبير، متقسّم ٦٤ خطوة صغيرة: ٨ محاور × ٨ خطوات. كل خطوة تتعلّم لما تخلص، والشبكة بتتكمل قدامك.' }));
    add(hd, left);
    var sc = el('div', { class: 'lh-view-score' });
    add(sc, el('span', { class: 'lh-view-percent', text: goalDone(g0) + '/64' }));
    add(sc, el('span', { class: 'lh-view-done', text: goalPct(g0) + '% خلص' }));
    add(hd, sc);
    add(wrap, hd);

    /* goals switcher */
    var sw = el('section', { class: 'lh-card lh-card-tight' });
    add(sw, el('span', { class: 'lh-eyebrow', text: 'أهدافي' }));
    var pills = el('div', { class: 'lh-pills' });
    goals().forEach(function (gg) {
      add(pills, el('button', {
        class: 'lh-pill' + (gg.id === g0.id ? ' lh-pill-on' : ''), type: 'button',
        onclick: function () { S.goalActive = gg.id; save(); draw(); }
      }, (gg.title || 'هدف') + ' · ' + goalDone(gg) + '/64'));
    });
    add(sw, pills);
    var acts = el('div', { class: 'lh-pills' });
    add(acts, el('button', {
      class: 'lh-pill lh-pill-soft', type: 'button',
      onclick: function () { newGoal(''); save(); draw(); }
    }, '+ هدف جديد'));
    if (goals().length > 1) {
      add(acts, el('button', {
        class: 'lh-pill lh-pill-soft', type: 'button',
        onclick: function () {
          var ix = goals().indexOf(g0);
          if (ix >= 0) goals().splice(ix, 1);
          S.goalActive = goals().length ? goals()[0].id : '';
          save(); draw();
        }
      }, 'امسحي الهدف ده'));
    }
    add(sw, acts);
    add(wrap, sw);

    /* title + progress + overview */
    var tc = el('section', { class: 'lh-card' });
    withArt(tc, '✦', '', 'lh-art-thin');
    add(tc, el('span', { class: 'lh-eyebrow', text: 'الهدف' }));
    var ti = el('input', { type: 'text', class: 'lh-request-input', placeholder: 'اكتبي الهدف هنا (مثال: أخلّص A1 ألماني وأسافر)', value: g0.title || '' });
    ti.addEventListener('change', function () { g0.title = ti.value.trim(); save(); draw(); });
    add(tc, ti);
    add(tc, el('p', { class: 'lh-card-hint', style: 'margin-top:9px', text: goalDone(g0) + ' من ٦٤ خطوة خلصت · باقي ' + (64 - goalDone(g0)) }));
    var pb = el('div', { class: 'lh-progress' });
    add(pb, el('div', { class: 'lh-progress-fill', style: 'width:' + goalPct(g0) + '%;background:#3f8f86' }));
    add(tc, pb);
    var ov = el('div', { class: 'lh-gov' });
    (g0.cells || []).forEach(function (c, i) {
      add(ov, el('span', { class: 'lh-govc' + (c.d ? ' on' : '') + (c.t ? '' : ' empty'), title: c.t || '' }));
    });
    add(tc, ov);
    add(tc, el('p', { class: 'lh-card-hint', style: 'margin-top:7px', text: 'الشبكة فوق: ٦٤ مربع، الغامق يعني خطوة خلصت.' }));
    add(wrap, tc);

    /* paste import */
    var pc = el('section', { class: 'lh-card' });
    add(pc, el('span', { class: 'lh-eyebrow', text: 'لصق' }));
    add(pc, el('h3', { class: 'lh-card-title', text: 'الصقي ٦٤ خطوة مرة واحدة' }));
    add(pc, el('p', { class: 'lh-card-hint', text: 'كل خطوة في سطر. الترتيب: أول ٨ أسطر للمحور الأول، وبعدهم ٨ للمحور اللي بعده، وهكذا. لو أقل من ٦٤ هيكمل من الأول، ولو أكتر هياخد أول ٦٤.' }));
    var ta = el('textarea', { class: 'lh-paste', rows: '6', placeholder: '١. خطوة\n٢. خطوة\n٣. خطوة\n…' });
    add(pc, ta);
    add(pc, el('button', {
      class: 'lh-btn', type: 'button', style: 'margin-top:9px',
      onclick: function () {
        var lines = String(ta.value || '').split('\n').map(function (s0) {
          return s0.replace(/^\s*[0-9\u0660-\u0669]+\s*[.)\-–:]?\s*/, '').replace(/^\s*[-*•]\s*/, '').trim();
        }).filter(function (s0) { return s0.length > 0; });
        if (!lines.length) { ta.focus(); return; }
        for (var i = 0; i < 64; i++) {
          if (lines[i]) { g0.cells[i].t = lines[i]; g0.cells[i].d = 0; }
        }
        ta.value = '';
        save(); draw();
      }
    }, 'املأي الشبكة'));
    add(pc, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-left:7px;margin-top:9px',
      onclick: function () {
        g0.cells = blankCells();
        save(); draw();
      }
    }, 'فضّي كل الخطوات'));
    add(wrap, pc);

    /* the 8 rows */
    add(wrap, subHead('المحاور والخطوات', 'كل محور اسمه تقدري تغيّريه، وتحته ٨ خطوات. علّمي الخطوة لما تخلص.'));
    (g0.rows || GOAL_ROWS).forEach(function (rn, ri) {
      var rc = el('section', { class: 'lh-card' });
      var head = el('div', { class: 'lh-card-head' });
      var hb = el('div');
      add(hb, el('span', { class: 'lh-eyebrow', text: 'محور ' + (ri + 1) }));
      var th = el('input', { type: 'text', class: 'lh-theme-in', value: rn || '' });
      th.addEventListener('change', function () { g0.rows[ri] = th.value.trim() || GOAL_ROWS[ri]; save(); draw(); });
      add(hb, th);
      add(head, hb);
      var cnt = 0;
      for (var k = ri * 8; k < ri * 8 + 8; k++) if (g0.cells[k] && g0.cells[k].d) cnt++;
      add(head, el('span', { class: 'lh-count' + (cnt === 8 ? ' lh-count-full' : ''), text: cnt + '/8' }));
      add(rc, head);
      for (var k2 = ri * 8; k2 < ri * 8 + 8; k2++) {
        (function (k2) {
          var cell = g0.cells[k2];
          var row = el('div', { class: 'lh-grow' });
          add(row, el('button', {
            class: 'lh-gcheck' + (cell.d ? ' on' : ''), type: 'button', 'aria-pressed': !!cell.d,
            onclick: function () { cell.d = cell.d ? 0 : 1; save(); draw(); }
          }, cell.d ? '✓' : ''));
          var inp = el('input', { type: 'text', class: 'lh-gin', placeholder: 'خطوة ' + ((k2 % 8) + 1), value: cell.t || '' });
          inp.addEventListener('change', function () { cell.t = inp.value.trim(); save(); });
          add(row, inp);
          if (cell.t) add(row, el('button', {
            class: 'lh-del', type: 'button', 'aria-label': 'مسح',
            onclick: function () { cell.t = ''; cell.d = 0; save(); draw(); }
          }, '×'));
          add(rc, row);
        })(k2);
      }
      add(wrap, rc);
    });

    return wrap;
  }

  /* ============================ german tab ============================ */
  function viewGerman() {
    var wrap = el('div');
    add(wrap, germanCard());
    add(wrap, germanTracker());
    return wrap;
  }

  /* ============================ celine (alter ego) ============================ */
  var CEL_LEVELS = ['مش النهاردة', 'شوية', 'أغلب اليوم', 'طول اليوم'];
  var CEL_TRAITS = [
    { k: 'discipline', n: 'الانضباط كعادة مش حالة مزاجية', rule: 'التحرك حتى لو الحماس غايب.', line: '٢٠ دقيقة عمل أو مذاكرة، وبعدها القرار قرارك.' },
    { k: 'distance', n: 'تنظيم المشاعر من مسافة آمنة', rule: 'التوتر والضغط إشارات محتاجة إدارة.', line: 'مش أوامر بتوقف اليوم.' },
    { k: 'bounds', n: 'حدود واضحة وحضور محسوب', rule: 'اعتذار قليل ومقصود.', line: 'désolé لما الموقف يستاهل، ومن غير جلد ذات.' },
    { k: 'presence', n: 'حضور يعرف إمتى يقرب وإمتى يختفي', rule: 'من غير ما تشرح نفسها.', line: 'تقرّب لما ليها قيمة، وتبعد في هدوء.' },
    { k: 'value', n: 'وضوح في الرغبات واعتزاز بالذات', rule: 'مفيش تنازل عن القيمة الشخصية.', line: 'تقول عايزة إيه، وترفض اللي بيقلّلها.' }
  ];
  var CEL_LINES = [
    ['٢٠ دقيقة. بعدها أقرر.', 'discipline'],
    ['مش مستنية حماس. ببدأ.', 'discipline'],
    ['التوتر إشارة، مش أمر.', 'distance'],
    ['مش مطلوب مني أفهم كل حاجة دلوقتي.', 'distance'],
    ['désolé.', 'bounds'],
    ['مش مضطرة أشرح نفسي.', 'presence'],
    ['أقرب لما أحب، وأبعد من غير تفسير.', 'presence'],
    ['ده مش سعره.', 'value'],
    ['مرحة، بس مش سهلة.', 'value']
  ];
  var CEL_MOODS = [
    { id: 'c-black', label: 'أسود', bg: '#171414', fg: '#F6EFE3' },
    { id: 'c-gold', label: 'ذهبي', bg: '#C9A227', fg: '#2A2118' },
    { id: 'c-cream', label: 'كريمي', bg: '#F6EFE3', fg: '#4A3B2E' },
    { id: 'c-leopard', label: 'ليوبارد', bg: '#D9B382', fg: '#2A2118' }
  ];
  var CEL_TWENTY = 20 * 60 * 1000;
  var celInt = null;

  function celineBox() {
    if (!S.celine || typeof S.celine !== 'object') S.celine = {};
    var c = S.celine;
    if (typeof c.key !== 'string') c.key = '';
    if (!Array.isArray(c.lines)) c.lines = CEL_LINES.map(function (p) { return { id: uid(), t: p[0], k: p[1], said: 0 }; });
    if (!c.traits || typeof c.traits !== 'object') c.traits = {};
    CEL_TRAITS.forEach(function (t) { if (!c.traits[t.k]) c.traits[t.k] = { when: '', used: {} }; });
    if (!Array.isArray(c.when)) c.when = [];
    if (!Array.isArray(c.mood)) c.mood = CEL_MOODS.map(function (m) { return { id: m.id, url: '' }; });
    if (!c.check || typeof c.check !== 'object') c.check = {};
    if (c.timer === undefined) c.timer = null;
    if (!Array.isArray(c.ifthen)) c.ifthen = [{ id: uid(), w: '', t: '' }];
    if (!Array.isArray(c.dist)) c.dist = [];
    if (!c.bounds || typeof c.bounds !== 'object') c.bounds = { no: [], near: [], away: [] };
    ['no', 'near', 'away'].forEach(function (k2) { if (!Array.isArray(c.bounds[k2])) c.bounds[k2] = []; });
    if (!c.value || typeof c.value !== 'object') c.value = { wont: ['', '', ''], say: '' };
    if (!Array.isArray(c.value.wont)) c.value.wont = ['', '', ''];
    if (typeof c.future !== 'string') c.future = '';
    if (typeof c.futureReads !== 'number') c.futureReads = 0;
    return c;
  }
  function celLog() { if (!Array.isArray(S.celineLog)) S.celineLog = []; return S.celineLog; }
  function celCheck(d) {
    var c = celineBox();
    if (!c.check[d]) c.check[d] = { level: -1, traits: [], note: '' };
    var x = c.check[d];
    if (!Array.isArray(x.traits)) x.traits = [];
    if (typeof x.level !== 'number') x.level = -1;
    return x;
  }
  function celSessions() {
    return celLog().filter(function (e) { return e.type === 'twenty'; });
  }
  function celTodayMins() {
    var t = today(), m = 0;
    celSessions().forEach(function (e) { if (e.date === t) m += num(e.minutes); });
    return m;
  }
  function celTodayCount() {
    var t = today(), n = 0;
    celSessions().forEach(function (e) { if (e.date === t) n++; });
    return n;
  }
  function celWeekCount() {
    var d7 = lastNDays(7), n = 0;
    celSessions().forEach(function (e) { if (d7.indexOf(e.date) >= 0) n++; });
    return n;
  }
  function celDays() {
    var c = celineBox(), n = 0;
    Object.keys(c.check).forEach(function (k) { if (c.check[k].level >= 0) n++; });
    return n;
  }
  function celLongest() {
    var c = celineBox(), best = 0, run = 0, k = addDays(today(), -60), i;
    for (i = 0; i < 62; i++) {
      var rec = c.check[k];
      if (rec && rec.level >= 0) { run++; if (run > best) best = run; } else run = 0;
      k = addDays(k, 1);
    }
    return best;
  }
  function celTopTrait() {
    var c = celineBox(), best = null, bn = 0;
    CEL_TRAITS.forEach(function (t) {
      var n = Object.keys(c.traits[t.k].used || {}).length;
      if (n > bn) { bn = n; best = t; }
    });
    return best ? best.n : '—';
  }
  function celStartTimer(tag) {
    var c = celineBox();
    c.timer = { start: Date.now(), tag: tag || 'مذاكرة' };
    save(); draw();
  }
  function celStopTimer(decision) {
    var c = celineBox();
    if (!c.timer) return;
    var mins = Math.round((Date.now() - c.timer.start) / 60000);
    var tag = c.timer.tag;
    c.timer = null;
    if (mins < 1) { save(); draw(); return; }
    celLog().unshift({ date: today(), type: 'twenty', minutes: mins, tag: tag, decision: decision || '' });
    if (tag === 'مذاكرة' && mins >= 20) {
      try {
        var h = round1(mins / 60), t = today();
        S.studyLog.unshift({ id: uid(), date: t, subject: 'مذاكرة ٢٠ دقيقة', hours: h });
        if (S.studyLog.length > 400) S.studyLog.length = 400;
        var nd = nOf(t); nd.study = round1(num(nd.study) + h);
        habits().forEach(function (hh) { if (hh.id === 'hab-study') { if (!hh.log) hh.log = {}; hh.log[t] = 1; } });
      } catch (e) { }
    }
    save(); draw();
  }



  function celDesoleToday() {
    var t = today(), n = 0;
    celLog().forEach(function (e) { if (e.type === 'desole' && e.date === t) n++; });
    return n;
  }

  function celWorld() {
    var c = celineBox();
    if (!c.world || typeof c.world !== 'object') c.world = {};
    var w = c.world;
    if (!w.ig || typeof w.ig !== 'object' || w.ig.v !== 2) w.ig = {
      v: 2,
      handle: '@seyolql',
      name: 'Sara De Lauretz',
      verified: 1,
      bio: 'Author | Entrepreneur | Public Figure\nFounder @Perseatea\nNYT Bestselling Author \u2014 When Belladonna Season Arrives',
      posts_count: 86,
      followers: 7400000,
      following: 24,
      avatar: '',
      highlights: [
        { id: 'hl1', n: '\u0623\u0633\u0648\u062f' },
        { id: 'hl2', n: '\u0630\u0647\u0628\u064a' },
        { id: 'hl3', n: '\u0644\u064a\u0648\u0628\u0627\u0631\u062f' },
        { id: 'hl4', n: '\u0643\u0631\u064a\u0645\u064a' }
      ],
      posts: [
        { id: 'p1', date: '2027-01-05', img: '', likes: 41200, cap: '\u0627\u0644\u0628\u0646\u063a\u0627\u0644 \u0628\u064a\u0639\u0631\u0641 \u064a\u062e\u062a\u0627\u0631 \u0627\u0644\u063a\u0631\u0636 \u0627\u0644\u063a\u0644\u0637 \u0648\u0627\u0644\u0623\u0631\u064a\u0643\u0629 \u0627\u0644\u063a\u0644\u0637\u0629\u060c \u0648\u0628\u064a\u0628\u0637\u0644 \u064a\u0628\u0635 \u0644\u0644\u0643\u0627\u0645\u064a\u0631\u0627.', comments: [
          { id: 'c1', who: 'nour', t: '\u0627\u0644\u0642\u0637 \u062f\u0647 \u0639\u0627\u0631\u0641 \u0642\u064a\u0645\u062a\u0647' }
        ] },
        { id: 'p2', date: '2027-01-03', img: '', likes: 28800, cap: '\u0645\u0643\u062a\u0628\u060c \u0642\u0647\u0648\u0629\u060c \u0648\u0634\u0627\u0634\u062a\u064a\u0646. \u0627\u0644\u0641\u0635\u0644 \u0627\u0644\u062c\u062f\u064a\u062f \u0645\u0634 \u0647\u064a\u062a\u0643\u062a\u0628 \u0628\u062d\u0645\u0627\u0633\u060c \u0647\u064a\u062a\u0643\u062a\u0628 \u0628\u0645\u0648\u0627\u0639\u064a\u062f.', comments: [] },
        { id: 'p3', date: '2026-12-29', img: '', likes: 52100, cap: '\u0635\u0641\u062d\u0629 \u0627\u0644\u062a\u0648\u0642\u064a\u0639. \u0623\u0648\u0644 \u0645\u0631\u0629 \u0623\u0634\u0648\u0641 \u0627\u0633\u0645\u064a \u0645\u0637\u0628\u0648\u0639 \u0628\u0627\u0644\u062d\u0628\u0631.', comments: [
          { id: 'c2', who: 'publisher', t: '\u0645\u0628\u0631\u0648\u0643 \u064a\u0627 \u0633\u0627\u0631\u0629' }
        ] },
        { id: 'p4', date: '2026-12-22', img: '', likes: 33600, cap: '\u062a\u0644\u062c \u0648\u0644\u0648\u062d \u0648\u062a\u0646\u0641\u0633. \u0623\u062d\u0633\u0646 \u062d\u0627\u062c\u0629 \u0641\u064a \u0627\u0644\u0645\u0631\u062a\u0641\u0639\u0627\u062a: \u0645\u0641\u064a\u0634 \u062d\u062f \u0628\u064a\u0639\u0631\u0641\u0643.', comments: [] },
        { id: 'p5', date: '2026-12-15', img: '', likes: 47300, cap: '\u0634\u0646\u0637\u0629 \u0633\u0648\u062f\u0627\u0621\u060c \u0643\u0639\u0628 \u0639\u0627\u0644\u064a\u060c \u0648\u0642\u0647\u0648\u0629 \u0628\u0627\u0631\u062f\u0629. \u0627\u0644\u0644\u0648\u0643 \u0627\u0644\u0645\u062d\u0633\u0648\u0628 \u062f\u0647 \u0645\u0634 \u0635\u062f\u0641\u0629.', comments: [] },
        { id: 'p6', date: '2026-12-08', img: '', likes: 61500, cap: '\u0627\u0644\u062e\u064a\u0644 \u0628\u064a\u0639\u0644\u0651\u0645 \u0627\u0644\u0647\u062f\u0648\u0621 \u0642\u0628\u0644 \u0627\u0644\u0633\u0631\u0639\u0629. \u0648\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u0643\u0646\u062a \u0645\u062d\u062a\u0627\u062c\u0629 \u0627\u0644\u0647\u062f\u0648\u0621 \u0623\u0643\u062a\u0631.', comments: [
          { id: 'c3', who: 'studio7', t: '\u0635\u0648\u0631 \u0627\u0644\u062c\u0644\u0633\u0629 \u062c\u0627\u0647\u0632\u0629' }
        ] }
      ]
    };
    if (!w.phone || typeof w.phone !== 'object' || w.phone.v !== 5) w.phone = {
      v: 5,
      lock: '\u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629: ٢\u0660 \u062f\u0642\u064a\u0642\u0629\u060c \u0648\u0628\u0639\u062f\u0647\u0627 \u0627\u0644\u0642\u0631\u0627\u0631.',
      chats: [
        { id: 'ch1', who: '\u0644\u064a\u062f\u064a\u0627', msgs: [
          { id: 'm1', me: 0, t: '\u0635\u0628\u0627\u062d \u0627\u0644\u062e\u064a\u0631 \u064a\u0627 \u062d\u0628\u064a\u0628\u062a\u064a\u060c \u0646\u0645\u062a\u064a\u061f', tm: '07:40' },
          { id: 'm2', me: 1, t: '\u0664 \u0633\u0627\u0639\u0627\u062a. \u0628\u0633 \u0642\u0627\u064a\u0645\u0629.', tm: '07:42' },
          { id: 'm3', me: 0, t: '\u0627\u0644\u0645\u0647\u0645 \u0625\u0646\u0643 \u0642\u0627\u064a\u0645\u0629. \u0641\u0637\u0627\u0631\u0643\u061f', tm: '07:42' },
          { id: 'm4', me: 1, t: '\u0642\u0647\u0648\u0629 \u0648\u0648\u0639\u062f \u0625\u0646\u064a \u0622\u0643\u0644 \u0628\u0639\u062f \u0627\u0644\u0634\u063a\u0644.', tm: '07:44' },
          { id: 'm5', me: 0, t: '\u0647\u0632\u0639\u0644 \u0645\u0646\u0643 \u064a\u0627 \u0633\u064a\u0644\u064a\u0646\u060c \u062e\u062f\u064a \u062d\u0627\u062c\u0629 \u0645\u0639\u0627\u0643\u064a', tm: '07:45' },
          { id: 'm6', me: 1, t: '\u062d\u0627\u0636\u0631 \u064a\u0627 \u0645\u0627\u0645\u0627', tm: '07:46' },
          { id: 'm7', me: 0, t: '\u0648\u0628\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629\u2026 \u0642\u0627\u0628\u0644\u062a\u064a\u0647 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u061f', tm: '07:48' },
          { id: 'm8', me: 1, t: '\u0645\u062a\u0643\u0644\u0645\u0646\u0627\u0634. \u0628\u0633 \u0628\u0639\u062a\u0644\u064a \u0625\u064a\u0645\u064a\u0644 \u0627\u0644\u0633\u0627\u0639\u0629 \u0667 \u0627\u0644\u0635\u0628\u062d.', tm: '07:50' }
        ] },
        { id: 'ch2', who: '\u0627\u0644\u0643\u0633\u0646\u062f\u0631 \u0643\u0648\u0631\u064a\u0628\u0627', msgs: [
          { id: 'm9', me: 0, t: '\u0627\u0644\u062a\u0642\u0631\u064a\u0631 \u0645\u062a\u0623\u062e\u0631.', tm: '07:12' },
          { id: 'm10', me: 1, t: '\u0627\u0644\u062a\u0642\u0631\u064a\u0631 \u0645\u062d\u062a\u0627\u062c \u0631\u0642\u0645 \u0645\u0646 \u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629\u060c \u0645\u0634 \u0645\u0646\u064a.', tm: '07:20' },
          { id: 'm11', me: 0, t: '\u0623\u0646\u0627 \u0645\u0634 \u0645\u0647\u062a\u0645 \u0645\u0635\u062f\u0631\u0647 \u0645\u0646\u064a\u0646. \u0639\u0627\u064a\u0632\u0647 \u0661\u0660.', tm: '07:21' },
          { id: 'm12', me: 1, t: '\u062a\u0645\u0627\u0645\u060c \u0661\u0660.', tm: '07:23' },
          { id: 'm13', me: 0, t: '\u0648\u0628\u0644\u0627\u0634 \u0627\u0644\u0623\u0633\u0644\u0648\u0628 \u062f\u0647 \u0641\u064a \u0627\u0644\u0625\u064a\u0645\u064a\u0644.', tm: '07:24' },
          { id: 'm14', me: 1, t: '\u0625\u064a\u0645\u064a\u0644\u064a \u0645\u062d\u062a\u0631\u0645. \u0644\u0648 \u0645\u0634 \u0639\u0627\u062c\u0628\u0643\u060c \u0642\u0648\u0644\u064a \u0628\u0627\u0644\u062d\u0631\u0641.', tm: '07:26' },
          { id: 'm15', me: 0, t: '\u0642\u0644\u062a \u0627\u0644\u0644\u064a \u0639\u0627\u064a\u0632\u0647.', tm: '07:27' }
        ] },
        { id: 'ch_rain', who: '\u0631\u0627\u064a\u0646', msgs: [
          { id: 'm18', me: 0, t: '\u0633\u0645\u0639\u062a \u0625\u0646 \u0627\u0644\u062a\u0642\u0631\u064a\u0631 \u0628\u0642\u0649 \u0645\u0648\u0636\u0629 \u0645\u0647\u0645\u0629 \u0641\u064a \u0627\u0644\u0642\u0635\u0631 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629 \u061f', tm: '08:02' },
          { id: 'm19', me: 1, t: '\u0628\u0642\u0649 \u0645\u0648\u0636\u0629 \u0645\u0647\u0645\u0629 \u0644\u062d\u062f \u0645\u0627 \u0623\u0646\u0627 \u0623\u0641\u062a\u062d \u0627\u0644\u0645\u0644\u0641.', tm: '08:05' },
          { id: 'm20', me: 0, t: '\u0644\u0627 \u062a\u0642\u0644\u0642\u064a\u060c \u0623\u0646\u0627 \u0647\u062c\u064a\u0628 \u0644\u0647 \u0642\u0647\u0648\u0629 \u0648\u0623\u0642\u0648\u0644\u0647 \u0625\u0646 \u0627\u0644\u062f\u0646\u064a\u0627 \u0645\u0634 \u062e\u0631\u0628\u0627\u0646\u0629 \u0644\u062f\u0631\u062c\u0629 \u062f\u064a \u061f', tm: '08:06' },
          { id: 'm21', me: 1, t: '\u0627\u0628\u0639\u062a\u0644\u0647 \u0627\u0644\u0642\u0647\u0648\u0629 \u0628\u0633\u060c \u0648\u0627\u0644\u062d\u0643\u0627\u064a\u0629 \u0633\u064a\u0628\u0647\u0627 \u0639\u0644\u064a\u0627.', tm: '08:08' },
          { id: 'm22', me: 0, t: '\u062d\u0627\u0636\u0631 \u064a\u0627 \u0641\u0646\u062f\u0645. \u0628\u0633 \u0628\u0627\u0644\u0645\u0646\u0627\u0633\u0628\u0629\u060c \u0623\u0646\u0627 \u0628\u0631\u064a\u0621 \u0645\u0646 \u0623\u064a \u062a\u0642\u0631\u064a\u0631 \u0628\u0639\u062f \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629.', tm: '08:09' }
        ] },
        { id: 'ch_elija', who: '\u0627\u064a\u0644\u064a\u062c\u0627', msgs: [
          { id: 'm23', me: 0, t: '\u0623\u0643\u0644\u062a\u064a \u062d\u0627\u062c\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u061f', tm: '13:10' },
          { id: 'm24', me: 1, t: '\u0642\u0647\u0648\u0629. \u0648\u0645\u0634 \u062c\u0639\u0627\u0646\u0629.', tm: '13:14' },
          { id: 'm25', me: 0, t: '\u0645\u0634 \u0628\u0646\u062a\u0646\u0627\u0642\u0634. \u0628\u0639\u062a\u0644\u0643 \u0623\u0643\u0644 \u0639\u0644\u0649 \u0627\u0644\u0645\u0643\u062a\u0628\u060c \u0648\u0628\u0639\u062f \u0645\u0627 \u062a\u062e\u0644\u0635\u064a \u0628\u0646\u062a\u0643\u0644\u0645.', tm: '13:15' },
          { id: 'm26', me: 1, t: '\u0623\u0646\u062a \u0628\u062a\u062f\u0644\u0651\u0639\u0646\u064a \u0632\u064a\u0627\u062f\u0629.', tm: '13:18' },
          { id: 'm27', me: 0, t: '\u0623\u0646\u0627 \u0628\u062d\u0645\u064a\u0643. \u0648\u0644\u0648 \u062d\u062f \u0632\u0639\u0644\u0643 \u0641\u064a \u0627\u0644\u0634\u063a\u0644\u060c \u0642\u0648\u0644\u064a\u0644\u064a \u0628\u0627\u0633\u0645\u064a.', tm: '13:19' },
          { id: 'm28', me: 1, t: '\u062d\u0627\u0636\u0631. \u0648\u0634\u0643\u0631\u0627\u064b \u064a\u0627 \u0623\u062e\u0648\u064a\u0627.', tm: '13:22' }
        ] },
        { id: 'ch_mom', who: '\u0645\u0627\u0645\u0627 (\u0641\u064a \u0627\u0644\u0642\u0635\u0629)', msgs: [
          { id: 'm29', me: 0, t: '\u0627\u0634\u062a\u0631\u064a\u0644\u064a \u0627\u0644\u062f\u0648\u0627\u0621 \u0648\u0627\u0646\u062a\u064a \u0631\u0627\u064a\u062d\u0629 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u060c \u0648\u0645\u0627 \u062a\u0642\u0648\u0644\u064a\u0644\u064a \u0645\u0634 \u0641\u0627\u0636\u064a\u0629.', tm: '10:02' },
          { id: 'm30', me: 1, t: '\u062d\u0627\u0636\u0631 \u064a\u0627 \u0645\u0627\u0645\u0627. \u0628\u0639\u062f \u0627\u0644\u0634\u063a\u0644.', tm: '10:20' },
          { id: 'm31', me: 0, t: '\u0648\u0645\u0631\u0651\u064a \u0639\u0644\u064a\u0627 \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629\u060c \u0648\u0644\u0627 \u0623\u0646\u0627 \u0647\u0632\u0639\u0644 \u061f', tm: '10:22' },
          { id: 'm32', me: 1, t: '\u0647\u0627\u062c\u064a. \u0628\u0633 \u0645\u0634 \u0628\u062f\u0631\u064a.', tm: '10:26' },
          { id: 'm33', me: 0, t: '\u0648\u0643\u0644\u0645\u064a \u0639\u0645\u062a\u0643\u060c \u0642\u0627\u0644\u062a \u0625\u0646\u0643 \u0645\u0628\u062a\u0631\u062f\u064a\u0634.', tm: '10:28' },
          { id: 'm34', me: 1, t: '\u0647\u0643\u0644\u0645\u0647\u0627 \u0627\u0644\u0644\u064a\u0644\u0629. \u0627\u0644\u0648\u0639\u062f.', tm: '10:31' }
        ] },
        { id: 'ch3', who: '\u0633\u062a\u0648\u062f\u064a\u0648 \u0667', msgs: [
          { id: 'm16', me: 0, t: '\u0627\u0644\u062e\u0645\u064a\u0633 \u0664 \u0627\u0644\u0639\u0635\u0631 \u0645\u062a\u0627\u062d', tm: '09:12' },
          { id: 'm17', me: 1, t: '\u062a\u0645\u0627\u0645\u060c \u062b\u0628\u062a\u0648\u0647', tm: '09:20' }
        ] }
      ],
      mails: [
        { id: 'e1', from: '\u0645\u062c\u0644\u0629 \u0627\u0644\u0628\u064a\u062a \u0627\u0644\u0623\u062e\u064a\u0631', subj: '\u0639\u0646 \u0627\u0644\u0644\u0648\u0643 \u0627\u0644\u062c\u062f\u064a\u062f', body: '\u0639\u0627\u064a\u0632\u064a\u0646 \u0635\u0648\u0631\u0629 \u0645\u0646 \u062c\u0644\u0633\u0629 \u0627\u0644\u0623\u0633\u0648\u062f \u0648\u0627\u0644\u0630\u0647\u0628\u064a \u0644\u0644\u0639\u062f\u062f \u0627\u0644\u062c\u0627\u064a.', date: '2027-01-03' },
        { id: 'e2', from: '\u0645\u0643\u062a\u0628 \u0627\u0644\u0646\u0627\u0634\u0631', subj: '\u0627\u0644\u062a\u0648\u0642\u064a\u0639 \u0627\u0644\u0623\u062e\u064a\u0631', body: '\u0646\u0633\u062e\u0629 \u0627\u0644\u062a\u0648\u0642\u064a\u0639 \u062c\u0627\u0647\u0632\u0629\u060c \u0645\u062d\u062a\u0627\u062c\u064a\u0646\u0647\u0627 \u0642\u0628\u0644 \u0627\u0644\u062c\u0645\u0639\u0629.', date: '2026-12-30' }
      ]
    };
    if (!w.gallery || typeof w.gallery !== 'object') w.gallery = { albums: [
      { id: 'a1', n: '\u0623\u0633\u0648\u062f \u0648\u0630\u0647\u0628\u064a', items: [{ id: 'i1', url: '', cap: '\u0627\u0644\u0644\u0648\u0643 \u0627\u0644\u0623\u0633\u0627\u0633\u064a' }] },
      { id: 'a2', n: '\u0644\u064a\u0648\u0628\u0627\u0631\u062f', items: [{ id: 'i2', url: '', cap: '\u062e\u0637\u0648\u0629 \u062c\u0631\u064a\u0626\u0629' }] },
      { id: 'a3', n: '\u0643\u0631\u064a\u0645\u064a', items: [] }
    ] };
    if (!Array.isArray(w.press)) w.press = [
      { id: 'pr1', out: '\u0645\u062c\u0644\u0629 \u0627\u0644\u0628\u064a\u062a \u0627\u0644\u0623\u062e\u064a\u0631', head: '\u0633\u064a\u0644\u064a\u0646 \u062f\u064a \u0644\u0627\u0643\u0631\u0648\u0641\u0648\u0631\u062f: \u0627\u0644\u062d\u0636\u0648\u0631 \u0627\u0644\u0645\u062d\u0633\u0648\u0628', date: '2027-01-02', body: '\u0645\u0641\u064a\u0634 \u062d\u062f \u0628\u064a\u0634\u0648\u0641\u0647\u0627 \u0628\u062a\u062a\u0643\u0644\u0645 \u0643\u062a\u064a\u0631. \u0628\u0633 \u0644\u0645\u0627 \u062a\u062f\u062e\u0644 \u0645\u0643\u0627\u0646\u060c \u0627\u0644\u0645\u0643\u0627\u0646 \u0628\u064a\u062a\u063a\u064a\u0631. \u0627\u0644\u0642\u0635\u0629 \u0645\u0634 \u0641\u064a \u0627\u0644\u0635\u0648\u062a \u0627\u0644\u0639\u0627\u0644\u064a\u060c \u0641\u064a \u0627\u0644\u0645\u0633\u0627\u0641\u0629.' },
      { id: 'pr2', out: '\u0630\u0627 \u0643\u0627\u064a\u0631\u0648 \u0631\u064a\u0641\u064a\u0648', head: '\u0645\u0646 \u0627\u0644\u062f\u0627\u062e\u0644: \u0639\u0642\u062f \u0627\u0644\u062b\u0642\u0629', date: '2026-12-26', body: '\u0628\u062a\u062d\u0643\u064a \u0639\u0646 \u0627\u0644\u0627\u0646\u0636\u0628\u0627\u0637 \u0643\u0623\u0646\u0647 \u062d\u0627\u062c\u0629 \u0645\u0645\u0644\u0629\u060c \u0644\u0643\u0646\u0647\u0627 \u0628\u062a\u062a\u0643\u0644\u0645 \u0639\u0646\u0647 \u0628\u0628\u0633\u0627\u0637\u0629: \u062a\u062a\u062d\u0631\u0643\u060c \u062d\u062a\u0649 \u0644\u0648 \u0627\u0644\u062d\u0645\u0627\u0633 \u063a\u0627\u064a\u0628.' },
      { id: 'pr3', out: '\u0623\u0648\u0631\u0627\u0642', head: '\u0627\u0644\u0644\u064a \u0645\u0634 \u0633\u0639\u0631\u0647', date: '2026-12-18', body: '\u0641\u064a \u0645\u0642\u0627\u0628\u0644\u0629 \u0642\u0635\u064a\u0631\u0629\u060c \u062a\u0631\u0641\u0636 \u062a\u062d\u062f\u064a\u062f \u0633\u0639\u0631 \u0644\u0646\u0641\u0633\u0647\u0627. \u00ab\u062f\u0647 \u0645\u0634 \u0633\u0639\u0631\u0647\u00bb\u060c \u0628\u062a\u0642\u0648\u0644\u060c \u0648\u062a\u0633\u0643\u062a.' }
    ];
    if (!w.wiki || typeof w.wiki !== 'object' || w.wiki.v !== 5) w.wiki = {
      v: 5,
      title: 'Sara De Lauretz',
      sub: '\u0633\u064a\u0644\u064a\u0646 \u062f\u064a \u0644\u0627\u0643\u0631\u0648\u0641\u0648\u0631\u062f \u00b7 The Lady Plotwist',
      info: [
        { k: '\u0627\u0644\u0627\u0633\u0645', v: 'Sara De Lauretz' },
        { k: '\u0627\u0644\u0644\u0642\u0628', v: '\u0633\u064a\u0644\u064a\u0646 \u062f\u064a \u0644\u0627\u0643\u0631\u0648\u0641\u0648\u0631\u062f' },
        { k: '\u0627\u0644\u0645\u0648\u0644\u062f', v: '\u0668 \u0646\u0648\u0641\u0645\u0628\u0631' },
        { k: '\u0627\u0644\u0645\u0643\u0627\u0646', v: '\u0627\u0644\u0625\u0633\u0643\u0646\u062f\u0631\u064a\u0629' },
        { k: '\u0627\u0644\u0645\u0647\u0646\u0629', v: '\u0635\u0627\u0646\u0639\u0629 \u0645\u062d\u062a\u0648\u0649 \u0648\u0645\u062f\u0631\u0628\u0629' }
      ],
      sections: [
        { id: 's1', h: '\u0627\u0644\u062d\u064a\u0627\u0629 \u0627\u0644\u0645\u0628\u0643\u0631\u0629', b: '\u0627\u062a\u0631\u0628\u062a \u0641\u064a \u0628\u064a\u062a \u0641\u064a\u0647 \u0643\u062a\u0628 \u0643\u062a\u064a\u0631 \u0648\u0645\u0633\u0627\u062d\u0629 \u0642\u0644\u064a\u0644\u0629. \u0627\u0644\u0647\u062f\u0648\u0621 \u062f\u0647 \u0647\u0648 \u0627\u0644\u0644\u064a \u0639\u0644\u0651\u0645\u0647\u0627 \u062a\u0634\u0648\u0641 \u0627\u0644\u0645\u0648\u0642\u0641 \u0645\u0646 \u0628\u0631\u0647 \u0642\u0628\u0644 \u0645\u0627 \u062a\u062f\u062e\u0644\u0647.' },
        { id: 's2', h: '\u0627\u0644\u0645\u0633\u0627\u0631', b: '\u0628\u062f\u0623\u062a \u0628\u0645\u0634\u0631\u0648\u0639 \u0635\u063a\u064a\u0631 \u062c\u062f\u0627\u064b\u060c \u0648\u0628\u0646\u062a\u0647 \u0639\u0644\u0649 \u062e\u0637\u0648\u0627\u062a \u0645\u062d\u062f\u062f\u0629 \u0645\u0634 \u0639\u0644\u0649 \u062d\u0645\u0627\u0633. \u0648\u0628\u0639\u062f\u0647\u0627 \u0627\u0634\u062a\u063a\u0644\u062a \u0645\u0633\u0627\u0639\u062f\u0629 \u0644\u0640\u0627\u0644\u0643\u0633\u0646\u062f\u0631 \u0643\u0648\u0631\u064a\u0628\u0627 \u0628\u0639\u062f \u0645\u0627 \u0637\u0644\u0628 \u0645\u0646\u0647\u0627 \u0648\u0627\u0644\u062f\u0647\u060c \u0648\u0645\u0627 \u0642\u062f\u0631\u062a\u0634 \u062a\u0631\u0641\u0636\u0647. \u0642\u0631\u0631\u062a \u062a\u062e\u0644\u064a\u0647\u0627 \u062a\u062c\u0631\u0628\u0629: \u062a\u062a\u0639\u0644\u0645 \u0645\u0646 \u062c\u0648\u0629\u060c \u0648\u062a\u062a\u062d\u0645\u0644 \u0627\u0644\u062a\u0648\u062a\u0631 \u0628\u062f\u0648\u0646 \u0645\u0627 \u062a\u062a\u0646\u0627\u0632\u0644. \u0627\u0644\u0641\u0643\u0631\u0629 \u0627\u0644\u0645\u062a\u0643\u0631\u0631\u0629 \u0641\u064a \u0627\u0644\u0645\u0642\u0627\u0628\u0644\u0627\u062a: \u0662\u0660 \u062f\u0642\u064a\u0642\u0629\u060c \u0648\u0628\u0639\u062f\u0647\u0627 \u0627\u0644\u0642\u0631\u0627\u0631.' },
        { id: 's3', h: '\u0627\u0644\u0635\u0648\u0631\u0629 \u0627\u0644\u0639\u0627\u0645\u0629', b: '\u062d\u0636\u0648\u0631 \u0645\u062d\u0633\u0648\u0628\u060c \u0648\u062d\u062f\u0648\u062f \u0648\u0627\u0636\u062d\u0629\u060c \u0648\u0627\u0639\u062a\u0630\u0627\u0631 \u0642\u0644\u064a\u0644. \u0627\u0644\u0648\u0633\u0627\u0626\u0644 \u0628\u062a\u0648\u0635\u0641\u0647\u0627 \u0628\u0640\u00ab\u0645\u0631\u062d\u0629\u060c \u0628\u0633 \u0645\u0634 \u0633\u0647\u0644\u0629\u00bb. \u0648\u0641\u064a \u062f\u0627\u064a\u0631\u0629 \u0627\u0644\u0643\u0633\u0646\u062f\u0631\u060c \u0635\u062f\u064a\u0642 \u0637\u0641\u0648\u0644\u062a\u0647 \u0648\u0623\u062e\u0648\u0647 \u0641\u064a \u0627\u0644\u0631\u0636\u0627\u0639\u0629 \u0631\u0627\u064a\u0646\u060c \u0627\u0644\u0644\u064a \u0628\u064a\u062e\u0641\u0641 \u062a\u0648\u062a\u0631 \u0623\u064a \u0645\u0648\u0636\u0648\u0639 \u0628\u0646\u0643\u062a\u0629. \u0648\u0641\u064a \u0627\u0644\u062f\u0627\u064a\u0631\u0629 \u0643\u0645\u0627\u0646 \u0627\u064a\u0644\u064a\u062c\u0627\u060c \u0623\u062e\u0648\u0647\u0627 \u0641\u064a \u0627\u0644\u0631\u0636\u0627\u0639\u0629 \u0648\u0627\u0644\u0623\u062e \u0627\u0644\u0623\u0643\u0628\u0631 \u0644\u0631\u0627\u064a\u0646\u060c \u0627\u0644\u0644\u064a \u0628\u064a\u062f\u0644\u0651\u0639\u0647\u0627 \u0648\u0628\u064a\u062d\u0645\u064a\u0647\u0627 \u062f\u0627\u064a\u0645\u0627\u064b.' }
      ],
      refs: [
        { id: 'r1', t: '\u0645\u0642\u0627\u0628\u0644\u0629\u060c \u0645\u062c\u0644\u0629 \u0627\u0644\u0628\u064a\u062a \u0627\u0644\u0623\u062e\u064a\u0631\u060c \u064a\u0646\u0627\u064a\u0631 ٢\u0660\u0662\u0667' },
        { id: 'r2', t: '\u0645\u0642\u0627\u0644 \u0641\u064a \u0630\u0627 \u0643\u0627\u064a\u0631\u0648 \u0631\u064a\u0641\u064a\u0648\u060c \u062f\u064a\u0633\u0645\u0628\u0631 ٢\u0660\u0662\u0666' }
      ]
    };
    if (!w.tab) w.tab = 'ig';
    return w;
  }

  function celField(val, ph, onchange, cls) {
    var i0 = el('input', { type: 'text', class: cls || 'lh-sel-add', placeholder: ph || '' });
    i0.value = val || '';
    i0.addEventListener('change', function () { onchange(i0.value.trim()); save(); });
    return i0;
  }
  function celArea(val, ph, onchange) {
    var t0 = el('textarea', { class: 'lh-sel-note', rows: '3', placeholder: ph || '' });
    t0.value = val || '';
    t0.addEventListener('change', function () { onchange(t0.value); save(); });
    return t0;
  }
  function celX(fn, label) {
    return el('button', { class: 'lh-del', type: 'button', 'aria-label': 'مسح', onclick: fn }, label || '×');
  }
  function celShort(v) {
    var n = num(v);
    if (n >= 1000000) return (Math.round(n / 100000) / 10) + 'M';
    if (n >= 1000) return (Math.round(n / 100) / 10) + 'k';
    return String(n);
  }
  function celParseNum(v) {
    var t = String(v || '').trim().toLowerCase().replace(/,/g, '');
    var m = t.match(/^([0-9]*\.?[0-9]+)\s*([km])?/);
    if (!m) return num(v);
    var n = parseFloat(m[1]);
    if (m[2] === 'k') n *= 1000;
    if (m[2] === 'm') n *= 1000000;
    return Math.round(n);
  }
  function celNum(v) {
    var n = num(v);
    if (n >= 1000) return (Math.round(n / 100) / 10) + 'k';
    return String(n);
  }

  function celWorldCard() {
    var w = celWorld();
    var card0 = el('section', { class: 'lh-card lh-world' });
    add(card0, el('span', { class: 'lh-eyebrow', text: '\u0639\u0627\u0644\u0645 \u0633\u064a\u0644\u064a\u0646' }));
    add(card0, el('h3', { class: 'lh-card-title', text: '\u0639\u0627\u0644\u0645 \u0633\u064a\u0644\u064a\u0646' }));
    add(card0, el('p', { class: 'lh-card-hint', text: '\u0643\u0644 \u062f\u0647 \u062e\u064a\u0627\u0644\u064a \u0648\u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647 \u0628\u0633. \u0627\u0643\u062a\u0628\u064a\u0647 \u0648\u0639\u062f\u0651\u0644\u064a\u0647 \u0628\u0631\u0627\u062d\u062a\u0643.' }));
    var tabs = el('div', { class: 'lh-world-tabs' });
    [['ig', '\u0625\u0646\u0633\u062a\u062c\u0631\u0627\u0645'], ['phone', '\u062a\u0644\u064a\u0641\u0648\u0646\u0647\u0627'], ['gallery', '\u0645\u0639\u0631\u0636\u0647\u0627'], ['press', '\u0645\u0642\u0627\u0644\u0627\u062a'], ['wiki', '\u0648\u064a\u0643\u064a\u0628\u064a\u062f\u064a\u0627']].forEach(function (p) {
      add(tabs, el('button', {
        class: 'lh-world-tab' + (w.tab === p[0] ? ' on' : ''), type: 'button',
        onclick: function () { w.tab = p[0]; save(); draw(); }
      }, p[1]));
    });
    add(card0, tabs);
    var body = el('div', { class: 'lh-world-body' });

    if (w.tab === 'ig') {
      var ig = w.ig;
      var top = el('div', { class: 'lh-ig-top' });
      add(top, celField(ig.handle, '@handle', function (v) { ig.handle = v; }, 'lh-ig-handle'));
      add(top, el('button', {
        class: 'lh-ig-ver' + (ig.verified ? ' on' : ''), type: 'button', title: 'verified',
        onclick: function () { ig.verified = ig.verified ? 0 : 1; save(); draw(); }
      }, '\u2713'));
      add(top, el('span', { class: 'lh-ig-menu', text: '\u2630' }));
      add(body, top);
      var prof = el('div', { class: 'lh-ig-prof' });
      var av = el('div', { class: 'lh-ig-av' });
      if (ig.avatar) add(av, el('img', { src: ig.avatar, alt: '' }));
      add(prof, av);
      var counts = el('div', { class: 'lh-ig-counts' });
      [['\u0645\u0646\u0634\u0648\u0631', 'posts_count'], ['\u0645\u062a\u0627\u0628\u0639', 'followers'], ['\u0628\u062a\u062a\u0627\u0628\u0639', 'following']].forEach(function (p) {
        var cell = el('div', { class: 'lh-ig-count' });
        var inp = el('input', { type: 'text', class: 'lh-ig-countin', value: celShort(ig[p[1]] || 0) });
        inp.addEventListener('change', function () { ig[p[1]] = celParseNum(inp.value); save(); draw(); });
        add(cell, inp);
        add(cell, el('span', { class: 'lh-ig-countl', text: p[0] }));
        add(counts, cell);
      });
      add(prof, counts);
      add(body, prof);
      add(body, celField(ig.name, '\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0638\u0627\u0647\u0631', function (v) { ig.name = v; }, 'lh-ig-name'));
      var bioWrap = el('div', { class: 'lh-ig-bio' });
      var bioIn = el('textarea', { class: 'lh-ig-bioin', rows: '4' });
      bioIn.value = ig.bio || '';
      bioIn.addEventListener('change', function () { ig.bio = bioIn.value; save(); });
      add(bioWrap, bioIn);
      add(body, bioWrap);
      add(body, celField(ig.avatar, '\u0644\u064a\u0646\u0643 \u0635\u0648\u0631\u0629 \u0627\u0644\u0628\u0631\u0648\u0641\u0627\u064a\u0644', function (v) { ig.avatar = v; }, 'lh-sel-url'));
      var hl = el('div', { class: 'lh-ig-hl' });
      ig.highlights.forEach(function (h) {
        var b = el('div', { class: 'lh-ig-hlitem' });
        add(b, el('span', { class: 'lh-ig-hldot' }));
        add(b, celField(h.n, 'highlight', function (v) { h.n = v; }, 'lh-ig-hlin'));
        add(b, celX(function () { ig.highlights = ig.highlights.filter(function (q) { return q.id !== h.id; }); save(); draw(); }));
        add(hl, b);
      });
      add(body, hl);
      add(body, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:8px',
        onclick: function () { ig.highlights.push({ id: uid(), n: 'highlight' }); save(); draw(); }
      }, '+ highlight'));
      var grid = el('div', { class: 'lh-ig-grid' });
      ig.posts.forEach(function (p) {
        var tile = el('div', { class: 'lh-ig-post' });
        if (p.img) add(tile, el('img', { class: 'lh-ig-img', src: p.img, alt: '' }));
        else add(tile, el('div', { class: 'lh-ig-img ph', text: '\u0635\u0648\u0631\u0629' }));
        add(tile, el('span', { class: 'lh-ig-likes', text: '\u2665 ' + celNum(p.likes) }));
        add(tile, el('button', {
          class: 'lh-ig-open', type: 'button',
          onclick: function () { w.open = w.open === p.id ? '' : p.id; save(); draw(); }
        }, '\u0627\u0641\u062a\u062d\u064a'));
        add(grid, tile);
        if (w.open === p.id) {
          var det = el('div', { class: 'lh-ig-detail' });
          add(det, celField(p.img, '\u0644\u064a\u0646\u0643 \u0627\u0644\u0635\u0648\u0631\u0629', function (v) { p.img = v; save(); draw(); }, 'lh-sel-url'));
          add(det, celArea(p.cap, '\u0627\u0644\u0643\u0628\u0634\u0646', function (v) { p.cap = v; }));
          var lk = el('input', { type: 'text', class: 'lh-sel-add', value: String(p.likes || 0) });
          lk.addEventListener('change', function () { p.likes = num(lk.value); save(); draw(); });
          add(det, lk);
          add(det, el('p', { class: 'lh-card-hint', style: 'margin-top:8px;font-weight:600', text: '\u062a\u0639\u0644\u064a\u0642\u0627\u062a' }));
          p.comments.forEach(function (cm) {
            var row = el('div', { class: 'lh-sel-line' });
            var who = el('input', { type: 'text', class: 'lh-ig-who', value: cm.who || '' });
            who.addEventListener('change', function () { cm.who = who.value.trim(); save(); });
            add(row, who);
            var txt = el('input', { type: 'text', class: 'lh-sel-line-t2', value: cm.t || '' });
            txt.addEventListener('change', function () { cm.t = txt.value.trim(); save(); });
            add(row, txt);
            add(row, celX(function () { p.comments = p.comments.filter(function (q) { return q.id !== cm.id; }); save(); draw(); }));
            add(det, row);
          });
          add(det, el('button', {
            class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
            onclick: function () { p.comments.push({ id: uid(), who: '', t: '' }); save(); draw(); }
          }, '+ \u062a\u0639\u0644\u064a\u0642'));
          add(det, celX(function () { ig.posts = ig.posts.filter(function (q) { return q.id !== p.id; }); save(); draw(); }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0628\u0648\u0633\u062a'));
          add(body, det);
        }
      });
      add(body, grid);
      add(body, el('button', {
        class: 'lh-btn', type: 'button', style: 'margin-top:9px',
        onclick: function () { var p0 = { id: uid(), date: today(), img: '', likes: 0, cap: '', comments: [] }; ig.posts.unshift(p0); w.open = p0.id; save(); draw(); }
      }, '+ \u0628\u0648\u0633\u062a \u062c\u062f\u064a\u062f'));
    }

    if (w.tab === 'phone') {
      var ph = el('div', { class: 'lh-phone' });
      var scr = el('div', { class: 'lh-phone-screen' });
      var notch = el('div', { class: 'lh-phone-notch' });
      add(scr, notch);
      add(scr, el('p', { class: 'lh-phone-time', text: '9:41' }));
      add(scr, el('p', { class: 'lh-phone-lock', text: w.phone.lock }));
      add(scr, el('p', { class: 'lh-phone-hint', text: '\u0627\u0644\u0625\u0634\u0627\u0631\u0629 \u0627\u0644\u064a\u0648\u0645\u064a\u0629' }));
      var apps = el('div', { class: 'lh-phone-apps' });
      ['\u0627\u0644\u0631\u0633\u0627\u0626\u0644', '\u0627\u0644\u0628\u0631\u064a\u062f', '\u0627\u0644\u0643\u0627\u0645\u064a\u0631\u0627', '\u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649', '\u0627\u0644\u062a\u0642\u0648\u064a\u0645', '\u0627\u0644\u0645\u0644\u0627\u062d\u0638\u0627\u062a'].forEach(function (a0) {
        add(apps, el('span', { class: 'lh-phone-app', text: a0 }));
      });
      add(scr, apps);
      add(ph, scr);
      add(body, ph);
      add(body, celField(w.phone.lock, '\u0633\u0637\u0631 \u0634\u0627\u0634\u0629 \u0627\u0644\u0642\u0641\u0644', function (v) { w.phone.lock = v; }));
      add(body, el('p', { class: 'lh-card-hint', style: 'margin-top:10px;font-weight:600', text: '\u0627\u0644\u0631\u0633\u0627\u0626\u0644' }));
      w.phone.chats.forEach(function (ch) {
        var box = el('div', { class: 'lh-chat' });
        var head = el('div', { class: 'lh-chat-head' });
        add(head, celField(ch.who, '\u0627\u0633\u0645', function (v) { ch.who = v; }, 'lh-chat-who'));
        add(head, el('button', {
          class: 'lh-sel-said', type: 'button',
          onclick: function () { ch.open = !ch.open; save(); draw(); }
        }, ch.open ? '\u2014' : '+'));
        add(box, head);
        if (ch.open) {
          ch.msgs.forEach(function (m) {
            var row = el('div', { class: 'lh-msg' + (m.me ? ' me' : '') });
            var mi = el('input', { type: 'text', class: 'lh-msg-t', value: m.t || '' });
            mi.addEventListener('change', function () { m.t = mi.value; save(); });
            add(row, mi);
            add(row, el('button', {
              class: 'lh-msg-side', type: 'button',
              onclick: function () { m.me = m.me ? 0 : 1; save(); draw(); }
            }, m.me ? '\u0623\u0646\u0627' : '\u0647\u064a'));
            add(row, celX(function () { ch.msgs = ch.msgs.filter(function (q) { return q.id !== m.id; }); save(); draw(); }));
            add(box, row);
          });
          add(box, el('button', {
            class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:6px',
            onclick: function () { ch.msgs.push({ id: uid(), me: 1, t: '', tm: '' }); save(); draw(); }
          }, '+ \u0631\u0633\u0627\u0644\u0629'));
        }
        add(body, box);
      });
      add(body, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
        onclick: function () { w.phone.chats.push({ id: uid(), who: '', msgs: [], open: true }); save(); draw(); }
      }, '+ \u0645\u062d\u0627\u062f\u062b\u0629'));
      add(body, el('p', { class: 'lh-card-hint', style: 'margin-top:12px;font-weight:600', text: '\u0627\u0644\u0628\u0631\u064a\u062f' }));
      w.phone.mails.forEach(function (ml) {
        var box = el('div', { class: 'lh-mail' });
        var h1 = el('div', { class: 'lh-mail-head' });
        add(h1, celField(ml.from, '\u0627\u0644\u0645\u0631\u0633\u0644', function (v) { ml.from = v; }, 'lh-mail-from'));
        add(h1, celX(function () { w.phone.mails = w.phone.mails.filter(function (q) { return q.id !== ml.id; }); save(); draw(); }));
        add(box, h1);
        add(box, celField(ml.subj, '\u0627\u0644\u0645\u0648\u0636\u0648\u0639', function (v) { ml.subj = v; }, 'lh-mail-subj'));
        add(box, celArea(ml.body, '\u0627\u0644\u0646\u0635', function (v) { ml.body = v; }));
        add(body, box);
      });
      add(body, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
        onclick: function () { w.phone.mails.push({ id: uid(), from: '', subj: '', body: '', date: today() }); save(); draw(); }
      }, '+ \u0625\u064a\u0645\u064a\u0644'));
    }

    if (w.tab === 'gallery') {
      w.gallery.albums.forEach(function (al) {
        var box = el('div', { class: 'lh-album' });
        var h2 = el('div', { class: 'lh-card-head' });
        add(h2, celField(al.n, '\u0627\u0644\u0623\u0644\u0628\u0648\u0645', function (v) { al.n = v; }, 'lh-theme-in'));
        add(h2, el('span', { class: 'lh-count', text: String(al.items.length) }));
        add(box, h2);
        var gg = el('div', { class: 'lh-gal-grid' });
        al.items.forEach(function (it) {
          var cell = el('div', { class: 'lh-gal-cell' });
          if (it.url) add(cell, el('img', { class: 'lh-gal-img', src: it.url, alt: '' }));
          else add(cell, el('div', { class: 'lh-gal-img ph', text: '\u0636\u064a\u0641\u064a \u0635\u0648\u0631\u0629' }));
          add(cell, celField(it.url, '\u0644\u064a\u0646\u0643 \u0627\u0644\u0635\u0648\u0631\u0629', function (v) { it.url = v; save(); draw(); }, 'lh-sel-url'));
          add(cell, celField(it.cap, '\u062a\u0639\u0644\u064a\u0642', function (v) { it.cap = v; }, 'lh-gal-cap'));
          add(cell, celX(function () { al.items = al.items.filter(function (q) { return q.id !== it.id; }); save(); draw(); }));
          add(gg, cell);
        });
        add(box, gg);
        add(box, el('button', {
          class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
          onclick: function () { al.items.push({ id: uid(), url: '', cap: '' }); save(); draw(); }
        }, '+ \u0635\u0648\u0631\u0629'));
        add(body, box);
      });
      add(body, el('button', {
        class: 'lh-btn', type: 'button', style: 'margin-top:9px',
        onclick: function () { w.gallery.albums.push({ id: uid(), n: '\u0623\u0644\u0628\u0648\u0645 \u062c\u062f\u064a\u062f', items: [] }); save(); draw(); }
      }, '+ \u0623\u0644\u0628\u0648\u0645'));
    }

    if (w.tab === 'press') {
      w.press.forEach(function (ar) {
        var box = el('div', { class: 'lh-press' });
        add(box, celField(ar.out, '\u0627\u0644\u0645\u062c\u0644\u0629', function (v) { ar.out = v; }, 'lh-press-out'));
        add(box, celField(ar.head, '\u0627\u0644\u0639\u0646\u0648\u0627\u0646', function (v) { ar.head = v; }, 'lh-press-head'));
        add(box, celField(ar.date, '\u0627\u0644\u062a\u0627\u0631\u064a\u062e', function (v) { ar.date = v; }, 'lh-press-date'));
        add(box, celArea(ar.body, '\u0627\u0644\u0646\u0635', function (v) { ar.body = v; }));
        add(box, celX(function () { w.press = w.press.filter(function (q) { return q.id !== ar.id; }); save(); draw(); }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0645\u0642\u0627\u0644'));
        add(body, box);
      });
      add(body, el('button', {
        class: 'lh-btn', type: 'button', style: 'margin-top:9px',
        onclick: function () { w.press.unshift({ id: uid(), out: '', head: '', date: today(), body: '' }); save(); draw(); }
      }, '+ \u0645\u0642\u0627\u0644'));
    }

    if (w.tab === 'wiki') {
      var wk = w.wiki;
      var art = el('div', { class: 'lh-wiki' });
      add(art, celField(wk.title, '\u0627\u0644\u0639\u0646\u0648\u0627\u0646', function (v) { wk.title = v; }, 'lh-wiki-title'));
      add(art, celField(wk.sub, '\u0627\u0644\u0644\u0642\u0628', function (v) { wk.sub = v; }, 'lh-wiki-sub'));
      var inf = el('div', { class: 'lh-wiki-info' });
      add(inf, el('p', { class: 'lh-wiki-infoh', text: wk.title }));
      wk.info.forEach(function (r0) {
        var row = el('div', { class: 'lh-wiki-inforow' });
        add(row, celField(r0.k, '\u0627\u0644\u062d\u0642\u0644', function (v) { r0.k = v; }, 'lh-wiki-k'));
        add(row, celField(r0.v, '\u0627\u0644\u0642\u064a\u0645\u0629', function (v) { r0.v = v; }, 'lh-wiki-v'));
        add(inf, row);
      });
      add(art, inf);
      wk.sections.forEach(function (sc) {
        var sec = el('div', { class: 'lh-wiki-sec' });
        add(sec, celField(sc.h, '\u0627\u0644\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0641\u0631\u0639\u064a', function (v) { sc.h = v; }, 'lh-wiki-h'));
        add(sec, celArea(sc.b, '\u0627\u0644\u0646\u0635', function (v) { sc.b = v; }));
        add(sec, celX(function () { wk.sections = wk.sections.filter(function (q) { return q.id !== sc.id; }); save(); draw(); }));
        add(art, sec);
      });
      add(art, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:8px',
        onclick: function () { wk.sections.push({ id: uid(), h: '', b: '' }); save(); draw(); }
      }, '+ \u0642\u0633\u0645'));
      add(art, el('p', { class: 'lh-wiki-h', style: 'margin-top:14px', text: '\u0627\u0644\u0645\u0631\u0627\u062c\u0639' }));
      wk.refs.forEach(function (rf) {
        var row = el('div', { class: 'lh-sel-line' });
        add(row, celField(rf.t, '\u0645\u0631\u062c\u0639', function (v) { rf.t = v; }, 'lh-sel-line-t2'));
        add(row, celX(function () { wk.refs = wk.refs.filter(function (q) { return q.id !== rf.id; }); save(); draw(); }));
        add(art, row);
      });
      add(art, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
        onclick: function () { wk.refs.push({ id: uid(), t: '' }); save(); draw(); }
      }, '+ \u0645\u0631\u062c\u0639'));
      add(body, art);
    }

    add(card0, body);
    return card0;
  }

  function celLastWin() { var s0 = celSessions(); return s0.length ? s0[0] : null; }
  function celStopDays() {
    var n = 0;
    celSessions().forEach(function (e) { if (e.decision === 'وقفت') n++; });
    return n;
  }
  function celScroll(id) {
    try { var n = document.getElementById(id); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }
  }

  function viewSelina() {
    if (celInt) { clearInterval(celInt); celInt = null; }
    var c = celineBox();
    var wrap = el('div');
    var tk = today();

    /* ---------- hero ---------- */
    var hero = el('section', { class: 'lh-card lh-sel-hero' });
    add(hero, el('span', { class: 'lh-eyebrow', text: '✧ التير إيجو' }));
    add(hero, el('h2', { class: 'lh-sel-name', text: 'سيلين دي لاكروفورد' }));
    add(hero, el('p', { class: 'lh-sel-title', text: 'The Lady Plotwist' }));
    add(hero, el('p', { class: 'lh-sel-tag', text: 'bright ethereal baddie · مرحة وفي نفس الوقت حادة' }));
    add(hero, el('button', {
      class: 'lh-sel-call', type: 'button',
      onclick: function () { celStartTimer('مذاكرة'); }
    }, 'استدعيها'));
    add(hero, el('p', { class: 'lh-sel-under', text: 'مش لازم تكوني في مود. ٢٠ دقيقة، وبعدها القرار.' }));
    var kw = el('input', { type: 'text', class: 'lh-sel-key', placeholder: 'الكلمة اللي بتفتحها…', value: c.key || '' });
    kw.addEventListener('change', function () { c.key = kw.value.trim(); save(); draw(); });
    add(hero, kw);
    add(wrap, hero);

    /* ---------- 20 minutes ---------- */
    var tw = el('section', { class: 'lh-card lh-sel-tw' });
    add(tw, el('span', { class: 'lh-eyebrow', text: 'الفعل' }));
    add(tw, el('h3', { class: 'lh-card-title', text: '٢٠ دقيقة' }));
    add(tw, el('p', { class: 'lh-card-hint', text: 'مش شرط حماس. ٢٠ دقيقة وبس.' }));

    if (!c.timer) {
      var tags = el('div', { class: 'lh-sel-chips' });
      ['مذاكرة', 'عمل', 'حاجة تانية'].forEach(function (tg) {
        add(tags, el('button', { class: 'lh-sel-chip', type: 'button', onclick: function () { celStartTimer(tg); } }, tg));
      });
      add(tw, tags);
      add(tw, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'دوسة واحدة تبدأ العداد. لو التصنيف مذاكرة، الجلسة بتتكتب لوحدها في أكاديمي وتتعلّم عادة المذاكرة.' }));
    } else {
      var leftMs = CEL_TWENTY - (Date.now() - c.timer.start);
      var over = leftMs <= 0;
      var disp = el('div', { class: 'lh-sel-clock' });
      var mm = el('span', { class: 'lh-sel-clock-n', text: over ? 'خلصت' : fmtClock(leftMs) });
      add(disp, mm);
      add(disp, el('span', { class: 'lh-sel-clock-l', text: c.timer.tag }));
      add(tw, disp);
      var bar = el('div', { class: 'lh-progress' });
      var fill = el('div', { class: 'lh-progress-fill', style: 'width:' + clamp(Math.round((Date.now() - c.timer.start) / CEL_TWENTY * 100), 0, 100) + '%;background:#C9A227' });
      add(bar, fill);
      add(tw, bar);
      if (!over) {
        celInt = setInterval(function () {
          var ms = CEL_TWENTY - (Date.now() - c.timer.start);
          if (ms <= 0) { clearInterval(celInt); celInt = null; draw(); return; }
          if (mm) mm.textContent = fmtClock(ms);
          if (fill) fill.setAttribute('style', 'width:' + clamp(Math.round((Date.now() - c.timer.start) / CEL_TWENTY * 100), 0, 100) + '%;background:#C9A227');
        }, 1000);
        add(tw, el('button', {
          class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
          onclick: function () { celStopTimer(''); }
        }, 'وقفت هنا'));
      } else {
        add(tw, el('p', { class: 'lh-card-hint', style: 'margin-top:9px;font-weight:600', text: 'قررتي إيه؟' }));
        var dd = el('div', { class: 'lh-sel-chips' });
        [['كمل', 'كمل'], ['وقفت', 'وقفت'], ['بدّلت', 'بدّلت']].forEach(function (p) {
          add(dd, el('button', { class: 'lh-sel-chip on', type: 'button', onclick: function () { celStopTimer(p[1]); } }, p[0]));
        });
        add(tw, dd);
      }
    }
    add(tw, el('p', { class: 'lh-card-hint', style: 'margin-top:9px', text: 'النهاردة: ' + celTodayCount() + ' جلسات · ' + celTodayMins() + ' دقيقة · الأسبوع: ' + celWeekCount() }));
    add(wrap, tw);

    /* ---------- hard day ---------- */
    var hd0 = el('section', { class: 'lh-card lh-hard-day' });
    add(hd0, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0645\u062e\u0631\u062c' }));
    add(hd0, el('h3', { class: 'lh-card-title', text: '\u064a\u0648\u0645 \u0635\u0639\u0628' }));
    add(hd0, el('p', { class: 'lh-card-hint', text: '\u0645\u0634 \u0644\u0627\u0632\u0645 \u062a\u0639\u0645\u0644\u064a \u0643\u0644 \u062d\u0627\u062c\u0629. \u0648\u0627\u062d\u062f\u0629 \u0645\u0646 \u0627\u0644\u062a\u0644\u0627\u062a\u0629 \u062f\u064a.' }));
    var hb = el('div', { class: 'lh-hard-btns' });
    add(hb, el('button', {
      class: 'lh-hard-btn', type: 'button',
      onclick: function () { celStartTimer('حاجة تانية'); }
    }, '٢٠ دقيقة بس'));
    add(hb, el('button', {
      class: 'lh-hard-btn', type: 'button',
      onclick: function () { celScroll('cel-distance'); }
    }, 'من مسافة'));
    add(hb, el('button', {
      class: 'lh-hard-btn', type: 'button',
      onclick: function () { celScroll('cel-ifthen'); }
    }, 'خطة لو الحاجة باظت'));
    add(hd0, hb);
    if (c.when.length) {
      var wb = el('div', { class: 'lh-sel-chips' });
      c.when.forEach(function (w) {
        if (!w.s) return;
        add(wb, el('button', {
          class: 'lh-sel-chip', type: 'button',
          onclick: function () {
            celStartTimer('حاجة تانية');
          }
        }, w.s));
      });
      add(hd0, wb);
    }
    var lw0 = celLastWin();
    add(hd0, el('p', {
      class: 'lh-card-hint', style: 'margin-top:10px',
      text: lw0
        ? ('آخر مرة: ' + shortDate(lw0.date) + ' · ' + lw0.minutes + ' دقيقة' + (lw0.decision ? ' · قررتي ' + lw0.decision : '') + '. وده كان كفاية.')
        : 'أول ٢٠ دقيقة هتسجّل هنا أول سطر، وتفضل قدامك في الأيام الصعبة.'
    }));
    add(wrap, hd0);

    /* ---------- graded check-in ---------- */
    var ck = el('section', { class: 'lh-card' });
    add(ck, el('span', { class: 'lh-eyebrow', text: 'اليوم' }));
    add(ck, el('h3', { class: 'lh-card-title', text: 'كنت سيلين النهاردة؟' }));
    var cur = celCheck(tk);
    var lv = el('div', { class: 'lh-sel-levels' });
    CEL_LEVELS.forEach(function (nm, i) {
      add(lv, el('button', {
        class: 'lh-sel-level' + (cur.level === i ? ' on' : ''), type: 'button', 'aria-pressed': cur.level === i,
        onclick: function () { cur.level = i; save(); draw(); }
      }, nm));
    });
    add(ck, lv);
    if (cur.level >= 0) {
      add(ck, el('p', { class: 'lh-card-hint', style: 'margin-top:10px', text: 'إيه اللي ظهر؟' }));
      var tc = el('div', { class: 'lh-sel-chips' });
      CEL_TRAITS.forEach(function (t) {
        var on = cur.traits.indexOf(t.k) >= 0;
        add(tc, el('button', {
          class: 'lh-sel-chip' + (on ? ' on' : ''), type: 'button',
          onclick: function () {
            var ix = cur.traits.indexOf(t.k);
            if (ix >= 0) cur.traits.splice(ix, 1); else cur.traits.push(t.k);
            save(); draw();
          }
        }, t.n.split(' ')[0]));
      });
      add(ck, tc);
      var nt = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'إيه اللي عملتيه وأنتي مش في المود؟ (اختياري)' });
      nt.value = cur.note || '';
      nt.addEventListener('change', function () { cur.note = nt.value.trim(); save(); });
      add(ck, nt);
    }
    var stats = el('div', { class: 'lh-sel-stats2' });
    [['أيام سيلين', celDays() + ' من ٣٠'], ['أطول سلسلة', String(celLongest())], ['أكتر ملمح', celTopTrait()]].forEach(function (p) {
      var s0 = el('div', { class: 'lh-sel-stat2' });
      add(s0, el('span', { class: 'lh-sel-stat-n2', text: p[1] }));
      add(s0, el('span', { class: 'lh-sel-stat-l2', text: p[0] }));
      add(stats, s0);
    });
    add(ck, stats);
    var strip = el('div', { class: 'lh-sel-strip' });
    for (var i2 = 29; i2 >= 0; i2--) {
      var kk = addDays(tk, -i2), rr = c.check[kk];
      var lvv = rr ? rr.level : -1;
      var sq = el('span', { class: 'lh-sel-sq lv' + (lvv < 0 ? 'x' : lvv), title: kk });
      add(strip, sq);
    }
    add(ck, strip);
    add(ck, el('p', { class: 'lh-card-hint', text: 'آخر ٣٠ يوم. مفيش سلسلة بتتكسر ومفيش «خسرتي» — الدرجة الأدنى بتتسجل عادي.' }));
    add(wrap, ck);

    /* ---------- traits ---------- */
    add(wrap, subHead('ملامحها', 'خمس ملامح، كل واحدة قاعدة. علّمي «استخدمتها النهاردة» لما تشوفيها بتحصل، واكتبي بتظهر إمتى.'));
    CEL_TRAITS.forEach(function (t, i) {
      var rec = c.traits[t.k];
      var cc = el('section', { class: 'lh-card lh-sel-trait' });
      var hd = el('div', { class: 'lh-sel-trait-head' });
      add(hd, el('span', { class: 'lh-sel-num', text: String(i + 1) }));
      add(hd, el('h3', { class: 'lh-card-title', text: t.n }));
      add(cc, hd);
      add(cc, el('p', { class: 'lh-sel-rule', text: t.rule }));
      add(cc, el('p', { class: 'lh-card-hint', text: t.line }));
      var wi = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'بتظهر إمتى؟' });
      wi.value = rec.when || '';
      wi.addEventListener('change', function () { rec.when = wi.value.trim(); save(); });
      add(cc, wi);
      var usedToday = !!(rec.used && rec.used[tk]);
      add(cc, el('button', {
        class: 'lh-sel-used' + (usedToday ? ' on' : ''), type: 'button',
        onclick: function () {
          if (!rec.used) rec.used = {};
          if (rec.used[tk]) delete rec.used[tk];
          else { rec.used[tk] = 1; celLog().unshift({ date: tk, type: 'trait', trait: t.k }); }
          save(); draw();
        }
      }, usedToday ? '✓ استخدمتها النهاردة' : 'استخدمتها النهاردة'));
      add(wrap, cc);
    });

    /* ---------- her lines ---------- */
    var lc = el('section', { class: 'lh-card' });
    add(lc, el('span', { class: 'lh-eyebrow', text: 'صوتها' }));
    add(lc, el('h3', { class: 'lh-card-title', text: 'جمل سيلين' }));
    add(lc, el('p', { class: 'lh-card-hint', text: 'كلام جاهز للحظة. عدّلي، امسحي، وزوّدي بتاعك.' }));
    var ll = el('div', { class: 'lh-sel-lines' });
    c.lines.forEach(function (ln) {
      var row = el('div', { class: 'lh-sel-line' });
      var body = el('div', { class: 'lh-sel-linebody' });
      add(body, el('span', { class: 'lh-sel-line-t', text: ln.t }));
      var tr = CEL_TRAITS.filter(function (q) { return q.k === ln.k; })[0];
      if (tr) add(body, el('span', { class: 'lh-sel-linetag', text: tr.n.split(' ')[0] }));
      add(row, body);
      add(row, el('button', {
        class: 'lh-sel-said', type: 'button', title: 'اتقالت',
        onclick: function () { ln.said = num(ln.said) + 1; celLog().unshift({ date: tk, type: 'line', t: ln.t }); save(); draw(); }
      }, String(num(ln.said))));
      add(row, el('button', {
        class: 'lh-sel-copy', type: 'button', title: 'copy',
        onclick: function () {
          try { navigator.clipboard.writeText(ln.t); } catch (e) { }
          ln.copied = 1; save(); draw();
        }
      }, ln.copied ? '✓' : '⧉'));
      add(row, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { c.lines = c.lines.filter(function (q) { return q.id !== ln.id; }); save(); draw(); }
      }, '×'));
      add(ll, row);
    });
    add(lc, ll);
    var li = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'جملة جديدة بصوتك…' });
    add(lc, li);
    add(lc, el('button', {
      class: 'lh-btn', type: 'button', style: 'margin-top:8px',
      onclick: function () {
        var v = li.value.trim();
        if (!v) { li.focus(); return; }
        c.lines.push({ id: uid(), t: v, k: '', said: 0 });
        li.value = ''; save(); draw();
      }
    }, '+ ضيفي جملة'));
    add(wrap, lc);

    /* ---------- when to call her ---------- */
    var wc = el('section', { class: 'lh-card' });
    add(wc, el('span', { class: 'lh-eyebrow', text: 'الاستدعاء' }));
    add(wc, el('h3', { class: 'lh-card-title', text: 'إمتى أستدعيها' }));
    add(wc, el('p', { class: 'lh-card-hint', text: '٣ مواقف. لو مش عارفة، فكري في آخر مرة حسيتي إنك محتاجة حد يمشيها بدالك.' }));
    c.when.forEach(function (w) {
      var box = el('div', { class: 'lh-sel-whenbox' });
      [['s', 'الموقف'], ['f', 'أول ٢٠ دقيقة'], ['l', 'الجملة اللي هقولها']].forEach(function (f) {
        var inp = el('input', { type: 'text', class: 'lh-sel-add', placeholder: f[1] });
        inp.value = w[f[0]] || '';
        inp.addEventListener('change', function () { w[f[0]] = inp.value.trim(); save(); });
        add(box, inp);
      });
      add(box, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { c.when = c.when.filter(function (q) { return q.id !== w.id; }); save(); draw(); }
      }, '×'));
      add(wc, box);
    });
    add(wc, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
      onclick: function () { c.when.push({ id: uid(), s: '', f: '', l: '' }); save(); draw(); }
    }, '+ موقف'));
    add(wrap, wc);

    /* ---------- if then ---------- */
    var it = el('section', { class: 'lh-card', id: 'cel-ifthen' });
    add(it, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u062e\u0637\u0629' }));
    add(it, el('h3', { class: 'lh-card-title', text: '\u0644\u0648 \u0627\u0644\u062d\u0627\u062c\u0629 \u0628\u0627\u0638\u062a' }));
    add(it, el('p', { class: 'lh-card-hint', text: '\u0644\u0648 [\u062d\u0627\u062c\u0629 \u0628\u062a\u062d\u0635\u0644]\u060c \u064a\u0628\u0642\u0649 [\u0623\u0648\u0644 \u062d\u0627\u062c\u0629 \u062a\u0639\u0645\u0644\u064a\u0647\u0627]. \u0633\u0637\u0631 \u0648\u0627\u062d\u062f\u060c \u0648\u0645\u062d\u062f\u062f.' }));
    c.ifthen.forEach(function (row0) {
      var box = el('div', { class: 'lh-sel-whenbox' });
      var a1 = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'لو …' });
      a1.value = row0.w || '';
      a1.addEventListener('change', function () { row0.w = a1.value.trim(); save(); });
      add(box, a1);
      var a2 = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'يبقى …' });
      a2.value = row0.t || '';
      a2.addEventListener('change', function () { row0.t = a2.value.trim(); save(); });
      add(box, a2);
      if (c.ifthen.length > 1) add(box, el('button', {
        class: 'lh-del', type: 'button', 'aria-label': 'مسح',
        onclick: function () { c.ifthen = c.ifthen.filter(function (q) { return q.id !== row0.id; }); save(); draw(); }
      }, '×'));
      add(it, box);
    });
    add(it, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:9px',
      onclick: function () { c.ifthen.push({ id: uid(), w: '', t: '' }); save(); draw(); }
    }, '+ سطر'));
    add(wrap, it);

    /* ---------- from a distance ---------- */
    var ds = el('section', { class: 'lh-card', id: 'cel-distance' });
    add(ds, el('span', { class: 'lh-eyebrow', text: '\u0645\u0646 \u0645\u0633\u0627\u0641\u0629' }));
    add(ds, el('h3', { class: 'lh-card-title', text: '\u0645\u0646 \u0645\u0633\u0627\u0641\u0629' }));
    add(ds, el('p', { class: 'lh-card-hint', text: '\u0645\u0634 \u0645\u0637\u0644\u0648\u0628 \u062a\u0641\u0647\u0645\u064a \u0643\u0644 \u062d\u0627\u062c\u0629. \u0633\u0645\u0651\u064a \u0627\u0644\u0644\u064a \u062d\u0627\u0633\u0629 \u0628\u064a\u0647\u060c \u0628\u0635\u064a \u0645\u0646 \u0628\u0631\u0647\u060c \u0648\u0627\u062e\u062a\u0627\u0631\u064a \u062d\u0627\u062c\u0629 \u0635\u063a\u064a\u0631\u0629.' }));
    var dfs = el('div', { class: 'lh-sel-chips' });
    var FEELS = ['توتر', 'ضغط', 'غضب', 'تعب', 'خوف', 'إحباط', 'مفيش كلمة'];
    var feelPick = { v: '' };
    FEELS.forEach(function (f) {
      add(dfs, el('button', {
        class: 'lh-sel-chip', type: 'button',
        onclick: function () {
          feelPick.v = f;
          [].forEach.call(dfs.children, function (b2) { b2.className = 'lh-sel-chip'; });
          this.className = 'lh-sel-chip on';
        }
      }, f));
    });
    add(ds, el('p', { class: 'lh-card-hint', style: 'margin-top:9px;font-weight:600', text: 'حاسة إيه؟' }));
    add(ds, dfs);
    var dsee = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'سيلين شايفة إيه؟ جملة واحدة، من غير قصة.' });
    add(ds, dsee);
    var dfirst = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'أول ١٠ دقايق: حاجة واحدة صغيرة.' });
    add(ds, dfirst);
    var sb = el('div', { class: 'lh-sel-scale' });
    var before = { v: 3 }, after = { v: 3 };
    add(sb, el('span', { class: 'lh-sel-scale-l', text: 'قبل' }));
    [0, 1, 2, 3, 4, 5].forEach(function (n) {
      add(sb, el('button', {
        class: 'lh-sel-num-btn' + (n === 3 ? ' on' : ''), type: 'button',
        onclick: function () {
          before.v = n;
          [].forEach.call(this.parentNode.querySelectorAll('.lh-sel-num-btn'), function (x) { x.className = 'lh-sel-num-btn'; });
          this.className = 'lh-sel-num-btn on';
        }
      }, String(n)));
    });
    add(ds, sb);
    add(ds, el('button', {
      class: 'lh-btn', type: 'button', style: 'margin-top:9px',
      onclick: function () {
        if (!dsee.value.trim() && !dfirst.value.trim()) { dsee.focus(); return; }
        celLog().unshift({ date: today(), type: 'distance', feel: feelPick.v, see: dsee.value.trim(), first: dfirst.value.trim(), before: before.v, after: after.v });
        dsee.value = ''; dfirst.value = ''; save(); draw();
      }
    }, 'اتحفظ'));
    var dl = celLog().filter(function (e) { return e.type === 'distance'; }).slice(0, 3);
    if (dl.length) {
      add(ds, el('p', { class: 'lh-card-hint', style: 'margin-top:10px;font-weight:600', text: 'آخر مرة:' }));
      dl.forEach(function (e) {
        add(ds, el('p', { class: 'lh-card-hint', text: shortDate(e.date) + (e.feel ? ' · ' + e.feel : '') + (e.see ? ' · ' + e.see : '') + (e.first ? ' · ' + e.first : '') }));
      });
    }
    add(wrap, ds);

    /* ---------- bounds + desole + presence ---------- */
    var bc = el('section', { class: 'lh-card lh-bounds-card' });
    add(bc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u062d\u062f\u0648\u062f' }));
    add(bc, el('h3', { class: 'lh-card-title', text: '\u062d\u062f\u0648\u062f\u064a \u0648 désolé' }));
    add(bc, el('p', { class: 'lh-card-hint', text: '\u0627\u0639\u062a\u0630\u0627\u0631 \u0642\u0644\u064a\u0644 \u0648\u0645\u0642\u0635\u0648\u062f. désolé \u0644\u0645\u0627 \u0627\u0644\u0645\u0648\u0642\u0641 \u064a\u0633\u062a\u0627\u0647\u0644. \u0645\u0641\u064a\u0634 \u062c\u0644\u062f \u0630\u0627\u062a.' }));
    var dcnt = el('div', { class: 'lh-desole' });
    add(dcnt, el('span', { class: 'lh-desole-n', text: 'désolé \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629: ' + celDesoleToday() }));
    add(dcnt, el('button', {
      class: 'lh-desole-btn', type: 'button',
      onclick: function () { celLog().unshift({ date: today(), type: 'desole' }); save(); draw(); }
    }, '+1'));
    add(bc, dcnt);
    [['no', '\u0645\u0634 \u0647\u0639\u062a\u0630\u0631 \u0639\u0644\u0649:'],
     ['near', '\u0628\u0642\u0631\u0651\u0628 \u0641\u064a:'],
     ['away', '\u0628\u062e\u062a\u0641\u064a \u0641\u064a:']].forEach(function (grp) {
      add(bc, el('p', { class: 'lh-card-hint', style: 'margin-top:10px;font-weight:600', text: grp[1] }));
      c.bounds[grp[0]].forEach(function (row1) {
        var line = el('div', { class: 'lh-sel-line' });
        add(line, el('span', { class: 'lh-sel-line-t', text: row1.t }));
        add(line, el('button', {
          class: 'lh-del', type: 'button', 'aria-label': 'مسح',
          onclick: function () {
            c.bounds[grp[0]] = c.bounds[grp[0]].filter(function (q) { return q.id !== row1.id; });
            save(); draw();
          }
        }, '×'));
        add(bc, line);
      });
      var inp1 = el('input', { type: 'text', class: 'lh-sel-add', placeholder: 'زوّدي سطر…' });
      add(bc, inp1);
      add(bc, el('button', {
        class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
        onclick: function () {
          var v = inp1.value.trim();
          if (!v) { inp1.focus(); return; }
          c.bounds[grp[0]].push({ id: uid(), t: v });
          inp1.value = ''; save(); draw();
        }
      }, '+ \u0636\u064a\u0641\u064a'));
    });
    add(bc, el('p', { class: 'lh-card-hint', style: 'margin-top:12px;font-weight:600', text: '\u062d\u0636\u0648\u0631\u064a' }));
    add(bc, el('p', { class: 'lh-card-hint', text: '\u0623\u0642\u0631\u0628 \u0644\u0645\u0627 \u0623\u062d\u0628\u060c \u0648\u0623\u0628\u0639\u062f \u0645\u0646 \u063a\u064a\u0631 \u0645\u0627 \u0623\u0634\u0631\u062d.' }));
    add(wrap, bc);

    /* ---------- my value ---------- */
    var vc = el('section', { class: 'lh-card' });
    add(vc, el('span', { class: 'lh-eyebrow', text: '\u0627\u0644\u0642\u064a\u0645\u0629' }));
    add(vc, el('h3', { class: 'lh-card-title', text: '\u0642\u064a\u0645\u062a\u064a' }));
    add(vc, el('p', { class: 'lh-card-hint', text: '\u0645\u0641\u064a\u0634 \u062a\u0646\u0627\u0632\u0644 \u0639\u0646 \u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0634\u062e\u0635\u064a\u0629.' }));
    add(vc, el('p', { class: 'lh-card-hint', style: 'margin-top:9px;font-weight:600', text: '\u0645\u0634 \u0647\u062a\u0646\u0627\u0632\u0644 \u0639\u0646:' }));
    for (var vi = 0; vi < 3; vi++) {
      (function (vi) {
        var vi0 = el('input', { type: 'text', class: 'lh-sel-add', placeholder: '\u0633\u0637\u0631 ' + (vi + 1) });
        vi0.value = c.value.wont[vi] || '';
        vi0.addEventListener('change', function () { c.value.wont[vi] = vi0.value.trim(); save(); });
        add(vc, vi0);
      })(vi);
    }
    add(vc, el('p', { class: 'lh-card-hint', style: 'margin-top:10px;font-weight:600', text: '\u0644\u0645\u0627 \u062d\u062f \u064a\u0637\u0644\u0628 \u062d\u0627\u062c\u0629 \u0628\u062a\u0627\u062e\u062f \u0645\u0646 \u0642\u064a\u0645\u062a\u064a\u060c \u0623\u0642\u0648\u0644:' }));
    var sayIn = el('input', { type: 'text', class: 'lh-sel-add', placeholder: '\u0627\u0644\u062c\u0645\u0644\u0629 \u0627\u0644\u0644\u064a \u0628\u062a\u0642\u0648\u0644\u064a\u0647\u0627' });
    sayIn.value = c.value.say || '';
    sayIn.addEventListener('change', function () { c.value.say = sayIn.value.trim(); save(); });
    add(vc, sayIn);
    var vshow = { on: false };
    add(vc, el('button', {
      class: 'lh-btn', type: 'button', style: 'margin-top:9px',
      onclick: function () { vshow.on = !vshow.on; draw(); }
    }, '\u0642\u0631\u0627\u0631: \u062f\u0647 \u0628\u064a\u0627\u062e\u062f \u0645\u0646 \u0642\u064a\u0645\u062a\u064a\u061f'));
    if (vshow.on) {
      add(vc, el('p', { class: 'lh-sel-verdict', text: c.value.say ? ('\u0623\u064a\u0648\u0629\u061f \u064a\u0628\u0642\u0649 \u062a\u0642\u0648\u0644\u064a: ' + c.value.say) : '\u0644\u0633\u0647 \u0645\u0627\u0643\u062a\u0628\u062a\u064a\u0634 \u0627\u0644\u062c\u0645\u0644\u0629. \u0627\u0643\u062a\u0628\u064a\u0647\u0627 \u0641\u0648\u0642 \u0648\u0647\u062a\u0637\u0644\u0639 \u0647\u0646\u0627.' }));
    }
    add(wrap, vc);

    /* ---------- look ---------- */
    var mc = el('section', { class: 'lh-card' });
    add(mc, el('span', { class: 'lh-eyebrow', text: 'الشكل' }));
    add(mc, el('h3', { class: 'lh-card-title', text: 'لوكها' }));
    add(mc, el('p', { class: 'lh-card-hint', text: 'أسود، ذهبي، كريمي، ليوبارد. اللوك تذكير، مش شرط. حطي لينك صورة لو حبيتي.' }));
    var mg = el('div', { class: 'lh-sel-moods' });
    CEL_MOODS.forEach(function (m) {
      var rec = c.mood.filter(function (q) { return q.id === m.id; })[0] || { id: m.id, url: '' };
      var box = el('div', { class: 'lh-sel-mood' });
      var sw = el('div', { class: 'lh-sel-swatch' + (m.id === 'c-leopard' ? ' leo' : '') });
      sw.setAttribute('style', 'background:' + m.bg + ';color:' + m.fg);
      add(sw, el('span', { text: m.label }));
      add(box, sw);
      if (rec.url) add(box, el('img', { class: 'lh-sel-img', src: rec.url, alt: m.label }));
      var ui = el('input', { type: 'url', class: 'lh-sel-url', placeholder: 'لينك صورة…', value: rec.url || '' });
      ui.addEventListener('change', function () {
        rec.url = ui.value.trim();
        c.mood = c.mood.filter(function (q) { return q.id !== m.id; });
        c.mood.push(rec); save(); draw();
      });
      add(box, ui);
      add(mg, box);
    });
    add(mc, mg);
    add(wrap, mc);

    add(wrap, celWorldCard());

    /* ---------- last win ---------- */
    var wins = celSessions().slice(0, 3);
    var lw = el('section', { class: 'lh-card' });
    add(lw, el('span', { class: 'lh-eyebrow', text: 'الدليل' }));
    add(lw, el('h3', { class: 'lh-card-title', text: 'آخر مرة نجحت' }));
    if (!wins.length) add(lw, el('p', { class: 'lh-card-hint', text: 'لسه مفيش جلسات مسجّلة. أول ٢٠ دقيقة هتبقى أول سطر هنا.' }));
    wins.forEach(function (w) {
      add(lw, el('p', { class: 'lh-card-hint', text: shortDate(w.date) + ' · ' + w.minutes + ' دقيقة' + (w.tag ? ' · ' + w.tag : '') + (w.decision ? ' · قررتي: ' + w.decision : '') }));
    });
    add(wrap, lw);

    /* ---------- selina in a year ---------- */
    var fc = el('section', { class: 'lh-card lh-future-card' });
    add(fc, el('span', { class: 'lh-eyebrow', text: 'بعد سنة' }));
    add(fc, el('h3', { class: 'lh-card-title', text: 'سيلين بعد سنة' }));
    add(fc, el('p', { class: 'lh-card-hint', text: 'اكتبيها مرة واحدة. بتتقرا مرة في الأسبوع.' }));
    var fta = el('textarea', { class: 'lh-sel-note', rows: '4', placeholder: 'سيلين بعد سنة بتكون فين؟ وبتعمل إيه في يومها؟' });
    fta.value = c.future || '';
    fta.addEventListener('change', function () { c.future = fta.value.trim(); save(); });
    add(fc, fta);
    var reads = num(c.futureReads);
    add(fc, el('p', { class: 'lh-card-hint', style: 'margin-top:8px', text: 'قرأتها ' + reads + ' مرات' + (c.futureLast ? ' · آخر مرة ' + shortDate(c.futureLast) : '') }));
    add(fc, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:7px',
      onclick: function () { c.futureReads = num(c.futureReads) + 1; c.futureLast = today(); save(); draw(); }
    }, 'قرأتها'));
    add(wrap, fc);

    return wrap;
  }

  function fmtClock(ms) {
    var s0 = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s0 / 60), s = s0 % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* ============================ shell ============================ */
  var NAV = [{ key: 'home', name: 'الرئيسية' }]
    .concat(AREAS.map(function (a) { return { key: a.key, name: a.name }; }))
    .concat([{ key: 'german', name: 'A1 ألماني' }, { key: 'selina', name: 'سيلين' }, { key: 'habits', name: 'عادات' }, { key: 'sleep', name: 'نوم' }, { key: 'goalgrid', name: 'شبكة الهدف' }, { key: 'log', name: 'السجل' }, { key: 'wish', name: 'أمنيات' }, { key: 'theme', name: 'تخصيص' }]);

  var root = document.getElementById('root');
  var contentEl = null, navEl = null, statusEl = null;
  var route = 'home';

  (function () {
    var at = -1;
    NAV.forEach(function (n, k) { if (n.key === 'selina') at = k; });
    if (at > 3) { var it = NAV.splice(at, 1)[0]; NAV.splice(3, 0, it); }
  })();

  function routeFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (!h) return 'home';
    if (h === 'home' || h === 'log' || h === 'wish' || h === 'angel' || h === 'sub' || h === 'supra' || h === 'theme' || h === 'period' || h === 'moon' || h === 'med' || h === 'habits' || h === 'sleep' || h === 'goalgrid' || h === 'german' || h === 'selina') return h;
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
    else if (route === 'angel') view = viewAngels();
    else if (route === 'sub') view = viewSub();
    else if (route === 'supra') view = viewSupra();
    else if (route === 'period') view = viewPeriod();
    else if (route === 'moon') view = viewMoon();
    else if (route === 'med') view = viewMed();
    else if (route === 'habits') view = viewHabits();
    else if (route === 'sleep') view = viewSleep();
    else if (route === 'goalgrid') view = viewGoalGrid();
    else if (route === 'german') view = viewGerman();
    else if (route === 'selina') view = viewSelina();
    else if (route === 'theme') view = viewTheme();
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
  /* move old generic yoga/مط entries into the yoga log */
  try {
    S.yoga = S.yoga || [];
    var keepW = [];
    S.workouts.forEach(function (w) {
      if (w.type === 'يوجا' || w.type === 'تمدد') {
        S.yoga.push({ id: w.id || uid(), date: w.date, style: w.type === 'تمدد' ? 'تنفس وتأمل' : 'هاثا', mins: num(w.mins) || 20, note: w.note || '' });
      } else { keepW.push(w); }
    });
    S.workouts = keepW;
  } catch (e) { }
  try {
    if (S.med) {
      S.med.conditions = S.med.conditions || [];
      var hIdx = -1;
      S.med.conditions.forEach(function (c, i) { if (/حركة|hypermob|HSD|hEDS/i.test(c.name || '')) hIdx = i; });
      if (hIdx < 0) {
        S.med.conditions.push({ id: uid(), name: 'فرط حركة المفاصل (HSD / hEDS)', since: '', note: 'تشخيص مؤكد' });
      } else {
        S.med.conditions[hIdx].name = 'فرط حركة المفاصل (HSD / hEDS)';
        S.med.conditions[hIdx].note = 'تشخيص مؤكد';
      }
    }
  } catch (e) { }
  try { germanSeed(); } catch (e) { }
  try { applyLook(); } catch (e) { }
  save();
  draw();
  if ('serviceWorker' in navigator) {
    try { navigator.serviceWorker.register('sw.js'); } catch (e) { }
  }
})();
