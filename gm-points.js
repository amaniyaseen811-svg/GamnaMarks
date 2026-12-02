/* GamnaMarks — مسابقة النقاط الشهرية
   تصميم وإعداد د. أماني ياسين داود
   - النقاط بتنحسب تلقائياً من تقرير كل لعبة (gm-report.js) — ما في داعي تعديل الألعاب
   - كل شهر في فائزة وحدة للتطبيق كله
   - رصيدين: «الرصيد الدائم» (كل النقاط من أول يوم، ما بيتصفّر أبداً، وعليه الرتبة)
     و«رصيد مسابقة الشهر» اللي بيبلش أول كل شهر بهدية: 20% من نقاط الشهر الماضي (30% للأولى والثانية والثالثة)
   - لوحة الشرف: بطلة كل شهر بيضل اسمها محفوظ مع شارة «بطلة شهر ...»
   - الجوائز: 100 شهادة تقدير (للكل) · 300 هدية · 500 علامة إضافية (لطالبات العمرية بس)
   - الزائرة بتاخذ لقب جاهز (ما في كتابة أسماء)، وطالبات العمرية بيظهروا باسمهن الأول
   سطر الإضافة بأي صفحة:  <script src="gm-points.js" defer></script>
   لوحة المسابقة جوّا عنصر:  <div data-gmp-board></div>
   شارة النقاط العائمة:      <script src="gm-points.js" data-badge="1" defer></script> */
(function () {
  if (window.GMPoints) return;

  var PROJECT = 'cursed-castle-bb43b';
  var API_KEY = 'AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y';
  var DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
  var COLL = 'gm_points';

  /* ===== قواعد النقاط (بتقدري تغيريها من هون) ===== */
  var RULES = {
    minPlayMs: 30000,      /* أقل من نص دقيقة لعب ما بينحسب */
    perTwoMin: 1,          /* نقطة لكل دقيقتين لعب */
    timeMax: 15,           /* أعلى نقاط وقت بالجلسة */
    perCorrect: 2,         /* لكل إجابة صحيحة */
    correctMax: 30,
    trophy: 30,            /* إنهاء اللعبة / الكأس */
    ws1: 10, ws2: 20, wsExtra: 15,  /* أوراق العمل (حسب العلامة) */
    sessionMax: 100,       /* أعلى نقاط بالجلسة الوحدة */
    gameDayMax: 100,       /* أعلى نقاط من نفس اللعبة باليوم */
    invite: 10,            /* لكل مشتركة جديدة دخلت التطبيق من رابطك (بكود القناة) */
    carry: 0.2,            /* هدية أول الشهر: 20% من نقاط الشهر الماضي */
    carryTop: 0.3,         /* وللأولى والثانية والثالثة: 30% */
    firstMonth: '202611'   /* أول شهر للمسابقة (للوحة الشرف) */
  };
  /* الرتب حسب الرصيد الدائم — الرتبة ما بتنزل أبداً */
  var RANKS = [
    { pts: 0, icon: '🌱', label: 'مبتدئة' },
    { pts: 1000, icon: '🥉', label: 'برونزية', img: 'bronze', desc: 'بداية طريق التميّز' },
    { pts: 2000, icon: '🥈', label: 'فضية', img: 'silver', desc: 'مثابرة واستمرار' },
    { pts: 4000, icon: '🥇', label: 'ذهبية', img: 'gold', desc: 'نجمة متألّقة' },
    { pts: 8000, icon: '💎', label: 'ماسية', img: 'diamond', desc: 'نادرة ولامعة' },
    { pts: 16000, icon: '💎✨', label: 'ماسية بلس', img: 'diamond-plus', desc: 'أعلى رتبة في جيمنا ماركس' }
  ];
  var TIERS = [
    { pts: 100, key: 'cert', icon: '📜', label: 'شهادة تقدير', who: 'all' },
    { pts: 300, key: 'gift', icon: '🎁', label: 'هدية', who: 'student' },
    { pts: 500, key: 'mark', icon: '⭐', label: 'علامة إضافية', who: 'student' }
  ];

  /* ألقاب جاهزة للزائرات (بدل كتابة الاسم) */
  var NICKS = ['نجمة لامعة ⭐', 'صقر سريع 🦅', 'عالمة صغيرة 🔬', 'فراشة ملونة 🦋', 'قمر منير 🌙', 'نحلة نشيطة 🐝',
    'زيتونة خضراء 🫒', 'دلفين ذكي 🐬', 'كوكب بعيد 🪐', 'وردة جورية 🌹', 'بطلة الألغاز 🧩', 'مكتشفة النجوم 🔭',
    'سنبلة ذهبية 🌾', 'غيمة بيضاء ☁️', 'شمس الصباح 🌞', 'لؤلؤة البحر 🦪', 'مخترعة صغيرة 💡', 'قارئة نهمة 📚',
    'حمامة السلام 🕊️', 'نخلة عالية 🌴', 'بوصلة الطريق 🧭', 'شلال صافي 💧', 'مجرة سعيدة 🌌', 'ياسمينة بيضاء 🤍',
    'برتقالة يافا 🍊', 'ريشة فنانة 🎨', 'سهم الحكمة 🎯', 'مغامرة شجاعة 🗺️', 'خلية نشيطة 🧬', 'بركان الأفكار 🌋'];

  var LS_PROF = 'gm_pts_profile', LS_DEV = 'gm_pts_device', LS_BAN = 'gm_pts_banned';

  /* ---------- أدوات ---------- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function lsJ(k, d) { try { return JSON.parse(ls(k) || '') || d; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(str) {
    var a = 0x811c9dc5, b = 0x01000193;
    for (var i = 0; i < str.length; i++) { var c = str.charCodeAt(i); a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0; }
    return a.toString(36) + b.toString(36);
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function monthKey(d) { d = d || new Date(); return d.getFullYear() + pad(d.getMonth() + 1); }
  function prevMonthKey() { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return monthKey(d); }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  var MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
  function monthName(mk) { return MONTHS[+String(mk).slice(4) - 1] + ' ' + String(mk).slice(0, 4); }
  function normName(s) { return String(s || '').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim().split(/\s+/)[0] || ''; }
  function firstName(s) { return String(s || '').trim().split(/\s+/)[0] || ''; }
  function claimCode(pid, mk, key) { var h = hash(pid + '|' + mk + '|' + key), n = 0; for (var i = 0; i < h.length; i++) n = (n * 31 + h.charCodeAt(i)) % 9000; return 'GM-' + (1000 + n); }

  /* نفس طريقة gm-report.js بالتحقق من الرمز السري */
  function pinHash(str) {
    var a = 0x811c9dc5, b = 0x01000193;
    for (var i = 0; i < str.length; i++) {
      var c = str.codePointAt(i); if (c > 0xffff) i++;
      a = Math.imul(a ^ c, 16777619) >>> 0; b = Math.imul(b ^ c, 2246822519) >>> 0;
    }
    return a.toString(36) + b.toString(36);
  }
  function loadRoster() {
    var cached = null; try { cached = JSON.parse(ls('gm_roster_cache') || 'null'); } catch (e) {}
    if (!window.fetch) return Promise.resolve(cached);
    return fetch(DOCS + '/gm_roster/current?key=' + API_KEY).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (j && j.fields && j.fields.data) { ls('gm_roster_cache', j.fields.data.stringValue); return JSON.parse(j.fields.data.stringValue); }
      return cached;
    }).catch(function () { return cached; });
  }
  function deviceId() {
    var id = ls(LS_DEV);
    if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); ls(LS_DEV, id); }
    return id;
  }
  function randomNick() { return NICKS[Math.floor(Math.random() * NICKS.length)] + ' ' + (10 + Math.floor(Math.random() * 90)); }
  function guestProfile() {
    var p = lsJ(LS_PROF, null);
    if (p && p.type === 'guest' && p.pid) return p;
    var old = p && p.nick;
    return { pid: 'gu_' + deviceId(), type: 'guest', nick: old || randomNick(), name: '', klass: '' };
  }
  function profile() {
    var p = lsJ(LS_PROF, null);
    if (!p || !p.pid) { p = guestProfile(); ls(LS_PROF, JSON.stringify(p)); }
    return p;
  }
  function saveProfile(p) { ls(LS_PROF, JSON.stringify(p)); renderAll(); }
  function displayOf(p) { return p.type === 'student' ? firstName(p.name) : (p.nick || 'لاعبة'); }
  function verifiedOf(p) { return p.type === 'student' || p.type === 'google'; }
  function logKey(pid) { return 'gm_pts_log_' + pid; }

  /* ---------- حساب النقاط من تقرير اللعبة ---------- */
  function wsWeight(label) {
    if (/إضاف|اضاف|extra/i.test(label)) return RULES.wsExtra;
    if (/متقدم|الثاني|ثانية|2|٢|advanced/i.test(label)) return RULES.ws2;
    return RULES.ws1;
  }
  function calc(rec) {
    var t = Math.min(RULES.timeMax, Math.floor((rec.timeMs || 0) / 120000) * RULES.perTwoMin);
    var c = Math.min(RULES.correctMax, (rec.correct || 0) * RULES.perCorrect);
    var w = 0, secs = rec.sections || [];
    if (typeof secs === 'string') { try { secs = JSON.parse(secs); } catch (e) { secs = []; } }
    secs.forEach(function (x) {
      if (!/ورق|worksheet/i.test(x.label || '') || !(x.max > 0)) return;
      w += Math.round(wsWeight(x.label) * Math.max(0, Math.min(1, x.got / x.max)));
    });
    var f = rec.finished ? RULES.trophy : 0;
    var n = Math.min(RULES.sessionMax, t + c + w + f);
    var parts = [];
    if (t) parts.push('⏱' + t); if (c) parts.push('✅' + c); if (w) parts.push('📝' + w); if (f) parts.push('🏆' + f);
    return { n: n, b: parts.join(' ') };
  }

  /* مجموع الشهر من السجل، مع حد أعلى لكل لعبة باليوم */
  function monthTotals(log) {
    var byGD = {}, months = {};
    (log || []).forEach(function (e) {
      if (!e || !e.d) return;
      /* الجلسات القديمة لحرّر آدم والسمّ الصامت انحفظت باسم واحد (game) ⬅️ بنفرّقهن باسم اللعبة عشان ترجع نقاطهن */
      var gp = (e.p === 'game' || e.p === 'index') ? e.p + '~' + (e.g || '') : e.p;
      var k = e.d + '|' + gp;
      byGD[k] = (byGD[k] || 0) + (e.n || 0);
    });
    Object.keys(byGD).forEach(function (k) {
      var d = k.split('|')[0], mk = d.slice(0, 4) + d.slice(5, 7);
      months[mk] = (months[mk] || 0) + Math.min(RULES.gameDayMax, byGD[k]);
    });
    return months;
  }
  /* نقاط آخر 7 أيام والـ 7 أيام اللي قبلها (عشان «الأكثر تقدّماً») */
  function weekJump(log) {
    var now = new Date(), d7 = new Date(now), d14 = new Date(now);
    d7.setDate(now.getDate() - 6); d14.setDate(now.getDate() - 13);
    var k7 = dayKey(d7), k14 = dayKey(d14), byGD = {}, a = 0, b = 0;
    (log || []).forEach(function (e) {
      if (!e || !e.d || e.d < k14) return;
      var gp = (e.p === 'game' || e.p === 'index') ? e.p + '~' + (e.g || '') : e.p;
      byGD[e.d + '|' + gp] = (byGD[e.d + '|' + gp] || 0) + (e.n || 0);
    });
    Object.keys(byGD).forEach(function (k) { var v = Math.min(RULES.gameDayMax, byGD[k]); if (k.split('|')[0] >= k7) a += v; else b += v; });
    return { now: a, prev: b, jump: Math.max(0, a - b) };
  }
  function mergeLogs(a, b) {
    var m = {};
    (a || []).concat(b || []).forEach(function (e) {
      if (!e || !e.s) return;
      if (!m[e.s] || (e.n || 0) > (m[e.s].n || 0)) m[e.s] = e;
    });
    var cutoff = prevMonthKey();
    return Object.keys(m).map(function (k) { return m[k]; })
      .filter(function (e) { return (e.d || '').slice(0, 4) + (e.d || '').slice(5, 7) >= cutoff; })
      .sort(function (x, y) { return (x.d + x.s).localeCompare(y.d + y.s); }).slice(-400);
  }

  /* ---------- قاعدة البيانات ---------- */
  function fv(v) {
    if (v == null) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return { integerValue: String(Math.round(v)) };
    return { stringValue: String(v) };
  }
  function unf(f) {
    var o = {};
    Object.keys(f || {}).forEach(function (k) {
      var x = f[k];
      o[k] = 'integerValue' in x ? +x.integerValue : 'doubleValue' in x ? +x.doubleValue : 'booleanValue' in x ? x.booleanValue : 'stringValue' in x ? x.stringValue : null;
    });
    return o;
  }
  function getDoc(pid) {
    return fetch(DOCS + '/' + COLL + '/' + encodeURIComponent(pid) + '?key=' + API_KEY).then(function (r) {
      if (r.status === 404) return {};
      if (!r.ok) throw new Error(r.status);
      return r.json().then(function (j) { return unf(j.fields); });
    });
  }
  function patchDoc(pid, obj) {
    var fields = {}, mask = [];
    Object.keys(obj).forEach(function (k) { fields[k] = fv(obj[k]); mask.push('updateMask.fieldPaths=' + encodeURIComponent(k)); });
    return fetch(DOCS + '/' + COLL + '/' + encodeURIComponent(pid) + '?key=' + API_KEY + '&' + mask.join('&'), {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields }), keepalive: true
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return true; });
  }
  function topOf(mk, limit) {
    return fetch(DOCS + ':runQuery?key=' + API_KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: COLL }], orderBy: [{ field: { fieldPath: 'm' + mk }, direction: 'DESCENDING' }], limit: limit || 60 } })
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      return (rows || []).filter(function (x) { return x.document; }).map(function (x) {
        var o = unf(x.document.fields); o.pid = x.document.name.split('/').pop(); o.pts = o['m' + mk] || 0; return o;
      }).filter(function (o) { return !o.banned && o.pts > 0; });
    });
  }

  /* الأكثر تقدّماً: أكبر فرق بين نقاط هالأسبوع والأسبوع اللي قبله */
  function topJumps(limit) {
    var d = new Date(); d.setDate(d.getDate() - 6); var since = dayKey(d);
    return fetch(DOCS + ':runQuery?key=' + API_KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: COLL }], orderBy: [{ field: { fieldPath: 'jump' }, direction: 'DESCENDING' }], limit: 40 } })
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      return (rows || []).filter(function (x) { return x.document; }).map(function (x) {
        var o = unf(x.document.fields); o.pid = x.document.name.split('/').pop(); return o;
      }).filter(function (o) { return !o.banned && o.jump >= 20 && (o.jumpDay || '') >= since; }).slice(0, limit || 5);
    }).catch(function () { return []; });
  }

  /* ---------- المزامنة ---------- */
  var syncTimer = null, syncing = false;
  function scheduleSync(ms) { clearTimeout(syncTimer); syncTimer = setTimeout(sync, ms == null ? 2500 : ms); }
  function sync() {
    if (syncing || !window.fetch || (navigator.onLine === false)) return;
    var p = profile();
    if (ls(LS_BAN) === p.pid) return;
    syncing = true;
    getDoc(p.pid).then(function (doc) {
      if (doc.banned) { ls(LS_BAN, p.pid); renderAll(); return; }
      var srv = []; try { srv = JSON.parse(doc.log || '[]'); } catch (e) {}
      return Promise.all([loadInvites(p.pid), topOf(prevMonthKey(), 3).catch(function () { return null; })])
        .then(function (r) { return { doc: doc, srv: srv, inv: r[0], top3: r[1] }; });
    }).then(function (x) {
      if (!x) return;
      var doc = x.doc, p = profile(), mk = monthKey(), pk = prevMonthKey();
      var log = mergeLogs(mergeLogs(x.srv, x.inv), lsJ(logKey(p.pid), []));
      ls(logKey(p.pid), JSON.stringify(log));
      /* months = النقاط المكتسبة فعلاً (الرصيد الدائم) — الهدية ما بتنحسب فيه */
      var months = {}; try { months = JSON.parse(doc.months || '{}'); } catch (e) {}
      var lm = lifeMonthsLocal();
      Object.keys(lm).forEach(function (k) { months[k] = Math.max(months[k] || 0, lm[k]); });
      var mt = monthTotals(log);
      Object.keys(mt).forEach(function (k) { months[k] = Math.max(months[k] || 0, mt[k]); });
      var total = 0; Object.keys(months).forEach(function (k) { total += months[k]; });
      ls(lifeKey(p.pid), JSON.stringify(months));
      /* هدية أول الشهر */
      var carries = {}; try { carries = JSON.parse(doc.carries || '{}'); } catch (e) {}
      var lc = lsJ(carryKey(p.pid), {});
      Object.keys(lc).forEach(function (k) { carries[k] = Math.max(+carries[k] || 0, +lc[k] || 0); });
      /* الأولى والثانية والثالثة بالشهر الماضي ⬅️ 30% (وبتضل محفوظة إلها طول الشهر) */
      var top = !!carries['t' + mk] || (x.top3 || []).some(function (t) { return t.pid === p.pid; });
      if (top) carries['t' + mk] = 1;
      var gift = Math.floor((months[pk] || 0) * (top ? RULES.carryTop : RULES.carry));
      carries[mk] = Math.max(carries[mk] || 0, gift);
      ls(carryKey(p.pid), JSON.stringify(carries));
      var out = { display: displayOf(p), type: p.type, klass: p.klass || '', verified: verifiedOf(p),
        log: JSON.stringify(log), months: JSON.stringify(months), carries: JSON.stringify(carries), total: total, updated: new Date().toISOString() };
      var wj = weekJump(log);
      out.wkNow = wj.now; out.wkPrev = wj.prev; out.jump = wj.jump; out.jumpDay = dayKey();
      Object.keys(months).forEach(function (k) { if (k >= pk) out['m' + k] = months[k] + (carries[k] || 0); });
      if (carries[mk]) out['m' + mk] = (months[mk] || 0) + carries[mk];
      return patchDoc(p.pid, out);
    }).then(function () { syncing = false; renderAll(); welcomeMonth(); }, function () { syncing = false; });
  }

  /* ---------- ربط اللاعبة بالتقرير ---------- */
  /* طالبة دخلت باسمها ورمزها على جهاز كان عليه نقاط زائرة ⬅️ النقاط بتنتقل لإلها، والزائرة بتختفي من الترتيب */
  function moveGuestPoints(g, st) {
    var gl = lsJ(logKey(g.pid), []);
    var move = function (srv) {
      var all = mergeLogs(gl, srv || []);
      if (!all.length) return;
      ls(logKey(st.pid), JSON.stringify(mergeLogs(lsJ(logKey(st.pid), []), all)));
      ls(logKey(g.pid), '[]');
      gl = [];
      renderAll();
      var out = { log: '[]', months: '{}', total: 0, moved: st.pid, updated: new Date().toISOString() };
      out['m' + monthKey()] = 0; out['m' + prevMonthKey()] = 0;
      if (window.fetch) patchDoc(g.pid, out).catch(function () {});
      scheduleSync(800);
      toast('⭐ نقاطك كزائرة (' + (g.nick || '') + ') انتقلت لاسمك');
    };
    if (!window.fetch) { move([]); return; }
    getDoc(g.pid).then(function (doc) {
      var srv = []; try { srv = JSON.parse(doc.log || '[]'); } catch (e) {}
      move(srv);
    }, function () { move([]); });
  }

  /* بتنادى من gm-report.js لما الطالبة تدخل */
  function onPlayer(name, klass, isRoster) {
    var p = lsJ(LS_PROF, null);
    if (isRoster) {
      var np = { pid: 'st_' + hash(klass + '|' + name), type: 'student', name: name, klass: klass, nick: p && p.nick, chosen: true };
      if (!p || p.pid !== np.pid) {
        if (p && p.type === 'guest' && p.pid) moveGuestPoints(p, np);
        saveProfile(np);
      }
      return;
    }
    /* لعبة بدون قوائم: إذا الجهاز لطالبة واسم اللاعبة مختلف، بنحسبها زائرة (جهاز مشترك) */
    if (p && p.type === 'student' && normName(p.name) !== normName(name)) {
      saveProfile(guestProfile()); toast('🎮 لقبك بالمسابقة: ' + profile().nick);
    } else if (!p) { profile(); toast('🎮 لقبك بالمسابقة: ' + profile().nick); }
  }
  /* important = ورقة عمل / كأس / نهاية اللعبة ⬅️ حفظ بالقاعدة. غير هيك بينحفظ على الجهاز، وبيتزامن أول ما تفتح صفحة ثانية */
  function award(rec, important) {
    if (!rec || !rec.id || (rec.timeMs || 0) < RULES.minPlayMs) return;
    if (rec.wsOnly) return;   /* أوراق عمل مباشرة بدون لعب = بدون نقاط */
    var p = profile();
    if (ls(LS_BAN) === p.pid) return;
    var c = calc(rec); if (!c.n) return;
    var log = lsJ(logKey(p.pid), []);
    var ex = log.filter(function (e) { return e.s === rec.id; })[0];
    if (ex && ex.n >= c.n) return;
    var before = monthPoints();
    if (ex) { ex.n = c.n; ex.b = c.b; }
    else log.push({ s: rec.id, d: dayKey(new Date(rec.date || Date.now())), p: rec.page || '', g: String(rec.game || '').slice(0, 60), n: c.n, b: c.b });
    ls(logKey(p.pid), JSON.stringify(mergeLogs(log, [])));
    var after = monthPoints();
    if (after > before) {
      toast('⭐ +' + (after - before) + ' نقطة · مجموعك هالشهر ' + after);
      TIERS.forEach(function (t) { if (before < t.pts && after >= t.pts && tierOk(t, p)) setTimeout(function () { toast(t.icon + ' مبروك! وصلتي ' + t.pts + ' نقطة: ' + t.label); }, 2600); });
    } else if (!capWarned[rec.page || '']) {
      /* النقاط ما زادت لأنها وصلت حد اللعبة اليوم ⬅️ نفهّمها بدل ما تفكر في خلل */
      var today = dayKey(new Date(rec.date || Date.now())), gameToday = 0;
      lsJ(logKey(p.pid), []).forEach(function (e) { if (e.d === today && e.p === (rec.page || '')) gameToday += e.n || 0; });
      if (gameToday >= RULES.gameDayMax) {
        capWarned[rec.page || ''] = true;
        toast('✋ وصلتي ' + RULES.gameDayMax + ' نقطة من هاي اللعبة اليوم — العبي لعبة ثانية أو ارجعي بكرا لتزيدي نقاطك');
      }
    }
    if (after > before) { creditInviter(p); checkRankUp(); }
    renderAll(); if (important) scheduleSync(1500);
  }
  var capWarned = {};

  /* ---------- المشاركة برابط دعوة ----------
     كل طالبة إلها رابط خاص. المشتركة الجديدة لازم تفوت على القناة وتاخذ الكود وتدخل التطبيق وتلعب،
     وبعدها صاحبة الرابط بتاخذ 10 نقاط. الجهاز الواحد بينحسب مرة وحدة بس. */
  var ROOT = (function () { var s = document.currentScript; return s && s.src ? s.src.replace(/gm-points\.js(\?.*)?$/i, '') : location.href.replace(/[^\/]*([?#].*)?$/, ''); })();
  function inviteLink() { return ROOT + '?ref=' + encodeURIComponent(profile().pid); }
  function creditInviter(p) {
    var by = ls('gm_ref_by');
    if (!by || by === p.pid || !window.fetch) return;
    /* 10 للتطبيق (دخلت ولعبت) */
    if (!ls('gm_ref_done')) {
      ls('gm_ref_done', '1');
      patchDoc('ref_' + deviceId(), { kind: 'ref', refBy: by, date: dayKey(), updated: new Date().toISOString() })
        .catch(function () { ls('gm_ref_done', null); });
    }
    /* و10 للقناة (كبست اشتراك من صفحة الدخول) */
    if (ls('gm_ref_sub') === '1' && !ls('gm_ref_sub_done')) {
      ls('gm_ref_sub_done', '1');
      patchDoc('refsub_' + deviceId(), { kind: 'refsub', refBy: by, date: dayKey(), updated: new Date().toISOString() })
        .catch(function () { ls('gm_ref_sub_done', null); });
    }
  }
  function loadInvites(pid) {
    return fetch(DOCS + ':runQuery?key=' + API_KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredQuery: { from: [{ collectionId: COLL }], where: { fieldFilter: { field: { fieldPath: 'refBy' }, op: 'EQUAL', value: { stringValue: pid } } }, limit: 500 } })
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      return (rows || []).filter(function (x) { return x.document; }).map(function (x) {
        var o = unf(x.document.fields);
        var sub = o.kind === 'refsub';
        return { s: 'ref_' + x.document.name.split('/').pop(), d: o.date || dayKey(), p: sub ? 'refsub' : 'ref', g: sub ? 'اشتراك بالقناة' : 'مشاركة التطبيق', n: RULES.invite, b: (sub ? '📺' : '📤') + RULES.invite };
      });
    }).catch(function () { return []; });
  }
  function shareApp() {
    var url = inviteLink();
    var text = '🎮 تعالي العبي وتعلّمي معي على تطبيق جيمنا ماركس GamnaMarks! ادخلي من هاد الرابط واشتركي بالقناة وخذي الكود:';
    if (navigator.share) { navigator.share({ title: 'GamnaMarks', text: text, url: url }).catch(function () {}); return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank');
  }
  function invitedCount(kind) { kind = kind || 'ref'; return lsJ(logKey(profile().pid), []).filter(function (e) { return e.p === kind; }).length; }

  /* رصيد مسابقة الشهر = نقاط الشهر + هدية أول الشهر */
  function monthPoints(mk) {
    mk = mk || monthKey();
    return earnedMonth(mk) + carryOf(mk);
  }
  function earnedMonth(mk) { return monthTotals(lsJ(logKey(profile().pid), []))[mk || monthKey()] || 0; }

  /* ---------- الرصيد الدائم والهدية والرتبة ---------- */
  function lifeKey(pid) { return 'gm_pts_life_' + pid; }
  function carryKey(pid) { return 'gm_pts_carry_' + pid; }
  function lifeMonthsLocal() {
    var p = profile(), m = lsJ(lifeKey(p.pid), {}), mt = monthTotals(lsJ(logKey(p.pid), []));
    var o = {}; Object.keys(m).forEach(function (k) { if (/^\d{6}$/.test(k)) o[k] = +m[k] || 0; });
    Object.keys(mt).forEach(function (k) { o[k] = Math.max(o[k] || 0, mt[k]); });
    return o;
  }
  function lifetime() { var m = lifeMonthsLocal(), t = 0; Object.keys(m).forEach(function (k) { t += m[k]; }); return t; }
  function carryOf(mk) {
    mk = mk || monthKey();
    var c = lsJ(carryKey(profile().pid), {});
    if (c[mk] != null) return +c[mk] || 0;
    /* قبل أول مزامنة بالشهر الجديد: بنحسب الهدية من الجهاز (20%) */
    if (mk !== monthKey()) return 0;
    return Math.floor((lifeMonthsLocal()[prevMonthKey()] || 0) * (c['t' + mk] ? RULES.carryTop : RULES.carry));
  }
  function rankOf(pts) {
    var r = RANKS[0], next = null;
    RANKS.forEach(function (x, i) { if (pts >= x.pts) { r = x; next = RANKS[i + 1] || null; } });
    return { r: r, next: next };
  }
  /* رسالة لطيفة مرة وحدة أول كل شهر */
  function welcomeMonth() {
    var p = profile(), mk = monthKey(), g = carryOf(mk), k = 'gm_pts_welcome_' + mk;
    if (!g || ls(k) === p.pid || ls(LS_BAN) === p.pid) return;
    ls(k, p.pid);
    var top = lsJ(carryKey(p.pid), {})['t' + mk];
    toast('💛 نقاطك محفوظة في رصيدك الدائم (' + lifetime() + ' نقطة)، وبدأتِ شهر ' + MONTHS[+mk.slice(4) - 1] + ' بـ ' + g + ' نقطة هدية' + (top ? ' 👑' : '') + ' 🎁');
  }
  /* رتبة جديدة ⬅️ تهنئة (بتنحفظ عشان ما تتكرر) */
  function checkRankUp() {
    var p = profile(), r = rankOf(lifetime()).r, k = 'gm_pts_rank_' + p.pid, old = +ls(k) || 0;
    if (r.pts > old) { ls(k, String(r.pts)); if (old || r.pts > 0) setTimeout(function () { toast(r.icon + ' مبروك! صرتِ بالرتبة ' + r.label + ' — ورتبتك ما بتنزل أبداً'); }, 5200); }
  }

  /* ---------- لوحة الشرف: بطلة كل شهر من أول المسابقة ---------- */
  var hall = null;
  function pastMonths() {
    var out = [], d = new Date(); d.setDate(1);
    for (var i = 0; i < 36; i++) { d.setMonth(d.getMonth() - 1); var k = monthKey(d); if (k < RULES.firstMonth) break; out.push(k); }
    return out;
  }
  function loadHall() {
    if (hall) return Promise.resolve(hall);
    try { var sc = JSON.parse(sessionStorage.getItem('gm_pts_hall') || 'null'); if (sc && sc.mk === monthKey()) { hall = sc.list; return Promise.resolve(hall); } } catch (e) {}
    if (!window.fetch) return Promise.resolve([]);
    return Promise.all(pastMonths().map(function (mk) {
      return topOf(mk, 10).then(function (rows) { var w = rows.filter(function (x) { return x.verified; })[0]; return w ? { mk: mk, pid: w.pid, display: w.display, klass: w.klass, type: w.type, pts: w.pts } : null; }, function () { return null; });
    })).then(function (r) {
      hall = r.filter(Boolean);
      try { sessionStorage.setItem('gm_pts_hall', JSON.stringify({ mk: monthKey(), list: hall })); } catch (e) {}
      return hall;
    });
  }
  function myTitles(pid) { return (hall || []).filter(function (h) { return h.pid === pid; }); }
  function tierOk(t, p) { return t.who === 'all' || p.type === 'student'; }

  /* ---------- الدخول بحساب Google (اختياري) ---------- */
  var FB_VER = '10.12.2';
  function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function googleSignIn() {
    var go = function () {
      if (!firebase.apps.length) firebase.initializeApp({ apiKey: API_KEY, authDomain: PROJECT + '.firebaseapp.com', projectId: PROJECT });
      return firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
    };
    var ready = window.firebase && firebase.auth ? Promise.resolve() :
      loadScript('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-app-compat.js').then(function () { return loadScript('https://www.gstatic.com/firebasejs/' + FB_VER + '/firebase-auth-compat.js'); });
    return ready.then(go).then(function (res) {
      var old = profile();
      var np = { pid: 'go_' + res.user.uid, type: 'google', nick: old.nick || randomNick(), name: '', klass: old.type === 'student' ? '' : (old.klass || ''), chosen: true };
      /* نقاط الزائرة على هاد الجهاز بتنتقل للحساب (الإيميل نفسه ما بينحفظ) */
      if (old.type === 'guest') ls(logKey(np.pid), JSON.stringify(mergeLogs(lsJ(logKey(np.pid), []), lsJ(logKey(old.pid), []))));
      saveProfile(np); scheduleSync(0);
      toast('✅ تم التأكيد بحساب Google');
    }).catch(function (e) {
      toast('⚠️ ما زبط الدخول بـ Google — جربي مرة ثانية');
      if (window.console) console.warn('GMPoints Google sign-in:', e);
    });
  }

  /* ---------- الواجهة ---------- */
  var cssDone = false;
  function css() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement('style');
    s.textContent =
      '.gmp,.gmp *{box-sizing:border-box;font-family:"Baloo Bhaijaan 2","Segoe UI",Tahoma,sans-serif}' +
      '.gmp{direction:rtl;color:#fff;width:100%;max-width:460px;margin:12px auto;background:linear-gradient(160deg,#1d1342,#120b2b);border:1px solid rgba(167,139,250,.35);border-radius:22px;padding:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);text-align:right}' +
      '.gmp h3{margin:0 0 8px;font-size:19px;text-align:center;background:linear-gradient(90deg,#fcd34d,#f472b6,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '.gmp .gmpSub{font-size:13px;opacity:.8;text-align:center;margin-bottom:10px}' +
      '.gmpWin{background:linear-gradient(90deg,rgba(252,211,77,.18),rgba(244,114,182,.15));border:1px solid rgba(252,211,77,.45);border-radius:16px;padding:10px;text-align:center;margin-bottom:10px}' +
      '.gmpWin b{font-size:20px;color:#fcd34d}' +
      '.gmpRow{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.05);margin-bottom:5px;font-size:15px}' +
      '.gmpRow .r{width:28px;text-align:center;font-size:18px}.gmpRow .n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gmpRow .p{font-weight:800;color:#fcd34d}' +
      '.gmpRow.me{outline:2px solid #a78bfa;background:rgba(167,139,250,.15)}' +
      '.gmpMe{display:flex;justify-content:space-between;align-items:center;gap:8px;background:rgba(59,130,246,.15);border-radius:14px;padding:10px;margin:10px 0;font-size:15px}' +
      '.gmpMe b{font-size:22px;color:#7dd3fc}' +
      '.gmpBar{height:9px;border-radius:9px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:6px}.gmpBar i{display:block;height:100%;background:linear-gradient(90deg,#3b82f6,#8b5cf6,#ec4899)}' +
      '.gmpTiers{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}' +
      '.gmpTier{text-align:center;background:rgba(255,255,255,.06);border-radius:14px;padding:8px 4px;font-size:13px;line-height:1.35}' +
      '.gmpTier .i{font-size:26px;display:block}.gmpTier b{display:block;color:#fcd34d;font-size:15px}.gmpTier.got{background:rgba(34,197,94,.2);outline:1px solid #22c55e}' +
      '.gmpTier .c{display:block;margin-top:3px;font-size:12px;color:#86efac;direction:ltr}' +
      '.gmpHow{font-size:14px;line-height:1.8;background:rgba(255,255,255,.04);border-radius:14px;padding:8px 12px;margin-top:8px}' +
      '.gmpBtns{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}' +
      '.gmpBtn{flex:1;min-width:120px;padding:9px;border:none;border-radius:14px;cursor:pointer;color:#fff;font-weight:800;font-size:14px;background:rgba(255,255,255,.1)}' +
      '.gmpBtn.main{background:linear-gradient(90deg,#3b82f6,#8b5cf6,#ec4899)}' +
      '.gmpTag{font-size:11px;padding:1px 6px;border-radius:8px;background:rgba(255,255,255,.12);margin-inline-start:4px}' +
      '.gmpNote{font-size:12px;opacity:.75;text-align:center;margin-top:8px;line-height:1.6}' +
      '#gmpToast{pointer-events:none;position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483600;background:#1d1342;color:#fff;border:1px solid #a78bfa;border-radius:16px;padding:10px 16px;font-size:15px;direction:rtl;box-shadow:0 8px 24px rgba(0,0,0,.4);transition:opacity .4s;max-width:90vw;text-align:center;font-family:"Baloo Bhaijaan 2",Tahoma,sans-serif}' +
      '#gmpTeach{position:fixed;top:10px;left:50%;transform:translateX(calc(-50% + 74px));z-index:2147483300;border:none;border-radius:20px;padding:6px 10px;cursor:pointer;color:#fff;font-weight:800;font-size:14px;background:#0f766e;box-shadow:0 4px 14px rgba(0,0,0,.35)}' +
      '#gmpBadge{position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:2147483300;border:none;border-radius:20px;padding:6px 12px;cursor:pointer;color:#fff;font-weight:800;font-size:14px;background:linear-gradient(90deg,#8b5cf6,#ec4899);box-shadow:0 4px 14px rgba(0,0,0,.35);font-family:"Baloo Bhaijaan 2",Tahoma,sans-serif}' +
      '#gmpModal{position:fixed;inset:0;z-index:2147483500;background:rgba(5,3,15,.75);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:16px}' +
      '#gmpModal .gmp{margin-top:20px}' +
      '.gmpBig{display:block;width:100%;text-align:right;padding:12px 14px;margin-bottom:8px;font-size:17px}' +
      '.gmpBig small{display:block;font-size:12px;font-weight:500;opacity:.85;margin-top:2px}' +
      '.gmpPick{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0}' +
      '#gmpCert{position:fixed;inset:0;z-index:2147483550;background:#fff;color:#2d1b69;display:flex;align-items:center;justify-content:center;direction:rtl;padding:20px}' +
      '#gmpCert .box{border:8px double #8b5cf6;border-radius:24px;padding:30px;max-width:620px;width:100%;text-align:center;font-family:"Baloo Bhaijaan 2",Tahoma,sans-serif}' +
      '#gmpPromo{position:fixed;inset:0;z-index:2147483450;background:rgba(5,3,15,.82);display:flex;align-items:center;justify-content:center;padding:16px;animation:gmpFade .35s ease}' +
      '@keyframes gmpFade{from{opacity:0}}' +
      '#gmpPromo .pc{position:relative;overflow:hidden;width:100%;max-width:400px;text-align:center;direction:rtl;color:#fff;border-radius:26px;padding:22px 16px 16px;background:linear-gradient(160deg,#2a1660,#160c35 60%,#3a0f3f);border:2px solid rgba(252,211,77,.6);box-shadow:0 0 40px rgba(252,211,77,.35);animation:gmpPop .5s cubic-bezier(.2,1.4,.4,1)}' +
      '@keyframes gmpPop{from{transform:scale(.6);opacity:0}}' +
      '#gmpPromo .cup{font-size:86px;line-height:1;display:inline-block;filter:drop-shadow(0 0 18px rgba(252,211,77,.8));animation:gmpCup 2.2s ease-in-out infinite}' +
      '@keyframes gmpCup{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-10px) rotate(4deg)}}' +
      '#gmpPromo h2{font-size:24px;margin:6px 0 2px;background:linear-gradient(90deg,#fcd34d,#f472b6,#a78bfa);-webkit-background-clip:text;background-clip:text;color:transparent}' +
      '#gmpPromo .t{font-size:16px;opacity:.92;margin-bottom:12px;line-height:1.6}' +
      '#gmpPromo .pz{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-bottom:12px}' +
      '#gmpPromo .pz div{background:rgba(255,255,255,.08);border-radius:16px;padding:9px 4px;font-size:13px;animation:gmpPop .6s backwards}' +
      '#gmpPromo .pz div:nth-child(2){animation-delay:.15s}#gmpPromo .pz div:nth-child(3){animation-delay:.3s}' +
      '#gmpPromo .pz i{font-style:normal;font-size:30px;display:block}#gmpPromo .pz b{display:block;font-size:17px;color:#fcd34d}' +
      '#gmpPromo .crown{background:linear-gradient(90deg,rgba(252,211,77,.2),rgba(244,114,182,.2));border-radius:14px;padding:9px;font-size:15px;margin-bottom:12px}' +
      '#gmpPromo .st{position:absolute;color:#fcd34d;animation:gmpTw 2s ease-in-out infinite;pointer-events:none}' +
      '@keyframes gmpTw{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}' +
      '.gmpGlow{display:inline-block;margin-inline-start:4px;padding:1px 7px;border-radius:10px;font-size:12px;font-weight:800;white-space:nowrap;color:#fff;animation:gmpGlow 1.8s ease-in-out infinite}' +
      '@keyframes gmpGlow{0%,100%{box-shadow:0 0 4px var(--g),0 0 8px var(--g);filter:brightness(1)}50%{box-shadow:0 0 10px var(--g),0 0 22px var(--g);filter:brightness(1.35)}}' +
      '.gmpRk{position:relative;display:inline-block;vertical-align:middle;width:36px;height:36px;margin-inline-start:5px;border-radius:50%;overflow:hidden;animation:gmpRkG 1.8s ease-in-out infinite}' +
      '.gmpRk.big{width:56px;height:56px}' +
      '.gmpRk img{width:100%;height:100%;display:block;border-radius:50%;animation:gmpRkB 1.8s ease-in-out infinite}' +
      '.gmpRk::after{content:"";position:absolute;top:-20%;left:-60%;width:40%;height:140%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);transform:rotate(25deg);animation:gmpRkS 2.6s ease-in-out infinite}' +
      '@keyframes gmpRkG{0%,100%{box-shadow:0 0 5px var(--g),0 0 10px var(--g)}50%{box-shadow:0 0 12px var(--g),0 0 26px var(--g),0 0 40px var(--g)}}' +
      '@keyframes gmpRkB{0%,100%{filter:brightness(1) saturate(1)}50%{filter:brightness(1.4) saturate(1.3)}}' +
      '@keyframes gmpRkS{0%,55%{left:-60%}100%{left:130%}}' +
      '@media print{body>*:not(#gmpCert){display:none!important}#gmpCert .noPrint{display:none}}';
    document.head.appendChild(s);
  }
  function toast(msg) {
    if (!document.body) return;
    css();
    var t = document.getElementById('gmpToast');
    if (!t) { t = document.createElement('div'); t.id = 'gmpToast'; document.body.appendChild(t); }
    t.textContent = msg; t.style.opacity = '1';
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.opacity = '0'; }, 3800);
  }
  function badgeTxt(p, name) {
    var ic = p.type === 'student' ? '🏫' : p.type === 'google' ? '✅' : '👤';
    /* الطالبة بيظهر جنب اسمها صفها وشعبتها */
    var k = p.klass ? ' <span style="font-size:12px;opacity:.8">(' + esc(p.klass) + ')</span>' : '';
    return esc(name) + k + '<span class="gmpTag">' + ic + '</span>';
  }

  /* شارات مضيئة جنب الاسم: الرتبة الدائمة · 🚀 صاعدة · 👑 بطلة شهر سابق */
  var RANK_GLOW = { 'برونزية': '#cd7f32', 'فضية': '#cbd5e1', 'ذهبية': '#fbbf24', 'ماسية': '#22d3ee', 'ماسية بلس': '#e879f9' };
  function glow(txt, color, title) { return '<span class="gmpGlow" title="' + esc(title || '') + '" style="--g:' + color + ';background:' + color + '33;border:1px solid ' + color + '">' + txt + '</span>'; }
  /* تعريف بالشارات فوق النقاط */
  function rankLegend(life) {
    var cur = life >= 0 ? rankOf(life).r : null;
    var h = '<div style="margin:4px 0 10px;padding:10px;border-radius:16px;background:rgba(255,255,255,.05);border:1px solid rgba(252,211,77,.3)">' +
      '<div style="font-weight:800;margin-bottom:6px">🏅 شارات الرتب الدائمة</div>' +
      '<div style="font-size:12px;opacity:.8;margin-bottom:8px">بتاخديها حسب رصيدك الدائم، وما بتنزل أبداً</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center">';
    RANKS.slice(1).forEach(function (r) {
      var c = RANK_GLOW[r.label] || '#a78bfa', mine = cur && cur.label === r.label;
      h += '<div style="flex:1 1 30%;min-width:92px;text-align:center;padding:8px 4px;border-radius:14px;background:' + c + '1a;border:' + (mine ? '2px solid ' + c : '1px solid ' + c + '55') + '">' +
        '<span class="gmpRk big" style="--g:' + c + ';margin:0"><img src="' + ROOT + 'badges/rank-' + r.img + '.webp" alt="' + esc(r.label) + '"></span>' +
        '<div style="font-weight:800;color:' + c + ';margin-top:4px">' + esc(r.label) + '</div>' +
        '<div style="font-size:12px">من ' + r.pts + ' نقطة</div>' +
        '<div style="font-size:11px;opacity:.8">' + esc(r.desc) + '</div>' +
        (mine ? '<div style="font-size:11px;font-weight:800;color:' + c + '">⭐ رتبتك</div>' : '') + '</div>';
    });
    return h + '</div></div>';
  }
  function glowBadges(x, me) {
    var h = '', life = me ? lifetime() : (+x.total || 0), r = rankOf(life).r;
    if (r.pts > 0) h += '<span class="gmpRk' + (me === 'big' ? ' big' : '') + '" title="الرتبة ' + esc(r.label) + '" style="--g:' + (RANK_GLOW[r.label] || '#a78bfa') + '"><img src="' + ROOT + 'badges/rank-' + r.img + '.webp" alt="' + esc(r.label) + '"></span>' +
      glow(r.label, RANK_GLOW[r.label] || '#a78bfa', 'الرتبة الدائمة');
    if ((cache.jumps || []).some(function (j) { return j.pid === x.pid; })) h += glow('🚀 صاعدة', '#22c55e', 'من الأكثر تقدّماً هالأسبوع');
    var n = myTitles(x.pid).length;
    if (n) h += glow('👑' + (n > 1 ? '×' + n : '') + ' بطلة', '#facc15', 'بطلة شهر سابق');
    return h;
  }

  var cache = { cur: null, prev: null, at: 0 };
  function loadBoards(force) {
    if (!window.fetch) return Promise.resolve(cache);
    if (!force && cache.cur && Date.now() - cache.at < 60000) return Promise.resolve(cache);
    try { var sc = JSON.parse(sessionStorage.getItem('gm_pts_boards') || 'null'); if (!force && sc && Date.now() - sc.at < 300000) { cache = sc; return Promise.resolve(cache); } } catch (e) {}
    return Promise.all([topOf(monthKey(), 15), topOf(prevMonthKey(), 10), topJumps(5)]).then(function (r) {
      cache = { cur: r[0], prev: r[1], jumps: r[2], at: Date.now() };
      try { sessionStorage.setItem('gm_pts_boards', JSON.stringify(cache)); } catch (e) {}
      return cache;
    }).catch(function () { return cache; });
  }

  function boardHTML(c) {
    var p = profile(), mine = monthPoints(), mk = monthKey();
    var banned = ls(LS_BAN) === p.pid;
    var winner = (c.prev || []).filter(function (x) { return x.verified; })[0];
    var list = (c.cur || []).slice(0, 10);
    var nextT = TIERS.filter(function (t) { return mine < t.pts && tierOk(t, p); })[0];
    var h = '<h3>🏆 مسابقة نقاط GamnaMarks</h3><div class="gmpSub">العبي، حلّي أوراق العمل، واجمعي نقاط — فائزة جديدة كل شهر!</div>';
    h += winner ? '<div class="gmpWin">👑 فائزة شهر ' + esc(monthName(prevMonthKey())) + '<br><b>' + badgeTxt(winner, winner.display) + '</b> — ' + winner.pts + ' نقطة</div>'
                : '<div class="gmpWin">👑 فائزة شهر ' + esc(monthName(mk)) + ' بتنعلن أول الشهر الجاي — إنتِ ممكن تكوني هي!</div>';
    h += rankLegend(banned ? -1 : lifetime());
    h += '<div class="gmpMe"><div>' + (banned ? '🚫 هاد الحساب موقوف من المعلمة' : 'رصيد مسابقة الشهر<br><span style="font-size:13px">' + badgeTxt(p, displayOf(p)) + glowBadges(p, 'big') + '</span>') + '</div><b>' + mine + ' ⭐</b></div>';
    if (!banned) {
      var gift = carryOf(mk), life = lifetime(), rk = rankOf(life), titles = myTitles(p.pid);
      if (gift) h += '<div style="font-size:13px;margin:-4px 0 8px">🎁 منها ' + gift + ' نقطة هدية من الشهر الماضي</div>';
      var wj = weekJump(lsJ(logKey(p.pid), []));
      if (wj.jump) h += '<div style="font-size:13px;margin:-4px 0 8px;color:#86efac">🚀 تقدّمتِ هالأسبوع +' + wj.jump + ' نقطة عن الأسبوع الماضي — كمّلي!</div>';
      h += '<div class="gmpMe" style="background:rgba(252,211,77,.12)"><div>🔒 رصيدك الدائم<br><span style="font-size:13px;opacity:.85">ما بيتصفّر أبداً · رتبتك: ' + rk.r.icon + ' ' + rk.r.label + '</span></div><b style="color:#fcd34d">' + life + '</b></div>';
      if (rk.next) h += '<div style="font-size:13px">باقيلك ' + (rk.next.pts - life) + ' نقطة للرتبة ' + rk.next.icon + ' ' + rk.next.label + '</div><div class="gmpBar"><i style="width:' + Math.min(100, Math.round((life - rk.r.pts) / (rk.next.pts - rk.r.pts) * 100)) + '%;background:linear-gradient(90deg,#f59e0b,#fcd34d)"></i></div>';
      if (titles.length) h += '<div style="margin-top:8px">' + titles.map(function (t) { return '<span class="gmpTag" style="font-size:13px;background:rgba(252,211,77,.25);display:inline-block;margin:2px">👑 بطلة شهر ' + esc(monthName(t.mk)) + '</span>'; }).join('') + '</div>';
      h += '<div style="height:8px"></div>';
    }
    if (nextT && !banned) h += '<div style="font-size:13px">باقيلك ' + (nextT.pts - mine) + ' نقطة لـ ' + nextT.icon + ' ' + nextT.label + '</div><div class="gmpBar"><i style="width:' + Math.min(100, Math.round(mine / nextT.pts * 100)) + '%"></i></div>';
    h += '<div class="gmpTiers">' + TIERS.map(function (t) {
      var ok = tierOk(t, p), got = ok && mine >= t.pts && !banned;
      return '<div class="gmpTier' + (got ? ' got' : '') + '"><span class="i">' + t.icon + '</span><b>' + t.pts + '</b>' + t.label +
        (t.who === 'student' ? '<br><span style="font-size:11px;opacity:.7">لطالبات العمرية</span>' : '') +
        (got ? '<span class="c">' + claimCode(p.pid, mk, t.key) + '</span>' : '') + '</div>';
    }).join('') + '</div>';
    if (TIERS.some(function (t) { return mine >= t.pts && tierOk(t, p); }) && !banned)
      h += '<div class="gmpNote">🔐 الكود الأخضر هو كود جائزتك — ورجيه للمعلمة عشان تستلميها</div>';
    h += '<div style="margin-top:10px;font-weight:800">🔥 الأعلى هالشهر</div>';
    if (!list.length) h += '<div class="gmpNote">لسا ما حدا جمع نقاط هالشهر — كوني الأولى! 🚀</div>';
    list.forEach(function (x, i) {
      var crowns = glowBadges(x, x.pid === p.pid);
      h += '<div class="gmpRow' + (x.pid === p.pid ? ' me' : '') + '"><span class="r">' + (['🥇', '🥈', '🥉'][i] || (i + 1)) + '</span><span class="n">' + badgeTxt(x, x.display) + crowns + '</span><span class="p">' + x.pts + '</span></div>';
    });
    if (c.jumps && c.jumps.length) {
      h += '<div style="margin-top:12px;font-weight:800">🚀 الأكثر تقدّماً هالأسبوع</div><div style="font-size:12px;opacity:.75;margin-bottom:4px">مقارنة نقاط آخر ٧ أيام بالأسبوع اللي قبله (مش مجموع الشهر)</div>';
      c.jumps.forEach(function (x) {
        h += '<div class="gmpRow' + (x.pid === p.pid ? ' me' : '') + '" style="background:rgba(34,197,94,.1)"><span class="r">🚀</span><span class="n">' + badgeTxt(x, x.display) +
          glowBadges(x, x.pid === p.pid) + '<br><span style="font-size:12px;opacity:.85">نقاط هالأسبوع ' + (x.wkNow || 0) + ' · الأسبوع الماضي ' + (x.wkPrev || 0) + (x['m' + mk] != null ? ' · مجموع الشهر ' + x['m' + mk] : '') + '</span></span><span class="p" style="color:#86efac">+' + x.jump + '</span></div>';
      });
    }
    if (hall && hall.length) {
      h += '<div style="margin-top:12px;font-weight:800">🏛 لوحة الشرف — بطلات جيمنا ماركس</div>';
      hall.forEach(function (w) {
        h += '<div class="gmpRow" style="background:rgba(252,211,77,.1)"><span class="r">👑</span><span class="n">' + esc(monthName(w.mk)) + ': ' + badgeTxt(w, w.display) + '</span><span class="p">' + w.pts + '</span></div>';
      });
    }
    h += '<div class="gmpHow"><b>⭐ كيف تجمعي نقاط؟</b><br>' +
      '🏆 إنهاء اللعبة والكأس: ' + RULES.trophy + ' نقطة<br>' +
      '📝 ورقة العمل 1: حتى ' + RULES.ws1 + ' · ورقة العمل 2: حتى ' + RULES.ws2 + '<br>' +
      '➕ ورقة عمل إضافية: حتى ' + RULES.wsExtra + ' (اختيارية، لزيادة نقاطك)<br>' +
      '✅ كل إجابة صحيحة: ' + RULES.perCorrect + ' · ⏱ كل دقيقتين لعب: ' + RULES.perTwoMin + '<br>' +
      '📤 كل مشتركة جديدة تدخل التطبيق من رابطك وتلعب: ' + RULES.invite + ' · 📺 وإذا اشتركت بالقناة: ' + RULES.invite + ' كمان<br>' +
      '<span style="font-size:12px;opacity:.75">أعلى نقاط من نفس اللعبة باليوم: ' + RULES.gameDayMax + '</span><br>' +
      '🔒 <b>رصيدك الدائم</b> بيجمع كل نقاطك من أول يوم وما بيتصفّر أبداً، وعليه بتطلع رتبتك (' + RANKS.slice(1).map(function (r) { return r.icon + ' ' + r.label + ' ' + r.pts; }).join(' · ') + ')<br>' +
      '🎁 أول كل شهر بتبلّش المسابقة من جديد، وبتاخدي هدية ' + Math.round(RULES.carry * 100) + '% من نقاط الشهر الماضي (والأولى والثانية والثالثة ' + Math.round(RULES.carryTop * 100) + '%)</div>';
    h += '<div class="gmpBtns">' +
      '<button class="gmpBtn' + (p.chosen ? '' : ' main') + '" data-gmp="choose">' + (p.chosen ? '🔄 طريقة المشاركة' : '🎯 اختاري طريقة مشاركتك') + '</button>' +
      (p.type !== 'student' ? '<button class="gmpBtn" data-gmp="nick">🎭 غيّري لقبك</button>' : '') +
      (mine >= TIERS[0].pts && !banned ? '<button class="gmpBtn" data-gmp="cert">📜 شهادتي</button>' : '') +
      (!banned ? '<button class="gmpBtn main" data-gmp="share" style="flex-basis:100%">📤 شاركي التطبيق (+' + RULES.invite + ' للتطبيق و+' + RULES.invite + ' للقناة) · دخلوا ' + invitedCount() + ' · اشتركوا ' + invitedCount('refsub') + '</button>' : '') +
      '</div>';
    h += '<div class="gmpNote">🏫 طالبات مدرسة عمر بن عبد العزيز الثانوية للبنات: بتدخلي باسمك وكودك السري، وبتنربط نقاطك باسمك من أي جهاز.<br>' +
      '✅ فائزة الشهر لازم تكون طالبة أو حساب مأكّد · 👤 الزائرات بيظهروا بلقب، والإيميل ما بينحفظ ولا بيظهر لحدا.</div>';
    return h;
  }
  function bind(el) {
    Array.prototype.forEach.call(el.querySelectorAll('[data-gmp]'), function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var a = b.getAttribute('data-gmp');
        if (a === 'google') googleSignIn();
        else if (a === 'choose') chooser();
        else if (a === 'nick') pickNick();
        else if (a === 'cert') showCert();
        else if (a === 'close') closeModal();
        else if (a === 'share') shareApp();
      };
    });
  }
  var boards = [];
  function mountBoard(el) {
    css(); el.classList.add('gmp');
    if (boards.indexOf(el) < 0) boards.push(el);
    el.innerHTML = boardHTML(cache); bind(el);
    Promise.all([loadBoards(), loadHall().catch(function () { return []; })]).then(function () { el.innerHTML = boardHTML(cache); bind(el); });
  }
  function renderAll() {
    boards.forEach(function (el) { if (document.body.contains(el)) { el.innerHTML = boardHTML(cache); bind(el); } });
    var b = document.getElementById('gmpBadge'); if (b) b.textContent = '⭐ ' + monthPoints() + ' نقطة';
  }
  function pickNick() {
    var p = profile();
    var m = document.getElementById('gmpModal');
    var box = document.createElement('div'); box.className = 'gmp';
    var opts = []; while (opts.length < 8) { var n = randomNick(); if (opts.indexOf(n) < 0) opts.push(n); }
    box.innerHTML = '<h3>🎭 اختاري لقبك</h3><div class="gmpSub">لقبك الحالي: ' + esc(p.nick || '') + '</div><div class="gmpPick">' +
      opts.map(function (n, i) { return '<button class="gmpBtn" data-i="' + i + '">' + esc(n) + '</button>'; }).join('') +
      '</div><div class="gmpBtns"><button class="gmpBtn" id="gmpMore">🔄 ألقاب ثانية</button><button class="gmpBtn" id="gmpX">إغلاق</button></div>';
    openModal(box);
    Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (b) {
      b.onclick = function () { var q = profile(); q.nick = opts[+b.getAttribute('data-i')]; saveProfile(q); scheduleSync(0); closeModal(); if (m) openBoardModal(); toast('🎭 لقبك الجديد: ' + q.nick); };
    });
    box.querySelector('#gmpMore').onclick = pickNick;
    box.querySelector('#gmpX').onclick = closeModal;
  }
  function openModal(inner) {
    css(); closeModal();
    var m = document.createElement('div'); m.id = 'gmpModal';
    m.onclick = function (e) { if (e.target === m) closeModal(); };
    ['click', 'pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) { m.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    m.appendChild(inner); document.body.appendChild(m);
  }
  function closeModal() { var m = document.getElementById('gmpModal'); if (m) m.remove(); boards = boards.filter(function (el) { return document.body.contains(el); }); }
  function openBoardModal() {
    var el = document.createElement('div');
    var wrap = document.createElement('div'); wrap.appendChild(el);
    var x = document.createElement('button'); x.className = 'gmpBtn'; x.textContent = '✖ إغلاق'; x.style.cssText = 'display:block;margin:0 auto 20px;max-width:200px';
    x.onclick = closeModal;
    openModal(wrap); mountBoard(el); wrap.appendChild(x);
    loadBoards().then(renderAll);
  }
  function showCert() {
    css();
    var p = profile(), mk = monthKey(), mine = monthPoints();
    var c = document.createElement('div'); c.id = 'gmpCert';
    c.innerHTML = '<div class="box"><div style="font-size:54px">📜</div><h1 style="margin:6px 0;color:#7c3aed">شهادة تقدير</h1>' +
      '<p style="font-size:20px;line-height:1.9">تمنح منصة GamnaMarks هذه الشهادة إلى<br><b style="font-size:28px;color:#db2777">' + esc(displayOf(p)) + '</b><br>' +
      'تقديراً لجهودها المتميزة في التعلم باللعب وجمعها <b>' + mine + '</b> نقطة<br>خلال شهر ' + esc(monthName(mk)) + '</p>' +
      '<p style="font-size:16px;margin-top:14px">د. أماني ياسين داود</p><p style="font-size:13px;opacity:.7;direction:ltr">' + claimCode(p.pid, mk, 'cert') + '</p>' +
      '<div class="noPrint" style="margin-top:16px"><button class="gmpBtn main" id="gmpPr" style="max-width:200px">🖨 طباعة / PDF</button> <button class="gmpBtn" id="gmpCx" style="max-width:200px;color:#2d1b69;background:#eee">إغلاق</button></div></div>';
    document.body.appendChild(c);
    c.querySelector('#gmpPr').onclick = function () { window.print(); };
    c.querySelector('#gmpCx').onclick = function () { c.remove(); };
  }
  function addBadge() {
    if (document.getElementById('gmpBadge')) return;
    css();
    var b = document.createElement('button'); b.id = 'gmpBadge'; b.title = 'مسابقة النقاط';
    b.textContent = '⭐ ' + monthPoints() + ' نقطة';
    ['click', 'pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    b.onclick = openBoardModal;
    document.body.appendChild(b);
  }

  /* ---------- اختيار طريقة المشاركة ---------- */
  function chooser() {
    var p = profile();
    var box = document.createElement('div'); box.className = 'gmp';
    box.innerHTML = '<h3>🎯 كيف بدك تشاركي بالمسابقة؟</h3><div class="gmpSub">اختاري وحدة — وبتقدري تغيّريها بعدين</div>' +
      '<button class="gmpBtn main gmpBig" data-c="student">🏫 طالبة (مدرسة عمر بن عبد العزيز الثانوية للبنات)<small>نقاطك بتنحسب باسمك من أي جهاز، وإلك كل الجوائز</small></button>' +
      '<button class="gmpBtn gmpBig" data-c="outside">🎒 طالبة من مدرسة ثانية<small>بتختاري صفك وشعبتك ومدرستك، وبتظهري بلقب</small></button>' +
      '<button class="gmpBtn gmpBig" data-c="google">✅ حساب Google<small>نقاطك محفوظة من أي جهاز، وبتظهري بلقب</small></button>' +
      '<button class="gmpBtn gmpBig" data-c="guest">👤 زائرة<small>بلقب جاهز، ونقاطك محفوظة على هاد الجهاز بس</small></button>' +
      (p.chosen ? '<div class="gmpNote">طريقتك الحالية: ' + (p.type === 'student' ? '🏫 طالبة — ' + esc(p.name) : (p.type === 'google' ? '✅ Google' : '👤 زائرة') + (p.klass ? ' — ' + esc(p.klass) : '')) + '</div>' : '') +
      '<div class="gmpBtns"><button class="gmpBtn" id="gmpX">إغلاق</button></div>';
    openModal(box);
    box.querySelector('[data-c="student"]').onclick = studentInfo;
    box.querySelector('[data-c="google"]').onclick = function () { closeModal(); googleSignIn(); };
    box.querySelector('[data-c="outside"]').onclick = outsideInfo;
    box.querySelector('[data-c="guest"]').onclick = function () {
      var q = profile(); if (q.type !== 'guest') q = guestProfile();
      q.chosen = true; saveProfile(q); scheduleSync(0); pickNick();
    };
    box.querySelector('#gmpX').onclick = closeModal;
  }
  /* طالبة من خارج العمرية: بتختار صفها وشعبتها وبتكتب اسم مدرستها، واسمها بيضل لقب */
  var GRADES = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر', 'الحادي عشر', 'الثاني عشر'];
  var SECS = ['أ', 'ب', 'ج', 'د', 'هـ', 'و'];
  function outsideInfo() {
    var g = '', sc = '';
    var box = document.createElement('div'); box.className = 'gmp';
    function draw() {
      box.innerHTML = '<h3>🎒 طالبة من مدرسة ثانية</h3><div class="gmpSub">اختاري صفك</div>' +
        '<div class="gmpPick" style="grid-template-columns:repeat(3,1fr)">' + GRADES.map(function (x) { return '<button class="gmpBtn' + (g === x ? ' main' : '') + '" data-g="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
        '<div class="gmpSub">اختاري شعبتك</div><div class="gmpPick" style="grid-template-columns:repeat(6,1fr)">' + SECS.map(function (x) { return '<button class="gmpBtn' + (sc === x ? ' main' : '') + '" data-s="' + x + '">' + x + '</button>'; }).join('') + '</div>' +
        '<div class="gmpSub">اسم مدرستك</div><input id="gmpSch" maxlength="30" autocomplete="off" placeholder="مثلاً: مدرسة الأمل" style="width:100%;padding:10px;border-radius:14px;border:2px solid #8b5cf6;background:#1b1238;color:#fff;font-size:17px">' +
        '<div class="gmpNote" id="gmpOutNote"></div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ رجوع</button><button class="gmpBtn main" id="gmpGo">حفظ ✔</button></div>';
      var inp = box.querySelector('#gmpSch'); inp.value = box._sch || '';
      inp.oninput = function () { box._sch = inp.value; };
      Array.prototype.forEach.call(box.querySelectorAll('[data-g]'), function (b) { b.onclick = function () { g = b.getAttribute('data-g'); draw(); }; });
      Array.prototype.forEach.call(box.querySelectorAll('[data-s]'), function (b) { b.onclick = function () { sc = b.getAttribute('data-s'); draw(); }; });
      box.querySelector('#gmpBk').onclick = chooser;
      box.querySelector('#gmpGo').onclick = function () {
        var school = String(box._sch || '').replace(/[<>]/g, '').trim().slice(0, 30);
        if (!g || !sc) { box.querySelector('#gmpOutNote').textContent = 'اختاري صفك وشعبتك ✍'; return; }
        var q = profile(); if (q.type === 'student') q = guestProfile();
        q.klass = g + ' ' + sc + (school ? ' — ' + school : ''); q.school = school; q.chosen = true;
        saveProfile(q); scheduleSync(0); closeModal();
        toast('🎒 أهلاً فيكِ! بتظهري: ' + (q.nick || '') + ' (' + q.klass + ')');
      };
    }
    openModal(box); draw();
  }
  /* الرمز الشخصي بيضل جوّا الألعاب بس: هون بس بنشرحلها كيف تربط نقاطها */
  function studentInfo() {
    var q = profile(); q.chosen = true; saveProfile(q);
    var box = document.createElement('div'); box.className = 'gmp';
    box.innerHTML = '<h3>🏫 أهلاً فيكِ يا طالبة مدرسة عمر بن عبد العزيز!</h3>' +
      '<div class="gmpHow" style="font-size:15px">1️⃣ ادخلي أي لعبة من ألعاب صفّك<br>2️⃣ اختاري شعبتك واسمك<br>3️⃣ اكتبي رمزك السري اللي من المعلمة<br>' +
      '✨ وهيك نقاطك بتنحسب باسمك تلقائياً، وبيظهر جنب اسمك 🏫</div>' +
      (q.type === 'student' ? '<div class="gmpNote">✔ إنتِ مسجّلة: ' + esc(q.name) + ' — ' + esc(q.klass) + '</div>' : '') +
      '<div class="gmpBtns"><button class="gmpBtn main" id="gmpOk">تمام 👍</button></div>';
    openModal(box);
    box.querySelector('#gmpOk').onclick = closeModal;
  }
  function studentLogin() {
    var box = document.createElement('div'); box.className = 'gmp';
    box.innerHTML = '<h3>🏫 طالبة (مدرسة عمر بن عبد العزيز الثانوية للبنات)</h3><div class="gmpSub">⏳ جاري تحميل الشعب...</div>';
    openModal(box);
    loadRoster().then(function (R) {
      var secs = (R && R.sections || []).filter(function (x) { return x.students && x.students.length; });
      if (!secs.length) {
        box.innerHTML = '<h3>🏫 طالبة (مدرسة عمر بن عبد العزيز الثانوية للبنات)</h3><div class="gmpSub">ما قدرت أحمّل قوائم الشعب — تأكدي من النت وجربي مرة ثانية</div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ رجوع</button></div>';
        box.querySelector('#gmpBk').onclick = chooser; return;
      }
      function stepSec() {
        box.innerHTML = '<h3>🏫 اختاري شعبتك</h3><div class="gmpPick">' + secs.map(function (x, i) { return '<button class="gmpBtn" data-i="' + i + '">' + esc(x.name) + '</button>'; }).join('') + '</div>' +
          '<div class="gmpNote">شعبتك مش موجودة؟ اسألي معلمتك</div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ رجوع</button></div>';
        Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { stepName(secs[+b.getAttribute('data-i')]); }; });
        box.querySelector('#gmpBk').onclick = chooser;
      }
      function stepName(sec) {
        box.innerHTML = '<h3>' + esc(sec.name) + '</h3><div class="gmpSub">اضغطي على اسمك</div><div style="max-height:50vh;overflow:auto">' +
          sec.students.map(function (n, i) { return '<button class="gmpBtn" style="display:block;width:100%;margin-bottom:5px" data-i="' + i + '">' + (i + 1) + '. ' + esc(n) + '</button>'; }).join('') +
          '</div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ رجوع للشعب</button></div>';
        Array.prototype.forEach.call(box.querySelectorAll('[data-i]'), function (b) { b.onclick = function () { stepPin(sec, +b.getAttribute('data-i')); }; });
        box.querySelector('#gmpBk').onclick = stepSec;
      }
      function stepPin(sec, i) {
        var name = sec.students[i], tries = 0;
        if (!sec.pins || !sec.pins[i]) {
          box.innerHTML = '<h3>🔒 ' + esc(name) + '</h3><div class="gmpSub">ما إلك رمز سري لسا — اسألي المعلمة عن رمزك</div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ رجوع</button></div>';
          box.querySelector('#gmpBk').onclick = function () { stepName(sec); }; return;
        }
        box.innerHTML = '<h3>🔐 ' + esc(name) + '</h3><div class="gmpSub">' + esc(sec.name) + ' — اكتبي رمزك السري (4 أرقام)</div>' +
          '<input id="gmpPin" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="••••" style="width:100%;padding:10px;border-radius:14px;border:2px solid #8b5cf6;background:#1b1238;color:#fff;font-size:26px;text-align:center;letter-spacing:12px">' +
          '<div class="gmpNote" id="gmpPinNote"></div><div class="gmpBtns"><button class="gmpBtn" id="gmpBk">↩ مش أنا</button><button class="gmpBtn main" id="gmpGo">دخول ▶</button></div>';
        var inp = box.querySelector('#gmpPin'), note = box.querySelector('#gmpPinNote'), go = box.querySelector('#gmpGo');
        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
        inp.oninput = function () { inp.value = inp.value.replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }).replace(/\D/g, '').slice(0, 4); note.textContent = ''; };
        var check = function () {
          if (go.disabled) return;
          if (inp.value.length !== 4) { note.textContent = 'الرمز 4 أرقام ✍'; return; }
          if (pinHash((R.salt || '') + '|' + sec.name + '|' + name + '|' + inp.value) === sec.pins[i]) {
            onPlayer(name, sec.name, true); scheduleSync(0); closeModal();
            toast('🏫 أهلاً ' + firstName(name) + '! نقاطك صارت باسمك'); return;
          }
          tries++; inp.value = '';
          note.textContent = tries >= 3 ? '❌ الرمز غلط. إذا نسيتيه اسألي المعلمة' : '❌ الرمز غلط، جربي مرة كمان';
          if (tries >= 3) { go.disabled = true; go.style.opacity = '.4'; setTimeout(function () { go.disabled = false; go.style.opacity = ''; tries = 0; }, 30000); }
        };
        go.onclick = check;
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(); });
        box.querySelector('#gmpBk').onclick = function () { stepName(sec); };
      }
      stepSec();
    });
  }

  /* إعلان المسابقة أول ما تفتح الصفحة (مرة باليوم) */
  function promo(force) {
    if (!force && ls('gm_pts_promo') === dayKey()) return;
    ls('gm_pts_promo', dayKey());
    css();
    var m = document.createElement('div'); m.id = 'gmpPromo';
    var stars = ''; for (var i = 0; i < 10; i++) stars += '<span class="st" style="top:' + Math.round(Math.random() * 90) + '%;left:' + Math.round(Math.random() * 92) + '%;animation-delay:' + (Math.random() * 2).toFixed(1) + 's;font-size:' + (10 + Math.round(Math.random() * 12)) + 'px">✦</span>';
    m.innerHTML = '<div class="pc">' + stars +
      '<div class="cup">🏆</div><h2>مسابقة GamnaMarks الشهرية</h2>' +
      '<div class="t">العبي، حلّي أوراق العمل، واجمعي نقاط<br>وكل ما تجمعي أكثر بتربحي أكثر! ✨</div>' +
      '<div class="pz"><div><i>📜</i><b>100</b>شهادة تقدير</div><div><i>🎁</i><b>300</b>هدية</div><div><i>⭐</i><b>500</b>علامة إضافية</div></div>' +
      '<div class="crown" id="gmpPromoWin">👑 فائزة جديدة كل شهر — ليش ما تكوني إنتِ؟</div>' +
      '<div class="gmpBtns"><button class="gmpBtn" id="gmpPromoMore">📋 التفاصيل</button><button class="gmpBtn main" id="gmpPromoGo">يلا نبلّش! 🚀</button></div>' +
      '<div class="gmpNote">🎁 الهدية والعلامة الإضافية لطالبات العمرية</div></div>';
    m.onclick = function (e) { if (e.target === m) m.remove(); };
    document.body.appendChild(m);
    m.querySelector('#gmpPromoGo').onclick = function () { m.remove(); if (!profile().chosen) chooser(); };
    m.querySelector('#gmpPromoMore').onclick = function () {
      m.remove();
      var b = document.querySelector('[data-gmp-board]');
      if (b && b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth' }); else openBoardModal();
    };
    loadBoards().then(function (c) {
      var w = (c.prev || []).filter(function (x) { return x.verified; })[0], lead = (c.cur || [])[0];
      var el = document.getElementById('gmpPromoWin'); if (!el) return;
      if (w) el.innerHTML = '👑 فائزة ' + esc(monthName(prevMonthKey())) + ': <b>' + esc(w.display) + '</b> — ' + w.pts + ' نقطة';
      else if (lead) el.innerHTML = '🔥 المتصدرة هالشهر: <b>' + esc(lead.display) + '</b> — ' + lead.pts + ' نقطة<br>بتقدري تسبقيها؟';
    });
  }

  /* ---------- احتفال فائزة الشهر (بيطلع لما تفتح التطبيق بالشهر الجديد) ---------- */
  var WHATSAPP = '970569099426';
  function checkWinner() {
    var p = profile(), mk = prevMonthKey();
    if (ls('gm_pts_won_' + mk) === p.pid || ls(LS_BAN) === p.pid) return;
    loadBoards().then(function (c) {
      var w = (c.prev || []).filter(function (x) { return x.verified; })[0];
      if (!w || w.pid !== p.pid) return;
      ls('gm_pts_won_' + mk, p.pid);
      css();
      var code = claimCode(p.pid, mk, 'win');
      var box = document.createElement('div'); box.className = 'gmp';
      box.innerHTML = '<div style="text-align:center;font-size:80px;line-height:1">👑</div>' +
        '<h3 style="font-size:24px">🎉 مبروك! إنتِ فائزة الشهر</h3>' +
        '<div class="gmpSub" style="font-size:16px">فزتِ بمسابقة GamnaMarks لشهر <b>' + esc(monthName(mk)) + '</b><br>بـ <b style="color:#fcd34d">' + w.pts + '</b> نقطة 🏆</div>' +
        '<div class="gmpWin">🔐 كود جائزتك<br><b style="direction:ltr;display:inline-block">' + code + '</b></div>' +
        (p.type === 'student'
          ? '<div class="gmpNote" style="font-size:14px">ورجي الكود للمعلمة د. أماني عشان تستلمي جائزتك 🎁</div>'
          : '<div class="gmpNote" style="font-size:14px">تواصلي معنا على واتساب وابعتي الكود عشان تستلمي جائزتك 🎁</div>' +
            '<a class="gmpBtn main" style="display:block;text-align:center;text-decoration:none;margin-top:8px" target="_blank" rel="noopener" href="https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent('مرحبا، أنا فائزة مسابقة GamnaMarks لشهر ' + monthName(mk) + ' — كود الجائزة: ' + code) + '">💬 واتساب GamnaMarks</a>') +
        '<div class="gmpBtns"><button class="gmpBtn" id="gmpX">يلا نكمّل 🚀</button></div>';
      openModal(box);
      box.querySelector('#gmpX').onclick = closeModal;
      if (window.confetti) try { confetti(); } catch (e) {}
    });
  }

  /* ---------- زر المعلمة (بيظهر بس على الجهاز اللي انكتبت فيه كلمة سر المعلمة بصفحة الكود) ---------- */
  function addTeacher() {
    if (ls('gm_teacher') !== '1' || document.getElementById('gmpTeach')) return;
    css();
    var b = document.createElement('button'); b.id = 'gmpTeach'; b.title = 'صفحات المعلمة'; b.textContent = '👩‍🏫';
    ['click', 'pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }); });
    b.onclick = function () {
      var box = document.createElement('div'); box.className = 'gmp';
      box.innerHTML = '<h3>👩‍🏫 صفحات المعلمة</h3><div class="gmpSub">بتظهر بس على جهازك</div>' +
        '<a class="gmpBtn main gmpBig" style="text-decoration:none" href="points.html">🏆 مسابقة النقاط<small>الترتيب، الجوائز، أكواد التسليم، الحظر</small></a>' +
        '<a class="gmpBtn gmpBig" style="text-decoration:none" href="reports.html">📊 تقارير الطالبات<small>علامات ووقت كل طالبة بكل لعبة</small></a>' +
        '<a class="gmpBtn main gmpBig" style="text-decoration:none" href="questions.html">💬 أسئلة الطالبات<small>الأسئلة الجديدة، الرد عليها، وبنك الأجوبة</small></a>' +
        '<a class="gmpBtn gmpBig" style="text-decoration:none" href="roster.html">👩‍🎓 قوائم طالباتي<small>الشعب والأسماء والرموز السرية</small></a>' +
        '<div class="gmpBtns"><button class="gmpBtn" id="gmpTHide">🙈 إخفاء الزر من هاد الجهاز</button><button class="gmpBtn" id="gmpX">إغلاق</button></div>';
      openModal(box);
      box.querySelector('#gmpX').onclick = closeModal;
      box.querySelector('#gmpTHide').onclick = function () { ls('gm_teacher', null); closeModal(); b.remove(); toast('تم إخفاء زر المعلمة — بيرجع لما تكتبي كلمة السر بصفحة الكود'); };
    };
    document.body.appendChild(b);
  }

  window.GMPoints = {
    promo: promo,
    award: award, onPlayer: onPlayer, share: shareApp, inviteLink: inviteLink, profile: profile, monthPoints: monthPoints,
    lifetime: lifetime, carry: carryOf, rank: function () { return rankOf(lifetime()); }, hall: loadHall, RANKS: RANKS,
    mount: mountBoard, open: openBoardModal, choose: chooser, badge: addBadge, sync: sync, google: googleSignIn,
    boards: loadBoards,
    _calc: calc, _totals: monthTotals, _code: claimCode, RULES: RULES, TIERS: TIERS
  };

  var me = document.currentScript;
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-gmp-board]'), mountBoard);
    if (me && me.getAttribute('data-badge')) { addBadge(); addTeacher(); }
    if (me && me.getAttribute('data-promo')) setTimeout(function () { promo(); }, 700);
    scheduleSync(1500);
    if (/contest|index/i.test(location.pathname) || location.pathname.slice(-1) === '/') setTimeout(checkWinner, 1800);
    window.addEventListener('online', function () { scheduleSync(500); });
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
