/* GamnaMarks — «اسألي» + «كشفي الكامل»
   تصميم وإعداد د. أماني ياسين داود
   - زر ❓ عائم بكل لعبة (بينزل تلقائياً مع gm-report.js) وبالصفحة الرئيسية
   - «اسألي»: الطالبة بتكتب سؤالها ⬅️ بيطلعلها فوراً أقرب جواب من بنك الأجوبة
              إذا ما حلّ مشكلتها ⬅️ السؤال بيوصل للمعلمة (صفحة questions.html) وبترد عليها
              ولما ترد المعلمة بيطلع للطالبة «💌 وصلك رد من المعلمة»
   - «كشفي»: كشف كامل لكل شغل اللاعبة: كل لعبة، كل محاولة، العلامات، الوقت، والنقاط والرتبة
   سطر الإضافة بأي صفحة:  <script src="gm-help.js" defer></script> */
(function () {
  if (window.GMHelp) return;

  var PROJECT = 'cursed-castle-bb43b';
  var API_KEY = 'AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y';
  var DOCS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
  var Q_COLL = 'gm_questions', BANK_COLL = 'gm_help_bank', REP_COLL = 'gm_reports';
  var LS_BANK = 'gm_help_bank_cache', LS_MYQ = 'gm_help_myq';

  var page = (function () {
    var parts = location.pathname.split('/').filter(Boolean);
    var last = parts.pop() || 'index';
    if (/^index(\.html?)?$/i.test(last) && parts.length && /^(palace|poison|khalili)$/i.test(parts[parts.length - 1])) last = parts.pop();
    return last.replace(/\.html?$/i, '') || 'index';
  })();
  var IS_HOME = /^(index|contest|gamnamarks)$/i.test(page) || location.pathname.slice(-1) === '/';

  /* ---------- بنك الأجوبة العام (لكل الألعاب) ---------- */
  var BANK = [
    { k: 'كيف العب طريقه اللعب شو اعمل ابدا ابلش تعليمات', q: 'كيف بلعب اللعبة؟', a: 'اضغطي زر التعليمات (📖 أو ❔) بأول اللعبة أو من الزر الجانبي، وبيشرحلك الهدف والخطوات. ابدئي بالمرحلة الأولى، اقرئي القصة منيح، وجاوبي على الأسئلة عشان تفتحي المرحلة اللي بعدها.' },
    { k: 'نقاط نقطه كيف احسب اجمع ازيد بتنحسب', q: 'كيف بتنحسب النقاط؟', a: 'نقطة لكل دقيقتين لعب (لحد 15)، ونقطتين لكل إجابة صحيحة (لحد 30)، و30 نقطة لما تخلصي اللعبة وتاخذي الكأس، وأوراق العمل: الأولى لحد 10 والثانية لحد 20 والإضافية لحد 15 حسب علامتك. أعلى إشي بالجلسة الوحدة 100 نقطة.' },
    { k: 'نقاط ما زادت وقفت ما انحسبت ثابته', q: 'ليش نقاطي ما زادت؟', a: 'في حد أعلى: 100 نقطة من نفس اللعبة باليوم. إذا وصلتيه العبي لعبة ثانية أو ارجعي بكرا. وكمان اللعب أقل من نص دقيقة ما بينحسب، وأوراق العمل اللي بتحليها بدون ما تلعبي ما إلها نقاط.' },
    { k: 'اوراق عمل ورقه بدون لعب مباشره', q: 'إذا حليت أوراق العمل بدون ما ألعب بآخذ نقاط؟', a: 'لا. علامتك بتنحفظ وبتشوفها المعلمة، بس النقاط بتنحسب بس لما تلعبي اللعبة نفسها.' },
    { k: 'رتبه رتب برونزيه فضيه ذهبيه ماسيه', q: 'شو هي الرتب؟', a: 'الرتبة على رصيدك الدائم اللي ما بيتصفّر أبداً: 🥉 برونزية 1000، 🥈 فضية 2000، 🥇 ذهبية 4000، 💎 ماسية 8000، 💎✨ ماسية بلس 16000. والرتبة ما بتنزل أبداً.' },
    { k: 'تصفير تصفرت راحت نقاطي الشهر الجديد بدايه', q: 'ليش رصيد الشهر رجع قليل؟', a: 'مسابقة الشهر بتبلش من جديد أول كل شهر، وبتاخذي هدية 20% من نقاط الشهر الماضي (30% للأولى والثانية والثالثة). بس رصيدك الدائم ما بيضيع أبداً وبتضل رتبتك محفوظة.' },
    { k: 'جوائز جائزه هديه شهاده علامه اضافيه', q: 'شو الجوائز؟', a: '100 نقطة = شهادة تقدير 📜، 300 = هدية 🎁، 500 = علامة إضافية ⭐ (الهدية والعلامة لطالبات العمرية). وكل شهر في بطلة وحدة للتطبيق كله بتاخذ جوائز خاصة.' },
    { k: 'رمز سري نسيت الرمز كود شخصي', q: 'نسيت رمزي السري', a: 'الرمز السري الشخصي بتعطيكِ إياه المعلمة د. أماني. احكيلها، أو اضغطي «ابعتي سؤالي للمعلمة» تحت وهي بترد عليكِ.' },
    { k: 'كود القناه كود الدخول يوتيوب اشتراك دخول التطبيق', q: 'من وين بجيب كود دخول التطبيق؟', a: 'كود الدخول منشور على قناة GamnaMarks على يوتيوب (بقسم المنشورات) وبيتغيّر كل 3 أيام. اشتركي بالقناة وخذي الكود الجديد.' },
    { k: 'اسمي مش موجود ما لقيت اسمي القائمه الشعبه الصف', q: 'اسمي مش موجود بالقائمة', a: 'تأكدي إنك اخترتي الصف والشعبة الصح. إذا اسمك مش موجود ابعتي سؤالك للمعلمة عشان تضيفك للقائمة.' },
    { k: 'غلط اخطاء ثلاث رجعت من الاول اعاده', q: 'ليش رجعت من الأول؟', a: 'بأغلب الألعاب إذا غلطتي 3 مرات بنفس المرحلة بترجعي تعيديها. هاد عشان تثبّت المعلومة — اقرئي السؤال على مهل وحاولي مرة ثانية 💪' },
    { k: 'وقت مؤقت الوقت خلص نص ساعه', q: 'الوقت خلص، شو أعمل؟', a: 'وقت اللعبة العام نص ساعة. إذا خلص بتقدري تعيدي اللعبة من جديد، ومحاولاتك مفتوحة وكل محاولة بتنحفظ.' },
    { k: 'توقف استراحه طوارئ ايقاف مؤقت', q: 'بقدر أوقّف اللعبة شوي؟', a: 'في زر توقف طوارئ (⏸) بأغلب الألعاب، بيوقف الوقت لفترة قصيرة. وإذا سكّرتي الصفحة الوقت ما بينحسب عليكِ.' },
    { k: 'فيديو ما اشتغل صوت موسيقى ما في صوت', q: 'الفيديو أو الصوت ما اشتغل', a: 'اضغطي على الشاشة مرة (المتصفح ما بيشغّل الصوت إلا بعد لمسة)، وتأكدي إن صوت الجهاز مش مسكّر وإن النت شغّال. إذا ضل مش شغّال حدّثي الصفحة.' },
    { k: 'علقت معلقه ما بتفتح شاشه بيضا تحميل بطيئه', q: 'اللعبة علقت أو ما فتحت', a: 'حدّثي الصفحة (اسحبي الشاشة لتحت أو اضغطي تحديث)، وتأكدي من النت. شغلك بينحفظ تلقائياً فما رح يضيع. إذا ضلت عالقة ابعتي سؤالك للمعلمة واكتبي اسم المرحلة.' },
    { k: 'اونلاين مع صاحبتي زميلتي سوا تحدي فرق تعاون غرفه', q: 'كيف بلعب مع صاحباتي؟', a: 'بشاشة أنماط اللعب اختاري تحدّي أو فرق أو تعاون. وحدة بتعمل غرفة وبتعطي رمزها للباقيات، وكل وحدة بتفوت من جهازها بنفس الرمز.' },
    { k: 'تقرير علامتي علامات كشف نتيجتي', q: 'وين بشوف علاماتي؟', a: 'من «📋 كشفي» هون بتشوفي كل ألعابك ومحاولاتك وعلاماتك ووقتك ونقاطك. وزر 📊 بيعرض تقرير اللعبة اللي إنتِ فيها هلأ.' },
    { k: 'مشاركه رابط دعوه ادعي صاحبتي', q: 'كيف بزيد نقاطي من المشاركة؟', a: 'شاركي رابطك الخاص من لوحة المسابقة: بتاخذي 10 نقاط لكل وحدة جديدة بتدخل التطبيق من رابطك وبتلعب، و10 لكل مشتركة جديدة بالقناة.' },
    { k: 'المارد الجني مكافاه كاس', q: 'شو المارد والكأس؟', a: 'لما تخلصي اللعبة بتاخذي الكأس 🏆 (30 نقطة)، وبعد أوراق العمل بيطلعلك المارد وبتختاري مكافأتك المخفية.' },
    { k: 'صعب مستوى صعب عادي', q: 'شو الفرق بين العادي والصعب؟', a: 'المستوى الصعب أسئلته أعمق وبتتغيّر، وأوراق العمل الثالثة والرابعة أصعب. ابدئي بالعادي وبعدين جرّبي الصعب.' }
  ];

  /* ---------- أدوات ---------- */
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function lsJ(k, d) { try { return JSON.parse(ls(k) || '') || d; } catch (e) { return d; } }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fv(v) {
    if (v == null) return { nullValue: null };
    if (typeof v === 'boolean') return { booleanValue: v };
    if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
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
  function patchDoc(coll, id, obj) {
    var fields = {}, mask = [];
    Object.keys(obj).forEach(function (k) { fields[k] = fv(obj[k]); mask.push('updateMask.fieldPaths=' + encodeURIComponent(k)); });
    return fetch(DOCS + '/' + coll + '/' + encodeURIComponent(id) + '?key=' + API_KEY + '&' + mask.join('&'), {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields })
    }).then(function (r) { if (!r.ok) throw new Error(r.status); return true; });
  }
  function query(coll, field, value, limit) {
    var sq = { from: [{ collectionId: coll }], limit: limit || 300 };
    if (field) sq.where = { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: fv(value) } };
    return fetch(DOCS + ':runQuery?key=' + API_KEY, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: sq })
    }).then(function (r) { return r.ok ? r.json() : []; }).then(function (rows) {
      return (rows || []).filter(function (x) { return x.document; }).map(function (x) {
        var o = unf(x.document.fields); o._id = x.document.name.split('/').pop(); return o;
      });
    });
  }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
      .replace(/[؟?!.,،:؛"'()]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var STOP = ' في من على عن الى الي ان انا انتي انت هل شو ليش كيف وين متى لما ما لا مش بدي ممكن يا هاد هاي هذا هذه هو هي او و بس اذا لو كمان عشان ';
  function stem(w) {
    var x = w.replace(/^(وال|بال|فال|كال|لل|ال)(?=...)/, '');
    if (x.length > 3) x = x.replace(/^[وبف](?=...)/, '');
    x = x.replace(/^[ابنيت]لعب/, 'لعب');
    if (x.length > 4) x = x.replace(/(ات|ين|ون|ان|ها|ه|ي)$/, '');
    return x;
  }
  function words(s) {
    return norm(s).split(' ').map(stem)
      .filter(function (w) { return w.length > 1 && STOP.indexOf(' ' + w + ' ') < 0; });
  }
  function scoreOf(qw, entry) {
    var ew = words((entry.k || '') + ' ' + (entry.q || '')), s = 0;
    qw.forEach(function (w) {
      var hit = ew.some(function (e) { return e === w || (w.length > 3 && e.length > 3 && (e.indexOf(w) === 0 || w.indexOf(e) === 0)); });
      if (hit) s += w.length > 3 ? 2 : 1;
    });
    return s;
  }
  function fmtTime(ms) {
    var m = Math.round((ms || 0) / 60000);
    if (m < 1) return 'أقل من دقيقة';
    if (m < 60) return m + ' دقيقة';
    return Math.floor(m / 60) + ' ساعة و' + (m % 60) + ' دقيقة';
  }
  function fmtDate(iso) {
    try { var d = new Date(iso); return d.getDate() + '/' + (d.getMonth() + 1) + '/' + d.getFullYear(); } catch (e) { return ''; }
  }

  /* ---------- هوية اللاعبة ---------- */
  function who() {
    var P = window.GMPoints, prof = P ? P.profile() : lsJ('gm_pts_profile', {}) || {};
    var name = ls('gm_student_name') || (prof.type === 'student' ? prof.name : '') || '';
    var klass = ls('gm_student_class') || prof.klass || '';
    /* رقم ثابت للجهاز عشان توصل ردود المعلمة لنفس الطالبة دايماً */
    var pid = ls('gm_help_dev');
    if (!pid) { pid = prof.pid || ('h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)); ls('gm_help_dev', pid); }
    return { name: name, klass: klass, pid: pid, display: name || prof.nick || 'لاعبة' };
  }
  function gameTitle() {
    if (IS_HOME) return 'الصفحة الرئيسية';
    if (window.GMReport && GMReport.data) { try { return GMReport.data().game; } catch (e) {} }
    return (document.title || page).replace(/\s*[|\-–—]\s*(GamnaMarks|PlayVerse).*$/i, '').trim() || page;
  }

  /* ---------- بنك الأجوبة (العام + اللي بتضيفه المعلمة) ---------- */
  var extraBank = lsJ(LS_BANK, []);
  /* أجوبة كل لعبة (gm-help-bank.js بنفس المجلد) */
  var ME = document.currentScript;
  (function () {
    if (window.GM_HELP_GAMES) return;
    var src = ME && ME.src ? ME.src.replace(/gm-help\.js(\?.*)?$/i, 'gm-help-bank.js') : 'gm-help-bank.js';
    var s = document.createElement('script'); s.src = src; (document.head || document.documentElement).appendChild(s);
  })();
  function gameBank() { var g = window.GM_HELP_GAMES || {}; return (g[page] || []).map(function (e) { return { k: e.k, q: e.q, a: e.a, page: page }; }); }
  function loadBank() {
    if (!window.fetch) return;
    query(BANK_COLL, null, null, 500).then(function (rows) {
      extraBank = rows.filter(function (x) { return x.a && !x.off; }).map(function (x) { return { k: x.k || '', q: x.q || '', a: x.a, page: x.page || 'all' }; });
      ls(LS_BANK, JSON.stringify(extraBank));
    }).catch(function () {});
  }
  function search(text) {
    var qw = words(text); if (!qw.length) return [];
    var pool = extraBank.filter(function (x) { return x.page === 'all' || x.page === page; }).concat(gameBank(), BANK);
    return pool.map(function (e) {
      var s = scoreOf(qw, e); if (e.page === page && s > 0) s += 1;
      return { e: e, s: s };
    }).filter(function (x) { return x.s >= 2; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 2).map(function (x) { return x.e; });
  }

  /* ---------- الشكل ---------- */
  function css() {
    if (document.getElementById('gmhCss')) return;
    var st = document.createElement('style'); st.id = 'gmhCss';
    st.textContent =
      '#gmhBtn{all:unset;position:fixed;left:8px;bottom:64px;z-index:2147483600;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;cursor:pointer;font-size:22px;' +
      'background:linear-gradient(135deg,#06b6d4,#8b5cf6);box-shadow:0 4px 14px rgba(0,0,0,.4);color:#fff}' +
      '#gmhBtn .dot{position:absolute;top:-3px;right:-3px;min-width:18px;height:18px;border-radius:9px;background:#ef4444;color:#fff;font:800 11px Tajawal,Tahoma,sans-serif;display:grid;place-items:center;padding:0 4px;box-shadow:0 0 0 2px #fff}' +
      '#gmhWrap{position:fixed;inset:0;z-index:2147483646;background:rgba(5,8,25,.78);display:flex;align-items:center;justify-content:center;padding:12px;direction:rtl;font-family:Tajawal,"Segoe UI",Tahoma,sans-serif}' +
      '#gmhBox{width:min(560px,100%);max-height:92vh;overflow:auto;background:#141a42;color:#fff;border:1px solid rgba(255,255,255,.15);border-radius:20px;padding:16px;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
      '#gmhBox h3{margin:0 0 4px;font-size:21px}#gmhBox .sub{color:rgba(255,255,255,.7);font-size:14px;margin-bottom:10px}' +
      '.gmhTabs{display:flex;gap:6px;margin-bottom:12px}.gmhTabs button{flex:1}' +
      '.gmhB{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;border-radius:999px;padding:10px 14px;font-weight:800;font-size:15px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.15)}' +
      '.gmhB.on,.gmhB.main{background:linear-gradient(90deg,#06b6d4,#8b5cf6);border-color:transparent}' +
      '.gmhB.warn{background:linear-gradient(90deg,#f97316,#ec4899);border-color:transparent}' +
      '#gmhBox textarea{box-sizing:border-box;width:100%;min-height:90px;font:16px Tajawal,Tahoma,sans-serif;color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.2);border-radius:12px;padding:10px;resize:vertical}' +
      '.gmhRow{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.gmhRow .gmhB{flex:1;min-width:130px}' +
      '.gmhAns{background:rgba(6,182,212,.12);border:1px solid rgba(6,182,212,.45);border-radius:14px;padding:12px;margin-top:10px;line-height:1.7}' +
      '.gmhAns b{display:block;color:#67e8f9;margin-bottom:4px}' +
      '.gmhQ{background:rgba(255,255,255,.06);border-radius:14px;padding:10px 12px;margin-top:8px;line-height:1.6;font-size:14px}' +
      '.gmhQ .r{margin-top:6px;background:rgba(34,197,94,.14);border-right:3px solid #22c55e;border-radius:8px;padding:8px}' +
      '.gmhQ .w{color:#fcd34d}.gmhQ small{color:rgba(255,255,255,.6)}' +
      '.gmhStats{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0}' +
      '.gmhStat{background:rgba(255,255,255,.07);border-radius:12px;padding:8px 4px;text-align:center}.gmhStat b{display:block;font-size:20px;color:#fcd34d}.gmhStat span{font-size:12px;color:rgba(255,255,255,.75)}' +
      '.gmhG{background:rgba(255,255,255,.06);border-radius:14px;margin-top:8px;overflow:hidden}' +
      '.gmhG summary{cursor:pointer;padding:10px 12px;display:flex;justify-content:space-between;gap:8px;font-weight:800;list-style:none}' +
      '.gmhG summary::-webkit-details-marker{display:none}.gmhG summary small{color:rgba(255,255,255,.7);font-weight:400}' +
      '.gmhT{width:100%;border-collapse:collapse;font-size:13px}.gmhT td,.gmhT th{padding:6px 8px;border-top:1px solid rgba(255,255,255,.1);text-align:right}.gmhT th{color:rgba(255,255,255,.65);font-weight:700}' +
      '.gmhNote{color:rgba(255,255,255,.65);font-size:13px;margin-top:8px;text-align:center}' +
      '#gmhToast{position:fixed;top:56px;left:50%;transform:translateX(-50%);z-index:2147483647;background:linear-gradient(90deg,#22c55e,#06b6d4);color:#fff;font:800 15px Tajawal,Tahoma,sans-serif;padding:10px 18px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.4);cursor:pointer;direction:rtl;max-width:90vw;text-align:center}' +
      '@media print{#gmhWrap{position:static;background:#fff}#gmhBox{max-height:none;background:#fff;color:#000;box-shadow:none}.gmhNoPrint{display:none!important}.gmhStat b{color:#000}}';
    document.head.appendChild(st);
  }
  function stop(el) { ['click', 'pointerdown', 'touchstart', 'mousedown', 'keydown', 'keyup', 'keypress'].forEach(function (ev) { el.addEventListener(ev, function (e) { e.stopPropagation(); }); }); }
  function close() { var w = document.getElementById('gmhWrap'); if (w) w.remove(); }
  function open(tab) {
    css(); close();
    var w = document.createElement('div'); w.id = 'gmhWrap';
    w.innerHTML = '<div id="gmhBox"><div class="gmhTabs gmhNoPrint"><button class="gmhB" data-t="ask">💬 اسألي</button><button class="gmhB" data-t="mine">📋 كشفي</button><button class="gmhB" id="gmhX" style="flex:0 0 auto">✖</button></div><div id="gmhBody"></div></div>';
    stop(w);
    w.onclick = function (e) { if (e.target === w) close(); };
    document.body.appendChild(w);
    w.querySelector('#gmhX').onclick = close;
    Array.prototype.forEach.call(w.querySelectorAll('[data-t]'), function (b) { b.onclick = function () { show(b.getAttribute('data-t')); }; });
    show(tab || 'ask');
  }
  function show(tab) {
    Array.prototype.forEach.call(document.querySelectorAll('#gmhWrap [data-t]'), function (b) { b.classList.toggle('on', b.getAttribute('data-t') === tab); });
    if (tab === 'mine') renderMine(); else renderAsk();
  }

  /* ---------- «اسألي» ---------- */
  function renderAsk() {
    var body = document.getElementById('gmhBody'), me = who();
    body.innerHTML = '<h3>💬 عندك سؤال؟</h3><div class="sub">اكتبي سؤالك عن اللعبة أو الدرس أو النقاط، وبيطلعلك الجواب فوراً. وإذا ما حلّ مشكلتك بيوصل للمعلمة د. أماني وبترد عليكِ.</div>' +
      '<textarea id="gmhTxt" maxlength="600" placeholder="مثلاً: كيف بتنحسب النقاط؟ / ما فهمت سؤال المرحلة الثانية..."></textarea>' +
      '<div class="gmhRow"><button class="gmhB main" id="gmhGo">🔎 جاوبيني</button></div><div id="gmhRes"></div>' +
      '<h3 style="font-size:17px;margin-top:16px">📨 أسئلتي وردود المعلمة</h3><div id="gmhMy"><div class="gmhNote">جاري التحميل...</div></div>';
    var txt = body.querySelector('#gmhTxt'), res = body.querySelector('#gmhRes');
    body.querySelector('#gmhGo').onclick = function () {
      var q = txt.value.trim();
      if (q.length < 3) { res.innerHTML = '<div class="gmhNote">اكتبي سؤالك أول 🙂</div>'; return; }
      var found = search(q), h = '';
      found.forEach(function (e) { h += '<div class="gmhAns"><b>💡 ' + esc(e.q) + '</b>' + esc(e.a) + '</div>'; });
      if (found.length) {
        h += '<div class="gmhRow"><button class="gmhB main" id="gmhOk">✅ حلّ مشكلتي</button><button class="gmhB warn" id="gmhSend">❌ لا، ابعتي سؤالي للمعلمة</button></div>';
        res.innerHTML = h;
        res.querySelector('#gmhOk').onclick = function () { txt.value = ''; res.innerHTML = '<div class="gmhAns">👏 ممتاز! كمّلي لعب وبالتوفيق</div>'; };
        res.querySelector('#gmhSend').onclick = function () { send(q, found[0] ? found[0].q : ''); };
      } else {
        res.innerHTML = '<div class="gmhNote">ما لقيت جواب جاهز لسؤالك…</div>';
        send(q, '');
      }
    };
    loadMine(true);
  }
  function send(q, tried) {
    var res = document.getElementById('gmhRes'), me = who();
    if (!me.name && !me.pid) { res.innerHTML += '<div class="gmhNote">ادخلي اللعبة باسمك أول عشان يوصلك الرد</div>'; return; }
    var id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    var doc = { name: me.name || me.display, klass: me.klass, pid: me.pid, game: gameTitle(), page: page, q: q.slice(0, 600), tried: tried || '',
      date: new Date().toISOString(), status: 'new', reply: '', seen: false };
    res.innerHTML = '<div class="gmhNote">⏳ جاري الإرسال...</div>';
    var mine = lsJ(LS_MYQ, []); mine.push(Object.assign({ _id: id }, doc)); ls(LS_MYQ, JSON.stringify(mine.slice(-60)));
    patchDoc(Q_COLL, id, doc).then(function () {
      res.innerHTML = '<div class="gmhAns">📨 وصل سؤالك للمعلمة د. أماني! أول ما ترد بيطلعلك «💌 وصلك رد» هون.</div>';
      var t = document.getElementById('gmhTxt'); if (t) t.value = '';
      loadMine(true);
    }).catch(function () {
      res.innerHTML = '<div class="gmhAns">📶 النت ضعيف — سؤالك محفوظ على جهازك وبينبعت لحاله أول ما يرجع النت.</div>';
      var pend = lsJ('gm_help_pending', []); pend.push({ id: id, doc: doc }); ls('gm_help_pending', JSON.stringify(pend));
    });
  }
  function flushPending() {
    var pend = lsJ('gm_help_pending', []); if (!pend.length || !navigator.onLine) return;
    pend.forEach(function (x) {
      patchDoc(Q_COLL, x.id, x.doc).then(function () {
        ls('gm_help_pending', JSON.stringify(lsJ('gm_help_pending', []).filter(function (y) { return y.id !== x.id; })));
      }).catch(function () {});
    });
  }
  function loadMine(render) {
    var me = who(); if (!me.pid || !window.fetch) { if (render) drawMine(lsJ(LS_MYQ, [])); return; }
    query(Q_COLL, 'pid', me.pid, 100).then(function (rows) {
      var local = lsJ(LS_MYQ, []), ids = {};
      rows.forEach(function (r) { ids[r._id] = 1; });
      rows = rows.filter(function (r) { return !r.hidden; });
      local.forEach(function (l) { if (!ids[l._id] && l.status === 'new') rows.push(l); });
      rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      ls(LS_MYQ, JSON.stringify(rows.slice(0, 60)));
      if (render && document.getElementById('gmhMy')) {
        drawMine(rows);
        rows.forEach(function (r) { if (r.status === 'answered' && !r.seen) patchDoc(Q_COLL, r._id, { seen: true }).catch(function () {}); });
        setDot(0);
      } else {
        var n = rows.filter(function (r) { return r.status === 'answered' && !r.seen; }).length;
        setDot(n);
        if (n && !sessionStorage.getItem('gmh_toast')) { sessionStorage.setItem('gmh_toast', '1'); toast('💌 وصلك رد من المعلمة — اضغطي هون'); }
      }
    }).catch(function () { if (render) drawMine(lsJ(LS_MYQ, [])); });
  }
  function drawMine(rows) {
    var el = document.getElementById('gmhMy'); if (!el) return;
    if (!rows.length) { el.innerHTML = '<div class="gmhNote">لسا ما بعتي أسئلة</div>'; return; }
    el.innerHTML = rows.slice(0, 20).map(function (r) {
      return '<div class="gmhQ"><small>' + esc(r.game || '') + ' · ' + fmtDate(r.date) + '</small><div>❓ ' + esc(r.q) + '</div>' +
        (r.status === 'answered' && r.reply ? '<div class="r">💌 <b>رد المعلمة:</b> ' + esc(r.reply) + '</div>' : '<div class="w">⏳ بانتظار رد المعلمة</div>') + '</div>';
    }).join('');
  }
  function setDot(n) {
    var b = document.getElementById('gmhBtn'); if (!b) return;
    var d = b.querySelector('.dot');
    if (n > 0) { if (!d) { d = document.createElement('span'); d.className = 'dot'; b.appendChild(d); } d.textContent = n; }
    else if (d) d.remove();
  }
  function toast(msg) {
    css();
    var t = document.getElementById('gmhToast'); if (t) t.remove();
    t = document.createElement('div'); t.id = 'gmhToast'; t.textContent = msg;
    stop(t); t.onclick = function () { t.remove(); open('ask'); };
    document.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.remove(); }, 9000);
  }

  /* ---------- «كشفي» ---------- */
  function renderMine() {
    var body = document.getElementById('gmhBody'), me = who(), P = window.GMPoints;
    var life = P ? P.lifetime() : 0, month = P ? P.monthPoints() : 0, rr = P ? P.rank() : null;
    var rk = rr && rr.r ? { cur: rr.r } : null, nx = rr && rr.next;
    var head = '<h3>📋 كشف شغلي الكامل</h3><div class="sub">' + esc(me.display) + (me.klass ? ' — ' + esc(me.klass) : '') + '</div>' +
      '<div class="gmhStats">' +
      '<div class="gmhStat"><b>' + month + '</b><span>⭐ نقاط هالشهر</span></div>' +
      '<div class="gmhStat"><b>' + life + '</b><span>💎 رصيدي الدائم</span></div>' +
      '<div class="gmhStat"><b>' + (rk && rk.cur ? rk.cur.icon : (rk && rk.icon) || '🌱') + '</b><span>' + esc(rk && rk.cur ? rk.cur.label : (rk && rk.label) || 'مبتدئة') + '</span></div></div>' +
      (nx ? '<div class="gmhNote">باقيلك ' + (nx.pts - life) + ' نقطة لرتبة ' + nx.icon + ' ' + esc(nx.label) + '</div>' : '');
    body.innerHTML = head + '<div id="gmhRep"><div class="gmhNote">⏳ جاري تجهيز كشفك...</div></div>';
    var local = lsJ('gm_reports_local', []).filter(function (r) { return !me.name || (r.name === me.name && (!me.klass || !r.klass || r.klass === me.klass)); });
    var done = function (remote) {
      var all = {}, add = function (r) { if (!r || !r.id) r.id = r._id; var ex = all[r.id]; if (!ex || String(r.date) > String(ex.date)) all[r.id] = r; };
      local.forEach(add); (remote || []).forEach(add);
      drawReport(Object.keys(all).map(function (k) { return all[k]; }));
    };
    if (!me.name || !window.fetch) return done([]);
    query(REP_COLL, 'name', me.name, 500).then(function (rows) {
      done(rows.filter(function (r) { return !me.klass || !r.klass || r.klass === me.klass; }));
    }).catch(function () { done([]); });
  }
  function drawReport(recs) {
    var el = document.getElementById('gmhRep'); if (!el) return;
    var me = who(), P = window.GMPoints;
    /* النقاط لكل لعبة من سجل النقاط */
    var ptsByPage = {}, log = me.pid ? lsJ('gm_pts_log_' + me.pid, []) : [];
    log.forEach(function (e) { if (e.p && !/^(ref|sub)$/.test(e.p)) ptsByPage[e.p] = (ptsByPage[e.p] || 0) + (e.n || 0); });
    if (!recs.length) {
      el.innerHTML = '<div class="gmhNote">لسا ما في ألعاب بكشفك — العبي أي لعبة باسمك وبيطلع كل شغلك هون 🎮</div>';
      return;
    }
    var games = {}, totT = 0, totC = 0, totW = 0;
    recs.forEach(function (r) {
      var k = r.page || r.game; (games[k] = games[k] || { name: r.game || k, page: r.page, list: [] }).list.push(r);
      totT += +r.timeMs || 0; totC += +r.correct || 0; totW += +r.wrong || 0;
    });
    var gl = Object.keys(games).map(function (k) { return games[k]; });
    gl.forEach(function (g) {
      g.list.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
      g.best = g.list.reduce(function (m, r) { return r.pct != null && r.pct > m ? r.pct : m; }, -1);
      g.time = g.list.reduce(function (s, r) { return s + (+r.timeMs || 0); }, 0);
      g.done = g.list.some(function (r) { return r.finished; });
    });
    gl.sort(function (a, b) { return String(b.list[0].date).localeCompare(String(a.list[0].date)); });
    var answered = totC + totW;
    var h = '<div class="gmhStats">' +
      '<div class="gmhStat"><b>' + gl.length + '</b><span>🎮 ألعاب لعبتها</span></div>' +
      '<div class="gmhStat"><b>' + recs.length + '</b><span>🔁 محاولات</span></div>' +
      '<div class="gmhStat"><b style="font-size:15px">' + fmtTime(totT) + '</b><span>⏱ وقت اللعب</span></div>' +
      '<div class="gmhStat"><b>' + totC + '</b><span>✅ إجابات صح</span></div>' +
      '<div class="gmhStat"><b>' + totW + '</b><span>❌ إجابات غلط</span></div>' +
      '<div class="gmhStat"><b>' + (answered ? Math.round(totC / answered * 100) + '%' : '—') + '</b><span>🎯 نسبة الصح</span></div></div>';
    gl.forEach(function (g) {
      h += '<details class="gmhG"><summary><span>' + (g.done ? '🏆 ' : '🎮 ') + esc(g.name) + '<br><small>' + g.list.length + ' محاولة · ' + fmtTime(g.time) +
        (ptsByPage[g.page] ? ' · ⭐ ' + ptsByPage[g.page] + ' نقطة' : '') + '</small></span><span>' + (g.best >= 0 ? g.best + '%' : '—') + '<br><small>أعلى علامة</small></span></summary>' +
        '<table class="gmhT"><tr><th>#</th><th>التاريخ</th><th>العلامة</th><th>✅/❌</th><th>الوقت</th><th>التقدير</th></tr>';
      g.list.forEach(function (r, i) {
        var secs = r.sections; if (typeof secs === 'string') { try { secs = JSON.parse(secs); } catch (e) { secs = []; } }
        h += '<tr><td>' + (g.list.length - i) + '</td><td>' + fmtDate(r.date) + (r.wsOnly ? '<br><small>أوراق عمل بس</small>' : '') + '</td><td>' + (r.pct != null ? r.pct + '%' : (r.score || 0)) + '</td><td>' + (+r.correct || 0) + '/' + (+r.wrong || 0) +
          '</td><td>' + esc(r.timeText || fmtTime(r.timeMs)) + '</td><td>' + esc(r.rating || '') + '</td></tr>';
        (secs || []).forEach(function (s) { h += '<tr><td></td><td colspan="5"><small>📝 ' + esc(s.label) + ': ' + s.got + ' من ' + s.max + '</small></td></tr>'; });
      });
      h += '</table></details>';
    });
    h += '<div class="gmhRow gmhNoPrint"><button class="gmhB" id="gmhPrint">🖨 اطبعي / احفظي الكشف</button></div>' +
      '<div class="gmhNote">الكشف بس للعرض — العلامات ما بتتغيّر إلا باللعب 🔒</div>';
    el.innerHTML = h;
    el.querySelector('#gmhPrint').onclick = function () { Array.prototype.forEach.call(el.querySelectorAll('details'), function (d) { d.open = true; }); window.print(); };
  }

  /* ---------- الزر ---------- */
  function addButton() {
    if (document.getElementById('gmhBtn')) return;
    css();
    var b = document.createElement('button'); b.id = 'gmhBtn'; b.title = 'اسألي / كشفي'; b.setAttribute('aria-label', 'اسألي'); b.textContent = '💬';
    stop(b); b.onclick = function () { open('ask'); };
    document.body.appendChild(b);
  }

  window.GMHelp = { open: open, ask: function () { open('ask'); }, report: function () { open('mine'); }, search: search, BANK: BANK };

  function init() {
    addButton(); loadBank(); flushPending();
    setTimeout(function () { loadMine(false); }, 2500);
    window.addEventListener('online', flushPending);
  }
  if (document.body) init(); else document.addEventListener('DOMContentLoaded', init);
})();
