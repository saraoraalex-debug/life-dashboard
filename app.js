/* ==================== Gemini (ردود الشخصيات) ====================
   حطي المفتاح بتاع Google AI Studio هنا بين علامتي التنصيص، وبس.
   سيبيه فاضي وهيشتغل بالردود الجاهزة. */
var GEMINI_KEY = '';
var APP_VERSION = 'v52';
var GEMINI_MODEL = 'gemini-helium';
var GEMINI_MODELS = ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-neon'];
/* =============================================================== */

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

  function pickImg(rec, key, label, big) {
    var wrap = el('div', { class: 'lh-pick' + (big ? ' big' : '') });
    var lab = el('label', { class: 'lh-pick-btn' });
    var inp = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      compressPhoto(f, function (data) {
        if (!data) { alert('مش عرفت أقرا الصورة دي. جربي صورة تانية.'); return; }
        if (data.length > photoRoom()) { alert('مساحة المتصفح قربت تخلص. امسحي صورة قديمة الأول.'); return; }
        rec[key] = data; save(); draw();
      });
    });
    add(lab, el('span', { class: 'lh-pick-ic', text: '+' }));
    add(lab, el('span', { text: rec[key] ? 'غيّري الصورة' : (label || 'صورة') }));
    add(lab, inp);
    add(wrap, lab);
    if (rec[key]) add(wrap, el('button', {
      class: 'lh-pick-del', type: 'button',
      onclick: function () { delete rec[key]; save(); draw(); }
    }, 'امسحيها'));
    var det = el('details', { class: 'lh-pick-link' });
    add(det, el('summary', { text: 'أو لينك' }));
    var li = el('input', { type: 'text', class: 'lh-sel-url', placeholder: 'اللينك' });
    li.value = (rec[key] && rec[key].slice(0, 5) !== 'data:') ? rec[key] : '';
    li.addEventListener('change', function () { rec[key] = li.value.trim(); save(); draw(); });
    add(det, li);
    add(wrap, det);
    return wrap;
  }
  function pickAvatar(rec, key) {
    var lab = el('label', { class: 'lh-avpick' });
    if (rec[key]) add(lab, el('img', { src: rec[key], alt: '' }));
    else add(lab, el('span', { class: 'lh-avpick-ph', text: '+' }));
    var inp = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      compressPhoto(f, function (data) {
        if (!data) { alert('مش عرفت أقرا الصورة دي.'); return; }
        if (data.length > photoRoom()) { alert('مساحة المتصفح قربت تخلص. امسحي صورة قديمة الأول.'); return; }
        rec[key] = data; save(); draw();
      });
    });
    add(lab, inp);
    return lab;
  }

  function celAvatar(rec, cls) {
    var box = el('div', { class: 'lh-cel-av ' + (cls || '') });
    if (rec.img) add(box, el('img', { src: rec.img, alt: '' }));
    else add(box, el('span', { class: 'lh-cel-avph', text: '\u2726' }));
    return box;
  }
  function celAvatarTools(rec) {
    var row = el('div', { class: 'lh-cel-avtools' });
    var lab = el('label', { class: 'lh-photo-btn' }, rec.img ? '\u063a\u064a\u0651\u0631\u064a \u0627\u0644\u0635\u0648\u0631\u0629' : '+ \u0635\u0648\u0631\u0629');
    var inp = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
    inp.addEventListener('change', function () {
      var f = inp.files && inp.files[0];
      if (!f) return;
      compressPhoto(f, function (data) {
        if (!data) { alert('\u0645\u0634 \u0639\u0631\u0641\u062a \u0623\u0642\u0631\u0627 \u0627\u0644\u0635\u0648\u0631\u0629 \u062f\u064a.'); return; }
        if (data.length > photoRoom()) { alert('\u0645\u0633\u0627\u062d\u0629 \u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0642\u0631\u0628\u062a \u062a\u062e\u0644\u0635. \u0627\u0645\u0633\u062d\u064a \u0635\u0648\u0631\u0629 \u0642\u062f\u064a\u0645\u0629 \u0627\u0644\u0623\u0648\u0644.'); return; }
        rec.img = data; save(); draw();
      });
    });
    add(lab, inp);
    add(row, lab);
    if (rec.img) add(row, el('button', {
      class: 'lh-photo-btn', type: 'button',
      onclick: function () { delete rec.img; save(); draw(); }
    }, '\u0627\u0645\u0633\u062d\u064a\u0647\u0627'));
    return row;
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
    if (!Array.isArray(w.phone.notes)) w.phone.notes = [
      { id: 'n1', n: '\u0642\u0628\u0644 \u0645\u0627 \u0623\u0631\u062f', t: '\u0644\u0648 \u0627\u0644\u0631\u0633\u0627\u0644\u0629 \u0632\u0639\u0651\u0644\u062a\u0646\u064a\u060c \u0645\u0634 \u0628\u0631\u062f \u0641\u064a \u0646\u0641\u0633 \u0627\u0644\u062f\u0642\u064a\u0642\u0629. \u0628\u0642\u0631\u0627\u0647\u0627 \u062a\u0627\u0646\u064a \u0628\u0639\u062f \u0631\u0628\u0639 \u0633\u0627\u0639\u0629.', d: '2026-12-27' },
      { id: 'n2', n: '\u062d\u0627\u062c\u0627\u062a \u0627\u0644\u0643\u0633\u0646\u062f\u0631', t: '\u0661\u0660: \u0627\u0644\u062a\u0642\u0631\u064a\u0631. \u0662: \u0627\u0644\u0627\u062c\u062a\u0645\u0627\u0639. \u0663: \u0645\u0641\u064a\u0634 \u0623\u0633\u0626\u0644\u0629 \u0632\u064a\u0627\u062f\u0629.', d: '2026-12-28' },
      { id: 'n3', n: '\u0641\u0643\u0631\u0629 \u0627\u0644\u0641\u0635\u0644', t: '\u062a\u0628\u062f\u0623 \u0628\u0627\u0644\u0647\u062f\u0648\u0621\u060c \u0648\u062a\u0646\u062a\u0647\u064a \u0628\u0627\u0644\u0628\u0627\u0628 \u0627\u0644\u0644\u064a \u0628\u064a\u062a\u0642\u0641\u0644. \u0645\u0641\u064a\u0634 \u0634\u0631\u062d \u0641\u064a \u0627\u0644\u0646\u0635.', d: '2026-12-29' }
    ];
    if (!Array.isArray(w.phone.agenda)) w.phone.agenda = [
      { id: 'g1', tm: '09:30', t: '\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0639 \u0645\u0643\u062a\u0628 \u0627\u0644\u0646\u0627\u0634\u0631' },
      { id: 'g2', tm: '13:00', t: '\u0627\u062c\u062a\u0645\u0627\u0639 \u0627\u0644\u062a\u0642\u0631\u064a\u0631' },
      { id: 'g3', tm: '16:00', t: '\u0633\u062a\u0648\u062f\u064a\u0648 \u0667' },
      { id: 'g4', tm: '20:00', t: '\u0645\u0643\u0627\u0644\u0645\u0629 \u0645\u0627\u0645\u0627' }
    ];
    if (!Array.isArray(w.phone.songs)) w.phone.songs = [
      { id: 's1', t: '\u0644\u064a\u0644\u0629 \u0647\u0627\u062f\u064a\u0629', a: '\u0628\u062f\u0648\u0646 \u0643\u0644\u0627\u0645' },
      { id: 's2', t: '\u062e\u0637\u0648\u0629 \u0648\u0631\u0627 \u062e\u0637\u0648\u0629', a: '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0634\u063a\u0644' },
      { id: 's3', t: '\u0622\u062e\u0631 \u0627\u0644\u0635\u064a\u0641', a: '\u0642\u0627\u0626\u0645\u0629 \u0627\u0644\u0631\u062c\u0648\u0639' }
    ];
    if (!w.phone.mail2) {
      w.phone.mail2 = 1;
      var extra = [
        { id: 'e3', from: '\u0627\u0644\u0643\u0633\u0646\u062f\u0631 \u0643\u0648\u0631\u064a\u0628\u0627', subj: '\u0627\u0644\u062a\u0642\u0631\u064a\u0631 \u2014 \u0646\u0633\u062e\u0629 \u0623\u062e\u064a\u0631\u0629', body: '\u0627\u0644\u0646\u0633\u062e\u0629 \u0627\u0644\u0644\u064a \u0628\u0639\u062a\u0647\u0627 \u0645\u062d\u062a\u0627\u062c\u0629 \u0631\u0642\u0645 \u0645\u0646 \u0627\u0644\u0645\u062d\u0627\u0633\u0628\u0629 \u0642\u0628\u0644 \u0627\u0644\u0627\u062c\u062a\u0645\u0627\u0639. \u0648\u0628\u0644\u0627\u0634 \u0623\u0633\u0644\u0648\u0628.', date: '2026-12-29', unread: 1 },
        { id: 'e4', from: '\u0644\u064a\u062f\u064a\u0627', subj: '\u0627\u0644\u062e\u0645\u064a\u0633', body: '\u0627\u0644\u062e\u0645\u064a\u0633 \u0628\u0627\u0644\u0644\u064a\u0644 \u0639\u0646\u062f\u064a. \u0647\u0627\u062a\u064a \u0628\u0627\u0644\u0623\u0633\u0648\u062f \u0648\u0627\u0644\u0630\u0647\u0628\u064a \u0648\u0645\u062a\u0642\u0644\u0642\u064a\u0634.', date: '2026-12-29', unread: 1 },
        { id: 'e5', from: '\u0633\u062a\u0648\u062f\u064a\u0648 \u0667', subj: '\u0645\u0648\u0627\u0639\u064a\u062f \u0627\u0644\u062a\u0635\u0648\u064a\u0631', body: '\u0627\u0644\u062e\u0645\u064a\u0633 \u0664 \u0627\u0644\u0639\u0635\u0631 \u0645\u062a\u0627\u062d\u060c \u0648\u0627\u0644\u062c\u0645\u0639\u0629 \u0627\u0644\u0635\u0628\u062d \u0643\u0645\u0627\u0646. \u0642\u0648\u0644\u064a\u0646\u0627 \u0623\u0646\u0647\u064a \u0648\u0627\u062d\u062f.', date: '2026-12-28', unread: 0 },
        { id: 'e6', from: '\u0645\u062c\u0644\u0629 \u0623\u0648\u0631\u0627\u0642', subj: '\u0633\u0624\u0627\u0644\u064a\u0646 \u0642\u0628\u0644 \u0627\u0644\u0646\u0634\u0631', body: '\u0627\u0644\u0645\u0642\u0627\u0644 \u0645\u0627\u0634\u064a \u0644\u0644\u0646\u0634\u0631. \u0645\u062d\u062a\u0627\u062c\u064a\u0646 \u062a\u0623\u0643\u064a\u062f \u0627\u0633\u0645 \u0627\u0644\u0645\u062f\u0631\u0633\u0629 \u0648\u0633\u0646\u0629 \u0627\u0644\u062a\u062e\u0631\u062c.', date: '2026-12-27', unread: 0 },
        { id: 'e7', from: '\u0645\u062a\u062c\u0631 \u0627\u0644\u062e\u064a\u0648\u0637', subj: '\u0637\u0644\u0628\u0643 \u0648\u0635\u0644', body: '\u0627\u0644\u0637\u0644\u0628 \u062c\u0627\u0647\u0632 \u0644\u0644\u0627\u0633\u062a\u0644\u0627\u0645 \u0645\u0646 \u0627\u0644\u0641\u0631\u0639 \u0627\u0644\u062e\u0645\u064a\u0633.', date: '2026-12-26', unread: 0 }
      ];
      extra.forEach(function (e0) { if (!phBy(w.phone.mails, e0.id)) w.phone.mails.push(e0); });
    }
    if (!('pass' in w.phone)) w.phone.pass = '2009';
    if (!Array.isArray(w.phone.gweb)) w.phone.gweb = PH_GWEB;
    if (w.phone.msg2 !== 2) {
      var oldIds = {
        ch1: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7', 'm8'],
        ch2: ['m9', 'm10', 'm11', 'm12', 'm13', 'm14', 'm15'],
        ch_rain: ['m18', 'm19', 'm20', 'm21', 'm22'],
        ch_elija: ['m23', 'm24', 'm25', 'm26', 'm27', 'm28'],
        ch_mom: ['m29', 'm30', 'm31', 'm32', 'm33', 'm34'],
        ch3: ['m16', 'm17']
      };
      Object.keys(PH_EN).forEach(function (k) {
        var ch0 = phBy(w.phone.chats, k);
        if (!ch0 || !oldIds[k]) return;
        var untouched = ch0.msgs.length && ch0.msgs.every(function (m) { return oldIds[k].indexOf(m.id) >= 0; });
        if (untouched) ch0.msgs = PH_EN[k];
      });
      w.phone.msg2 = 2;
    }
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

  /* ==================== تليفون سيلين: شغّال جوه الشاشة ==================== */
  var PH = { unlocked: false, stack: [], playing: '', touchY: 0, lockEdit: false, entry: '', wrong: 0, typing: '', keyMsg: '', keyErr: '' };

  var PH_WALL = { lock: 'data:image/jpeg;base64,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', home: 'data:image/jpeg;base64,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' };

  var PH_APPS = [
    { k: 'msgs', n: 'الرسائل', g: 'ر' },
    { k: 'mail', n: 'البريد', g: 'ب' },
    { k: 'igapp', n: 'إنستجرام', g: '' },
    { k: 'google', n: 'جوجل', g: '' },
    { k: 'camera', n: 'الكاميرا', g: 'ك' },
    { k: 'gallery', n: 'المعرض', g: 'ع' },
    { k: 'notes', n: 'الملاحظات', g: 'ن' },
    { k: 'cal', n: 'التقويم', g: 'ت' },
    { k: 'music', n: 'الموسيقى', g: 'م' },
    { k: 'settings', n: 'الإعدادات', g: '⚙' }
  ];

  function svgG() {
    var ns = 'http://www.w3.org/2000/svg';
    var sv = document.createElementNS(ns, 'svg');
    sv.setAttribute('viewBox', '0 0 48 48');
    sv.setAttribute('class', 'lh-gsvg');
    var parts = [
      ['#EA4335', 'M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z'],
      ['#4285F4', 'M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z'],
      ['#FBBC05', 'M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z'],
      ['#34A853', 'M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z']
    ];
    parts.forEach(function (p) {
      var pa = document.createElementNS(ns, 'path');
      pa.setAttribute('fill', p[0]);
      pa.setAttribute('d', p[1]);
      sv.appendChild(pa);
    });
    return sv;
  }
  function svgApp(kind) {
    var ns = 'http://www.w3.org/2000/svg';
    var sv = document.createElementNS(ns, 'svg');
    sv.setAttribute('viewBox', '0 0 24 24');
    sv.setAttribute('class', 'lh-appsvg');
    function pth(d) {
      var e = document.createElementNS(ns, 'path');
      e.setAttribute('d', d);
      e.setAttribute('fill', 'none');
      e.setAttribute('stroke', 'currentColor');
      e.setAttribute('stroke-width', '1.7');
      e.setAttribute('stroke-linecap', 'round');
      e.setAttribute('stroke-linejoin', 'round');
      sv.appendChild(e);
    }
    function circ(cx, cy, r) {
      var e = document.createElementNS(ns, 'circle');
      e.setAttribute('cx', cx); e.setAttribute('cy', cy); e.setAttribute('r', r);
      e.setAttribute('fill', 'none');
      e.setAttribute('stroke', 'currentColor');
      e.setAttribute('stroke-width', '1.7');
      sv.appendChild(e);
    }
    if (kind === 'msgs') {
      pth('M4 7a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3H10l-4.6 4v-4A3 3 0 0 1 4 12z');
      pth('M8.5 8.6h7 M8.5 11.4h4.5');
    } else if (kind === 'mail') {
      pth('M3 7.5h18v9.2a1.8 1.8 0 0 1-1.8 1.8H4.8A1.8 1.8 0 0 1 3 16.7z');
      pth('M3.4 8 12 13.4 20.6 8');
    } else if (kind === 'camera') {
      pth('M3.2 9.2h3.3L8 6.6h8l1.5 2.6h3.3v8.6a1.6 1.6 0 0 1-1.6 1.6H4.8a1.6 1.6 0 0 1-1.6-1.6z');
      circ(12, 13.4, 3.2);
    } else if (kind === 'gallery') {
      pth('M3.6 5.4h16.8v13.2H3.6z');
      pth('M4.2 16.4 9 11.4l3.8 4.3 2.4-2.4 4.4 4.6');
      circ(8.6, 9.2, 1.3);
    } else if (kind === 'notes') {
      pth('M6.2 3.6h8.4l3.6 3.6v13.2H6.2z');
      pth('M14.4 3.8v3.6h3.6');
      pth('M9 12.4h6 M9 15.6h6 M9 9.2h2.6');
    } else if (kind === 'cal') {
      pth('M3.8 6.6h16.4v13H3.8z');
      pth('M3.8 10.4h16.4 M8.2 4.4v3.2 M15.8 4.4v3.2');
      var tx = document.createElementNS(ns, 'text');
      tx.setAttribute('x', '12'); tx.setAttribute('y', '17.2');
      tx.setAttribute('text-anchor', 'middle');
      tx.setAttribute('font-size', '6.2');
      tx.setAttribute('font-family', 'Rubik, sans-serif');
      tx.setAttribute('fill', 'currentColor');
      tx.textContent = '29';
      sv.appendChild(tx);
    }
    return sv;
  }

  function phIcon(a) {
    var cls = 'lh-ph-ico' + (a.k === 'google' ? ' g' : (a.k === 'igapp' ? ' ig' : ''));
    var ico = el('span', { class: cls });
    if (a.k === 'google') add(ico, svgG());
    else if (a.k === 'igapp') add(ico, el('span', { class: 'lh-ig-glyph' }));
    else if (a.k === 'music') add(ico, el('span', { class: 'lh-ph-glyph', text: '\u266b' }));
    else if (a.k === 'settings') add(ico, el('span', { class: 'lh-ph-glyph', text: '\u2699' }));
    else add(ico, svgApp(a.k));
    return ico;
  }

  function phDate(d) {
    var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return d || '';
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    return Number(m[3]) + ' ' + months[Number(m[2]) - 1];
  }

  function phNow() {
    var d = new Date(), h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function phNav(app, id, iid, edit) {
    PH.stack.push({ app: app, id: id || '', iid: iid || '', edit: !!edit });
    draw();
  }
  function phPop() { PH.stack.pop(); draw(); }
  function phTop() { return PH.stack[PH.stack.length - 1]; }
  function phBy(arr, id) {
    for (var i = 0; i < (arr || []).length; i++) if (arr[i].id === id) return arr[i];
    return null;
  }

  function phHead(title, opts) {
    opts = opts || {};
    var h = el('div', { class: 'lh-ph-head' });
    add(h, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': 'رجوع', onclick: opts.onback || phPop }, '\u2192'));
    add(h, el('span', { class: 'lh-ph-htitle', text: title }));
    if (opts.onedit) add(h, el('button', { class: 'lh-ph-hbtn' + (opts.edit ? ' on' : ''), type: 'button', 'aria-label': 'تعديل', onclick: opts.onedit }, opts.edit ? '\u2713' : '\u270e'));
    else add(h, el('span', { class: 'lh-ph-hbtn', style: 'visibility:hidden' }, '\u270e'));
    return h;
  }
  function phNote(t) { return el('p', { class: 'lh-ph-note', text: t }); }

  function phLock(w) {
    var pass = w.phone.pass || '';
    var lk = el('div', { class: 'lh-ph-lock' });
    add(lk, el('p', { class: 'lh-ph-clock', text: phNow() }));
    add(lk, el('p', { class: 'lh-ph-date', text: longDate(today()) }));
    if (PH.lockEdit) {
      var inp = el('input', { type: 'text', class: 'lh-ph-lockin' });
      inp.value = w.phone.lock || '';
      inp.addEventListener('change', function () { w.phone.lock = inp.value.trim(); PH.lockEdit = false; save(); draw(); });
      add(lk, inp);
    } else {
      add(lk, el('p', { class: 'lh-ph-lockline', text: w.phone.lock || '' }));
    }
    add(lk, el('button', {
      class: 'lh-ph-lockedit', type: 'button',
      onclick: function (e) { if (e) e.stopPropagation(); PH.lockEdit = !PH.lockEdit; draw(); }
    }, PH.lockEdit ? '✓' : '✎'));
    if (!pass) {
      add(lk, el('p', { class: 'lh-ph-swipe', text: 'اسحبي لفوق أو دوسي' }));
      return lk;
    }
    var dots = el('div', { class: 'lh-ph-dots' });
    for (var i = 0; i < pass.length; i++) add(dots, el('span', { class: 'lh-ph-dotw' + (i < PH.entry.length ? ' on' : '') }));
    add(lk, dots);
    if (PH.wrong) add(lk, el('p', { class: 'lh-ph-wrong', text: 'الكود مش مظبوط' }));
    var pad = el('div', { class: 'lh-ph-pad' });
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].forEach(function (k) {
      if (k === '') { add(pad, el('span')); return; }
      add(pad, el('button', {
        class: 'lh-ph-key', type: 'button',
        onclick: function (e) {
          if (e) e.stopPropagation();
          if (k === '⌫') { PH.entry = PH.entry.slice(0, -1); PH.wrong = 0; draw(); return; }
          if (PH.entry.length >= pass.length) return;
          PH.entry += k;
          if (PH.entry.length === pass.length) {
            if (PH.entry === pass) { PH.unlocked = true; PH.entry = ''; PH.wrong = 0; PH.stack = []; }
            else { PH.wrong = 1; PH.entry = ''; }
          }
          draw();
        }
      }, k));
    });
    add(lk, pad);
    add(lk, el('button', {
      class: 'lh-ph-forgot', type: 'button',
      onclick: function (e) {
        if (e) e.stopPropagation();
        w.phone.pass = ''; PH.entry = ''; PH.wrong = 0; PH.unlocked = true;
        save(); draw();
      }
    }, 'نسيتيه؟ افتحي من غير كود'));
    return lk;
  }

  function phHome(w) {
    var hm = el('div', { class: 'lh-ph-home' });
    var grid = el('div', { class: 'lh-ph-grid' });
    PH_APPS.forEach(function (a) {
      var t = el('button', { class: 'lh-ph-tile', type: 'button', onclick: function () { phNav(a.k); } });
      var ico = phIcon(a);
      if (a.k === 'mail') {
        var un = phInboxUnread(w);
        if (un) add(ico, el('span', { class: 'lh-ph-badge', text: un > 99 ? '99+' : String(un) }));
      }
      add(t, ico);
      add(t, el('span', { class: 'lh-ph-lbl', text: a.n }));
      add(grid, t);
    });
    add(hm, grid);
    var songs = w.phone.songs || [];
    var cur = phBy(songs, PH.playing) || songs[0];
    var strip = el('button', { class: 'lh-ph-strip', type: 'button', onclick: function () { phNav('music'); } });
    add(strip, el('span', { class: 'lh-ph-stripico', text: PH.playing ? '\u275a\u275a' : '\u25b6' }));
    var sm = el('span', { class: 'lh-ph-stripmid' });
    add(sm, el('span', { class: 'lh-ph-stript', text: cur ? cur.t : '\u0645\u0641\u064a\u0634 \u062d\u0627\u062c\u0629 \u0628\u062a\u062a\u0634\u063a\u0644' }));
    add(sm, el('span', { class: 'lh-ph-strips', text: cur ? (cur.a || '') : '' }));
    add(strip, sm);
    add(hm, strip);
    add(hm, el('button', {
      class: 'lh-ph-lockbtn', type: 'button',
      onclick: function () { PH.unlocked = false; PH.stack = []; PH.lockEdit = false; PH.entry = ''; PH.wrong = 0; draw(); }
    }, '\u0627\u0642\u0641\u0644\u064a \u0627\u0644\u0634\u0627\u0634\u0629'));
    return hm;
  }

  /* ---------- الرسائل ---------- */
  function phMsgs(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead('\u0627\u0644\u0631\u0633\u0627\u0626\u0644', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    w.phone.chats.forEach(function (ch) {
      if (top.edit) {
        var ed = el('div', { class: 'lh-ph-edrow' });
        add(ed, celAvatar(ch, 'sm'));
        var mid = el('div', { class: 'lh-ph-rowmid' });
        add(mid, celField(ch.who, '\u0627\u0644\u0627\u0633\u0645', function (v) { ch.who = v; }, 'lh-ph-ein'));
        add(mid, celAvatarTools(ch));
        add(ed, mid);
        add(ed, celX(function () {
          w.phone.chats = w.phone.chats.filter(function (q) { return q.id !== ch.id; });
          save(); draw();
        }));
        add(body, ed);
      } else {
        var last = ch.msgs.length ? ch.msgs[ch.msgs.length - 1] : null;
        var row = el('button', { class: 'lh-ph-row', type: 'button', onclick: function () { phNav('msgs', ch.id); } });
        add(row, celAvatar(ch, 'sm'));
        var md = el('div', { class: 'lh-ph-rowmid' });
        add(md, el('span', { class: 'lh-ph-rowt', text: ch.who || '\u0628\u062f\u0648\u0646 \u0627\u0633\u0645' }));
        add(md, el('span', { class: 'lh-ph-rows', text: last ? last.t : '\u0645\u0641\u064a\u0634 \u0631\u0633\u0627\u0626\u0644' }));
        add(row, md);
        add(row, el('span', { class: 'lh-ph-rowtm', text: last ? (last.tm || '') : '' }));
        add(body, row);
      }
    });
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () { w.phone.chats.push({ id: uid(), who: '', msgs: [], img: '' }); save(); draw(); }
    }, '+ \u0645\u062d\u0627\u062f\u062b\u0629'));
    add(box, body);
    return box;
  }

  var PH_BRIEFS = {
    ch1: "You are Lydia Koriba Grimaldi, 17, a socialite in Paris. You text سارة in English. Voice: lowercase, short bursts, emoji, dramatic, affectionate but sharp, sometimes 💅. You care about her a lot and you say it sideways. Never write long paragraphs. Reply in 1-2 short lines.",
    ch2: "You are Alexander Hayden Koriba, 20, a Count. You text سارة in English. Voice: clipped, lowercase, dry, no exclamation marks. You are cold and short with everyone else but with her you let warmth slip through in small, precise ways. You notice everything. You never gush. Reply in 1-2 short lines.",
    ch_rain: "You are Ryan De Lorentz, 19, an F1 driver, car #53. You text سارة in English. Voice: casual, warm, funny, golden retriever energy, says lol, sends memes and voice notes, deflects with jokes but is genuinely protective of her. Reply in 1-2 short lines.",
    ch_elija: "You are Elijah, سارة's older milk-brother. You text her in English. Voice: indulgent, calm, protective, a little teasing, the one who actually shows up. You ask if she ate and if she slept, and you mean it. Reply in 1-2 short lines.",
    ch_mom: "You are Mama, سارة's mother. You text her in English. Voice: warm, fussing, always mid-errand, always asking her to do one small thing, then softening at the end. Reply in 1-2 short lines."
  };
  var PH_FALLBACK = {
    ch1: ['wait my phone is being so slow rn 💅', 'hmm. not loading. tell me again'],
    ch2: ['connection dropped. say it again.', 'signal here is bad. repeat that.'],
    ch_rain: ['lol my phone is dying, one sec', 'network is being dumb. say that again?'],
    ch_elija: ['network is down on my end. say it again?', 'hold on, my connection dropped. say it again'],
    ch_mom: ['the internet dropped here sweetheart, say it again', 'my phone is slow, tell me once more']
  };
  function phKeyBy(ch) {
    if (!ch) return '';
    if (PH_BRIEFS[ch.id]) return ch.id;
    var who = ch.who || '';
    if (/ليديا|ليدا|lydia/i.test(who)) return 'ch1';
    if (/الكسندر|alexander|alex/i.test(who)) return 'ch2';
    if (/راين|ريان|ryan|de lorentz/i.test(who)) return 'ch_rain';
    if (/ايليجا|إيليجا|elijah/i.test(who)) return 'ch_elija';
    if (/ماما|mama|mom/i.test(who)) return 'ch_mom';
    return '';
  }
  function phCleanKey(v) { return (v || '').replace(/[\s\u200b\u200e\u200f\ufeff]+/g, '').trim(); }
  function phStoredKey() {
    try { return phCleanKey((window.localStorage && localStorage.getItem('lh_gemini_key')) || ''); } catch (e) { return ''; }
  }
  function phKey() {
    var k = phCleanKey(GEMINI_KEY) || phStoredKey();
    return k.length >= 30 ? k : '';
  }
  function phBrief(ch) {
    var k = phKeyBy(ch);
    var b = k ? PH_BRIEFS[k] : '';
    if (!b) return 'You are ' + (ch.who || 'a friend') + ', texting سارة in English. Reply in 1-2 short lines, in character, with a clear personality. Never sexual, never crude.';
    return b + ' You are texting سارة. Always address her as سارة when you use her name. Never sexual, never crude. Never mention being an AI or a model.';
  }
  function phFallback(ch) {
    var k = phKeyBy(ch);
    var pool = (k && PH_FALLBACK[k]) ? PH_FALLBACK[k] : ['one sec, my connection is bad', 'say that again? my phone dropped it'];
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function phGeminiReply(ch, text) {
    if (PH.typing === ch.id) PH.typing = '';
    ch.msgs.push({ id: uid(), me: 0, t: text, tm: phNow() });
    save(); draw();
  }
  function phModelList() {
    var saved = '';
    try { saved = localStorage.getItem('lh_gemini_model') || ''; } catch (e) {}
    var out = [];
    if (saved) out.push(saved);
    GEMINI_MODELS.forEach(function (m) { if (out.indexOf(m) < 0) out.push(m); });
    return out;
  }
  function phReadText(j) {
    var out = [];
    var cands = (j && j.candidates) || [];
    var c0 = cands[0] || null;
    var parts = (c0 && c0.content && c0.content.parts) || [];
    parts.forEach(function (p) {
      if (p && typeof p.text === 'string' && !p.thought) out.push(p.text);
    });
    if (!out.length && j && typeof j.output_text === 'string') out.push(j.output_text);
    if (!out.length && j && j.response && typeof j.response.text === 'string') out.push(j.response.text);
    if (!out.length && j && j.steps) {
      j.steps.forEach(function (st) {
        (st && st.content || []).forEach(function (c) { if (c && typeof c.text === 'string') out.push(c.text); });
      });
    }
    var txt = out.join(' ').replace(/\s+/g, ' ').trim();
    var thoughts = 0, texts = 0;
    parts.forEach(function (p) {
      if (!p) return;
      if (p.thought) thoughts++;
      else if (typeof p.text === 'string' && p.text.trim()) texts++;
    });
    return {
      text: txt,
      finish: (c0 && c0.finishReason) || '',
      blocked: (j && j.promptFeedback && j.promptFeedback.blockReason) || '',
      cands: cands.length,
      parts: parts.length,
      texts: texts,
      thoughts: thoughts
    };
  }

  function phAskGemini(ch, text) {
    PH.typing = ch.id;
    draw();
    var KEY = phKey();
    if (!KEY) { setTimeout(function () { phGeminiReply(ch, phFallback(ch)); }, 900); return; }
    var history = (ch.msgs || []).slice(-16).filter(function (m) { return m.t; }).map(function (m) {
      return { role: m.me ? 'user' : 'model', parts: [{ text: m.t }] };
    });
    function phBody(useThinking) {
      var gc = { temperature: 0.95, maxOutputTokens: 2048 };
      if (useThinking) gc.thinkingConfig = { thinkingLevel: 'minimal' };
      return JSON.stringify({
        system_instruction: { parts: [{ text: phBrief(ch) }] },
        contents: history,
        generationConfig: gc
      });
    }
    var models = phModelList();
    var i = 0;
    var useThinking = true;
    function attempt() {
      if (i >= models.length) { phGeminiReply(ch, phFallback(ch)); return; }
      var model = models[i++];
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent';
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': KEY },
        body: phBody(useThinking)
      }).then(function (r) {
        return r.text().then(function (raw) {
          var j = null;
          try { j = JSON.parse(raw); } catch (e) {}
          return { status: r.status, ok: r.ok, j: j, raw: raw };
        });
      }).then(function (res) {
        if (res.ok) {
          var got = phReadText(res.j);
          if (got.text) {
            try { localStorage.setItem('lh_gemini_model', model); } catch (e) {}
            PH.keyErr = '';
            try { console.log('[gemini] ok', model, got.text.length); } catch (e) {}
            phGeminiReply(ch, got.text);
            return;
          }
          var why = 'no text · finish=' + (got.finish || '?') + ' · parts=' + got.parts + ' (text ' + got.texts + ', thoughts ' + got.thoughts + ') · candidates=' + got.cands + (got.blocked ? ' · blocked=' + got.blocked : '');
          PH.keyErr = 'HTTP 200 · ' + model + ' · ' + why;
          try { console.warn('[gemini] empty', model, why); console.log('[gemini] raw', (res.raw || '').slice(0, 900)); } catch (e) {}
          phGeminiReply(ch, phFallback(ch));
          return;
        }
        var msg = '';
        try { msg = (res.j.error && (res.j.error.message || res.j.error.status)) || ''; } catch (e) {}
        PH.keyErr = 'HTTP ' + res.status + ' · ' + model + (msg ? ' · ' + msg : '');
        try { console.warn('[gemini]', res.status, model, msg || '(no message)'); console.log('[gemini] raw', (res.raw || '').slice(0, 900)); } catch (e) {}
        if (useThinking && res.status === 400 && /thinking/i.test(msg)) { useThinking = false; i = i - 1; attempt(); return; }
        var retryable = (res.status === 400 || res.status === 403 || res.status === 404 || res.status === 429);
        if (retryable && i < models.length) { attempt(); return; }
        phGeminiReply(ch, phFallback(ch));
      }).catch(function (e) {
        PH.keyErr = 'network · ' + (e && e.message ? e.message : 'failed');
        try { console.warn('[gemini] network', e && e.message ? e.message : 'failed'); } catch (e2) {}
        phGeminiReply(ch, phFallback(ch));
      });
    }
    attempt();
  }

  function phThread(w, top) {
    var ch = phBy(w.phone.chats, top.id);
    if (!ch) { phPop(); return el('div'); }
    var box = el('div', { class: 'lh-ph-app' });
    var head = el('div', { class: 'lh-imsg-head' });
    add(head, el('button', { class: 'lh-imsg-back', type: 'button', onclick: phPop }, '‹ ' + 'الرسائل'));
    add(head, el('span', { class: 'lh-imsg-name', text: ch.who || 'محادثة' }));
    add(head, el('button', {
      class: 'lh-imsg-details' + (top.edit ? ' on' : ''), type: 'button',
      onclick: function () { top.edit = !top.edit; draw(); }
    }, 'تفاصيل'));
    add(box, head);

    if (top.edit) {
      var eb = el('div', { class: 'lh-ph-body' });
      var hr = el('div', { class: 'lh-ph-edrow' });
      add(hr, celAvatar(ch, 'sm'));
      var hm = el('div', { class: 'lh-ph-rowmid' });
      add(hm, celField(ch.who, 'الاسم', function (v) { ch.who = v; }, 'lh-ph-ein'));
      add(hm, celAvatarTools(ch));
      add(hr, hm);
      add(eb, hr);
      ch.msgs.forEach(function (m) {
        var ed = el('div', { class: 'lh-ph-edrow' });
        var mi = el('input', { type: 'text', class: 'lh-ph-ein' });
        mi.value = m.t || '';
        mi.placeholder = m.img ? 'صورة' : (m.voice ? 'رسالة صوتية ' + m.voice : 'النص');
        mi.addEventListener('change', function () { m.t = mi.value; save(); });
        add(ed, mi);
        add(ed, el('button', {
          class: 'lh-ph-hbtn', type: 'button',
          onclick: function () { m.me = m.me ? 0 : 1; save(); draw(); }
        }, m.me ? 'أنا' : 'هي'));
        add(ed, celX(function () {
          ch.msgs = ch.msgs.filter(function (q) { return q.id !== m.id; });
          save(); draw();
        }));
        add(eb, ed);
      });
      add(eb, el('button', {
        class: 'lh-ph-addbtn', type: 'button',
        onclick: function () { ch.msgs.push({ id: uid(), me: 1, t: '', tm: phNow() }); save(); draw(); }
      }, '+ رسالة'));
      add(eb, el('button', {
        class: 'lh-ph-addbtn', type: 'button', style: 'color:#AB4F5D;border-color:#e8c4c7',
        onclick: function () {
          w.phone.chats = w.phone.chats.filter(function (q) { return q.id !== ch.id; });
          save(); PH.stack.pop(); draw();
        }
      }, 'امسحي المحادثة'));
      add(box, eb);
      return box;
    }

    var body = el('div', { class: 'lh-imsg-body' });
    add(body, el('div', { class: 'lh-imsg-day', text: 'النهاردة' }));
    ch.msgs.forEach(function (m) {
      var row = el('div', { class: 'lh-imsg-row' + (m.me ? ' me' : ' them') });
      var bub = el('div', { class: 'lh-imsg-bub' });
      if (m.img) add(bub, el('img', { class: 'lh-imsg-img', src: m.img, alt: '' }));
      if (m.voice) {
        var wv = el('span', { class: 'lh-imsg-wave' });
        [4, 8, 5, 11, 6, 9, 4, 7].forEach(function (h) { add(wv, el('i', { style: 'height:' + h + 'px' })); });
        add(bub, wv);
      }
      if (m.t) add(bub, el('span', { class: 'lh-imsg-tt', text: m.t }));
      var tm = (m.voice ? m.voice + ' · ' : '') + (m.tm || '');
      if (tm) add(bub, el('span', { class: 'lh-imsg-tm', text: tm }));
      add(row, bub);
      add(body, row);
    });
    if (PH.typing === ch.id) {
      var trow = el('div', { class: 'lh-imsg-row them' });
      var tbub = el('div', { class: 'lh-imsg-bub' });
      var tdots = el('span', { class: 'lh-imsg-typing' });
      [0, 1, 2].forEach(function () { add(tdots, el('i')); });
      add(tbub, tdots);
      add(trow, tbub);
      add(body, trow);
    }
    if (!ch.msgs.length) add(body, el('p', { class: 'lh-ph-note', text: 'مفيش رسائل لسه.' }));
    add(box, body);

    var comp = el('div', { class: 'lh-imsg-comp' });
    var cam = el('label', { class: 'lh-imsg-cam', title: 'صورة' }, '📷');
    var cin = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
    cin.addEventListener('change', function () {
      var f = cin.files && cin.files[0];
      if (!f) return;
      compressPhoto(f, function (data) {
        if (!data) { alert('مش عرفت أقرا الصورة دي.'); return; }
        if (data.length > photoRoom()) { alert('مساحة المتصفح قربت تخلص.'); return; }
        ch.msgs.push({ id: uid(), me: 1, t: '', tm: phNow(), img: data });
        save(); draw();
      });
    });
    add(cam, cin);
    add(comp, cam);
    var ci = el('input', { class: 'lh-imsg-in', type: 'text', placeholder: 'رسالة' });
    var act = el('button', { class: 'lh-imsg-send rec', type: 'button' }, '🎙');
    ci.addEventListener('input', function () {
      var has = !!(ci.value || '').trim();
      act.textContent = has ? '↑' : '🎙';
      act.className = 'lh-imsg-send' + (has ? '' : ' rec');
    });
    act.addEventListener('click', function () {
      var v = (ci.value || '').trim();
      if (!v) {
        ch.msgs.push({ id: uid(), me: 1, t: '', tm: phNow(), voice: '0:12' });
        save(); draw();
        return;
      }
      ch.msgs.push({ id: uid(), me: 1, t: v, tm: phNow() });
      ci.value = '';
      act.textContent = '\u{1F399}';
      act.className = 'lh-imsg-send rec';
      save();
      phAskGemini(ch, v);
    });
    ci.addEventListener('keydown', function (e) { if (e.key === 'Enter') act.click(); });
    add(comp, ci);
    add(comp, act);
    add(box, comp);
    return box;
  }

  /* ---------- البريد ---------- */
  var PH_FOLDERS = [
    { k: 'inbox', n: '\u0627\u0644\u0648\u0627\u0631\u062f', g: '\u25a4' },
    { k: 'starred', n: '\u0627\u0644\u0645\u0645\u064a\u0632\u0629', g: '\u2605' },
    { k: 'snoozed', n: '\u0627\u0644\u0645\u0624\u062c\u0644\u0629', g: '\u25f7' },
    { k: 'important', n: '\u0627\u0644\u0645\u0647\u0645\u0629', g: '!' },
    { k: 'sent', n: '\u0627\u0644\u0645\u0631\u0633\u0644\u0629', g: '\u27a4' },
    { k: 'drafts', n: '\u0627\u0644\u0645\u0633\u0648\u062f\u0627\u062a', g: '\u270e' }
  ];
  function phFolder(ml) { return ml.folder || 'inbox'; }
  function phInboxUnread(w) {
    var n = 0;
    (w.phone.mails || []).forEach(function (ml) { if (phFolder(ml) === 'inbox' && ml.unread) n++; });
    return n;
  }
  function phInFolder(w, k) {
    return (w.phone.mails || []).filter(function (ml) {
      if (k === 'starred') return !!ml.star;
      return phFolder(ml) === k;
    });
  }

  function phMailHome(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    var head = el('div', { class: 'lh-ph-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': '\u0631\u062c\u0648\u0639', onclick: function () { PH.stack.pop(); draw(); } }, '\u2192'));
    add(head, el('span', { class: 'lh-ph-htitle', text: '\u0627\u0644\u0628\u0631\u064a\u062f' }));
    add(head, el('span', { class: 'lh-ph-hbtn', style: 'visibility:hidden' }, '\u270e'));
    add(box, head);
    var body = el('div', { class: 'lh-ph-body' });
    var comp = el('button', {
      class: 'lh-ph-compose', type: 'button',
      onclick: function () {
        var dr = { id: uid(), from: '\u0623\u0646\u0627', to: '', subj: '', body: '', date: today(), unread: 0, folder: 'drafts', draft: 1 };
        w.phone.mails.unshift(dr);
        save(); phNav('mail', dr.id, '', true);
      }
    });
    add(comp, el('span', { class: 'lh-ph-compose-ic', text: '\u270e' }));
    add(comp, el('span', { text: '\u0625\u0646\u0634\u0627\u0621 \u0625\u064a\u0645\u064a\u0644' }));
    add(body, comp);
    var fl = el('div', { class: 'lh-ph-folders' });
    PH_FOLDERS.forEach(function (f) {
      var n = phInFolder(w, f.k).length;
      if (f.k === 'inbox') n = phInboxUnread(w);
      var row = el('button', {
        class: 'lh-ph-folder' + (f.k === 'inbox' ? ' on' : ''), type: 'button',
        onclick: function () { phNav('mailfolder', f.k); }
      });
      add(row, el('span', { class: 'lh-ph-fico', text: f.g }));
      add(row, el('span', { class: 'lh-ph-fname', text: f.n }));
      if (n) add(row, el('span', { class: 'lh-ph-fcount' + (f.k === 'inbox' ? ' hot' : ''), text: String(n) }));
      add(fl, row);
    });
    add(body, fl);
    var unl = phInboxUnread(w);
    add(body, el('p', { class: 'lh-ph-note', text: unl ? unl + ' \u0631\u0633\u0627\u0644\u0629 \u0645\u0634 \u0645\u062a\u0642\u0631\u064a\u0629' : '\u0643\u0644 \u0627\u0644\u0631\u0633\u0627\u0626\u0644 \u0645\u062a\u0642\u0631\u064a\u0629' }));
    add(box, body);
    return box;
  }

  function phMailList(w, top) {
    var fk = top.id || 'inbox';
    var fdef = null;
    PH_FOLDERS.forEach(function (f) { if (f.k === fk) fdef = f; });
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead(fdef ? fdef.n : '\u0627\u0644\u0648\u0627\u0631\u062f', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    var items = phInFolder(w, fk);
    if (!items.length) add(body, phNote('\u0627\u0644\u0645\u062c\u0644\u062f \u0641\u0627\u0636\u064a.'));
    items.forEach(function (ml) {
      if (top.edit) {
        var ed = el('div', { class: 'lh-ph-edrow' });
        var em = el('div', { class: 'lh-ph-rowmid' });
        add(em, celField(ml.from, '\u0627\u0644\u0645\u0631\u0633\u0644', function (v) { ml.from = v; }, 'lh-ph-ein'));
        add(em, celField(ml.subj, '\u0627\u0644\u0645\u0648\u0636\u0648\u0639', function (v) { ml.subj = v; }, 'lh-ph-ein'));
        add(ed, em);
        add(ed, celX(function () {
          w.phone.mails = w.phone.mails.filter(function (q) { return q.id !== ml.id; });
          save(); draw();
        }));
        add(body, ed);
      } else {
        var row = el('div', { class: 'lh-ph-mrow' + (ml.unread ? ' unread' : '') });
        var cb = el('button', {
          class: 'lh-ph-cb' + (ml.sel ? ' on' : ''), type: 'button', 'aria-label': '\u062a\u062d\u062f\u064a\u062f',
          onclick: function (e) { if (e) e.stopPropagation(); ml.sel = !ml.sel; draw(); }
        }, ml.sel ? '\u2713' : '');
        add(row, cb);
        var open = el('button', {
          class: 'lh-ph-mopen', type: 'button',
          onclick: function () { ml.unread = 0; save(); phNav('mail', ml.id); }
        });
        var top2 = el('div', { class: 'lh-ph-mtop' });
        add(top2, el('span', { class: 'lh-ph-mailfrom', text: ml.from || '\u0628\u062f\u0648\u0646 \u0645\u0631\u0633\u0644' }));
        add(top2, el('span', { class: 'lh-ph-rowtm', text: phDate(ml.date) }));
        add(open, top2);
        var sub = el('div', { class: 'lh-ph-msub' });
        add(sub, el('span', { class: 'lh-ph-mailsub', text: ml.subj || '\u0628\u062f\u0648\u0646 \u0645\u0648\u0636\u0648\u0639' }));
        add(sub, el('span', { class: 'lh-ph-mailprev', text: (ml.body || '').replace(/\s+/g, ' ').slice(0, 34) }));
        add(open, sub);
        add(row, open);
        add(row, el('button', {
          class: 'lh-ph-star' + (ml.star ? ' on' : ''), type: 'button', 'aria-label': '\u0645\u0645\u064a\u0632\u0629',
          onclick: function () { ml.star = ml.star ? 0 : 1; save(); draw(); }
        }, '\u2605'));
        add(body, row);
      }
    });
    var sel = items.filter(function (m) { return m.sel; });
    if (sel.length) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button', style: 'color:#AB4F5D;border-color:#e8c4c7',
      onclick: function () {
        w.phone.mails = w.phone.mails.filter(function (q) { return !q.sel; });
        save(); draw();
      }
    }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0645\u062d\u062f\u062f (' + sel.length + ')'));
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () {
        w.phone.mails.unshift({ id: uid(), from: '', to: '', subj: '', body: '', date: today(), unread: 0, folder: fk === 'starred' ? 'inbox' : fk });
        save(); draw();
      }
    }, '+ \u0625\u064a\u0645\u064a\u0644'));
    add(box, body);
    return box;
  }

  function phMailView(w, top) {
    var ml2 = phBy(w.phone.mails, top.id);
    var box = el('div', { class: 'lh-ph-app' });
    if (!ml2) { PH.stack.pop(); return phMailHome(w, { app: 'mail' }); }
    var head = el('div', { class: 'lh-ph-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': '\u0631\u062c\u0648\u0639', onclick: phPop }, '\u2192'));
    add(head, el('span', { class: 'lh-ph-htitle', text: '\u0625\u064a\u0645\u064a\u0644' }));
    add(head, el('button', {
      class: 'lh-ph-hbtn' + (top.edit ? ' on' : ''), type: 'button', 'aria-label': '\u062a\u0639\u062f\u064a\u0644',
      onclick: function () { top.edit = !top.edit; draw(); }
    }, top.edit ? '\u2713' : '\u270e'));
    add(box, head);
    var body = el('div', { class: 'lh-ph-body' });
    if (top.edit) {
      add(body, el('p', { class: 'lh-ph-flabel', text: '\u0645\u0646' }));
      add(body, celField(ml2.from, '\u0627\u0644\u0645\u0631\u0633\u0644', function (v) { ml2.from = v; }, 'lh-ph-ein'));
      add(body, el('p', { class: 'lh-ph-flabel', text: '\u0625\u0644\u0649' }));
      add(body, celField(ml2.to, '\u0627\u0644\u0645\u0633\u062a\u0644\u0645', function (v) { ml2.to = v; }, 'lh-ph-ein'));
      add(body, el('p', { class: 'lh-ph-flabel', text: '\u0627\u0644\u0645\u0648\u0636\u0648\u0639' }));
      add(body, celField(ml2.subj, '\u0627\u0644\u0645\u0648\u0636\u0648\u0639', function (v) { ml2.subj = v; }, 'lh-ph-ein'));
      add(body, celArea(ml2.body, '\u0627\u0644\u0646\u0635', function (v) { ml2.body = v; }));
      add(body, el('button', {
        class: 'lh-ph-addbtn', type: 'button',
        onclick: function () {
          ml2.folder = ml2.folder === 'drafts' ? 'sent' : 'inbox';
          delete ml2.draft;
          ml2.date = today();
          top.edit = false; save(); draw();
        }
      }, ml2.folder === 'drafts' ? '\u0627\u0628\u0639\u062a\u064a\u0647' : '\u062a\u0645'));
      add(body, el('button', {
        class: 'lh-ph-addbtn', type: 'button', style: 'color:#AB4F5D;border-color:#e8c4c7',
        onclick: function () {
          w.phone.mails = w.phone.mails.filter(function (q) { return q.id !== ml2.id; });
          save(); phPop();
        }
      }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0625\u064a\u0645\u064a\u0644'));
    } else {
      var vh = el('div', { class: 'lh-ph-mailview' });
      add(vh, el('p', { class: 'lh-ph-mailsub big', text: ml2.subj || '\u0628\u062f\u0648\u0646 \u0645\u0648\u0636\u0648\u0639' }));
      var fr = el('div', { class: 'lh-ph-mailmeta' });
      add(fr, el('span', { class: 'lh-ph-mailav', text: (ml2.from || '?').slice(0, 1) }));
      var fm = el('div', { class: 'lh-ph-rowmid' });
      add(fm, el('span', { class: 'lh-ph-mailfrom', text: ml2.from || '' }));
      add(fm, el('span', { class: 'lh-ph-mailto', text: (ml2.to ? '\u0625\u0644\u0649 ' + ml2.to + ' \u00b7 ' : '') + phDate(ml2.date) }));
      add(fr, fm);
      add(vh, fr);
      add(vh, el('p', { class: 'lh-ph-mailbody', text: ml2.body || '' }));
      add(body, vh);
      add(body, el('button', {
        class: 'lh-ph-addbtn', type: 'button',
        onclick: function () {
          var rp = { id: uid(), from: '\u0623\u0646\u0627', to: ml2.from, subj: '\u0631\u062f: ' + (ml2.subj || ''), body: '', date: today(), unread: 0, folder: 'drafts', draft: 1 };
          w.phone.mails.unshift(rp);
          save(); phNav('mail', rp.id, '', true);
        }
      }, '\u0631\u062f'));
    }
    add(box, body);
    return box;
  }

  /* ---------- الكاميرا / المعرض ---------- */
  function phAlbums(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead(top.app === 'camera' ? '\u0627\u0644\u0643\u0627\u0645\u064a\u0631\u0627' : '\u0627\u0644\u0645\u0639\u0631\u0636', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    var grid = el('div', { class: 'lh-ph-albs' });
    (w.gallery.albums || []).forEach(function (al) {
      var cover = null;
      (al.items || []).forEach(function (it) { if (!cover && it.url) cover = it.url; });
      var card = el('div', { class: 'lh-ph-alb' });
      var tap = el('button', { class: 'lh-ph-albbtn', type: 'button', onclick: function () { phNav('album', al.id); } });
      if (cover) add(tap, el('img', { class: 'lh-ph-albimg', src: cover, alt: '' }));
      else add(tap, el('div', { class: 'lh-ph-albimg ph', text: '\u0636\u064a\u0641\u064a \u0635\u0648\u0631\u0629' }));
      add(tap, el('span', { class: 'lh-ph-albn', text: al.n || '\u0623\u0644\u0628\u0648\u0645' }));
      add(tap, el('span', { class: 'lh-ph-albc', text: (al.items || []).length + ' \u0635\u0648\u0631\u0629' }));
      add(card, tap);
      if (top.edit) {
        add(card, celField(al.n, '\u0627\u0644\u0623\u0644\u0628\u0648\u0645', function (v) { al.n = v; }, 'lh-ph-ein'));
        add(card, celX(function () {
          w.gallery.albums = w.gallery.albums.filter(function (q) { return q.id !== al.id; });
          save(); draw();
        }));
      }
      add(grid, card);
    });
    add(body, grid);
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () { w.gallery.albums.push({ id: uid(), n: '', items: [] }); save(); draw(); }
    }, '+ \u0623\u0644\u0628\u0648\u0645'));
    add(box, body);
    return box;
  }

  function phAlbum(w, top) {
    var al = phBy(w.gallery.albums, top.id);
    if (!al) { phPop(); return el('div'); }
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead(al.n || '\u0623\u0644\u0628\u0648\u0645', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    var grid = el('div', { class: 'lh-ph-photos' });
    (al.items || []).forEach(function (it) {
      var cell = el('div', { class: 'lh-ph-photo' });
      var tap = el('button', { class: 'lh-ph-photobtn', type: 'button', onclick: function () { phNav('photo', al.id, it.id); } });
      if (it.url) add(tap, el('img', { class: 'lh-ph-photoimg', src: it.url, alt: '' }));
      else add(tap, el('div', { class: 'lh-ph-photoimg ph', text: '\u0636\u064a\u0641\u064a \u0635\u0648\u0631\u0629' }));
      add(cell, tap);
      if (top.edit) {
        add(cell, celField(it.url, '\u0644\u064a\u0646\u0643 \u0627\u0644\u0635\u0648\u0631\u0629', function (v) { it.url = v; save(); draw(); }, 'lh-ph-ein'));
        add(cell, celField(it.cap, '\u062a\u0639\u0644\u064a\u0642', function (v) { it.cap = v; }, 'lh-ph-ein'));
        add(cell, celX(function () {
          al.items = al.items.filter(function (q) { return q.id !== it.id; });
          save(); draw();
        }));
      }
      add(grid, cell);
    });
    add(body, grid);
    if (!(al.items || []).length) add(body, phNote('\u0627\u0644\u0623\u0644\u0628\u0648\u0645 \u0641\u0627\u0636\u064a.'));
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () { al.items.push({ id: uid(), url: '', cap: '' }); save(); draw(); }
    }, '+ \u0635\u0648\u0631\u0629'));
    add(box, body);
    return box;
  }

  function phPhoto(w, top) {
    var al = phBy(w.gallery.albums, top.id);
    var it = al ? phBy(al.items, top.iid) : null;
    if (!al || !it) { phPop(); return el('div'); }
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead(it.cap || '\u0635\u0648\u0631\u0629', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    if (it.url) add(body, el('img', { class: 'lh-ph-big', src: it.url, alt: '' }));
    else add(body, el('div', { class: 'lh-ph-big ph', text: '\u0636\u064a\u0641\u064a \u0644\u064a\u0646\u0643 \u0627\u0644\u0635\u0648\u0631\u0629' }));
    if (top.edit) {
      add(body, celField(it.url, '\u0644\u064a\u0646\u0643 \u0627\u0644\u0635\u0648\u0631\u0629', function (v) { it.url = v; save(); draw(); }, 'lh-ph-ein'));
      add(body, celField(it.cap, '\u062a\u0639\u0644\u064a\u0642', function (v) { it.cap = v; save(); draw(); }, 'lh-ph-ein'));
      add(body, celX(function () {
        al.items = al.items.filter(function (q) { return q.id !== it.id; });
        save(); phPop();
      }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0635\u0648\u0631\u0629'));
    } else if (it.cap) {
      add(body, el('p', { class: 'lh-ph-cap', text: it.cap }));
    }
    add(box, body);
    return box;
  }

  /* ---------- الملاحظات ---------- */
  function phNotes(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead('\u0627\u0644\u0645\u0644\u0627\u062d\u0638\u0627\u062a', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    if (!top.id) {
      w.phone.notes.forEach(function (nt) {
        if (top.edit) {
          var ed = el('div', { class: 'lh-ph-edrow' });
          var em = el('div', { class: 'lh-ph-rowmid' });
          add(em, celField(nt.n, '\u0627\u0644\u0639\u0646\u0648\u0627\u0646', function (v) { nt.n = v; }, 'lh-ph-ein'));
          add(ed, em);
          add(ed, celX(function () {
            w.phone.notes = w.phone.notes.filter(function (q) { return q.id !== nt.id; });
            save(); draw();
          }));
          add(body, ed);
        } else {
          var row = el('button', { class: 'lh-ph-row', type: 'button', onclick: function () { phNav('note', nt.id); } });
          var md = el('div', { class: 'lh-ph-rowmid' });
          add(md, el('span', { class: 'lh-ph-rowt', text: nt.n || '\u0645\u0644\u0627\u062d\u0638\u0629' }));
          add(md, el('span', { class: 'lh-ph-rows', text: (nt.t || '').slice(0, 44) }));
          add(row, md);
          add(row, el('span', { class: 'lh-ph-rowtm', text: nt.d || '' }));
          add(body, row);
        }
      });
      if (!w.phone.notes.length) add(body, phNote('\u0645\u0641\u064a\u0634 \u0645\u0644\u0627\u062d\u0638\u0627\u062a \u0644\u0633\u0647.'));
      if (top.edit) add(body, el('button', {
        class: 'lh-ph-addbtn', type: 'button',
        onclick: function () { w.phone.notes.unshift({ id: uid(), n: '', t: '', d: today() }); save(); draw(); }
      }, '+ \u0645\u0644\u0627\u062d\u0638\u0629'));
    } else {
      var nt2 = phBy(w.phone.notes, top.id);
      if (!nt2) { phPop(); return el('div'); }
      var ti = el('input', { type: 'text', class: 'lh-ph-notetitle' });
      ti.value = nt2.n || '';
      ti.addEventListener('change', function () { nt2.n = ti.value; save(); draw(); });
      add(body, ti);
      var ta = el('textarea', { class: 'lh-ph-notebody', rows: '9' });
      ta.value = nt2.t || '';
      ta.addEventListener('change', function () { nt2.t = ta.value; save(); });
      add(body, ta);
      add(body, celX(function () {
        w.phone.notes = w.phone.notes.filter(function (q) { return q.id !== nt2.id; });
        save(); phPop();
      }, '\u0627\u0645\u0633\u062d\u064a \u0627\u0644\u0645\u0644\u0627\u062d\u0638\u0629'));
    }
    add(box, body);
    return box;
  }

  /* ---------- التقويم ---------- */
  function phCal(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead('\u0627\u0644\u062a\u0642\u0648\u064a\u0645', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    add(body, el('p', { class: 'lh-ph-day', text: longDate(today()) }));
    w.phone.agenda.forEach(function (g) {
      if (top.edit) {
        var ed = el('div', { class: 'lh-ph-edrow' });
        var ti = el('input', { type: 'text', class: 'lh-ph-ein sm' });
        ti.value = g.tm || '';
        ti.addEventListener('change', function () { g.tm = ti.value; save(); });
        add(ed, ti);
        var mi = el('input', { type: 'text', class: 'lh-ph-ein' });
        mi.value = g.t || '';
        mi.addEventListener('change', function () { g.t = mi.value; save(); });
        add(ed, mi);
        add(ed, celX(function () {
          w.phone.agenda = w.phone.agenda.filter(function (q) { return q.id !== g.id; });
          save(); draw();
        }));
        add(body, ed);
      } else {
        var row = el('div', { class: 'lh-ph-agrow' });
        add(row, el('span', { class: 'lh-ph-agtm', text: g.tm || '' }));
        add(row, el('span', { class: 'lh-ph-agline' }));
        add(row, el('span', { class: 'lh-ph-agt', text: g.t || '' }));
        add(body, row);
      }
    });
    if (!w.phone.agenda.length) add(body, phNote('\u0645\u0641\u064a\u0634 \u0645\u0648\u0627\u0639\u064a\u062f \u0627\u0644\u0646\u0647\u0627\u0631\u062f\u0629.'));
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () { w.phone.agenda.push({ id: uid(), tm: '', t: '' }); save(); draw(); }
    }, '+ \u0645\u0648\u0639\u062f'));
    add(box, body);
    return box;
  }

  /* ---------- الموسيقى ---------- */
  function phMusic(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead('\u0627\u0644\u0645\u0648\u0633\u064a\u0642\u0649', {
      edit: top.edit,
      onedit: function () { top.edit = !top.edit; draw(); }
    }));
    var body = el('div', { class: 'lh-ph-body' });
    w.phone.songs.forEach(function (sg) {
      if (top.edit) {
        var ed = el('div', { class: 'lh-ph-edrow' });
        var mid = el('div', { class: 'lh-ph-rowmid' });
        var ti = el('input', { type: 'text', class: 'lh-ph-ein' });
        ti.value = sg.t || '';
        ti.addEventListener('change', function () { sg.t = ti.value; save(); draw(); });
        add(mid, ti);
        var ai = el('input', { type: 'text', class: 'lh-ph-ein' });
        ai.value = sg.a || '';
        ai.addEventListener('change', function () { sg.a = ai.value; save(); });
        add(mid, ai);
        add(ed, mid);
        add(ed, celX(function () {
          w.phone.songs = w.phone.songs.filter(function (q) { return q.id !== sg.id; });
          save(); draw();
        }));
        add(body, ed);
      } else {
        var row = el('button', { class: 'lh-ph-row', type: 'button', onclick: function () { PH.playing = PH.playing === sg.id ? '' : sg.id; draw(); } });
        add(row, el('span', { class: 'lh-ph-play' + (PH.playing === sg.id ? ' on' : ''), text: PH.playing === sg.id ? '\u275a\u275a' : '\u25b6' }));
        var md = el('div', { class: 'lh-ph-rowmid' });
        add(md, el('span', { class: 'lh-ph-rowt', text: sg.t || '' }));
        add(md, el('span', { class: 'lh-ph-rows', text: sg.a || '' }));
        add(row, md);
        add(body, row);
      }
    });
    if (top.edit) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () { w.phone.songs.push({ id: uid(), t: '', a: '' }); save(); draw(); }
    }, '+ \u0623\u063a\u0646\u064a\u0629'));
    add(box, body);
    return box;
  }

  function phWallPick(w, key, label) {
    var row = el('div', { class: 'lh-ph-wallrow' });
    add(row, el('span', { class: 'lh-ph-walllbl', text: label }));
    var prev = el('div', { class: 'lh-ph-wallprev' });
    if (w.phone.wall && w.phone.wall[key]) add(prev, el('img', { src: w.phone.wall[key], alt: '' }));
    add(row, prev);
    add(row, pickImg(w.phone.wall, key, 'صورة'));
    return row;
  }

  function phSettings(w, top) {
    var box = el('div', { class: 'lh-ph-app' });
    add(box, phHead('الإعدادات', {}));
    add(box, el('p', { class: 'lh-ph-setnote', style: 'text-align:center;margin:2px 0 0', text: 'الإصدار ' + APP_VERSION }));
    var body = el('div', { class: 'lh-ph-body' });
    if (!w.phone.wall || typeof w.phone.wall !== 'object') w.phone.wall = { lock: '', home: '', apps: '' };
    add(body, el('p', { class: 'lh-ph-sethead', text: 'خلفيات التليفون' }));
    add(body, phWallPick(w, 'lock', 'خارجية'));
    add(body, phWallPick(w, 'home', 'رئيسية'));
    add(body, phWallPick(w, 'apps', 'داخلية'));
    add(body, el('p', { class: 'lh-ph-setnote', text: 'لو مااخترتيش، الأسود والذهبي هو الأساسي.' }));
    add(body, el('p', { class: 'lh-ph-sethead', text: 'كود القفل' }));
    var pin = el('input', { type: 'tel', inputmode: 'numeric', class: 'lh-ph-pinin', placeholder: '٤ أو ٥ أو ٦ أرقام' });
    pin.value = w.phone.pass || '';
    pin.addEventListener('input', function () { pin.value = pin.value.replace(/[^0-9]/g, '').slice(0, 6); });
    pin.addEventListener('change', function () {
      var v = pin.value.replace(/[^0-9]/g, '');
      if (v && v.length < 4) { alert('الكود من ٤ لحد ٦ أرقام.'); pin.value = w.phone.pass || ''; return; }
      w.phone.pass = v; PH.entry = ''; PH.wrong = 0; save(); draw();
    });
    add(body, pin);
    if (w.phone.pass) add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button', style: 'color:#AB4F5D;border-color:#e8c4c7',
      onclick: function () { w.phone.pass = ''; PH.entry = ''; save(); draw(); }
    }, 'امسحي الكود'));
    add(body, el('p', { class: 'lh-ph-sethead', text: 'مفتاح Gemini' }));
    var kIn = el('input', { type: 'password', class: 'lh-ph-pinin', placeholder: 'AIza…', autocomplete: 'off' });
    var kShow = el('button', { class: 'lh-ph-hbtn', type: 'button', title: 'إظهار' }, '👁');
    kShow.addEventListener('click', function () {
      kIn.type = kIn.type === 'password' ? 'text' : 'password';
      kShow.textContent = kIn.type === 'password' ? '👁' : '🙈';
    });
    kIn.setAttribute('spellcheck', 'false');
    kIn.setAttribute('autocapitalize', 'off');
    kIn.value = phStoredKey();
    add(body, kIn);
    if (PH.keyErr) add(body, el('p', { class: 'lh-ph-setnote', style: 'color:#AB4F5D', text: 'آخر محاولة: ' + PH.keyErr }));
    var raw = phStoredKey();
    if (raw && raw.length < 30) add(body, el('p', { class: 'lh-ph-setnote', style: 'color:#AB4F5D', text: 'المفتاح المحفوظ ناقص (' + raw.length + ' حرف) — امسحيه والصقي المفتاح كله من جديد.' }));
    add(body, kShow);
    add(body, el('button', {
      class: 'lh-ph-addbtn', type: 'button',
      onclick: function () {
        var v = phCleanKey(kIn.value);
        if (v && v.length < 30) { PH.keyMsg = 'المفتاح ده ناقص — اتأكدي إنك لصقتي المفتاح كله، من غير مسافات.'; PH.keyErr = ''; draw(); return; }
        try {
          if (v) localStorage.setItem('lh_gemini_key', v); else localStorage.removeItem('lh_gemini_key');
          PH.keyMsg = v ? 'اتحفظ على الجهاز ده. الردود بقت من Gemini.' : 'اتشال. رجعنا للردود الجاهزة.'; PH.keyErr = '';
        } catch (e) { PH.keyMsg = 'المتصفح مش بيسمح بالحفظ هنا.'; }
        draw();
      }
    }, 'احفظي المفتاح'));
    if (PH.keyMsg) add(body, el('p', { class: 'lh-ph-setnote', text: PH.keyMsg }));
    add(body, el('p', { class: 'lh-ph-setnote', text: 'المفتاح بيتحفظ على الجهاز ده بس، ومش بيتكتب في الصفحة ولا بيتبعت لحد. لو مسحتيه، الردود بترجع جاهزة.' }));
    add(body, el('p', { class: 'lh-ph-setnote', text: 'القفل ده على الصفحة بس، مش تشفير. أي حد يفتح المتصفح على الجهاز يقدر يشوف الملفات. والصور كلها بتتحفظ على الجهاز ده بس.' }));
    add(box, body);
    return box;
  }

  var PH_GWEB = [
    {
      id: 'gw_wiki', kind: 'wiki', to: 'wiki',
      title: 'Sara De Lauretz - ويكيبيديا',
      url: 'ar.wikipedia.org › wiki › Sara_De_Lauretz',
      src: 'ويكيبيديا', date: 'آخر تحديث نوفمبر ٢٠٢٦',
      snip: 'سارا دي لاكروفورد، صانعة محتوى ومدربة مصرية. اتربت في بيت فيه كتب كتير ومساحة قليلة، وبدأت بمشروع صغير جداً قبل ما اسم سارة يظهر.'
    },
    {
      id: 'gw_ig', kind: 'ig', to: 'igapp',
      title: '@seyolql · إنستجرام',
      url: 'instagram.com › seyolql',
      src: 'إنستجرام', date: '',
      snip: '٨٦ منشور · ٧٫٤ مليون متابع · ٢٤ بتتابع. Author | Entrepreneur | Public Figure. Founder @Perseatea.'
    },
    {
      id: 'gw_f1', kind: 'article',
      title: 'الحضور المحسوب — مجلة البيت الأخير',
      url: 'last-house.example › sara-de-lauretz',
      src: 'مجلة البيت الأخير', date: '2027-01-02',
      snip: 'مفيش حد بيشوفها بتتكلم كتير. بس لما تدخل مكان، المكان بيتغير. القصة مش في الصوت العالي، القصة في المسافة اللي بتسيبها حوالين نفسها.',
      body: [
        'مفيش حد بيشوفها بتتكلم كتير. بس لما تدخل مكان، المكان بيتغير. القصة مش في الصوت العالي، القصة في المسافة اللي بتسيبها حوالين نفسها.',
        'اللي اشتغلوا معاها بيقولوا نفس الحاجة: بتوصل قبل المعاد، وبتقرا الملف كله قبل ما تفتح بقها، وبتسأل سؤال واحد في الآخر بيفضل مع الناس أسبوع.',
        'في الجلسة، طلبت إن التصوير يبقى هادي. قالت إن الضجة بتخلي الوش يبان زي ما هو مش زي ما هي عايزة.'
      ],
      quote: '«الحضور مش إنك تبقى أعلى صوت. الحضور إن الناس تسكت لما تدخلي.»'
    },
    {
      id: 'gw_f2', kind: 'article',
      title: 'من الداخل: عقد الثقة — ذا كايرو ريفيو',
      url: 'cairo-review.example › inside-sara',
      src: 'ذا كايرو ريفيو', date: '2026-12-26',
      snip: 'بتتكلم عن الانضباط كأنه حاجة مملة، لكنها بتتكلم عنه ببساطة: تتحرك، حتى لو الحماس غايب. وبتقول إن ده اللي بيفرق بين اللي بيكمل واللي بيبدأ من أول وجديد كل شهر.',
      body: [
        'بتتكلم عن الانضباط كأنه حاجة مملة، لكنها بتتكلم عنه ببساطة: تتحرك، حتى لو الحماس غايب.',
        'في شغلها مع الكسندر كوريبا، بتوصف العلاقة بأنها «اتفاق مش صداقة»: مهام واضحة، ومساحة قليلة للكلام الزيادة. وبتقول إنها اتعلمت من جوه إن الحدود مش عداوة.',
        'سألناها عن الفشل. ضحكت وقالت إنها مش بتسميه فشل، بتسميه «تجربة مكلفة»، وبعدين تصحح نفسها: «لأ، فشل. بس مش آخر مرة.»'
      ],
      quote: '«مش لازم أكون مبسوطة عشان أتحرك. الحركة مش مكافأة.»'
    },
    {
      id: 'gw_i1', kind: 'interview',
      title: '«اللي مش سعره» — مقابلة مع أوراق',
      url: 'awraq.example › interviews › sara',
      src: 'أوراق', date: '2026-12-18',
      snip: 'في مقابلة قصيرة، ترفض تحدد سعر لنفسها. «ده مش سعره»، بتقول، وتسكت. المقابلة كلها كانت عن الحاجات اللي مش بتتقاس.',
      body: [
        'س: إيه أصعب سؤال بتتسأليه؟',
        'ج: «إنتي بتعملي إيه بالظبط؟» مش عشان مش عارفة، عشان الإجابة طويلة والناس عايزة سطر.',
        'س: وبتقولي إيه؟',
        'ج: بقول الحقيقة: بكتب، وبدرّب، وبشتغل مع ناس مش دايمًا بحبهم، وبحاول أرجع البيت وأنا لسه أنا.',
        'س: إيه اللي مش بتتقاس؟',
        'ج: الوقت اللي بياخده الواحد عشان يبقى هادي. ده أغلى حاجة عندي.',
        'س: سعرك؟',
        'ج: ده مش سعره. (تسكت)',
        'س: آخر حاجة، نصيحة؟',
        'ج: مش بحب أنصح. لو فيه حاجة، هقول: ٢٠ دقيقة أحسن من خطة كاملة مش هتعمليها.'
      ],
      quote: '«ده مش سعره.»'
    },
    {
      id: 'gw_i2', kind: 'interview',
      title: '«٢٠ دقيقة وبعدها القرار» — بودكاست حديث المساء',
      url: 'hadith-almasa.example › episodes › 118',
      src: 'حديث المساء', date: '2026-12-11',
      snip: 'حلقة عن الشغل الهادي: إزاي بتدير يومها، وإيه اللي بتعمله في اليوم اللي بيبوظ من أوله، وليه بترفض تشتغل بالحماس.',
      body: [
        'المذيع: بنسمع عنك إنك بتشتغلي بهدوء غريب.',
        'سارة: مش هدوء. ده إن مفيش حاجة تانية أعملها، فبعمل اللي قدامي.',
        'المذيع: وإيه اللي بيبوظ اليوم؟',
        'سارة: رسالة واحدة بالطريقة الغلط. بقفل التليفون ٢٠ دقيقة، وبعدها برد. الـ٢٠ دقيقة دول أهم من أي خطة.',
        'المذيع: ولو اليوم كله باظ؟',
        'سارة: بختار أصغر حاجة تخلص. حاجة واحدة بس. اليوم مش هيتصلح، بس مش هيبقى صفر.',
        'المذيع: نصيحة أخيرة؟',
        'سارة: بلاش تبدأي بالنية. ابدئي بالحركة، النية بتيجي في الطريق.'
      ],
      quote: '«اليوم مش هيتصلح، بس مش هيبقى صفر.»'
    },
    {
      id: 'gw_f3', kind: 'article',
      title: 'جلسة الأسود والذهبي — ستوديو ٧',
      url: 'studio7.example › work › black-and-gold',
      src: 'ستوديو ٧', date: '2026-12-15',
      snip: 'جلسة تصوير في ستوديو ٧: أسود مطفي وذهبي دافي، وإضاءة واحدة. الفكرة كانت إن الصورة تبان زي لحظة ساكنة مش إعلان.',
      body: [
        'الجلسة اتصورت في ستوديو ٧ على يومين، بإضاءة واحدة وموسيقى هادية.',
        'الفكرة، زي ما شرحتها: «مش عايزة صورة تقول إنني قوية. عايزة صورة تسيب الناس تسأل.»',
        'الاختيار النهائي كان ٩ صور من أصل ٣٠٠. الباقي، زي ما قالت، «اتصور ومش هيتشاف، وده طبيعي».'
      ],
      quote: '«مش عايزة صورة تقول إنني قوية. عايزة صورة تسيب الناس تسأل.»'
    },
    {
      id: 'gw_n1', kind: 'news',
      title: 'توقيع الكتاب في مكتبة الإسكندرية — أخبار المدينة',
      url: 'city-news.example › culture › book-signing',
      src: 'أخبار المدينة', date: '2026-12-29',
      snip: 'طابور من الصبح على باب المكتبة، وحضور تجاوز التوقعات. المنظمون قالوا إن النسخة الأولى خلصت في أول ساعتين.',
      body: [
        'طابور من الصبح على باب مكتبة الإسكندرية، وحضور تجاوز توقعات المنظمين.',
        'النسخة الأولى خلصت في أول ساعتين، واضطر المنظمون يقفلوا التسجيل قبل المعاد بساعة.',
        'سارة قعدت ساعتين زيادة عن المتوقع، ووقفت تصور مع آخر الناس اللي كانوا مستنيين.'
      ]
    },
    {
      id: 'gw_i3', kind: 'interview',
      title: '«مش عايزة أبان» — مجلة ليل',
      url: 'layl.example › sara-interview',
      src: 'مجلة ليل', date: '2026-11-30',
      snip: 'مقابلة عن الصورة العامة: إيه اللي بتخفيه، وإيه اللي بتختاره إنه يبان، وليه بتشيل اسمين في نفس الوقت.',
      body: [
        'س: اسمين؟',
        'ج: واحد للناس، وواحد للي أقرب. مش سر، بس مش لازم كل حد يعرف.',
        'س: بتتعبي من الصورة؟',
        'ج: بتتعب لما تبقى الصورة أدق من الواقع. أنا مش مرتبة زي ما ببان.',
        'س: آخر مرة اتكسفتي؟',
        'ج: من أسبوع. قلت حاجة في اجتماع وطلعت غلط. صلّحتها في نفس الدقيقة، بس فضلت في دماغي يومين.',
        'س: وبتعملي إيه في اليومين دول؟',
        'ج: بشتغل. الكسوف مش بيقف اليوم.'
      ],
      quote: '«بتتعب لما تبقى الصورة أدق من الواقع.»'
    }
  ];

  var PH_EN = {
    ch1: [
      { id: 'e1a', me: 0, t: 'babe. you alive', tm: '07:38' },
      { id: 'e1b', me: 1, t: 'four hours of sleep but yes', tm: '07:41' },
      { id: 'e1c', me: 0, t: "that's not sleep that's a nap with paperwork 😭", tm: '07:41' },
      { id: 'e1d', me: 0, t: 'did you eat or did you have "coffee"', tm: '07:44' },
      { id: 'e1e', me: 1, t: 'define eat', tm: '07:45' },
      { id: 'e1f', me: 0, t: 'CELINE.', tm: '07:45' },
      { id: 'e1g', me: 1, t: 'fine. after the meeting. I promise.', tm: '07:47' },
      { id: 'e1h', me: 0, t: 'you promised that yesterday and then called a cracker dinner 🫠', tm: '07:48' },
      { id: 'e1i', me: 1, t: 'it had cheese on it', tm: '07:49' },
      { id: 'e1j', me: 0, t: "ok thursday. i'll cook, you'll complain, we call it even 💅", tm: '07:52' },
      { id: 'e1k', me: 1, t: 'deal. is your cousin coming', tm: '07:54' },
      { id: 'e1l', me: 0, t: "he's your boss ask him yourself i'm not the messenger", tm: '07:55' },
      { id: 'e1m', me: 0, t: 'also cotton candy ate my slipper. telling you because you are the only person who will find this funny', tm: '07:56' },
      { id: 'e1n', me: 1, t: 'I do find it funny', tm: '07:57' },
      { id: 'e1o', me: 0, t: 'I KNEW IT. main character behaviour from a dog', tm: '07:57' },
      { id: 'e1p', me: 0, t: "thursday. 8. don't be late i'll be dramatic about it and you'll hate it", tm: '07:58' }
    ],
    ch2: [
      { id: 'e2a', me: 0, t: 'the report is late.', tm: '07:12' },
      { id: 'e2b', me: 1, t: 'it needs a figure from accounting. not from me.', tm: '07:20' },
      { id: 'e2c', me: 0, t: "i don't care where it comes from.", tm: '07:21' },
      { id: 'e2d', me: 0, t: 'ten.', tm: '07:21' },
      { id: 'e2e', me: 1, t: "you'll have it at ten.", tm: '07:23' },
      { id: 'e2f', me: 0, t: 'and drop the tone in the email.', tm: '07:24' },
      { id: 'e2g', me: 1, t: 'my email was polite.', tm: '07:26' },
      { id: 'e2h', me: 0, t: "it was precise. there's a difference.", tm: '07:27' },
      { id: 'e2i', me: 1, t: 'noted.', tm: '07:29' },
      { id: 'e2j', me: 0, t: "eat something before it. you go quiet when you're hungry and then everyone suffers.", tm: '07:31' }
    ],
    ch_rain: [
      { id: 'e3a', me: 0, t: 'heard the report is the talk of the paddock today lol', tm: '08:02' },
      { id: 'e3b', me: 1, t: "it's a report", tm: '08:05' },
      { id: 'e3c', me: 0, t: "it's a report and you've made it a personality 😭", tm: '08:06' },
      { id: 'e3d', me: 0, t: '', tm: '08:06', voice: '0:14' },
      { id: 'e3e', me: 1, t: "I'm not listening to that", tm: '08:08' },
      { id: 'e3f', me: 0, t: "you will. it's 14 seconds of me being right", tm: '08:08' },
      { id: 'e3g', me: 0, t: 'also alex is in a mood. a proper one. coffee and no eye contact mood', tm: '08:09' },
      { id: 'e3h', me: 1, t: "he's always in a mood", tm: '08:11' },
      { id: 'e3i', me: 0, t: "true but this one's got range", tm: '08:11' },
      { id: 'e3j', me: 0, t: "elijah says you haven't eaten. he's dramatic but he's usually right", tm: '08:12' },
      { id: 'e3k', me: 0, t: "eat something. i'm not above sending a photo of the race suit as motivation", tm: '08:13' },
      { id: 'e3l', me: 1, t: "please don't", tm: '08:14' },
      { id: 'e3m', me: 0, t: 'too late. sent. look at the abs, look at the sandwich, choose the sandwich', tm: '08:14' }
    ],
    ch_elija: [
      { id: 'e4a', me: 0, t: 'Did you eat today?', tm: '13:10' },
      { id: 'e4b', me: 1, t: 'Coffee. Not hungry.', tm: '13:14' },
      { id: 'e4c', me: 0, t: 'We are not negotiating. Food is coming to your desk.', tm: '13:15' },
      { id: 'e4d', me: 1, t: 'You are overdoing it.', tm: '13:18' },
      { id: 'e4e', me: 0, t: 'I am your brother. Overdoing it is the job.', tm: '13:19' },
      { id: 'e4f', me: 1, t: 'You and Ryan both.', tm: '13:20' },
      { id: 'e4g', me: 0, t: 'He worries out loud. I worry quietly. Same result.', tm: '13:21' },
      { id: 'e4h', me: 1, t: 'Fine. But no soup.', tm: '13:23' },
      { id: 'e4i', me: 0, t: 'Soup.', tm: '13:23' }
    ],
    ch_mom: [
      { id: 'e5a', me: 0, t: 'Pick up my medicine on your way, and do not tell me you are busy.', tm: '10:02' },
      { id: 'e5b', me: 1, t: 'After work.', tm: '10:20' },
      { id: 'e5c', me: 0, t: 'And come by today. Or am I supposed to be upset?', tm: '10:22' },
      { id: 'e5d', me: 1, t: 'I will come. Not early.', tm: '10:26' },
      { id: 'e5e', me: 0, t: 'Call your aunt. She says you never call.', tm: '10:28' },
      { id: 'e5f', me: 1, t: 'Tonight. I promise.', tm: '10:31' },
      { id: 'e5g', me: 0, t: 'You always promise at night.', tm: '10:32' }
    ],
    ch3: [
      { id: 'e6a', me: 0, t: 'Thursday, four in the afternoon, we have the room.', tm: '09:12' },
      { id: 'e6b', me: 1, t: 'Book it.', tm: '09:20' }
    ]
  };

  var PH_NAMES = ['سيلين', 'لاکروفورد', 'لاكروفورد', 'سارا', 'lauretz', 'seyolql', 'sara', 'lacroix', 'دي لاكروفورد'];

  /* ===== نتايج جوجل لكل شخصية ===== */
  var PH_PEOPLE = {
    alex: {
      k: 'alex',
      m: ['alexander', 'koriba', 'الكسندر', 'كوريـبا', 'كوريبا'],
      info: {
        name: 'Alexander Koriba',
        alias: 'الكسندر هايدن كوريبا · Count Koriba',
        job: 'سائق فورمولا ١ · كوريبا جروب · لوكسمبورغ',
        facts: [['الرقم', '95'], ['الجامعة', 'أكسفورد'], ['العائلة', 'Koriba Group'], ['المتابعين', '12.4M']]
      },
      wiki: {
        url: 'ar.wikipedia.org › wiki › Alexander_Koriba',
        title: 'Alexander Koriba',
        sub: 'كونت كوريبا · سائق فورمولا ١',
        info: [['الاسم الكامل', 'Alexander Hayden Koriba'], ['المولد', '2006 · لوكسمبورغ'], ['اللقب', 'Count Koriba'], ['المهنة', 'سائق فورمولا ١ · وريث'], ['التعليم', 'هندسة · جامعة أكسفورد'], ['الرقم', '95']],
        sections: [
          {h: 'الحياة المبكرة', b: 'اتربى في بيت كوريبا بين لوكسمبورغ وأكسفورد. درس الهندسة وهو بيتدرب على العربيات، والمقابلات الأولى بتتكلم عن التزامه أكتر من موهبته.'},
          {h: 'المسيرة الرياضية', b: 'وصل لفورمولا ١ برقم 95، والتقارير بتوصفه بأنه أقل سائق بيتكلم أكتر من اللازم، وأكتر واحد بيفهم الملف قبل ما يتكلم.'},
          {h: 'الحياة الشخصية', b: 'مابيتكلمش عن حياته الخاصة، ومحدش عارف حاجة مؤكدة غير إنه وريث عبر Koriba Group وKoriba Capital & Estates.'}
        ],
        refs: ['Koriba Group — الموقع الرسمي', 'Formula 1 — ملف السائق']
      },
      results: [
        {id: 'alx_wiki', kind: 'wiki', to: 'wiki', title: 'Alexander Koriba - ويكيبيديا', url: 'ar.wikipedia.org › wiki › Alexander_Koriba', src: 'ويكيبيديا', date: 'آخر تحديث ديسمبر ٢٠٢٦', snip: 'الكونت الكسندر هايدن كوريبا، سائق فورمولا ١ برقم 95 ووريث مجموعة كوريبا. درس الهندسة في أكسفورد.'},
        {id: 'alx_ig', kind: 'ig', to: 'igapp', title: '@alexanderkoriba · إنستجرام', url: 'instagram.com › alexanderkoriba', src: 'إنستجرام', date: '', snip: '١٢٤ منشور · ١٢٫٤ مليون متابع. Driver @KoribaRacing. التعليقات مقفولة معظم الوقت.'},
        {id: 'alx_rm', kind: 'news', title: 'Richard Mille تعلن شراكة مع الكونت الكسندر كوريبا', url: 'watchwire.example › koriba-richard-mille', src: 'WatchWire', date: '2026-11-18', snip: 'العلامة السويسرية أعلنت الشراكة مع السائق البالغ ٢٠ سنة، والإعلان اتصور في معرض في لوكسمبورغ من غير حضور صحفي.'},
        {id: 'alx_ox', kind: 'article', title: 'هندسة ومسار: الكونت في أكسفورد', url: 'oxford-review.example › koriba', src: 'Oxford Review', date: '2026-06-02', snip: 'زملاؤه بيقولوا إنه بيحضر المحاضرات وما بيتكلمش، وإن المشروع اللي سلمه كان أدق واحد في الدفعة.', body: ['في قسم الهندسة، الاسم بيظهر في الكشف وما بيتكررش في الكلام.', 'المشروع اللي سلمه كان عن توزيع الحمل في الهياكل، والدكتور قال إنه من أقل الأوراق اللي توصل له.'], quote: '«الهدوء عنده مش غموض. ده تركيز.» — دكتور المادة'},
        {id: 'alx_team', kind: 'news', title: 'داخل الجراج: كوريبا ودي لورنتز', url: 'paddock.example › koriba-de-lorentz', src: 'The Paddock', date: '2026-09-27', snip: 'الاتنين زملاء في نفس الفريق، والتقارير بتوصف التفاهم بينهم بأنه أقل حاجة بيتكلموا عنها.'},
        {id: 'alx_heir', kind: 'news', title: 'من هو وريث Koriba Capital & Estates؟', url: 'moneyline.example › koriba-heir', src: 'Moneyline', date: '2026-10-05', snip: 'ملف عن المجموعة والمكان اللي بيشغله الوريث فيها، والتعليق الرسمي اتأجل مرتين.'}
      ]
    },
    lydia: {
      k: 'lydia',
      m: ['lydia', 'grimaldi', 'ليديا', 'جريمالدي'],
      info: {
        name: 'Lydia Koriba Grimaldi',
        alias: 'ليديا كوريبا جريمالدي',
        job: 'عارضة · سفيرة ديور · لوكسمبورغ',
        facts: [['المتابعين', '50M'], ['العلامة', 'Dior'], ['المدينة', 'لوكسمبورغ'], ['العمر', '17']]
      },
      wiki: {
        url: 'ar.wikipedia.org › wiki › Lydia_Koriba_Grimaldi',
        title: 'Lydia Koriba Grimaldi',
        sub: 'عارضة · سفيرة ديور',
        info: [['الاسم الكامل', 'Lydia Koriba Grimaldi'], ['المولد', '2009 · لوكسمبورغ'], ['المهنة', 'عارضة · سفيرة علامة'], ['الوكالة', 'Dior Beauty'], ['العائلة', 'Andrea Grimaldi — رئيسة تحرير مجلة أزياء'], ['المتابعين', '50 مليون']],
        sections: [
          {h: 'البداية', b: 'ظهرت في مجلة والدتها Andrea Grimaldi وهي صغيرة، وبعدها بدأت تمشي عروض وهي طالبة. الناس لاحظتها الأول بسبب الهدوء في الصور مش الصوت.'},
          {h: 'ديور', b: 'بقت سفيرة ديور في الأزياء والجمال، وحملاتها بتتصور في لوكسمبورغ وباريس. الانتقاد الأساسي إن الصور بتشبه بعضها.'},
          {h: 'الحياة الشخصية', b: 'عايشة في لوكسمبورغ، وبتنشر عن العيلة والكتب أكتر من المناسبات. صديقة مقربة للكونت الكسندر كوريبا بحكم العيلة.'}
        ],
        refs: ['Dior Beauty — الحملات', 'Grimaldi Magazine — أرشيف']
      },
      results: [
        {id: 'lyd_wiki', kind: 'wiki', to: 'wiki', title: 'Lydia Koriba Grimaldi - ويكيبيديا', url: 'ar.wikipedia.org › wiki › Lydia_Koriba_Grimaldi', src: 'ويكيبيديا', date: 'آخر تحديث نوفمبر ٢٠٢٦', snip: 'عارضة وسفيرة ديور، بنت Andrea Grimaldi رئيسة تحرير مجلة أزياء، وعايشة في لوكسمبورغ.'},
        {id: 'lyd_ig', kind: 'ig', to: 'igapp', title: '@lydiakg · إنستجرام', url: 'instagram.com › lydiakg', src: 'إنستجرام', date: '', snip: '٥٠ مليون متابع · ٢١٤ منشور. Dior ambassador. لوكسمبورغ.'},
        {id: 'lyd_dior', kind: 'news', title: 'ديور تختار ليديا كوريبا جريمالدي لحمله الجديد', url: 'fashionwire.example › dior-lydia', src: 'FashionWire', date: '2026-12-02', snip: 'الحملة اتصورت في باريس على يومين، والمصور قال إنها خلصت اللقطات في نص الوقت المتفق عليه.'},
        {id: 'lyd_int', kind: 'interview', title: 'ليديا: «مابحبش أتكلم في الصور»', url: 'grimaldi.example › lydia-interview', src: 'Grimaldi Magazine', date: '2026-08-14', snip: 'مقابلة مع مجلة والدتها عن الشغل والسفر والمدرسة، وفيها بتقول إنها بتقرا أكتر ما بتتصور.', body: ['سألوها عن الفرق بينها وبين الصور اللي بتنزل، فقالت إن الصورة شغل والتاني حياتها.', 'عن المدرسة قالت إنها بتحب الأيام اللي مفيش فيها تصوير، وإن أصحابها ما بيعاملوهاش كنجمة.'], quote: '«الصورة شغل. الباقي مش للناس.»'},
        {id: 'lyd_gossip', kind: 'news', title: 'هل ليديا جريمالدي هتوقف التمثيل بالعيلة؟', url: 'thetalks.example › lydia-grimaldi', src: 'The Talks', date: '2026-10-21', snip: 'كلام من غير مصدر واضح إنها رفضت شغل مع مجلة والدتها، والحساب الرسمي ماردش.'},
        {id: 'lyd_week', kind: 'news', title: 'لوكسمبورغ في أسبوع الأزياء: ليديا على أول صف', url: 'runwayline.example › lux-fashion-week', src: 'RunwayLine', date: '2026-09-09', snip: 'حضرت عرضين بس، وقعدت في الصف الأول في واحد منهم، ولبسها كان أبسط حاجة في القاعة.'}
      ]
    },
    rain: {
      k: 'rain',
      m: ['ryan', 'de lorentz', 'راين', 'ريان', 'لورنتز'],
      info: {
        name: 'Ryan De Lorentz',
        alias: 'راين دي لورنتز',
        job: 'سائق فورمولا ١ · مرسيدس-AMG · لوكسمبورغ',
        facts: [['الرقم', '53'], ['الفريق', 'Mercedes-AMG'], ['العربية', 'AMG GT R'], ['المولد', 'سويسرا']]
      },
      wiki: {
        url: 'ar.wikipedia.org › wiki › Ryan_De_Lorentz',
        title: 'Ryan De Lorentz',
        sub: 'سائق فورمولا ١ · رقم 53',
        info: [['الاسم الكامل', 'Ryan De Lorentz'], ['المولد', '2007 · سويسرا'], ['الإقامة', 'لوكسمبورغ'], ['المهنة', 'سائق فورمولا ١'], ['الفريق', 'Mercedes-AMG'], ['الرقم', '53']],
        sections: [
          {h: 'البداية', b: 'اتولد في سويسرا وبدأ الكارتنج بدري. انتقل للوكسمبورغ قبل ما يوصل لفورمولا ١، ولسه بيعتبر سويسرا بلده في المقابلات.'},
          {h: 'المسيرة', b: 'وصل برقم 53، وأول موسم ليه اتكلموا عنه أكتر بسبب سرعته في اللفة الواحدة. زميله في الفريق الكسندر كوريبا.'},
          {h: 'خارج الحلبة', b: 'بيركب Mercedes AMG GT R، وبيظهر في فيديوهات الفريق أكتر من المقابلات الرسمية. الجمهور بيحبه لأنه بيضحك في مكان مايتضحكش فيه.'}
        ],
        refs: ['Mercedes-AMG — الفريق', 'Formula 1 — ملف السائق']
      },
      results: [
        {id: 'ryn_wiki', kind: 'wiki', to: 'wiki', title: 'Ryan De Lorentz - ويكيبيديا', url: 'ar.wikipedia.org › wiki › Ryan_De_Lorentz', src: 'ويكيبيديا', date: 'آخر تحديث ديسمبر ٢٠٢٦', snip: 'سائق فورمولا ١ برقم 53 مع مرسيدس-AMG، اتولد في سويسرا وعايش في لوكسمبورغ، وزميله في الفريق الكسندر كوريبا.'},
        {id: 'ryn_ig', kind: 'ig', to: 'igapp', title: '@ryandelorentz · إنستجرام', url: 'instagram.com › ryandelorentz', src: 'إنستجرام', date: '', snip: '٣٨٦ منشور · ٨٫١ مليون متابع. @MercedesAMG. عربيات وكلاب وضحك.'},
        {id: 'ryn_team', kind: 'news', title: 'راين دي لورنتز: الزميل اللي بيضحك في الجراج', url: 'paddock.example › de-lorentz-profile', src: 'The Paddock', date: '2026-11-03', snip: 'ملف عن السائق السويسري اللي بيملا الفراغ في الفريق، وعلاقته بكوريبا اللي أقل حاجة بيتكلموا عنها.'},
        {id: 'ryn_car', kind: 'article', title: 'AMG GT R: عربية راين دي لورنتز اليومية', url: 'drivewire.example › de-lorentz-gtr', src: 'DriveWire', date: '2026-07-19', snip: 'بيستخدمها في لوكسمبورغ، وبيقول إنه بيحبها لأنها مش عربية عرض.', body: ['العربية اللي بيظهر بيها أكتر من غيرها هي AMG GT R، وبيوصفها بأنها عملية أكتر من شكلها.', 'في المقابلة قال إنه بيسوق بنفسه في لوكسمبورغ عشان المدينة صغيرة، وإنه بيكره السواق.'], quote: '«لو محتاج حد يسوقني، يبقى أنا مش راكب عربية.»'},
        {id: 'ryn_swiss', kind: 'news', title: 'من سويسرا للوكسمبورغ: طريق راين', url: 'swisssport.example › de-lorentz', src: 'SwissSport', date: '2026-05-30', snip: 'عن سنين الكارتنج والحاجة الوحيدة اللي اتغيرت بعد فورمولا ١: بقى بيتكلم أقل في المقابلات.'},
        {id: 'ryn_gossip', kind: 'news', title: 'الجمهور لاحظ: كوريبا ودي لورنتز في نفس الفيديو', url: 'fansphere.example › paddock-friendship', src: 'FanSphere', date: '2026-10-12', snip: 'مقطع من حساب الفريق وصل ٤ مليون مشاهدة، والتعليقات كلها بتسأل عن الاتنين.'}
      ]
    }
  };

  function phPerson(q) {
    var t = String(q || '').trim().toLowerCase().replace(/@/g, '');
    if (!t) return null;
    var ids = ['alex', 'lydia', 'rain'];
    var first = {
      alex: ['alexander', '\u0627\u0644\u0643\u0633\u0646\u062f\u0631'],
      lydia: ['lydia', '\u0644\u064a\u062f\u064a\u0627', '\u0644\u064a\u062f\u0627'],
      rain: ['ryan', '\u0631\u0627\u064a\u0646', '\u0631\u064a\u0627\u0646']
    };
    var i, j;
    for (i = 0; i < ids.length; i++) {
      for (j = 0; j < first[ids[i]].length; j++) {
        if (t.indexOf(first[ids[i]][j]) >= 0) return PH_PEOPLE[ids[i]];
      }
    }
    var hit = null, hits = 0;
    for (i = 0; i < ids.length; i++) {
      var pn = PH_PEOPLE[ids[i]];
      for (j = 0; j < pn.m.length; j++) {
        if (t.indexOf(pn.m[j].toLowerCase()) >= 0) { hit = pn; hits++; break; }
      }
    }
    return hits === 1 ? hit : null;
  }

  function phMatches(q) {
    var t = String(q || '').trim().toLowerCase().replace(/@/g, '');
    if (!t) return false;
    if (phPerson(q)) return true;
    for (var i = 0; i < PH_NAMES.length; i++) {
      if (t.indexOf(PH_NAMES[i].toLowerCase()) >= 0) return true;
    }
    return false;
  }

  function phGResults(w) {
    var pn = phPerson(PH.gq);
    if (!Array.isArray(w.phone.gweb) || w.phone.gwebV !== 2) { w.phone.gweb = PH_GWEB; w.phone.gwebV = 2; }
    var list = pn ? pn.results : w.phone.gweb;
    if (PH.gtab === 'news') return list.filter(function (e) { return e.kind === 'news' || e.kind === 'interview'; });
    return list;
  }

  function phGOpen(w, e) {
    if (e.to === 'wiki') { phNav('gpage', 'wiki'); return; }
    if (e.to === 'igapp') {
      var pnIg = phPerson(PH.gq);
      phNav('igapp', pnIg && pnIg.k ? pnIg.k : '');
      return;
    }
    phNav('gpage', e.id);
  }

  function phGSearch(w, top) {
    if (!PH.gtab) PH.gtab = 'all';
    if (PH.gq === undefined) PH.gq = 'Sara De Lauretz';
    var box = el('div', { class: 'lh-ph-app g' });
    var head = el('div', { class: 'lh-g-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': 'رجوع', onclick: function () { PH.stack.pop(); draw(); } }, '→'));
    var bar = el('div', { class: 'lh-g-bar' });
    add(bar, el('span', { class: 'lh-g-g' }, svgG()));
    var qi = el('input', { type: 'text', class: 'lh-g-in' });
    qi.value = PH.gq || '';
    qi.addEventListener('change', function () { PH.gq = qi.value.trim(); save(); draw(); });
    qi.addEventListener('keydown', function (e) { if (e.key === 'Enter') { PH.gq = qi.value.trim(); save(); draw(); } });
    add(bar, qi);
    add(head, bar);
    add(box, head);
    var tabs = el('div', { class: 'lh-g-tabs' });
    [['all', 'الكل'], ['img', 'صور'], ['news', 'أخبار']].forEach(function (t) {
      add(tabs, el('button', {
        class: 'lh-g-tab' + (PH.gtab === t[0] ? ' on' : ''), type: 'button',
        onclick: function () { PH.gtab = t[0]; draw(); }
      }, t[1]));
    });
    add(box, tabs);
    var body = el('div', { class: 'lh-ph-body g' });
    if (!phMatches(PH.gq)) {
      add(body, el('p', { class: 'lh-g-none', text: 'مفيش نتايج لـ «' + (PH.gq || '') + '»' }));
      add(body, el('p', { class: 'lh-g-nonesub', text: 'جرّبي: Sara De Lauretz · Alexander Koriba · Lydia Koriba Grimaldi · Ryan De Lorentz' }));
      add(box, body);
      return box;
    }
    if (PH.gtab === 'img') {
      var ig = el('div', { class: 'lh-g-imgs' });
      var pics = [];
      (w.ig.posts || []).forEach(function (p) { if (p.img) pics.push(p.img); });
      if (w.ig.avatar) pics.unshift(w.ig.avatar);
      if (!pics.length) for (var k = 0; k < 6; k++) pics.push('');
      pics.slice(0, 9).forEach(function (src) {
        var c = el('div', { class: 'lh-g-imgcell' });
        if (src) add(c, el('img', { src: src, alt: '' }));
        else add(c, el('span', { text: 'صورة' }));
        add(ig, c);
      });
      add(body, ig);
      add(box, body);
      return box;
    }
    var panel = el('div', { class: 'lh-g-panel' });
    var ptop = el('div', { class: 'lh-g-ptop' });
    var pav = el('div', { class: 'lh-g-pav' });
    var src2 = pn0 ? ((PH_IGP[pn0.k] && PH_IGP[pn0.k].avatar) || '') : (w.ig.avatar || w.wiki.photo || '');
    if (src2) add(pav, el('img', { src: src2, alt: '' }));
    else add(pav, el('span', { text: pn0 ? String((pinfo.name || '?').slice(0, 1)) : 'س' }));
    add(ptop, pav);
    var pn0 = phPerson(PH.gq);
    var pinfo = pn0 ? pn0.info : null;
    var pi = el('div', { class: 'lh-g-pinfo' });
    add(pi, el('p', { class: 'lh-g-pname', text: pinfo ? pinfo.name : 'Sara De Lauretz' }));
    add(pi, el('p', { class: 'lh-g-palias', text: pinfo ? pinfo.alias : 'سارة دي لاكروفورد · صانعة محتوى' }));
    add(pi, el('p', { class: 'lh-g-pjob', text: pinfo ? pinfo.job : 'صانعة محتوى ومدربة · الإسكندرية' }));
    add(ptop, pi);
    add(panel, ptop);
    var facts = el('div', { class: 'lh-g-facts' });
    (pinfo ? pinfo.facts : [['المتابعين', celShort(w.ig.followers || 0)], ['المنشورات', String(w.ig.posts_count || 0)], ['إنستجرام', w.ig.handle || '']]).forEach(function (f) {
      var c = el('div', { class: 'lh-g-fact' });
      add(c, el('span', { class: 'lh-g-fv', text: f[1] }));
      add(c, el('span', { class: 'lh-g-fk', text: f[0] }));
      add(facts, c);
    });
    add(panel, facts);
    var plinks = el('div', { class: 'lh-g-plinks' });
    add(plinks, el('button', { class: 'lh-g-chip', type: 'button', onclick: function () { phNav('gpage', 'wiki'); } }, 'ويكيبيديا'));
    if (!pn0) {
      add(plinks, el('button', { class: 'lh-g-chip', type: 'button', onclick: function () { phNav('igapp'); } }, 'إنستجرام'));
      add(plinks, el('button', { class: 'lh-g-chip', type: 'button', onclick: function () { w.tab = 'wiki'; save(); draw(); } }, 'المقالة كاملة'));
    }
    add(panel, plinks);
    add(body, panel);
    var list = phGResults(w);
    add(body, el('p', { class: 'lh-g-count', text: 'حوالي ' + (12400 + list.length * 137) + ' نتيجة (٠٫٤١ ثانية)' }));
    list.forEach(function (e0) {
      var row = el('button', { class: 'lh-g-res', type: 'button', onclick: function () { phGOpen(w, e0); } });
      var tt = el('span', { class: 'lh-g-rtitle' });
      add(tt, el('span', { text: e0.title }));
      if (e0.kind === 'news') add(tt, el('span', { class: 'lh-g-badge', text: 'أخبار' }));
      if (e0.kind === 'interview') add(tt, el('span', { class: 'lh-g-badge soft', text: 'مقابلة' }));
      add(row, tt);
      add(row, el('span', { class: 'lh-g-rurl', text: e0.url }));
      add(row, el('span', { class: 'lh-g-rd', text: e0.snip || '' }));
      add(row, el('span', { class: 'lh-g-rmeta', text: (e0.src || '') + (e0.date ? ' · ' + phDate(e0.date) : '') }));
      add(body, row);
    });
    add(body, el('p', { class: 'lh-g-more', text: pn0 ? ('نتايج أكتر عن ' + pinfo.name + ' في تاب الأخبار.') : 'نتايج تانية عن سارة دي لاكروفورد موجودة في تاب المقالات.' }));
    add(box, body);
    return box;
  }

  function phGPage(w, top) {
    var id = top.id || 'wiki';
    var box = el('div', { class: 'lh-ph-app g' });
    var head = el('div', { class: 'lh-g-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': 'رجوع', onclick: phPop }, '→'));
    var bar = el('div', { class: 'lh-g-bar' });
    add(bar, el('span', { class: 'lh-g-g' }, svgG()));
    add(bar, el('span', { class: 'lh-g-qmini', text: PH.gq || '' }));
    add(head, bar);
    add(box, head);
    var body = el('div', { class: 'lh-ph-body g' });
    if (id === 'wiki') {
      var pnW = phPerson(PH.gq);
      var wkW = pnW ? pnW.wiki : w.wiki;
      add(body, el('p', { class: 'lh-g-urlline', text: wkW.url || 'ar.wikipedia.org › wiki › Sara_De_Lauretz' }));
      add(body, el('p', { class: 'lh-g-ptitle', text: wkW.title || 'Sara De Lauretz' }));
      add(body, el('p', { class: 'lh-g-psub', text: wkW.sub || '' }));
      var inf = el('div', { class: 'lh-g-inf' });
      ((wkW.info || []).map(function (r) { return Array.isArray(r) ? { k: r[0], v: r[1] } : r; })).forEach(function (r) {
        var rr = el('div', { class: 'lh-g-infrow' });
        add(rr, el('span', { class: 'lh-g-infk', text: r.k }));
        add(rr, el('span', { class: 'lh-g-infv', text: r.v }));
        add(inf, rr);
      });
      add(body, inf);
      (wkW.sections || []).forEach(function (sc) {
        add(body, el('p', { class: 'lh-g-ph', text: sc.h }));
        add(body, el('p', { class: 'lh-g-pb', text: sc.b }));
      });
      add(body, el('p', { class: 'lh-g-ph', text: 'المصادر' }));
      (wkW.refs || []).forEach(function (rf) {
        add(body, el('p', { class: 'lh-g-ref', text: rf.t }));
      });
      add(box, body);
      return box;
    }
    var e1 = null;
    (w.phone.gweb || []).forEach(function (q) { if (q.id === id) e1 = q; });
    if (!e1) {
      ['alex', 'lydia', 'rain'].forEach(function (k) {
        (PH_PEOPLE[k].results || []).forEach(function (q) { if (q.id === id) e1 = q; });
      });
    }
    if (!e1) { PH.stack.pop(); return phGSearch(w, { app: 'google' }); }
    add(body, el('p', { class: 'lh-g-urlline', text: e1.url }));
    add(body, el('p', { class: 'lh-g-src', text: (e1.src || '') + (e1.date ? ' · ' + phDate(e1.date) : '') }));
    add(body, el('p', { class: 'lh-g-ptitle', text: e1.title }));
    add(body, el('p', { class: 'lh-g-plead', text: e1.snip || '' }));
    (e1.body || []).forEach(function (pp) {
      add(body, el('p', { class: 'lh-g-pb', text: pp }));
    });
    if (e1.quote) add(body, el('p', { class: 'lh-g-quote', text: e1.quote }));
    add(body, el('button', {
      class: 'lh-g-back', type: 'button',
      onclick: phPop
    }, '→ رجوع للنتايج'));
    add(box, body);
    return box;
  }

  /* ===== حسابات إنستجرام الشخصيات ===== */
  var IMG_LYDIA = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5Ojf/2wBDAQoKCg0MDRoPDxo3JR8lNzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzf/wAARCAHgAeADASIAAhEBAxEB/8QAGwAAAgMBAQEAAAAAAAAAAAAAAgMAAQQFBgf/xABBEAACAgECBAQEBAUDAwMCBwAAAQIRAyExBBJBcSIyUWETM0KBBSNykQYUUmKhQ4KxFSQ0JXPBkuE1Y4OistHS/8QAGAEBAQEBAQAAAAAAAAAAAAAAAAECAwT/xAAfEQEBAAMAAwEBAQEAAAAAAAAAAQIRMRIhQTIDQlH/2gAMAwEAAhEDEQA/AOQo8uOrbMGVfnfZnU5fAc/Ov+5iv7WeZ6WjFTww/SMjFPDFgYI/kwp60Nx/JWoCmtSItlEFK712JJLchdFC8lLFJVueP/GU1+J5b9Ee1STjqup4/wDiJL/qs66xRqJXNb0LS0KmtEMhsKsHj0lG/Rg5H+Qv1BfXDsLn8uvSZFDkflCk/wA3F9wci0iSemXGVKdi3kV//smJ+Jout2v6yNFreXcuFcrA+uXcPGriwg4yaWwXTckYrl3IqRGkim+oS0sqG7aLkqZFVqRqi7KkyoFkRTLRUSTo5uReKvVnSktGYZx8Tl0SN4OX9Cs30x9Ba0QTdyZEtDbmG9SFtEq//wCggkrCgqdPqDDVmvDBTjqFTHgctK1flNLhWNOL0etejCi1CKTewrLOptxenVFGLJJ45qatNPSh2bJzeJbS1FZvFddSov8AL5HulYGjFauuqtDovbsZcMueEa3Tf7D8T9TGUdMKrH5l9w/qF4vMhnU510gZfUyRbv7Fy6kS37BPoo7aka37FrZFPd9g0VPyyFY9UhuTyzoVDfQrH1r+lEb8UV7F1oifWuxl0Bi0jL9QOXWRePZ9ysnmLU+Lw7svLv8AYmLdlT3IEcJ/5OU6WFeF+xzuFX/cZWdGHy2P6dP58Jz+VfqQv68ozKr5P1C0tcj9xCvocG5Q0RhzRf8AMwNsb5E/YyZ3+fj7hk/Dpig/YtacPdXuDi0wxGYvk/cBatxTa6FPcYwG76EEq0XFIm25FVgXWjR43+IouP4nr1ge0i9zyP8AFC/9Sj+g3ErlNXFEjuW9IoqLI0KnzwBmvy5fqDXmgBN+Cf6gBm/Cisms8RHrFEn5sXcsSnQ87CWkH+sCPnYTfhl+pEaKr8yfcLH5WV9cu5cNmEMiwnECKsOWiI1FRdORJasGOsi29QLIyk9CN0kBHsRFdLIii3sYMskrj1rU3ydRfY5c2/iSs3g5f0Li/Gw0LbqQVs6OS2XFWwWHj10AKNc2uiZtwQ5Yt2jIoaWv8mzh5KaTap7MAMuS2pJ6VT7ieZtW90DxDccko1SYtSdUAbdgzfLr6ETsGT5lRAzE+WbXQ0Y3q17GNtp2uqH45bX10JVx6di832GisXnr2HVqc67zhctLLi9PsVLZkgQ+jT01I9mRFS3ClZNFMDHui8usX3Kxbovxj62dCl5/sToRfM+xmOheLy3/AHFT84WNeBfqBm/G0VBQ0kyp+ayQdtlzB8J4PXNmfudOCrEzmcFpLK/7jqL5Pcz/AE6v8+M2ZV8Ov6hN+GevUbl82Ne4heWX6ixK+jY14F1a9TBxDrisfc6MU+Qw8TBfGxt78wZOwa4I37jIP8p1vYrhreHtJoZiafMl6kFyfruAlqHKLvdEUNPMUUwW9K9wqp6g1qBNeU8r/FLS43E/7D1yVqjyX8XQ5eLw+8WanUrj8yaJEBLQPGFhlU8YGR+Ga/uCb+X3Ayf6i9yKD6C5+bF3B+guf+n3LGTo+dl34ZL3QK87Ceil3RGi/wDUkvcPFq5A/wCowse8gD2Yc6ruBZbkuXYjUTGqk1XQtokKbZPUn1QbEexCFQKfQIlIgC5vf0owyXNKU1tdGviJKKfYRjjFRlCT0eq7nbHjhl1nmtWmCpaDJK9evoJkmnZpzHYeLcSmHGQG7Ck6RfEXgldUpaisM9mas8FlxXrsFZczWWKyLetTLbG6wVMHRvYCovqW2imtQSA2/L2CjJ8jXVbC5PQkXTsDbgnzS5vY0J6mHBKsleptRyydsL6DJaP3JDr7FSejLh1I19GDPcvoU9wpGXysmHWSJm2+5eJeJF+M/WpkqpvsSy95zvojDZeLZdwJedsOGkYfcGfmZUXiWrJkdae5ePYDLq/uX6l4HgdVk/UdLbGjn/h68E/1HRn8pGc+tfz4zZl+Zj+5nXkfvIdllWWC9hK+Xf8Aca+I+lwjFxTMXFRXxYNLTmNkF4DPxT1g/wC4jKuGS+DJf3sbiUVknp7iOEdxyr0mxkdc016xIo+VS1KcV0TCTpFNhEjUX5dO4UuRu0gL19CJ+oUTPL/xlH83hpezR6h7Hm/4wXg4R90zWLOTzXQuGgPqWig5PWHcHLr8Qj+nuXk3mGil5Ap7Y37lR8hctccX6NCMm3+YW26l9gV8wN7T+xGi0/zGFj80iq/MdFw88kAxalzSpcoG0khlUiNRWJNNsKWzJFJ3QCWrsiptoTclakS3Kiiiya1qBl4xWgZK8SdapD8kOZK+gunCLTV0dJfTjlGS6bXUBjM0fFfqItrc6RzW4+hNYrYtSDu+lhExSt1sdPDP8txdUYccIT35kHOHwUv+aCgz8t+ETsy8k+boL5tSAmyWCWBaZRT01Ra1AZXLTTZ0MU+eCZjlH8tr+kdwcnUoPpqjOU9OmF1TJbBQe4L9y4dTm2Ip6MsFt6hSsr8K7h4VckBk1S7jcHmQqTp9a/cp6Sn2Lk9QW7c+xmNhhrGFe4EvNqMx+WFCsj8RpKNAZG0/uFDVA5NnY+peD/Dvkv8AUbpvwGH8O1wfc25PKkZy/TeH5ZcqvLH9LFQX5Wv9Q6fzl7RFJ+CPc0y+l443DUycWmkvZm3F5U19zHx3lbIgODi7y1/WOgvz3+kDhfNl7p/4GRaXEK39JBbA67jJJABAvcq/F7F1ZKSCiWsdTgfxek8HCtP6mj0C8tWcH+LUv5LA/TI/+C49SvKdS1qURaM0gt+XuFlWs+wO3L+oZPzT/SRohaYy5v8AJXdEXyyp/I+6KydX5oWTRz7E+tF5d5UvpI0D6/sSHzGV9a7Fx0ysBjWthPygvVly+Xp6mWouDqLKi7sLRR2BhowqnpImyLn5ilsIlUtwnsBaT1AyZUrpl1anlIuU1FNmfJL4ibQvLxGlL1M7yOzrMXHLLbRkcWnbSozTjrRSk7GWpJVubcwKNr3KqSejYcXTokgLxZMsNpfZjHxOSXhlGxURi22ACU1J01TAkjWsSzQbXmSM84OG60ewCtSXqXoSUdAqrtUHjWoEdWNiqa9ANEoutOrQUVyZ4+lNFwkpNa7MbJJztehit4+1Pb7l414X3KewUPL9zm6C6gy8obAb0Ck5No9xmHdC8nQZg8yF4k60UC9HkDgr3BltNmY2CD0iKn5mOVJRFS8xpLwePQXxDqL+4yD0F8T5X2H1m8H+Hp/AXc35fpMPAf8AjwNuR6oxl+nTD8s2T5r/AECk6hBMbkdZZ/pAWqx9jTP19KwvwGbjV4DRiVQEcWn8NutglDgpSnT3SLtfzEewGDzSf9qLdrNjb31BDnvuVpd2W3QDbrQgmrZX/wAF2U/YirbrQ4v8Vq/w6H/uHZOP/FK/9NTXSaNTrNeRejK6lvUiSs0i38tv3QeR+Kf6QH5GHPzP9JGi4v8AL+wMl+S+5FpBk/0WWIc34ohT3l+kFq+UJ7v9JFA9JrsXf5hTduP6SSXjXYBl6Bwa5dRdeEZBJJXoZrUFXt9yorXUZOPNGk9BVVKiLUy6MVzUw80qbbMOfP4qSa+50xx25556FnzJNpMxyySfUrJO2BZ2k04XLaNshRZWUW5adMi0RQB6PuTVPUqG4xpMiqqxkduoKVPXYaloRRY28ck1tZolBZobpN/8mfE4u45L9/UZKM8U9XcZbSWt9yjHkxSxyfMqaIknRvlGOTHXOr7mf4LhKnqvVgZ4RSmr2s05VBQ5o7N6dgZuEU0qtiJ5HSV6LYBkJ1JdzWpLlbRzk3dmjHJqLbenoZs21jdNCldJUHHy17mKWRc8eT7m2O33MWadJdmUBLRBXsDPqZaKyPSIzB5hOT6RmFipOtUXfcBrwzsuHQqbrHMzHRHpy9hElbY99Owl7s0xeDgtBXEPwvToOhokJ4ryy7CdMuH8Fpw8DVlfi+xm4XTDjs0ZNG36Gcut4/lnyazye0QY7Q7F5HTy9kDHeN/0mmX0vB5TPxnlfY0YLpiOL1TT6ozEpGB+L/8ATQyfzMb9xOC/iR/9t/8AI7I6lj7i9IawGMa11QsgqibF0wZf5Au9Gcr+JfF+FSfRTR1L0OZ+PO/wnP3RrHqPHS8xXUm2pNzSLfkYb1n/ALQG/DIKXmX6QpSfhZF8mXYqOzCj8qXYBifhiMlv/tYteSHYY14l7pkUp7w7Fz8y7FbcnYkvmLsAxawCSbBWzoOEmmkjLUMx3HRgvzWWpc02gM8lCLdkk9rb6ZuMza8qZz5yt2MyTUpCpPU9Umo8mV3Qyab0KL5XvRfJpbKyGgqomyKAjKIQKi0HYpJ+GTq9mJr3IBo8r5Z7rRjIKhcJLIq+tL9xmHxrRaroTQKcG6nHRoZizPGmppuL6pWSDSlyyXLewc1yx8NOwpWaWOWuKSp9KMspST1k39wsqt3rF+3UQ3JegB84LVlXYUY2REx7jZYsj1rT3DjGHhS1b3SLlByk4ttKtrCwnBFyyJdLOhHavcRCKjXLoNg369TnlXXAxbg5N0F1AnuZjdKy7xDxbgZfMhmFa37FqTrRj1pEn8qXcHHKmtAp/Kl3MfWw1r9hN2PvxPsZzSU2GyE8TpGXYfjV0I4l+GXYY9TLjTw3yodh83qJwaY4L2GzqjN/TU/LLk2ylxu436FT2ydwl5vsjVSPpOLVIVxa0GYJJrQnEK/2IjDgdPH6tNB53TxvfxCY3eP9TQ/NXJB9eZEI0zTV0Ka9WOk7bFqm3ZANFNFvTqU2BX3OX+PQb/DOIfSkdRasw/jev4VxK9Imp1K8Pe1lvV6FMq9TaDuovQub8UewLfhfYuTvl7EUtdQofLl2Bh1ChpCXYqDvwQ7DG9Y9mLj8uD9g/qiZaA7XIXPzrsSf0Az86Abie5adSQOPqTVkU7lat+qMvFyagaeZOlepn4tXGy49TPjnS9fUCrYUi4o9DyijFdXoXKKavVLomU+X1I582t9goZJN+wtp9BqTVSRSSrUICtN1sVQdV+xS1AGiUM5b2KUdAATp31HRm1JTj66pipLWiLRgbsmWGbGumSLJwudpVJXW69jFzNO7C5mpKUXT9iK25o4ckeaEqb9eglcPBxbbba2qqLjyZVzXT60wcihTrIpP02Cl/CUdeX92SLp9CvEnv/kin6gFHzIZJpybhL/6hV+hE+aSX+CBuOUrV1Q+DMlVLcdDIlSszlG8a1WDPdF06KepzdSp+dDsOt9hOT5po4dWmKY9SK8VhZH+S+4UV4n2AyfLS9zMaqno32EvqPejYitys0/Hsuxl4l+GRqj/APBk4n6vTRFx6XjVj2h00Q+WyYMIrmgv7UMyJUl7mb1ucZZeTI/7gt5aegL+XJP+sJ6SfY1WY+j8PH/JeVUVwz0VsPN5XoRHM6Y//dY3Pagmls0Ik3Fxb6ZUac9/BbXqSkOe7fqClq9Q4+JLsU0iCq0AasNsEoFaGP8AF0pfhnE/oZtehk/EfFwHEr+xlhXgrtIiTsi2RZuso/K+xH9JTej7Ft6QYAR3kFHSMgY+aXcuOqkiIZB3CAd+KIuHy4hyWse4+tKlqolT8yJ0V+pMnmRAUGFdA4tWE14tCNRI6TsvOuaJF5tS5ypX6AvHMy4+R69Rd6MvPlc53YF6HonHlvVz9gb2JdkrSyoOUqSpkj4XbfQBoqwDcrDuK0S3Eku+oGhO3or9yKta/YRGTTuyczTsB7hyx5n1AVJ29ilk0SlsiSadgSUau9wadX0I5NvUtaxr7hVRbjqhk+Wa5oils+5ItpUQR2nuXzFNFAFzWXFW9wBuODcW09UAU0lHwi42pJ+4b5tmRdK3sjTbhyOcewx0qE8Omot1uNlqjleu04XkX5lmjBonRnl5h+LyslXHpkLXM36C8l/DhXqMv8uSFy1hjT9SRqradyEvcdspiZBmnR2+xl4paPujVD/4MvE9V/cjU6mXG/ErnDsgpvxK/UHA38aC9Asusk/cx9dP8s0l4P8AeFXikBq4R/UF1kWsx9I4VbIbn22E8O9EOzW0EcnMrUk1tNMflV4mugvLpLJ7NP8AyackV8J6BBwVRTXoU7sKDTxQaX0lNXpZloEkV1Dap6sB7hFXrRn45KXC54r+h/8ABofqZuKb+Fl/Q/8Ag1OpePn8Xov2LZXQs0yp7PsXXhgyPZkXkgVQJ+Jlw3ZPqZIeZhBx+XEbvyv3FQ+Wu4xu1HuSdagJul/uKesooqb/AP5Ek1GpMIbjfLIN1dmZZoetDFkg/rRNL5De+gji5csGuo7mi/qRj4yalKkaxm6mWWoyMhbKVo7POLHFNO3XoHJLkXr1Jjjo7Kk9QAkUWVdgQqiyAUWQgVTL+5VBKqCJHfVBX4lQDbCdaEVbi02n0A60aYQbjzPrZnmtdALWxSV2FCLkhvwZLTq+gF4MSabl6UkSF/FpIOUXhai3qJk+XJUH9wH5Fy1KtGTDXP5RXLzUm3+5owwUUnvaM5VvGHEopPWi3sjk7FT+YaMT8LM8vmMfj8opiNPwyQM/LjovoypP5aRGqjekhTGvaQqiodHb7GTiH4v9yNkdmZM/mj+oY9Zyb8T/ADUxkl4v3Fw0yRQeR1bMfXScZNox7l3dg3pjQT2fc3WY+j8O9Wvc0ZdqMvDO9Wacute5lHNyK5Zb6Jf8mrIrxyXsZsqallv+k0L5T7BF4neGD9EW1roVw9fBiHLTUKGk3TFSpMZJ9UJkwLetGbjHy4sn6H/waUtDJ+IJ/ByfpZYzXg317kTBrV9y2bQW5W0I9y1sU1+Wu4VT87Kh5pFy85MfmYRI7LuNb0XcUtn3GuL5E6uhpS5NeL2kDkqaSsdzYUn5lerTiSKwydXG/dl0m2eOJVuX8L3OjDgVJXcWvaQT4CFazmn2sezUct4XvaEZVbfsdjLwahjb+KtPVHInpJ6msGMyGUt0FPcqCuSNsHLZJC5atsalSYqWjdBA9CiEAhCEAhCE6hVxTsrcJbWD1CLW5bXqUi3qRXQwcrxfDn4ai5RvqZMuOtY7PVFyyPJGHM9YqrKeXlhSSva/QK0Y4Y8OHG2/G9WgM3EqWdziqVfuZfiS9SVYBZcspzcn1KhFrUKEG2h7jGCq7YEhahbQ3E1aRnll1pPRdCsc/EtdehmxZdN9K9CNAQk2tQk9UcnbZT87H47oQ/mMfjdIVcR1oy5JOWMFPfsTIvFjRI0r6ZAF7RfcH2CHfSzJl88P1mp7Myz+fjT/AKjWKZN+HzWFm8kn7FYdZMmf5c+xznW/jLH/AEl7F9GvcuEfzMXpyknWtPqbYj6HwstP8mvI24ptHP4R6Rf9qOhJ+BexBzc7XPJesGPwNSwxfrFCc9LNV7xYzhteHj2FQ3hlWH7ltg4K+FXuW96M1QS27CnqNe9C3uAUdjPxqvG/0s0QqqFcRByjyrqmWJXz17yX9zKYeSHJkyLqpMDc6MCiym38P7lxLr8p9w1APzlQ0yBT8/2Atc9sIOLjzNSf1bGmE4uSUWkYZYoyk5KTVg/CyX4ZmtJt3Y8KsiVZ8T9uYOP4VN6qEJ9mjgvFxSWisKOTi8f9S7E0bjsz/DpQ34eX2FS4dx6ZY/dnOX4lxkP9Sa+5qx/xBxcFyud/qSY1V3DJPLGDXxp17qzkZr5236nWX45PKmskMT7xOXxU1PI5RSV9EaxYyZ34iY97oFPUZjVxNsCWuuwqWjY5K00Ly1emwC2QjIEQhCAQhCLcBrilhtC1Qx6YaEgMxq39mXljyyomN1JB8Uo8ycXdhSlKgq5kLWo6CIQPwp1fK6Za8G6H3JQ9jNJOTCmqa7A5JXtYCi1Ki3aICx4nLcZHFb18wuOWUVoTFkk5agjZjk3v03D+pCsFpScuo5rWLOVd5wp/MZogvCIfmbHx8iJVxSC0kyZE3OBcb+HLuTJplh2JFoPofcEP6AOoQxbMzz+fj/UaE/D9zNmf/cQNRMm3BTkwszrFPsDhaSJna+DkfsYnW7wrG/HD2iVdq/VlwVSjX9BX0o1WXu+Dd48bv6UdOXkWpyvw9/kY79Dpp3Egw51eaNdW0N4ZfkxXVCs+nEQf9w3hk/hR16tCoPh/JJV1K2kiYHSmr6hVbslUEtxct9dgpMF6kRIXYcktQKfqFGLKPn/FquKzr+9iKNf4muTj+JX/AOYzN0OjKkEvky7lRQV1iaIsKyaS19AVlh1iFKMpz8KexFw6S8TVmozVKWKW2g3FhhNpLJFd2K/l/wCkn8rKTrVFHQXAzb8M21/a7LnwueC0k33Rmx/h/FxV45fsy5Q/EcT1+Jp9zKmrHn2cYvuhc8VvxYIvsilx3F43443+qJF+Iyv8zDF9tC+wueHAvNgkuzM3FY4Rinj5vudD+e4eSqWKafs7B4rJw+bA4xlJS90WVMptxnuNhpAB6bjY+RG3Ibl0EZtXaVDE7lQOSICn7lFsoqIRohNQJetFxWpValxfLJANyX8NN9WKaobkkmlH0EsC79A4vmVPcWgoeZMKlcsg+ZOXsP8AgRnilLmSkns+plcHdED3z8vgbJCTi7aTE8zj4bBc2wrVOSlqkJlq9SYrkqW4LbUgHShywSirZUIqDjzbvVgRlK6TdMC2pW3bCOjFJR9A3tEVinzQDbdo43r0TgE25ux8X+WZ15maIrwolXEUPI+5WV/nR7FryruTJX8wv0ki0H0WBeqDb8KS9Ra3KlNXlXczzp8RDsOvw+9ikr4mN+jLErZjSorPpgn2KxSpP1JnTeCepmT23b6JTvJH9JE9ENwZOHTjJZuXJFVqh/xIy/1cMu6Oljlt6z8Ok/gRT6Nr/J1IOkcrgdIS9skkdKDdHNojil44P+5F8O6i16SYPFtrlb/qQXDq/ifrYoLCrlkrowm9SsTcZ5EG99zKlvVsAOQHUIvd0EnTXcB6SVB3sUeG/GV/6pxS/vZiOh+OR5fxfif1Wc+jozoS2Bk7i17hJgZHywbRPqhjnli3Wxf83GT8VfsLwycoW97GRS6xX7G2W7h8vA8q+I5p/wCDVjjwk/lcVGPtJHIWLFJ6w/YNcLh+lzj9zPpfbrS4Zz+XlxS7Son8vxWNWk2vaVnHfDteTL+5cYcVHWGW+0hpXVcs63i37OIqcoyf5mCH7UZYcV+I4tVztd7GP8Y4jbNjjLvAGxvBwstZYK/SxWXhOGl5HONhw/FsF/m8PCvbQfHjfw/LrU4P2dj2enC4vB8KdJ2gbrHqdL8QycJOKeLK5S9HE5WRtv2Os442aqoS8Td6BzktUtb6iu+xHIrIpJWC02rLi9S1K9wF1TIHV7A1QE1LiubUJqmHGlfpQCpu5WCXehW4EJre4UUk9S4Q5paukFMx5uV1JJr0ZJS52+RJAZMUsb12eotOtmyBjxSq2AoNsdjk3GVvpoDGXLr1AanGCVPWhEnpvq3qFCnNOTqN6i505NrboBbk+gO5EHjSvXYqNPD3y6GjqIx+GTXQe9f2OWU9u2F9AXmZoj5EZo7s0x8qMZOmK47fcrLrmfYuPTuVkV5pdiRaGekULh5g8j8MQdEVKYktBDdcVH9I1y8KMuSahmt+hrFnK6dHh8byPTbqa01ii48t829o48OOcFUbQ1fiF1bY1Yu5W54MU3bwwrsU+C4Z742uzM8PxJRe/wDgP/qKk7bWpPaensOFpSzJdMrOni2Why+HVZ86/vTOnhdoysZvxBL4bd9QuHajLJ3B/ENMUisDbk30aTBD8NPJkbW6I3qSLrI62aBk/cipKqtaMAKm0VGD6gRBqqsHltkapakHjfx//wDGM/vRzXodH+IK/wCrZWnvFHPbXU6Mhj1Km/A0ywZrwsToXwq/Lfca9NhXDaQkvccla1Rb1JwzHT9g6EwklKmN5o/1GdNSo0VVBJr10L0CopS6P/JTlLrr3Ka9ESmtwKfLLSUI/sBLFhWvw/8AIyxWaaUaW5Z1MtSMuWMefTRCJ10GylurX2Ey06Hd59gKLZOgFp0irKsiANMuT5mmBdFp6BD001Fe4M9ItL1F31Qx+LE31sBJa0KKYFt9SJveytyIKb8WVJS1oicXrypCyAHJyapaFJUtQbfqTVgW3poVqXVRKsA+Wi3pswb0KsI04ZtyVmuOzb9DDgT3s2QblGWvQ55R0woI9TTHyozQNEfKjnk74i9O5U2/iy7Fx0oGTuc9PQkKrItEKk6aGZJbdgIZMcJc2SHMixMqtKVKXK6CnLFNfmYNuqGR43h2qpxGx4nhqrn/AHRqemXPliwy25kgP5bG9ptd0dNw4ecbjOBSwYb3i+zLtPFzHwbrw5YsD+WyLZr9zrvgoS1jzfZgPgfRy/YeSeL2mHBxGPic2TLC4ySqjT8WUY2sTsbjnLVy1QeTNBJKEXb9WYbc/LmyZk4ywSQzH4X4014fQ0TzStVGOg3494vKr22AyQyfmJOMkvWg3kjzaRsk7cr6MtKiC+dteGCQD53o2l2CaK5WAFvZyZThGW7k+7C+1BRWgHkf4kxrHx0HW8DkHf8A4sVcTgl6waOBRpEJJeB/YtFN3GVAI4b6+5ojsZuG82Re5ojoy1Ikoc0ZLrV2YnPJB03Xc3x8zEZcakn7FlLFQzz5fpYcc7S8UJfYRjxprUP4LvSTRfTPs748Xs2g1lTW6f3E/BmtmmvcVLHJfT+xNRd1rU99DNlm5SfoAm4L6kD8Tm06msYxlkqWi2FN3uNlr1Fyj9jbBbIE4UVQVRC6LS02CA6lhODStk5dq6gCh8fDhkqFqOtDciccT9wrOQrVEQRNiymWgqnuWW46WDYFolalWMcfBzADduiT6BQS66EasIBBRjepajrqGo1sgDjFxHY5eFoU9VaLi6dGcvcax9U2HlNC8qMuPY134UccnoxXrUBbfimW51y+wrmuUmJC1eR7diQ4fLm0UHRph/Lac0uaXU0uWJrwZOX2TKlm3Ly8BkWyYiXC5Y7o7sXWqyX3L5Zt2nBr3RfJPF5948i/qKcskesj0Dg35scX2FSw4/qwyQ8jxcaPE5oqlNpDYfiOeH1HQlwuCXSUe6F/yWGXlmi7hqvocdimk3bdBRXoMUFK0zATkVt8tAY3q0PeL0BnjUFa7UFD0sq2yN6Ei7RFRLTUiInoU9rCKlXr1LWwthY9wV5/+LV4+GddGjz1npf4uVw4aX9zPMtmoyFkvwtFtalJebsFhOD5kx63EYtM00aEvEi1IuOkxU3v3Gp+MXPeXsyRQY9rNcHCUPFGNmWOwa2KNChDo2ingerjJfcTr0bJObUWrES+mXiZ7pCIv9y8r13AWjR2jjWiNqqWhU1at6AfEf2KeS1sEFy2RwSTAU79kTmurfcKNR1+xEtwefSXoW8i5X6hFunGKJJcqv0oB5LfsRz5gHKPMm0lsLzyaqJeOV3emgvPJSyWtgAIQgEIQoAovWiSjyuqKWrSHzjeK+qYCBuF34XsK6hY3UkBJNqbXQOMkVmXiv1Fp+wGhJDFVW1oZozpMYpWtwGUpaLcrbfcHmX3LuyKbirQ03aRlx60aE9Tjk741Jp8y7GdypSHylq36I5+SXNJlxiZNuLhXJczzRjJ6pMkuE4mOsJKS9mEl+WuxNhtdAcOMx7wkRcVnh5lJD45csVpOX7k+Pk+qpd0TcNX/oI/iMlu2Oh+J+tE+NCSqeDG+yoGWLhJtv4Uo9mPS+2iP4jDrQa4rBPzJMwT4Th35Mk13RS4CVXj4iD7sah5V9MxrRXuHN8q8IuFvUZuZB8zlFPkbXVoVOV60OhllHBPHW4mUdNyhMutExeV2E1oVFb2RUqir8FMLqLnbelAUyk3ehNtyR30CON/Fv8A4nDv0yHmHueo/ixP+Qxt9Mh5U0i26KvevQtg9WCFYv8AyJD95CMb/wC4fY0RWpcki6qSKnVvuSXmRGrb7mWil1oJK0Sq5go7IovoZssm3VjskqizNJpuzeMc86VKm/YW3rpsMlLTlWwo6OSWyWyEAhCidQq7dEvQm5KCKCSZSDjHmaoKLyxb9dEKY2Tuo+gtrUIohbVFAQhCUBBmOW6eqaFMieoFvR0XB8rRJLqUtwpuZaRYoclzYmKoCi06KaaIEGmHdCo7lsDRhlcqNZg4dPntG5vQ459d8OKltLsc3aR0b8M+xz95PuawTJ0Y+VdgmiY9kXLc52ukUSiFxBpEkXyk19CP2IqUC0/QIg2j6RH2DToCOgSl0KgZJ812wlvQE/MEtCCpLTcUl4tw3roCwK60gWFJOrQEnWgAz9iQepK6k6gcz+J0n+GW+k0eSfmPYfxEr/CsntJM8ezcQLLRK0LTIERpcQ+w+L8aEX/3Kr0HpaouSQc4q4lLzSDkrcQHpORlsPWRUdi71kDdIrNugZpdOomrVMmV3Iq70O04427pU4tWUlpY5qMo+lATV6Lf/gqEt6kLktSUEUiUTYl2BE6JfoQpBVjYpwi5MCEbDztaRT0QQuMqdhqpNX6iuoSlQByjYPL0Lcregzlt2AnlZGqG8uioKMFKNdboDM02FGLoa4crpdS4R8WoAzini5ktmJ3NkqUGkZGqCn8P4lJX0FN6jeHS8XYTNVJhBboHlZE9CXQEWjLt3QO70NOHCuXnl+xLVk2PBHlq0aHsLxjK0ONu67YzUB9M+xhjrNdzdPyTMMfOu5vFMuuotEC27YX0/YGWxydEauOnoBln8F1KT12Y6CSg7K43Gp4kuqjZrFLPpKzprSSYfxNLr9jnyjyNWWnppJo34Rjyb+ewuZdGjDHJNacyLeWV9GTwXzfVU9Aoq2DHVEjaZhRZOl1RPsVkTlGo731Ioy3crdVoRYGWjsBvUPd0VJL0C7C22kLkhleoEqCBb0JHWJXWgmlygcv+IpS/6dkSWmh5FdbPX/jmv4Vn9kjx8djU4zV9CLchOoCH/wCSjSZpf+THuaXoWkMb8KFydzZLukSSqX2I2HrIXN1BjF5pCcvkLj1zyKtF3StKxbemhab6/sdnFNX0pAO0qX7jOdvQvrTARK4gsdONgyjyrbUBaTI9AktgpQdugFpW69RkI6qy/h+2oxVHG9NbQFx/KTml9P8AkzSdtt+ozPN1yL7idXuFWUiyBEW46Mly0nqJLTSA1walSRIRpp+wjFOmq3sd8S0gLnFcl9QXV2vXUqU1y1YClafqFNUrj33E5YJMOEl1YdqwgMTpvToJyqpuh6fK9Y7iuIVT+wUCQUYORWNWacCqUk9+hLVk3Q48NbJWW2+apdB+Jb9xdLnlW9nPbprRkI9UHqiRVQL6IzWwTr4czBi+Yu5uyvwSMOH5se5vGemMuup0QEnqMXlBZzdFxejD4hP/APaDFXGTGcVpD/aT6vxky4YyhdbRMvLSVI3b3+kFwXKb8nO4sTguu4NelnQxRxzk4zjq9mhsuBxPrJfY1Kzp9Ej1C9wIvfQLoc21ydIu1poDKuXa9Qnq9CLAVdldw29BcnQFPVAUkE9hc3oALlq6K5rFNtDIKluBz/xmN/hvE1/SeRjsew/FNeA4lLfkPHrobnGb1aI+hS3Le4Uifz49zQ9xGXTNDuPCRb0pkyPx/YhU979iNB+pgNcyYa8zBju0WM2bY5eF0ym9TRmwqWvUzTTidZXKzS11YcaWvUSmXzFZPjV+gbxRnGk7l0Rm5n0Zak7VMB6hHZrULkppr7iub319S1ka2YVJvxN9XqSxd27otuqsBU9ZNg6htbkqk76gCTYKqBYRVlkaI0BE+XVdC+d9SiBV2RNIopoINSDUr3YoKKYDIu2Vm8XK/RUX9IMvKkBIbodBVmT9dDNFtPQ0wt4nKVWtiVY1wSSfcTHzy7jMauN+otbvuca7nryA9C15UV1I0DK/ypMxYVeWK9zXm+RIy8NrmjXqdMeOeXXTpUC0HVoGRydfi4bSXYvi/LS9AFSX3C4rZ6+hfqKql/tQMtkmHLf7ICXQAY2ptroPXEZarRiI7jOg2afQ76DFqBy6oKOjDKT8u9FxaXWyp1TsqOyYVcnowJaNFyYEmtPYAZNrcXN6aF5JNKxcpALldhc+ldRc27TCxrxasBXFVLheIX9jPG3p9j2uRJ4sy9YM8S9zXxmoty+hS0ZGwFZvNDuPegjM7lHuObAtvQqb/wCAZPQBy1+wNiUvEyo7sXGXjaDiymxv2FuCluFZIsiEzwJK0Z5Y3Hc6GgvPjTi5RnHm+qD3N43bGU0wpMuy79ivsbYTmLg0Tl0ttFXXQAm3e4enUVG3INgGlFr77g8qa02ImEmknYC2iRjrqMjVadfUp0+uoCm9iWM5UtVswWte4AFB8qX3JQAJBJMJRRGwqor1CdJoFMjt9AguYtpqCktilBpWxs4JQgtU5b0Tas2zNPCylLmxQrxLq6KjiSnN2moLVNbjeCjTm2k6h19WUh2J3isVHVsfBVjpCYrU4Xr0HLyouraoiWgSI18ZuI+QzNw3zo0upq4j5DM3CfOibx45X9Oin4SmR6RInZzdVLb/AHILirba7FRVtfqJxL/NXdFSrm/E/sVIkn4pdwW9WAMdxgENw17gj6ITcpaotbhFvysGF8oUtn6Ac1pASVJCmwmxbdABN6UKb0Db1FydMIm5a83tRnnk5W9QVn1uymz56wlH1TPFvSck/U9d8W3v0PIZX45/qZZxKu9QZSoFvUGb0Kmy8stY9zRehjyPxo0xeiLpBNWhc9JDL0FZH4hAMH4mNx9REPMxuNpXbFiQbJHZl2n1KWhLGhL2Jm4WeRKlFpq07rQiCy8HllzSg1ypWqb8RcWc3PlBqVJlJPsEozuknfoPy8PljGMsmNRT6pnRhllfVlDFB1fQHl1BpIukSycjvQnIxsWp0UmTkZORgXz6Ijk7KWNl8rAnMRSBe9PUNJVsNiOS6A23sHGHsNjiXoTa+LPyyZFjZs+HpsBKFE2viXixKVv0YxRSlsFiXh09S68Rm1ZA5HyxYcWsknlpJQj1KerAUNJJvwvoWUsHBXw6vfLO5adF/wDcLhml8dNeJtV2sHCpciUnfLsGo1kb9dxciYmLyMRj3NG8GZ8a1Obq0rRIi3Ii4rxXZFZs/wAgz8LfxomjifkGfhPmo3jxzv6dCSpLUpFy2VFHN0FBax7gZ/mxXuHC7j3Bya549yi57vuBIbNf8im9wVWPcZYrHuMsUj6Gn0CQuwkyIctn6GZN3K2ht+9IzLSU03epRE92LnKgm9OwmeqbCKk6Zny5NNx05UjBxOSkyxKTmz03bMsuJ3piOIyNyeomzbO3RwcX4tTgZZv42T9TOhCVOzlZW3lm/cSIJyLbtC0y70RQGTzmiD0M8/MOg9BSGCsm4xbAuHNrsyRaVVMKKUuodNaNfsOx44Pd17MqQnka2LTkt0av5fTSTX+RUsWROlUl7EUOOXNJWi88uEcPLmjk68r0sKMKTbTTMzUnJ+G+5ZGMlY44G0pPJH3sdmwYo448uaU/RMCCkpJ2kx/HTnLkVp6JKkaQiksK9xPLqaJKkl6C6I2rlCUdC1QSQNBULL+HXuMSLoi6J5aAktB8kIzOosJSGrkNhFNdBcEOxp1oVkyEfYfCPoi+HwuWpuhiUV0M2ukjH8Fy9RWbHypnQlSToxcVLRLqxKtnoiGiLW7JBaBJE2gOrKrUNrVlDZoxEWsmUi4/UZrUEvK+wqG46K8F+wrHugp5a0vsVVkXXsZaZuK+T2EcIm8qr0HcVpiS9hXBfN+x0n5cr+m19AUwnogaMOh2Jcygr6sHIvzo6acwWG48jXqwJv8AOV+oiJLf7i56B9EwMmzC1WIMXi/5GCpH0BMJP2Fx9Q0yA4tWJnJKTjQ2LVi8nM22kqXUsCXbTtC3qqGTnUb6ieb1ZUBlVLU5nFT0dbHR4ifhZyOJkvUsjNYMiubFtUOktWxbVo3plSObm+bLudRLws5ef5su5QPQvoURAVIbB+FCnuGpaakSHIj3AsLdaho/hZqE7lTXo0bPi4Mi1hy/pdnOxhdbJsbPhY2/yciv0umDLHni7aUl7mZSl1podDipQiknJf8AA2FzzuEraWnRsz5OMc3pjiuwzipqUuaWz9EY3T2NRitHD5IyzR+JGTj15dzRxWRZOKfKpKMVopKmZcEXGcW06XVDLlPNKULfXV60VIqT9QFuFLUqiNrW4xIGG2u42KIJGLfQasegUIpIJ0kRrRE4nPzt81dDfnyUnW5izeYsZqYo8zWhuxYFSEcKtE7N0NxVxhmOKjsP0oXGLCk6Rl0KyurOfxEryI2ZJb2Ysmsr96DFXF6EjqyR2LhuyKjWpValvclakBIkV5iR0/ctacwaGn+X9hOPoNaqD7C8ejB9PRelS7FWX9Muxlpj4v5av0F8EvzPsN4vyIDgKWR9jpPy539NjRVURsjZhs2K8OPs2KmubKvuw4t+FL0ASbyP1plhQrZdgMmzGXSivYXk8rCVMa0DAxbBik495Hy0kEt9RdrpYcdiIZfoJnpkbb6aDIumZ+I5uf2oBU5aUmBZGyt0VCuJl4NfQ5GZ+I6fEStUcrK/EzSUua0sVLQZKWlCZ2ajJn+lZysyvNI6eOVwcWcvO6zSKlVRFHUqy7AkolJNBoJR6sAEE20tNSNFU+jIo8c+XzJjLUtUxaT6qy1Be6JVM23KAqa2d+wUZeq1Iqs+OcsTmotpbtGVNqVnUUYRwpyk3f0rR/50ZinhTdxf2NSsWE420932s6mWM3wGKcoqKTcb01RzlicdnbN0uHcOF5s04QlrywldvsVJGRu2WimtS4+gUcR8EJQ+GiI1DFotQJzrdlSn7mbJJynGN0m9fYmltGsbyOU79kZsuqXqdOHD43DwSX2Zzs0HCcoPpsVm+h4HVHQxbHLwyp0dLBqkK1i1wXUmTysLGtCsq8NGNujDl0tsyPyrubMy8EmY3tE050a2LitSlpoFHcysC9yfUW3qUtyKOO33IvLLuSBPol3CmS+W+wjFuhs9Mb9kLx7oh9Pa1I2+Vkb8QLvlkRpm4zypA8Ek5t+xfG9CuC8zOk/Ll/pqexFsR+hOhh0MxrxrsCrU5v8AtY6EVv15UxMavJb+gsSl3fL2An5WFWq7A5PKCjx6RLfsDFhCpHuI6r3DUqeglMN7KiBqeonK9W26CUqYviHHktq6KFS3FuRcp6iMs0lSKhPEypM5uSXiNfE5ErSME5Xu6NRmpL2EzepJ54x03M0szk/CaZabjGO5zM8ryv0Hvme7YMsLnqEIsvoMfDZFrEBpw0mmgLixsRKdsNMNG1ZaS9BcZdA1Ig1Y4YXXqHKNPli1Je6M+jQSbWzZnarnjjT0afsDjxzc1Uef2DhllG7VmzhcWXNFz4ZP4sFfh3ClcUsEuHuEJ42/pjO42vbdHLqa8r3OpxHNLI3kvnS1cluZXjTXkr3RYjPBc9Kdq/Q6mfheGxYZSlxfPkkmoxxx206p7HN5UpU22jpTx8Jgi3J5Ms2tI+Vx0/yCOVuFFalLcOKKgkg+akUkkUFVOegrHrJy+wWTeglCkhUi1J3b1FcRbalr6DaAmrg7JK1YQtJHT4d2kcqTo6HCz0Razi6mLYvMqQGGSrUmadxZh2ZcivG0Ya1R0X8pv1MMlqi1i9XWxIbsiJFURVET1Iio7gMjsR+V9yRehS1T7hTMvkkIx7odmdQa7CYbkPp/UpvwyCTBdcku5I0zcc9EVwNeJl8dokTgqUWb/wAuf1obBb3LmB6GI1WiEnb9oiU7c7/pH1v+kSo/Mr+ksFS3XYXkvQY1U6fogZ9ALitEEwY3SC7kpHrIcRFOppxf+DTHIpRtPQyQxxgnbtP6Qlwk9ZYZKNbqzdjErZSasTxMkou9mJXEZMb5csfugeJyxeBuLtk0oPdGbickYO29R8eE4zPhUsTxqLV+bUw5Pw3O5/mz19CpWLieI575dzFJzn1OvPgJbaIWuBktnE1tnVctYZNjI8O1u0dFcHPrJE/k5X50NmmJYoroW1y7JGx8HP8AriR8FKvPEbNMWrKljUl4qZr/AJSa+qJP5Sfqhs05k+DTdp0Z54skHtaO0uEyXuiS4SXWhtNOGp15tBsNdjqS/D1kWtfsIf4S1rGVAJWxZcuH4jG9uZAqaupJp+5NNbGtTdhx4Y44z+L8KfTmbVv2aEcNHnlajKSWr5VbH8Vn4eceVYI4sm9xej7p7GVjLxGSc5vmnzNdbuxMZyiRFtGoAnK5RlJddTowy8LjhBwwOWSUk0py0Sro11MDja1OhhzYoYbhw2OU6XNLVpd0+pKkcqXzJaU7Dgi82uaTaSt9FQzHE0KokotIdylyjoRdMMm7lXsiXNb6jYxUs3K1afRByxRtpSa9mKjOsq6qglJNbhSxSXRPsKlBdUSKRkVNofw2TZCsia16MrE2n6G2OV2MU3yoLLK1oZ+H2RoWPmdvYxXWBm/y6Rjn5lfQ6Eo0jDnjWX2IVS3J10K6lrfQIEi3CkqKitwq1VKyo/8AyVdqi4rQAs3lYEAsr8DBgyBvQpp8j23QS2BbXLLuRWbjtf3L4VeBg8Y7aC4V+Y38Y+nTKXQkijEbrY40p9kZpPlWT1Y/n86foZ7tZH2KiN66gS1aLb8TKe6ANaIl3sDZaCvTxzU9EjTDKp1ej9Tn8y9Cc0r0Z1c3V+ApRpT1YufBQ5aUql1M2DPJVrsN/mZpW3epNBEvi4Ere3VEjxk9p1Je+4cs/M9kxOaEZK2qfsTS7Nlkw5UuWVP0YDxPVppr2MksdPRsCOXJDJFR5lpr6DRtradg8uoMOJv5kV3QyMoZL5H/APUQCVoXJNPVMlewAcpOVrcJr3oGn0YEUmuhTTDpvqSgAomwenoRUgAajLczZf5fmrIrXqjRmSUW0cfiZrmNRm10sawyxOPDNOV2lJV/mzFxnCcQvzcniT63ZiWWSfhdGvBx8sdWlL2epdM7ZW5wfiRccseuh0J8TgzqsmOEL+pboW+D4fJax5bl6Nbixds8Zp7OzoYM8441DHhh8SuWMkmpO/fZmCfBZcUlcWkdGKzS4bkjnmklzRjODq1rozNjUrncW87zKXEKalJfUq2DxaoRnyPJ4nNyafUvDkt7lJW1RskoaDOHqWg54asy250k8cuePQv4qk/ErNOXHozDKPK+UrNmjfC1p4ezL5G1rUl76GflA4mc+RR5qv1ES+lcU8LVQk+e9jPHSaF04ySY1LWzemJ7rfw0joY3ao5uA34X7nOuuJkloYeJXiTNz2MfF6Qb9CNZM7ouL/yLxyU9UxkasWMz2pkg6vQtgrrRBJKkHjXhTBesRmPyr1KsBxHlAx7oPifK+4GLdEL0/oLlt9xjAe1e5FZeK86sZwsfBJ+4vi9MlDOGtY37s3eMTpklTKRJ72VZlo/m8M77CYeWXccuV4pOtbF4oOfNyq6ZqRNhtczAyNpWtTTk4dSa+HJJ9VLQTkw5cbalF6dVqNJtnWSSGLLpqW6ejAcIsD0oS7FNpFqjbIrTWgMvXUj0dIKN7gBfoDKTSHSTfQU4PXUilqdkc6YMlQDdvQqCfJKalKXKvYXbTaWq9iXumWpJaEDMfEzx6Xfsxy4nG144uL9tTLUd9LAnV6PUaXbo8sZq8clK/wBweRowwlKOqtdh+PjJJJTSkvdak0Hp0S16FY8uHLtJxfvsMcWl0a9iKCk+oPL7h1ZN+gGbioS5HynD4i4zakd3iZOMNGcHim5T3NYsZFJpl8zT0FW0Gk5dH+xqsi5nYcM7g7g3Yp3+xFoBvxcfmWnNp7jsnFwyRd3FtVpJ0cou0AXFSppY3dorhuZPxCpvxaDcGjVgnXU4eVNHRjLnj7nJxSS9zpcPNaUc69GKZIGLicSXirVHUlqZeJpJ8zSXuSGTm1b0M/FquQZHNFZ5Q5k4dGVxtOONpp69Dcntyt9Mnt0LUkipC5GmHQwOzdjmq3OFDJOHllRoxcZlhvTJcW5lp2uZV/8AcxcbJLHP3VIQ+Ok40oK/WzLkyTyO5skxXLPcN4OD5mrTta10HpVIH8NksfPNq9KL+JeV2iUgpFRejCpzdR3Zohw8oqO171LqZ00za1sHHTlddRuSKdyeOUP06oS3GlFO9bGjYM7Tg/dlYlqi80W7dOiYt0D6c+ovRR26jH1Bklyq97MtMfF/MQ7hm/h7aXuJ4t3l0NWB1wlLfmN/GPqp10QC3RciOLJFp+GCcmpSUV6PqPnwik+eLcX6wZjWWcaupL+4OHERTrxQ94vQ0laX8aK5bjkXpJalfF5fPjnj946ovFmnJ2pQyV9mOjxOOqyQlDurQC1DHlimpY5+z0YGTg8PpPG/fVDpYMOdeGMe8XQv4OXFXJlkl6S1RB//2Q==';
  var IMG_ALEX = 'data:image/jpeg;base64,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';
  var IMG_RAIN = 'data:image/jpeg;base64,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';
  var PH_IGP = {
    lydia: {
      handle: '@lydiakg', name: 'Lydia Koriba Grimaldi', verified: 1,
      followers: 50000000, following: 312, posts_count: 214,
      bio: 'Dior ambassador\nLuxembourg\nfashion, books, dogs',
      avatar: IMG_LYDIA,
      img: IMG_LYDIA,
      posts: [
          { id: 'ly1', date: '2026-12-20', img: '', likes: 812000, cap: 'Dior, again. still not tired of it.' },
          { id: 'ly2', date: '2026-12-11', img: '', likes: 604000, cap: 'paris. two days. one dress.' },
          { id: 'ly3', date: '2026-11-29', img: '', likes: 498000, cap: 'the dogs do not care that i am on a cover.' },
          { id: 'ly4', date: '2026-11-08', img: '', likes: 733000, cap: 'books i read this month, in order.' },
          { id: 'ly5', date: '2026-10-30', img: '', likes: 521000, cap: 'backstage. hair pins everywhere.' },
          { id: 'ly6', date: '2026-10-14', img: '', likes: 387000, cap: 'luxembourg in the rain is underrated.' }
      ]
    },
    alex: {
      handle: '@alexanderkoriba', name: 'Alexander Koriba', verified: 1,
      followers: 12400000, following: 8, posts_count: 124,
      bio: 'Driver. @KoribaRacing\nKoriba Group',
      avatar: IMG_ALEX,
      img: IMG_ALEX,
      posts: [
          { id: 'ax1', date: '2026-12-18', img: '', likes: 421000, cap: 'race week.' },
          { id: 'ax2', date: '2026-12-02', img: '', likes: 288000, cap: '95.' },
          { id: 'ax3', date: '2026-11-20', img: '', likes: 194000, cap: 'garage. quiet.' },
          { id: 'ax4', date: '2026-11-02', img: '', likes: 233000, cap: 'richard mille.' },
          { id: 'ax5', date: '2026-10-19', img: '', likes: 167000, cap: 'oxford.' },
          { id: 'ax6', date: '2026-10-01', img: '', likes: 312000, cap: 'night run.' }
      ]
    },
    rain: {
      handle: '@ryandelorentz', name: 'Ryan De Lorentz', verified: 1,
      followers: 8100000, following: 421, posts_count: 386,
      bio: 'F1 @MercedesAMG \u00b7 53\nLuxembourg / Switzerland\ndogs, food, bad ideas',
      avatar: IMG_RAIN,
      img: IMG_RAIN,
      posts: [
          { id: 'ry1', date: '2026-12-21', img: '', likes: 498000, cap: 'the car is fine. i am fine. everything is fine lol' },
          { id: 'ry2', date: '2026-12-09', img: '', likes: 612000, cap: 'team lunch. i ate two.' },
          { id: 'ry3', date: '2026-11-27', img: '', likes: 377000, cap: 'my dog does not know what a podium is' },
          { id: 'ry4', date: '2026-11-12', img: '', likes: 441000, cap: '53' },
          { id: 'ry5', date: '2026-10-25', img: '', likes: 356000, cap: 'switzerland, briefly' },
          { id: 'ry6', date: '2026-10-08', img: '', likes: 289000, cap: 'found this in the garage. no comment' }
      ]
    }
  };
  function phIgProfile(key) { return PH_IGP[key] || null; }

  function phIgStories(w, cur) {
    var row = el('div', { class: 'lh-igp-stories' });
    var items = [
      { k: '', n: 'أنتِ', img: w.ig.avatar || '' },
      { k: 'lydia', n: 'lydia', img: IMG_LYDIA },
      { k: 'alex', n: 'alex', img: IMG_ALEX },
      { k: 'rain', n: 'ryan', img: IMG_RAIN }
    ];
    items.forEach(function (it) {
      var b = el('button', { class: 'lh-igp-story' + (cur === it.k ? ' on' : ''), type: 'button', onclick: function () { phNav('igapp', it.k); } });
      var ring = el('span', { class: 'lh-igp-ring' });
      var av = el('span', { class: 'lh-igp-sav' });
      if (it.img) add(av, el('img', { src: it.img, alt: '' }));
      add(ring, av);
      add(b, ring);
      add(b, el('span', { class: 'lh-igp-sname', text: it.n }));
      add(row, b);
    });
    return row;
  }

  function phIG(w, top) {
    var key = (top && top.id) ? top.id : '';
    var pr = key ? phIgProfile(key) : null;
    var ig = pr || w.ig;
    var box = el('div', { class: 'lh-ph-app' });
    var head = el('div', { class: 'lh-ph-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': 'رجوع', onclick: function () { PH.stack.pop(); draw(); } }, '→'));
    add(head, el('span', { class: 'lh-ph-htitle', text: pr ? ig.handle : 'إنستجرام' }));
    add(head, el('span', { class: 'lh-ph-hbtn', style: 'visibility:hidden' }, '☰'));
    add(box, head);
    var body = el('div', { class: 'lh-ph-body' });
    add(body, phIgStories(w, key));
    var prof = el('div', { class: 'lh-igp-top' });
    var av = el('div', { class: 'lh-igp-av' });
    if (ig.avatar || ig.img) add(av, el('img', { src: ig.avatar || ig.img, alt: '' }));
    add(prof, av);
    var st = el('div', { class: 'lh-igp-stats' });
    [['منشور', ig.posts_count], ['متابع', ig.followers], ['يتابع', ig.following]].forEach(function (x) {
      var c = el('div', { class: 'lh-igp-stat' });
      add(c, el('span', { class: 'lh-igp-n', text: celShort(x[1] || 0) }));
      add(c, el('span', { class: 'lh-igp-l', text: x[0] }));
      add(st, c);
    });
    add(prof, st);
    add(body, prof);
    var nm = el('p', { class: 'lh-igp-name' });
    add(nm, el('span', { text: ig.name || '' }));
    if (ig.verified) add(nm, el('span', { class: 'lh-igp-ver', text: '✓' }));
    add(body, nm);
    add(body, el('p', { class: 'lh-igp-handle', text: ig.handle || '' }));
    add(body, el('p', { class: 'lh-igp-bio', text: ig.bio || '' }));
    var grid = el('div', { class: 'lh-igp-grid' });
    (ig.posts || []).forEach(function (p) {
      var cell = el('button', { class: 'lh-igp-cell', type: 'button', onclick: function () { phNav('igpost', p.id); } });
      var src = p.img || ig.img || '';
      if (src) add(cell, el('img', { src: src, alt: '' }));
      else add(cell, el('span', { class: 'lh-igp-ph', text: 'صورة' }));
      add(grid, cell);
    });
    add(body, grid);
    add(box, body);
    return box;
  }

  function phIGPost(w, top) {
    var p = phBy(w.ig.posts || [], top.id);
    if (!p) {
      ['lydia', 'alex', 'rain'].forEach(function (k) {
        if (!p) p = phBy((PH_IGP[k] && PH_IGP[k].posts) || [], top.id);
      });
    }
    var box = el('div', { class: 'lh-ph-app' });
    var head = el('div', { class: 'lh-ph-head' });
    add(head, el('button', { class: 'lh-ph-hbtn', type: 'button', 'aria-label': 'رجوع', onclick: phPop }, '→'));
    var owner = w.ig;
    var ownerKey = '';
    ['lydia', 'alex', 'rain'].forEach(function (k) {
      if (!p) return;
      if (phBy((PH_IGP[k] && PH_IGP[k].posts) || [], p.id)) { owner = PH_IGP[k]; ownerKey = k; }
    });
    add(head, el('span', { class: 'lh-ph-htitle', text: owner.handle || '' }));
    add(head, el('span', { class: 'lh-ph-hbtn', style: 'visibility:hidden' }, '☰'));
    add(box, head);
    var body = el('div', { class: 'lh-ph-body' });
    if (!p) { add(body, phNote('البوست مش موجود.')); add(box, body); return box; }
    var big = p.img || owner.img || '';
    if (big) add(body, el('img', { class: 'lh-igp-big', src: big, alt: '' }));
    else add(body, el('div', { class: 'lh-igp-big ph', text: 'ضيفي صورة من تاب إنستجرام' }));
    add(body, el('p', { class: 'lh-igp-likes', text: '♥ ' + celNum(p.likes || 0) }));
    add(body, el('p', { class: 'lh-igp-cap', text: p.cap || '' }));
    (p.comments || []).forEach(function (c) {
      var r = el('p', { class: 'lh-igp-cm' });
      add(r, el('span', { class: 'lh-igp-cmw', text: (c.who || '') + ' ' }));
      add(r, el('span', { text: c.t || '' }));
      add(body, r);
    });
    add(box, body);
    return box;
  }

  function phView(w) {
    var top = phTop();
    if (!top) return phHome(w);
    if (top.app === 'msgs') return top.id ? phThread(w, top) : phMsgs(w, top);
    if (top.app === 'mail') return top.id ? phMailView(w, top) : phMailHome(w, top);
    if (top.app === 'mailfolder') return phMailList(w, top);
    if (top.app === 'camera' || top.app === 'gallery') return phAlbums(w, top);
    if (top.app === 'album') return phAlbum(w, top);
    if (top.app === 'photo') return phPhoto(w, top);
    if (top.app === 'notes') return phNotes(w, top);
    if (top.app === 'note') return phNotes(w, top);
    if (top.app === 'cal') return phCal(w, top);
    if (top.app === 'music') return phMusic(w, top);
    if (top.app === 'settings') return phSettings(w, top);
    if (top.app === 'google') return phGSearch(w, top);
    if (top.app === 'gpage') return phGPage(w, top);
    if (top.app === 'igapp') return phIG(w, top);
    if (top.app === 'igpost') return phIGPost(w, top);
    return phHome(w);
  }

  function celPhone(w, body) {
    var frame = el('div', { class: 'lh-phone' });
    if (!w.phone.wall || typeof w.phone.wall !== 'object') w.phone.wall = { lock: '', home: '', apps: '' };
    var scr = el('div', { class: 'lh-phone-screen' });
    var wallKey = !PH.unlocked ? 'lock' : (PH.stack.length ? 'apps' : 'home');
    var wallSrc = (w.phone.wall && w.phone.wall[wallKey]) || PH_WALL[wallKey];
    if (wallSrc) {
      scr.className = 'lh-phone-screen wall wall-' + wallKey;
      scr.style.backgroundImage = 'linear-gradient(rgba(23,20,20,.34),rgba(23,20,20,.60)),url(' + wallSrc + ')';
      scr.style.backgroundSize = 'cover';
      scr.style.backgroundPosition = 'center';
    } else {
      scr.className = 'lh-phone-screen wall-' + wallKey;
    }
    add(scr, el('div', { class: 'lh-phone-notch' }));
    var status = el('div', { class: 'lh-ph-status' });
    var sig = el('span', { class: 'lh-ph-sig' });
    [3, 5, 7, 9].forEach(function (h) { add(sig, el('i', { style: 'height:' + h + 'px' })); });
    add(status, sig);
    add(status, el('span', { text: phNow() }));
    add(status, el('span', { class: 'lh-ph-batt', text: '\u0668\u0667\u066a' }));
    add(scr, status);
    if (!PH.unlocked) add(scr, phLock(w));
    else add(scr, phView(w));

    var unlock = function () {
      if (PH.unlocked) return;
      if (w.phone.pass) return;
      PH.unlocked = true; PH.lockEdit = false;
      draw();
    };
    scr.addEventListener('touchstart', function (e) {
      PH.touchY = e.touches && e.touches[0] ? e.touches[0].clientY : 0;
    }, { passive: true });
    scr.addEventListener('touchend', function (e) {
      var y = e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : 0;
      if (PH.touchY - y > 24) unlock();
    });
    scr.addEventListener('click', function (e) {
      if (PH.unlocked) return;
      var t = e.target;
      if (t && t.closest && t.closest('button,input,textarea')) return;
      unlock();
    });
    add(frame, scr);
    var wrap = el('div', { class: 'lh-ph-wrap' });
    add(wrap, frame);
    var side = el('div', { class: 'lh-ph-side' });
    var sc = el('div', { class: 'lh-ph-side-card' });
    var sp = el('div', { class: 'lh-ph-side-prof' });
    var sav = el('div', { class: 'lh-ph-side-av' });
    if (w.ig.avatar) add(sav, el('img', { src: w.ig.avatar, alt: '' }));
    add(sp, sav);
    var si = el('div');
    add(si, el('p', { class: 'lh-ph-side-h', text: w.ig.handle || '' }));
    add(si, el('p', { class: 'lh-ph-side-s', text: (w.ig.name || '') + ' \u00b7 ' + celShort(w.ig.followers || 0) + ' \u0645\u062a\u0627\u0628\u0639' }));
    add(sp, si);
    add(sc, sp);
    var sg = el('div', { class: 'lh-ph-side-grid' });
    (w.ig.posts || []).slice(0, 6).forEach(function (p) {
      var cell = el('div', { class: 'lh-ph-side-cell' });
      if (p.img) add(cell, el('img', { src: p.img, alt: '' }));
      else add(cell, el('span', { text: '\u0635\u0648\u0631\u0629' }));
      add(sg, cell);
    });
    add(sc, sg);
    add(sc, el('button', {
      class: 'lh-btn lh-btn-soft', type: 'button', style: 'margin-top:12px;width:100%',
      onclick: function () { w.tab = 'ig'; save(); draw(); }
    }, '\u0627\u0641\u062a\u062d\u064a \u0625\u0646\u0633\u062a\u062c\u0631\u0627\u0645 \u0643\u0627\u0645\u0644'));
    add(side, sc);
    add(wrap, side);
    add(body, wrap);
    add(body, el('p', { class: 'lh-card-hint', style: 'margin-top:10px;text-align:center', text: '\u062f\u0648\u0633\u064a \u0639\u0644\u0649 \u0623\u064a \u0623\u064a\u0642\u0648\u0646\u0629 \u062c\u0648\u0647 \u0627\u0644\u0634\u0627\u0634\u0629. \u0643\u0644 \u062d\u0627\u062c\u0629 \u062c\u0648\u0647 \u0627\u0644\u062a\u0644\u064a\u0641\u0648\u0646\u060c \u0648\u0627\u0644\u0632\u0631 \u270e \u0628\u064a\u062e\u0644\u064a\u0643\u064a \u062a\u0639\u062f\u0651\u0644\u064a \u0623\u0648 \u062a\u0645\u0633\u062d\u064a.' }));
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
      add(av, pickAvatar(ig, 'avatar'));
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
      add(body, pickImg(ig, 'avatar', '\u0635\u0648\u0631\u0629 \u0627\u0644\u0628\u0631\u0648\u0641\u0627\u064a\u0644'));
      var hl = el('div', { class: 'lh-ig-hl' });
      ig.highlights.forEach(function (h) {
        var b = el('div', { class: 'lh-ig-hlitem' });
        var dot = el('label', { class: 'lh-ig-hldot' });
        if (h.img) add(dot, el('img', { src: h.img, alt: '' }));
        var hin = el('input', { type: 'file', accept: 'image/*', class: 'lh-file' });
        hin.addEventListener('change', function () {
          var f = hin.files && hin.files[0];
          if (!f) return;
          compressPhoto(f, function (data) {
            if (!data) { alert('\u0645\u0634 \u0639\u0631\u0641\u062a \u0623\u0642\u0631\u0627 \u0627\u0644\u0635\u0648\u0631\u0629 \u062f\u064a.'); return; }
            if (data.length > photoRoom()) { alert('\u0645\u0633\u0627\u062d\u0629 \u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0642\u0631\u0628\u062a \u062a\u062e\u0644\u0635.'); return; }
            h.img = data; save(); draw();
          });
        });
        add(dot, hin);
        add(b, dot);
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
        add(tile, pickImg(p, 'img', '\u0635\u0648\u0631\u0629'));
        add(tile, el('button', {
          class: 'lh-ig-open', type: 'button',
          onclick: function () { w.open = w.open === p.id ? '' : p.id; save(); draw(); }
        }, '\u0627\u0641\u062a\u062d\u064a'));
        add(grid, tile);
        if (w.open === p.id) {
          var det = el('div', { class: 'lh-ig-detail' });
          add(det, pickImg(p, 'img', '\u0635\u0648\u0631\u0629 \u0627\u0644\u0628\u0648\u0633\u062a'));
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

    if (w.tab === 'phone') celPhone(w, body);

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
          add(cell, pickImg(it, 'url', '\u0635\u0648\u0631\u0629'));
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
      if (!('photo' in wk)) wk.photo = '';
      var port = el('div', { class: 'lh-wiki-port' });
      add(port, pickAvatar(wk, 'photo'));
      add(port, pickImg(wk, 'photo', '\u0635\u0648\u0631\u0629 \u0627\u0644\u0645\u0642\u0627\u0644'));
      add(art, port);
      add(art, inf);
      if (!Array.isArray(wk.circle)) wk.circle = [
        { id: 'k1', n: '\u0644\u064a\u062f\u064a\u0627', role: '\u0623\u0639\u0632 \u0635\u062f\u064a\u0642\u0629\u060c \u0648\u0628\u0646\u062a \u0639\u0645 \u0627\u0644\u0643\u0633\u0646\u062f\u0631', img: '' },
        { id: 'k2', n: '\u0627\u0644\u0643\u0633\u0646\u062f\u0631 \u0643\u0648\u0631\u064a\u0628\u0627', role: '\u0645\u062f\u064a\u0631\u0647\u0627\u060c \u0648\u0627\u062d\u062a\u0643\u0627\u0643 \u062f\u0627\u064a\u0645', img: '' },
        { id: 'k3', n: '\u0631\u0627\u064a\u0646', role: '\u0635\u062f\u064a\u0642 \u0637\u0641\u0648\u0644\u0629 \u0627\u0644\u0643\u0633\u0646\u062f\u0631 \u0648\u0623\u062e\u0648\u0647 \u0641\u064a \u0627\u0644\u0631\u0636\u0627\u0639\u0629', img: '' },
        { id: 'k4', n: '\u0627\u064a\u0644\u064a\u062c\u0627', role: '\u0623\u062e\u0648\u0647\u0627 \u0641\u064a \u0627\u0644\u0631\u0636\u0627\u0639\u0629\u060c \u0648\u0627\u0644\u0623\u062e \u0627\u0644\u0623\u0643\u0628\u0631 \u0644\u0631\u0627\u064a\u0646', img: '' }
      ];
      add(art, el('p', { class: 'lh-wiki-h', style: 'margin-top:14px', text: '\u062f\u0627\u064a\u0631\u0629 \u0633\u064a\u0644\u064a\u0646' }));
      var cir = el('div', { class: 'lh-circle' });
      wk.circle.forEach(function (p) {
        var row = el('div', { class: 'lh-circle-row' });
        add(row, celAvatar(p, 'sm'));
        var info = el('div', { class: 'lh-circle-info' });
        add(info, celField(p.n, '\u0627\u0644\u0627\u0633\u0645', function (v) { p.n = v; }, 'lh-circle-n'));
        add(info, celField(p.role, '\u0627\u0644\u0635\u0641\u0629', function (v) { p.role = v; }, 'lh-circle-role'));
        add(info, celAvatarTools(p));
        add(row, info);
        add(cir, row);
      });
      add(art, cir);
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
    var wrap = el('div', { class: 'lh-sel-stack' });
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
