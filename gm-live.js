/* =====================================================================
   GamnaMarks — اللعب الأونلاين الجماعي  (gm-live.js)
   كل طالبة من تلفونها، بنفس الوقت، بشخصية مختلفة
   وضعين:  🤝 تعاون (فريق واحد)   🏁 تنافس (مين الأولى)
   تصميم وإعداد د. أماني ياسين داود

   طريقة الاستعمال بأي لعبة:
     <script src="gm-live.js"></script>
     GMLive.open({ game:'island', total:12, lvl:'normal', onStart:function(cfg){...}, onBack:function(){...} });
     GMLive.report({ step:3, pts:1100, mis:1, done:false, won:false });
     GMLive.mountBoard(document.getElementById('مكان'));   // لوحة السباق داخل شاشة اللعب
     GMLive.resultHTML();                                   // الترتيب النهائي لشاشة النتيجة
   ===================================================================== */
(function () {
  'use strict';
  if (window.GMLive) return;

  var FB_CONFIG = {
    apiKey: "AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y",
    authDomain: "cursed-castle-bb43b.firebaseapp.com",
    projectId: "cursed-castle-bb43b",
    storageBucket: "cursed-castle-bb43b.firebasestorage.app",
    messagingSenderId: "458563878259",
    appId: "1:458563878259:web:715ce9f960b2972ccd9906"
  };
  var SDK = 'https://www.gstatic.com/firebasejs/10.12.0/';
  /* أول مكان للتخزين، ولو قواعد الفايربيس رفضته بنستعمل مكان غرف نوران المجرّب */
  var STORES = [{ coll: 'gm_live', pre: '' }, { coll: 'noran_rooms', pre: 'gml_' }];

  var CHARS = [
    { e: '🧕', n: 'البطلة' }, { e: '👧', n: 'الصغيرة' }, { e: '👩‍🦱', n: 'المغامرة' }, { e: '👦', n: 'البطل' },
    { e: '🧑‍🚀', n: 'رائدة الفضاء' }, { e: '🧙‍♀️', n: 'الساحرة' }, { e: '🦸‍♀️', n: 'الخارقة' }, { e: '🧜‍♀️', n: 'حورية البحر' },
    { e: '🧑‍🔬', n: 'العالمة' }, { e: '🥷', n: 'النينجا' }, { e: '🦁', n: 'الأسد' }, { e: '🐬', n: 'الدلفين' }
  ];
  var COLORS = ['#ffc107', '#4caf50', '#29b6f6', '#ef5350', '#ab47bc', '#ff7043', '#26c6da', '#ec407a', '#9ccc65', '#ffa726', '#7e57c2', '#78909c'];

  var S = {
    fb: null, st: STORES[0], code: '', pid: '', name: '', av: '🧕', host: false, spec: false,
    mode: 'coop', lvl: 'normal', total: 12, state: '', players: {}, room: null,
    unsub: [], cfg: {}, started: false, mine: { step: 0, pts: 0, mis: 0, done: false, won: false, runs: 0 },
    lastSent: '', toasts: {}, boards: []
  };

  function $(id) { return document.getElementById(id); }
  /* كلمات القصة: كل لعبة بتقدر تغيّرها عبر cfg.words (الافتراضي: الجزيرة المسحورة) */
  var WD = { go: 'بتحرّر فارس', goN: 'بتحرير فارس', did: 'حرّرت فارس', you: 'حرّرتي فارس', all: 'يحرّر فارس', team: 'حرّر فارس', bridge: 'جسر الفريق', bicon: '🌉', build: 'بتبني', built: 'بنت', i0: '🏝️', im: '🐊', ig: '👹' };
  /* private:true = العلامات مخفية عن الطالبات، كل وحدة بتشوف علامتها بس، والمعلمة بتشوف الكل */
  /* المكان المشترك (cfg.place): كل البنات بنفس المشهد، لحد ٦ بالغرفة */
  function roomMax() { return S.cfg && S.cfg.place ? (S.cfg.max || 6) : 0; }
  function fullMsg(n) { return 'الغرفة مليانة (' + n + ' لاعبات). اعملي غرفة جديدة أو ادخلي غرفة ثانية 🙂'; }
  function hidePts(p) { return !!(S.cfg && S.cfg.private) && !S.host && !S.spec && p.id !== S.pid; }
  function W(k) { var w = (S.cfg && S.cfg.words) || {}; return w[k] != null ? w[k] : WD[k]; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsGet(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function now() { return Date.now(); }
  /* شخصيات مرسومة خاصة باللعبة (لو موجودة) أو إيموجي */
  function charList() { return (S.cfg.chars && S.cfg.chars.length) ? S.cfg.chars : CHARS.map(function (c) { return { id: c.e, n: c.n }; }); }
  function charOf(id) { var L = S.cfg.chars || []; for (var i = 0; i < L.length; i++) if (L[i].id === id) return L[i]; return null; }
  function avHTML(id) { var c = charOf(id); return c ? '<img class="gml-img" src="' + c.av + '" alt="' + esc(c.n) + '">' : esc(id); }
  function avTxt(p) { return charOf(p.av) ? '' : (p.av + ' '); }
  function ms(t) { return t && t.toMillis ? t.toMillis() : (typeof t === 'number' ? t : 0); }

  /* ---------------- Firebase ---------------- */
  var fbP = null;
  function initFB() {
    if (S.fb) return Promise.resolve(S.fb);
    if (window.GMLIVE_TEST_FB) { S.fb = window.GMLIVE_TEST_FB; return Promise.resolve(S.fb); }
    if (fbP) return fbP;
    fbP = (async function () {
      try {
        var a = await import(SDK + 'firebase-app.js');
        var f = await import(SDK + 'firebase-firestore.js');
        var app; try { app = a.getApp('gmlive'); } catch (e) { app = a.initializeApp(FB_CONFIG, 'gmlive'); }
        S.fb = Object.assign({ db: f.getFirestore(app) }, f);
        var saved = lsGet('gml_store'); if (saved === '1') S.st = STORES[1];
        return S.fb;
      } catch (e) { console.warn('[GMLive] Firebase off', e); fbP = null; return null; }
    })();
    return fbP;
  }
  function roomDoc(code) { var f = S.fb; return f.doc(f.db, S.st.coll, S.st.pre + (code || S.code)); }
  function plColl() { var f = S.fb; return f.collection(f.db, S.st.coll, S.st.pre + S.code, 'players'); }
  function plDoc(pid) { var f = S.fb; return f.doc(f.db, S.st.coll, S.st.pre + S.code, 'players', pid || S.pid); }
  function denied(e) { return e && (e.code === 'permission-denied' || /permission/i.test(String(e.message || e))); }
  /* بتجرب العملية، ولو انرفضت بتنقل للمكان الاحتياطي وبتعيد */
  async function withStore(fn) {
    try { return await fn(); }
    catch (e) {
      if (denied(e) && S.st === STORES[0]) { S.st = STORES[1]; lsSet('gml_store', '1'); return await fn(); }
      throw e;
    }
  }

  /* ---------------- CSS ---------------- */
  function css() {
    if ($('gmlCss')) return;
    var s = document.createElement('style'); s.id = 'gmlCss';
    s.textContent = [
      '.gml-ov{position:fixed;inset:0;z-index:2147482600;display:none;align-items:center;justify-content:center;padding:14px;background:rgba(5,0,16,.94);font-family:Tajawal,Arial,sans-serif;direction:rtl}',
      '.gml-ov.on{display:flex}',
      '#gmlHelpOv{z-index:2147482700}',
      '.gml-box{position:relative}',
      '.gml-q{position:absolute;top:10px;left:10px;border:1.5px solid #4fc3f7;background:rgba(41,182,246,.15);color:#4fc3f7;border-radius:30px;padding:5px 12px;font-family:inherit;font-weight:800;font-size:.82rem;cursor:pointer;z-index:2}',
      '.gml-hl{text-align:right;list-style:none;margin:8px 0 4px;padding:0}',
      '.gml-hl li{background:rgba(255,255,255,.05);border:1px solid rgba(79,195,247,.25);border-radius:12px;padding:8px 11px;margin-bottom:7px;font-size:.9rem;line-height:1.7}',
      '.gml-hl b{color:#ffd54f}',
      '.gml-box{width:100%;max-width:520px;max-height:94vh;overflow:auto;background:linear-gradient(160deg,#10233a,#070d1c);border:2px solid #29b6f6;border-radius:20px;padding:18px 16px;color:#fff;box-shadow:0 0 40px rgba(41,182,246,.25);text-align:center}',
      '.gml-q+.gml-h{margin-top:34px}' +
    '.gml-tm{display:flex;gap:8px;margin:8px 0}.gml-tm button{flex:1;padding:9px;border-radius:12px;font:800 .95rem inherit;font-family:inherit;cursor:pointer;border:2px solid var(--t);background:rgba(255,255,255,.06);color:#fff}.gml-tm button.sel{background:var(--t);color:#0a1128}' +
    '.gml-tbar{display:flex;gap:6px;margin:4px 0 6px}.gml-tbar div{flex:1;border-radius:10px;padding:4px 8px;font-weight:800;font-size:.8rem;background:rgba(255,255,255,.07);border:1.5px solid var(--t);color:#fff;position:relative;overflow:hidden}.gml-tbar div i{position:absolute;inset:0;width:0;background:var(--t);opacity:.35}.gml-tbar div span{position:relative}' +
    '.gml-h{font-family:Amiri,serif;font-size:clamp(1.25rem,5vw,1.7rem);color:#4fc3f7;margin-bottom:6px;text-shadow:0 0 16px rgba(79,195,247,.5)}',
      '.gml-sub{font-size:.92rem;color:rgba(220,240,255,.85);margin:4px 0 10px;line-height:1.7}',
      '.gml-in{width:100%;padding:11px 14px;margin:5px 0;border-radius:12px;border:2px solid rgba(79,195,247,.45);background:rgba(0,0,0,.35);color:#fff;font-family:inherit;font-size:1.05rem;text-align:center;box-sizing:border-box}',
      '.gml-code-in{font-size:1.8rem;letter-spacing:8px;font-weight:900}',
      '.gml-chars{display:grid;grid-template-columns:repeat(6,1fr);gap:6px;margin:6px 0 10px}',
      '.gml-ch{font-size:1.7rem;padding:6px 0;border-radius:12px;border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.05);cursor:pointer;line-height:1.2}',
      '.gml-ch.sel{border-color:#ffc107;background:rgba(255,193,7,.2);transform:scale(1.08)}',
      '.gml-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:8px 0}',
      '.gml-card{background:rgba(255,255,255,.06);border:2px solid rgba(79,195,247,.35);border-radius:14px;padding:12px 8px;cursor:pointer;color:#fff;font-family:inherit}',
      '.gml-card .e{font-size:1.9rem}.gml-card b{display:block;color:#4fc3f7;font-size:1.05rem;margin:3px 0}.gml-card span{font-size:.78rem;color:rgba(255,255,255,.72);line-height:1.5}',
      '.gml-card.sel{background:rgba(79,195,247,.2);border-color:#4fc3f7;transform:scale(1.03)}',
      '.gml-btn{display:block;width:100%;max-width:340px;margin:10px auto 0;padding:13px;border:none;border-radius:40px;background:linear-gradient(135deg,#0288d1,#4fc3f7);color:#001220;font-family:inherit;font-weight:900;font-size:1.05rem;cursor:pointer}',
      '.gml-btn.alt{background:rgba(255,255,255,.08);color:rgba(255,255,255,.8);border:1px solid rgba(255,255,255,.25);font-weight:700}',
      '.gml-btn.gold{background:linear-gradient(135deg,#ff8f00,#ffc107);color:#1a1000}',
      '.gml-btn:disabled{opacity:.45;cursor:default}',
      '.gml-code{font-size:2.6rem;font-weight:900;letter-spacing:10px;color:#ffc107;background:rgba(0,0,0,.35);border:2px dashed #ffc107;border-radius:16px;padding:6px 10px;margin:8px auto;display:inline-block;direction:ltr}',
      '.gml-tag{display:inline-block;background:rgba(79,195,247,.18);border:1px solid #4fc3f7;color:#b3e5fc;border-radius:20px;padding:3px 12px;font-size:.85rem;margin:2px}',
      '.gml-pl{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:10px 0}',
      '.gml-pc{background:rgba(255,255,255,.07);border:2px solid var(--c);border-radius:14px;padding:6px 10px;min-width:72px}',
      '.gml-pc .e{font-size:1.8rem}.gml-pc .n{font-size:.8rem;font-weight:700;max-width:90px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.gml-chk{display:flex;align-items:center;justify-content:center;gap:8px;font-size:.9rem;color:#ffe082;margin:8px 0;cursor:pointer}',
      '.gml-chk input{width:20px;height:20px}',
      '.gml-err{color:#ef9a9a;font-size:.88rem;min-height:1.2em;margin-top:6px}',
      '.gml-cd{position:fixed;inset:0;z-index:2147482700;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(0,0,0,.85);color:#ffc107;font-family:Tajawal,Arial,sans-serif}',
      '.gml-cd.on{display:flex}.gml-cd b{font-size:7rem;font-weight:900;text-shadow:0 0 40px #ffc107;animation:gmlPop .9s ease}',
      '.gml-cd span{color:#fff;font-size:1.1rem;margin-top:10px}',
      '@keyframes gmlPop{0%{transform:scale(2.2);opacity:0}40%{transform:scale(1);opacity:1}100%{transform:scale(.9);opacity:.8}}',
      /* board */
      '.gml-board{box-sizing:border-box;width:100%;direction:rtl;font-family:Tajawal,Arial,sans-serif;background:rgba(0,20,40,.75);border:1.5px solid rgba(79,195,247,.45);border-radius:14px;padding:8px 10px 6px;margin:0 auto 8px;max-width:520px;color:#fff;cursor:pointer}',
      '.gml-bh{display:flex;justify-content:space-between;align-items:center;font-size:.78rem;color:#b3e5fc;font-weight:700;margin-bottom:4px;gap:6px}',
      '.gml-track{position:relative;height:74px;margin:0 18px}',
      '.gml-rail{position:absolute;left:0;right:0;top:62px;height:6px;border-radius:6px;background:repeating-linear-gradient(90deg,#8d6e63 0 10px,#5d4037 10px 14px)}',
      '.gml-fill{position:absolute;right:0;top:62px;height:6px;border-radius:6px;background:linear-gradient(270deg,#4caf50,#ffc107);transition:width .6s}',
      '.gml-end{position:absolute;top:48px;font-size:1.25rem}',
      '.gml-av{position:absolute;transform:translateX(50%);text-align:center;transition:right .7s ease;line-height:1}',
      '.gml-av .e{font-size:1.45rem;display:block;filter:drop-shadow(0 0 4px var(--c))}',
      '.gml-av .n{font-size:.58rem;font-weight:900;color:var(--c);white-space:nowrap;max-width:54px;overflow:hidden;text-overflow:ellipsis;display:block}',
      '.gml-av.me .e{font-size:1.75rem}.gml-av.done .e:after{content:"✅";font-size:.7rem;position:absolute;top:-4px;left:-6px}',
      '.gml-river{margin:2px 0 4px;border-radius:12px;overflow:hidden;background:linear-gradient(180deg,#0b4f6c,#063a52);border:1px solid rgba(79,195,247,.35)}',
      '.gml-river.many{max-height:230px;overflow-y:auto}',
      '.gml-team{position:relative;height:18px;background:rgba(0,0,0,.35);border-bottom:1px solid rgba(255,255,255,.12)}',
      '.gml-team i{position:absolute;right:0;top:0;bottom:0;background:linear-gradient(270deg,#8d6e63,#ffc107);transition:width .6s}',
      '.gml-team span{position:relative;font-size:.68rem;font-weight:900;color:#fff;line-height:18px;text-shadow:0 0 4px #000}',
      '.gml-lane{display:flex;align-items:center;gap:3px;padding:3px 4px;border-bottom:1px dashed rgba(255,255,255,.12);background:repeating-linear-gradient(90deg,rgba(255,255,255,.03) 0 12px,transparent 12px 24px)}',
      '.gml-lane:last-child{border-bottom:none}',
      '.gml-lane.me{background:rgba(255,193,7,.16);box-shadow:inset 0 0 0 1.5px rgba(255,193,7,.7)}',
      '.gml-lane .ln{flex:0 0 46px;font-size:.62rem;font-weight:900;color:var(--c);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:right}',
      '.gml-lane .cells{flex:1;display:flex;justify-content:space-between;align-items:flex-end;min-width:0}',
      '.gml-cell{position:relative;flex:1;text-align:center;height:30px;display:flex;align-items:flex-end;justify-content:center}',
      '.gml-cell .t{font-size:.82rem;line-height:1;opacity:.95}',
      '.gml-cell.past .t{opacity:.28;filter:grayscale(1)}',
      '.gml-cell.shore .t,.gml-cell.goal .t{font-size:.95rem}',
      '.gml-cell .who{position:absolute;bottom:9px;left:50%;transform:translateX(-50%);font-size:1.15rem;line-height:1;filter:drop-shadow(0 0 4px var(--c)) drop-shadow(0 2px 1px #000);z-index:2}',
      '.gml-lane.me .gml-cell .who{font-size:1.35rem}',
      '.gml-cell .who.hop{animation:gmlHop .7s ease}',
      '@keyframes gmlHop{0%{transform:translate(60%,0)}45%{transform:translate(-10%,-16px)}100%{transform:translate(-50%,0)}}',
      '.gml-img{width:1.6em;height:1.6em;border-radius:50%;object-fit:cover;vertical-align:middle;border:2px solid var(--c,#ffc107);background:#000;display:inline-block}',
      '.gml-ch.pic{padding:4px 2px;font-size:.62rem;color:#cfe;display:flex;flex-direction:column;align-items:center;gap:2px}',
      '.gml-ch.pic img{width:100%;max-width:60px;aspect-ratio:1;border-radius:50%;object-fit:cover;border:2px solid rgba(255,255,255,.25)}',
      '.gml-ch.pic.sel img{border-color:#ffc107;box-shadow:0 0 10px #ffc107}',
      '.gml-chars.pics{grid-template-columns:repeat(4,1fr)}',
      '.gml-ch.lock{opacity:.35;filter:grayscale(1);cursor:not-allowed;position:relative}',
      '.gml-ch.lock::after{content:"🔒";position:absolute;top:-4px;left:-4px;font-size:.95rem;filter:none}',
      '.gml-note{font-size:.8rem;color:#ffe082;margin:2px 0 4px}',
      '.gml-pc .e .gml-img{width:46px;height:46px}',
      '.gml-row .e .gml-img{width:30px;height:30px}',
      '.gml-cell .who .gml-img{width:24px;height:24px;border-width:2px}',
      '.gml-lane.me .gml-cell .who .gml-img{width:28px;height:28px}',
      '.gml-bf{font-size:.78rem;color:#ffe082;text-align:center;margin-top:2px}',
      '.gml-rows{margin-top:6px}',
      '.gml-row{display:grid;grid-template-columns:26px 34px 1fr auto;align-items:center;gap:6px;background:rgba(255,255,255,.05);border-radius:10px;padding:5px 7px;margin:4px 0;font-size:.82rem;text-align:right}',
      '.gml-row.me{background:rgba(255,193,7,.14);border:1px solid rgba(255,193,7,.5)}',
      '.gml-row .r{font-weight:900;color:#ffc107;text-align:center}.gml-row .e{font-size:1.4rem;text-align:center}',
      '.gml-pb{height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:3px}.gml-pb i{display:block;height:100%;background:var(--c);transition:width .6s}',
      '.gml-row .s{font-size:.72rem;color:rgba(255,255,255,.75);text-align:left;white-space:nowrap}',
      '#gmlChip{position:fixed;top:62px;right:12px;z-index:99996;display:none;background:rgba(2,30,55,.92);border:2px solid #4fc3f7;color:#fff;border-radius:30px;padding:6px 12px;font-family:Tajawal,Arial,sans-serif;font-weight:900;font-size:.9rem;cursor:pointer;box-shadow:0 0 14px rgba(79,195,247,.4)}',
      '#gmlToast{position:fixed;top:62px;left:50%;transform:translateX(-50%) translateY(-20px);z-index:2147482650;opacity:0;pointer-events:none;background:linear-gradient(135deg,#0288d1,#4fc3f7);color:#001220;font-family:Tajawal,Arial,sans-serif;font-weight:900;font-size:.95rem;border-radius:30px;padding:8px 18px;transition:all .35s;max-width:90vw;text-align:center}',
      '#gmlToast.on{opacity:1;transform:translateX(-50%) translateY(0)}',
      /* المكان المشترك */
      '.gml-board.pl{padding:6px 6px 6px;cursor:default}',
      '.gml-sc{position:relative;width:100%;aspect-ratio:780/460;border-radius:12px;overflow:hidden;background:#06202c center/cover no-repeat;border:1px solid rgba(79,195,247,.4);cursor:pointer;touch-action:manipulation}',
      '.gml-sc .wv{position:absolute;left:-30%;right:-30%;height:12%;opacity:.35;background:radial-gradient(ellipse 34px 5px at 50% 50%,rgba(190,255,245,.75),transparent 70%) 0 0/92px 100%;animation:gmlWv 7s linear infinite}',
      '@keyframes gmlWv{to{transform:translateX(92px)}}',
      '.gml-p{position:absolute;width:var(--w);transform:translate(-50%,-100%);transition:left 1.2s cubic-bezier(.45,.05,.4,1),top .6s,opacity .4s;text-align:center;pointer-events:none}',
      '.gml-p .b{position:relative;animation:gmlBob 3s ease-in-out infinite;animation-delay:var(--dl)}',
      '@keyframes gmlBob{0%,100%{transform:translateY(0) rotate(-1.2deg)}50%{transform:translateY(-3px) rotate(1.2deg)}}',
      '.gml-p .fig{display:block;margin:0 auto -13%;height:var(--h);max-width:none;position:relative;left:50%;transform:translateX(-50%);filter:drop-shadow(0 2px 3px rgba(0,0,0,.7))}',
      '.gml-p .fe{display:block;font-size:calc(var(--h)*.62);line-height:1.15;margin-bottom:-8%}',
      '.gml-p svg{position:relative;display:block;width:100%;z-index:2}',
      '.gml-p .nm{position:absolute;left:50%;bottom:6%;transform:translateX(-50%);z-index:3;max-width:96%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:900;line-height:16px;color:#111;background:var(--c);border-radius:8px;padding:0 6px;box-shadow:0 1px 3px #000}',
      '.gml-p.me .nm{outline:2px solid #fff}',
      '.gml-p .bub{position:absolute;left:50%;bottom:100%;transform:translate(-50%,8px) scale(.4);opacity:0;transition:all .25s;background:#fff;border-radius:14px;padding:1px 7px;font-size:20px;line-height:26px;z-index:5;box-shadow:0 2px 6px rgba(0,0,0,.5)}',
      '.gml-p .bub.on{opacity:1;transform:translate(-50%,8px) scale(1)}',
      '.gml-p.up .b{animation:gmlUp .9s ease}.gml-p.no .b{animation:gmlNo .7s ease}.gml-p.no .fig{filter:grayscale(.8) brightness(.75)}',
      '@keyframes gmlUp{0%{transform:none}35%{transform:translateY(-16px) rotate(-5deg)}70%{transform:translateY(2px) rotate(3deg)}100%{transform:none}}',
      '@keyframes gmlNo{0%,100%{transform:none}20%,60%{transform:translateX(-5px) rotate(-6deg)}40%,80%{transform:translateX(5px) rotate(6deg)}}',
      '.gml-p.off{opacity:.45}.gml-p.win .fig,.gml-p.win .fe{filter:drop-shadow(0 0 8px #ffd54f)}',
      '.gml-em{display:flex;gap:6px;justify-content:center;align-items:center;margin-top:5px}',
      '.gml-em button{flex:1;max-width:58px;height:36px;font-size:19px;line-height:1;border-radius:11px;border:1.5px solid rgba(79,195,247,.5);background:rgba(255,255,255,.08);cursor:pointer;padding:0}',
      '.gml-em button:active{transform:scale(.9)}',
      'body.gml-placed .gml-hide{display:none!important}',
      '@media (prefers-reduced-motion:reduce){.gml-p .b,.gml-sc .wv{animation:none!important}}',
      '.gml-final{background:rgba(79,195,247,.1);border:1.5px solid #4fc3f7;border-radius:14px;padding:10px;margin:10px 0;text-align:center}',
      '.gml-final .t{font-size:1.15rem;font-weight:900;color:#ffc107;margin-bottom:4px}'
    ].join('\n');
    document.head.appendChild(s);
  }

  /* ---------------- UI helpers ---------------- */
  var ov, box, cd, chip, toastEl, fullOv, helpOv;
  function build() {
    if (ov) return;
    css();
    ov = document.createElement('div'); ov.className = 'gml-ov'; ov.id = 'gmlOv';
    box = document.createElement('div'); box.className = 'gml-box'; ov.appendChild(box);
    document.body.appendChild(ov);
    cd = document.createElement('div'); cd.className = 'gml-cd'; document.body.appendChild(cd);
    chip = document.createElement('div'); chip.id = 'gmlChip'; chip.onclick = function () { openFull(); }; document.body.appendChild(chip);
    toastEl = document.createElement('div'); toastEl.id = 'gmlToast'; document.body.appendChild(toastEl);
    fullOv = document.createElement('div'); fullOv.className = 'gml-ov'; fullOv.id = 'gmlFull';
    fullOv.innerHTML = '<div class="gml-box"><div class="gml-h" id="gmlFT">🏁 لوحة الغرفة</div><div class="gml-sub" id="gmlFS"></div><div id="gmlFB"></div><button class="gml-btn alt" id="gmlFC">رجوع للعبة ←</button><button class="gml-btn alt" id="gmlFH" style="display:none">🏠 إنهاء المتابعة والرجوع للرئيسية</button></div>';
    document.body.appendChild(fullOv);
    helpOv = document.createElement('div'); helpOv.className = 'gml-ov'; helpOv.id = 'gmlHelpOv';
    helpOv.onclick = function (e) { if (e.target === helpOv) helpOv.classList.remove('on'); };
    document.body.appendChild(helpOv);
    fullOv.querySelector('.gml-box').insertAdjacentHTML('afterbegin', '<button class="gml-q" id="gmlFQ">❓ الشرح</button>');
    $('gmlFQ').onclick = function () { openHelp(); };
    $('gmlFC').onclick = function () { fullOv.classList.remove('on'); };
    $('gmlFH').onclick = function () { if (confirm('أكيد بدك تطلعي من المتابعة؟')) { leave(); location.href = S.cfg.home || 'index.html'; } };
  }
  function toast(msg, key) {
    if (key) { if (S.toasts[key]) return; S.toasts[key] = 1; }
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2600);
  }
  function show(html) {
    box.innerHTML = '<button class="gml-q" id="gmlQ">❓ كيف بنلعب؟</button>' + html; ov.classList.add('on'); box.scrollTop = 0;
    $('gmlQ').onclick = function () { openHelp(); };
  }

  /* ---------------- شرح اللعب الأونلاين ---------------- */
  function openHelp() {
    build();
    helpOv.innerHTML = '<div class="gml-box">' +
      '<div class="gml-h">❓ كيف بنلعب أونلاين؟</div>' +
      '<div class="gml-sub">كل وحدة من تلفونها، وكلكم بنفس الغرفة وبتشوفوا بعض 👀</div>' +
      '<ul class="gml-hl">' +
      '<li>🎭 <b>١. اسمك وشخصيتك:</b> اكتبي اسمك واختاري شخصية — هيك بتعرفك صاحباتك على المسار.</li>' +
      '<li>➕ <b>٢. وحدة بس بتعمل الغرفة:</b> بتضغط «أنشئي غرفة جديدة»، بتختار 🤝 تعاون أو 🏁 تنافس، وبيطلعلها <b>كود من 5 أرقام</b>.</li>' +
      '<li>🔑 <b>٣. الباقي بيدخلوا بالكود:</b> بيضغطوا «ادخلي بكود غرفة» وبيكتبوا نفس الكود.</li>' +
      '<li>⏳ <b>٤. غرفة الانتظار:</b> بتشوفوا صور وأسماء بعض. صاحبة الغرفة بتضغط «▶️ يلا نبلّش كلنا!» وبتبلّشوا مع بعض بعد العدّ 3، 2، 1.</li>' +
      '<li>🤝 <b>تعاون:</b> كلكم فريق واحد — كل إجابة صح من أي وحدة ' + esc(W('build')) + ' ' + esc(W('bridge')) + '، والفوز لما الكل ' + esc(W('all')) + '.</li>' +
      '<li>🏁 <b>تنافس:</b> سباق — كل وحدة بتجاوب أسئلتها، والأسرع ' + esc(W('goN')) + ' هي الفائزة.</li>' +
      ((S.cfg.modes || []).indexOf('teams') > -1 ? '<li>🛡️ <b>فرق ضد فرق:</b> كل بنت بتختار 🔵 الأزرق أو 🔴 الأحمر بغرفة الانتظار، وكل إجابة صح بتقدّم فريقها — الفريق اللي بيوصل أبعد بيفوز.</li>' : '') +
      ((S.cfg.modes || []).indexOf('duel') > -1 ? '<li>⚔️ <b>تحدّي ١ ضد ١:</b> غرفة لطالبتين بس، كل وحدة على جهازها، والأسرع بتفوز.</li>' : '') +
      '<li>👀 <b>مسار السباق:</b> فوق الأسئلة بتشوفي كل وحدة بصورتها وين واصلة، ومركزك من الكل. اضغطي على المسار أو الشارة فوق عشان تشوفي الترتيب الكامل.</li>' +
      (S.cfg.place ? '<li>👭 <b>المكان المشترك:</b> بالغرفة لحد ٦ لاعبات، وكلكم بنفس المشهد. اللي بتجاوب صح بتمشي لقدّام، وتحت المشهد أزرار تشجيع 👏 💪 بتطلع فوق شخصيتك عند الكل.</li>' : '') +
      '<li>🔔 <b>تنبيهات:</b> بتطلعلك رسالة لما وحدة تسبقك، أو تجاوب صح، أو ترجع من البداية.</li>' +
      '<li>👩‍🏫 <b>للمعلمة:</b> وهي بتعمل الغرفة بتعلّم على «أنا المعلمة، بتابع بس وما بلعب» — بتفتحلها لوحة «متابعة الغرفة مباشرة» بالترتيب والنقاط والأخطاء، وبتقدر تعرضها على شاشة الصف.</li>' +
      '<li>🏆 <b>بالآخر:</b> شاشة نتيجتك فيها ترتيب الغرفة كلها.</li>' +
      '<li>📶 <b>انتبهي:</b> اللعب الأونلاين بدّه إنترنت عند كل وحدة.</li>' +
      '</ul>' +
      '<button class="gml-btn gold" id="gmlHX">فهمت ✅</button></div>';
    helpOv.classList.add('on');
    $('gmlHX').onclick = function () { helpOv.classList.remove('on'); };
  }
  function hide() { ov.classList.remove('on'); }
  function err(m) { var e = $('gmlErr'); if (e) e.textContent = m || ''; }
  function modeName(m) { return m === 'race' ? '🏁 تنافس' : m === 'teams' ? '🛡️ فرق ضد فرق' : m === 'duel' ? '⚔️ تحدّي ١ ضد ١' : '🤝 تعاون'; }
  function isRace() { return S.mode === 'race' || S.mode === 'duel'; }
  var TEAMS = { A: { n: 'الفريق الأزرق', e: '🔵', c: '#29b6f6' }, B: { n: 'الفريق الأحمر', e: '🔴', c: '#ef5350' } };
  function teamOf(p) { return p && TEAMS[p.tm] ? p.tm : 'A'; }
  function teamStats() {
    var pl = playersArr().filter(function (p) { return !p.spec; }), o = { A: [], B: [] };
    pl.forEach(function (p) { o[teamOf(p)].push(p); });
    var r = {}; ['A', 'B'].forEach(function (t) { var pts = 0; o[t].forEach(function (p) { pts += p.pts || 0; });
      r[t] = { pl: o[t], pct: teamPct(o[t]), pts: pts, done: o[t].length > 0 && o[t].every(function (p) { return p.done; }) }; });
    return r;
  }
  function teamWinner() { var t = teamStats(); if (!t.A.pl.length || !t.B.pl.length) return ''; if (!(t.A.done && t.B.done)) return '';
    if (t.A.pct !== t.B.pct) return t.A.pct > t.B.pct ? 'A' : 'B'; 
    /* المعدّل للّاعبة الواحدة مش المجموع، عشان الفريق الأكبر ما يفوز بس لأنه عدده أكثر. وإذا تساووا: الأقل أخطاء */
    var av = function (x, k) { var n = 0; x.pl.forEach(function (p) { n += p[k] || 0; }); return Math.round(n / x.pl.length * 10); };
    var a = av(t.A, 'pts'), b = av(t.B, 'pts'); if (a !== b) return a > b ? 'A' : 'B';
    a = av(t.A, 'mis'); b = av(t.B, 'mis'); if (a !== b) return a < b ? 'A' : 'B'; return 'tie'; }
  function teamBarHTML() { var t = teamStats(); return '<div class="gml-tbar">' + ['A', 'B'].map(function (k) {
      return '<div style="--t:' + TEAMS[k].c + '"><i style="width:' + t[k].pct + '%"></i><span>' + TEAMS[k].e + ' ' + TEAMS[k].n + ' · ' + t[k].pct + '% · ' + t[k].pl.length + '</span></div>'; }).join('') + '</div>'; }
  function lvlName(l) { var c = S.cfg && S.cfg.lvlName && S.cfg.lvlName(l); if (c) return esc(c); return l === 'hard' ? '🔥 صعب' : (l === 'easy' ? '🟢 سهل' : '🙂 عادي'); }

  /* ---------------- screen 1: name + character ---------------- */
  function viewMe() {
    S.name = S.name || lsGet('gml_name') || lsGet('gm_student_name') || '';
    var L = charList(), sv = lsGet('gml_av');
    S.av = L.some(function (c) { return c.id === sv; }) ? sv : (L.some(function (c) { return c.id === S.av; }) ? S.av : L[0].id);
    show(
      '<div class="gml-h">🌐 العبي أونلاين مع صاحباتك</div>' +
      '<div class="gml-sub">كل وحدة من تلفونها، بنفس الوقت، وكل وحدة بشخصيتها 🎭</div>' +
      '<input class="gml-in" id="gmlName" maxlength="18" placeholder="اكتبي اسمك" value="' + esc(S.name) + '">' +
      '<div class="gml-sub" style="margin:8px 0 2px">🎭 اختاري شخصيتك:</div>' +
      '<div class="gml-chars' + (S.cfg.chars ? ' pics' : '') + '" id="gmlChars">' + charList().map(function (c) { return '<button class="gml-ch' + (c.id === S.av ? ' sel' : '') + (c.av ? ' pic' : '') + '" data-e="' + esc(c.id) + '" title="' + esc(c.n) + '">' + (c.av ? '<img src="' + c.av + '" alt=""><span>' + esc(c.n) + '</span>' : esc(c.id)) + '</button>'; }).join('') + '</div>' +
      '<button class="gml-btn gold" id="gmlNew">➕ أنشئي غرفة جديدة</button>' +
      '<button class="gml-btn" id="gmlJoin">🔑 ادخلي بكود غرفة</button>' +
      '<div class="gml-err" id="gmlErr"></div>' +
      '<button class="gml-btn alt" id="gmlBack">→ رجوع لطرق اللعب</button>'
    );
    box.querySelectorAll('.gml-ch').forEach(function (b) {
      b.onclick = function () { S.av = b.getAttribute('data-e'); box.querySelectorAll('.gml-ch').forEach(function (x) { x.classList.toggle('sel', x === b); }); };
    });
    function takeName() {
      var v = ($('gmlName').value || '').trim();
      if (!v) { err('اكتبي اسمك أول 🙂'); $('gmlName').focus(); return false; }
      if (window.PVChat && PVChat.badName && PVChat.badName(v)) { err('اختاري اسم مناسب لو سمحتي'); return false; }
      S.name = v; lsSet('gml_name', v); lsSet('gml_av', S.av); return true;
    }
    $('gmlNew').onclick = function () { if (takeName()) viewCreate(); };
    $('gmlJoin').onclick = function () { if (takeName()) viewJoin(); };
    $('gmlBack').onclick = function () { hide(); if (S.cfg.onBack) S.cfg.onBack(); };
  }

  /* ---------------- screen 2a: create ---------------- */
  function viewCreate() {
    var m = 'coop';
    show(
      '<div class="gml-h">➕ غرفة جديدة</div>' +
      '<div class="gml-sub">اختاري طريقة اللعب للغرفة كلها:</div>' +
      '<div class="gml-grid">' +
      '<button class="gml-card sel" data-m="coop"><div class="e">🤝</div><b>تعاون</b><span>كلنا فريق واحد، وكل إجابة صح ' + W('build') + ' ' + W('bridge') + '</span></button>' +
      '<button class="gml-card" data-m="race"><div class="e">🏁</div><b>تنافس</b><span>سباق! مين أول وحدة ' + W('go') + '</span></button>' +
      ((S.cfg.modes || []).indexOf('teams') > -1 ? '<button class="gml-card" data-m="teams"><div class="e">🛡️</div><b>فرق ضد فرق</b><span>🔵 الفريق الأزرق ضد 🔴 الفريق الأحمر — الفريق الأسرع والأدق بيفوز</span></button>' : '') +
      ((S.cfg.modes || []).indexOf('duel') > -1 ? '<button class="gml-card" data-m="duel"><div class="e">⚔️</div><b>تحدّي ١ ضد ١</b><span>طالبتين بس، كل وحدة على جهازها — مين الأسرع؟</span></button>' : '') +
      '</div>' +
      '<div class="gml-sub">المستوى: <span class="gml-tag">' + lvlName(S.lvl) + '</span></div>' +
      '<label class="gml-chk"><input type="checkbox" id="gmlSpec"> 👩‍🏫 أنا المعلمة، بتابع بس وما بلعب</label>' +
      '<button class="gml-btn gold" id="gmlMake">🚀 أنشئي الغرفة</button>' +
      '<div class="gml-err" id="gmlErr"></div>' +
      '<button class="gml-btn alt" id="gmlBack">→ رجوع</button>'
    );
    box.querySelectorAll('.gml-card').forEach(function (c) {
      c.onclick = function () { m = c.getAttribute('data-m'); box.querySelectorAll('.gml-card').forEach(function (x) { x.classList.toggle('sel', x === c); }); };
    });
    $('gmlBack').onclick = viewMe;
    $('gmlMake').onclick = async function () {
      var btn = $('gmlMake'); btn.disabled = true; err('');
      var f = await initFB();
      if (!f) { btn.disabled = false; err('ما في اتصال بالإنترنت، جربي كمان مرة'); return; }
      try {
        var code = '';
        for (var i = 0; i < 6; i++) {
          code = String(Math.floor(10000 + Math.random() * 90000));
          var ex = await withStore(function () { return f.getDoc(roomDoc(code)); });
          if (!ex.exists() || (now() - (ex.data().created || 0)) > 6 * 3600 * 1000) break;
        }
        S.code = code; S.host = true; S.spec = $('gmlSpec').checked; S.mode = m;
        S.pid = 'p' + now().toString(36) + Math.random().toString(36).slice(2, 6);
        await withStore(function () {
          return f.setDoc(roomDoc(), { game: S.cfg.game || 'game', mode: m, lvl: S.lvl, total: S.total, host: S.pid, hostName: S.name, state: 'lobby', created: now(), startAt: 0, max: roomMax() });
        });
        await writeMe(true);
        listen(); viewLobby();
      } catch (e) { console.warn(e); btn.disabled = false; err('صار خلل بإنشاء الغرفة، جربي كمان مرة'); }
    };
  }

  /* ---------------- screen 2b: join ---------------- */
  function viewJoin() {
    show(
      '<div class="gml-h">🔑 ادخلي الغرفة</div>' +
      '<div class="gml-sub">اكتبي الكود اللي على تلفون صاحبتك أو المعلمة:</div>' +
      '<input class="gml-in gml-code-in" id="gmlCode" inputmode="numeric" maxlength="5" placeholder="•••••">' +
      '<button class="gml-btn gold" id="gmlGoIn">✅ ادخلي</button>' +
      '<div class="gml-err" id="gmlErr"></div>' +
      '<button class="gml-btn alt" id="gmlBack">→ رجوع</button>'
    );
    $('gmlBack').onclick = viewMe;
    setTimeout(function () { var c = $('gmlCode'); if (c) c.focus(); }, 80);
    $('gmlGoIn').onclick = async function () {
      var code = ($('gmlCode').value || '').replace(/\D/g, '');
      if (code.length !== 5) { err('الكود 5 أرقام'); return; }
      var btn = $('gmlGoIn'); btn.disabled = true; err('');
      var f = await initFB();
      if (!f) { btn.disabled = false; err('ما في اتصال بالإنترنت، جربي كمان مرة'); return; }
      try {
        var d = await withStore(function () { return f.getDoc(roomDoc(code)); });
        if (!d.exists() && S.st === STORES[0]) { S.st = STORES[1]; d = await f.getDoc(roomDoc(code)); if (!d.exists()) S.st = STORES[0]; else lsSet('gml_store', '1'); }
        if (!d.exists()) { btn.disabled = false; err('ما لقيت غرفة بهاد الكود 🤔'); return; }
        var r = d.data();
        if (r.game && S.cfg.game && r.game !== S.cfg.game) { btn.disabled = false; err('هاي الغرفة للعبة ثانية'); return; }
        if (r.state === 'end') { btn.disabled = false; err('هاي الغرفة خلصت'); return; }
        var rmax = r.max || 0;
        if (rmax && r.mode !== 'duel') {
          var inn = await withStore(function () { return f.getDocs(f.collection(f.db, S.st.coll, S.st.pre + code, 'players')); }), nIn = 0, mePid = '';
          try { mePid = sessionStorage.getItem('gml_pid_' + code) || ''; } catch (e) { }
          inn.forEach(function (x) { var p = x.data(); if (!p.spec && p.id !== mePid && now() - (p.last || 0) < 90000) nIn++; });
          if (nIn >= rmax) { btn.disabled = false; err(fullMsg(rmax)); return; }
        }
        if (r.mode === 'duel') {
          var cnt = 0, pls = await withStore(function () { return f.getDocs(f.collection(f.db, S.st.coll, S.st.pre + code, 'players')); });
          pls.forEach(function (x) { var p = x.data(); if (!p.spec) cnt++; });
          if (cnt >= 2) { btn.disabled = false; err('هاي غرفة تحدّي ١ ضد ١ وفيها لاعبتين ⚔️'); return; }
        }
        S.code = code; S.host = false; S.spec = false; S.mode = r.mode; S.lvl = r.lvl || 'normal'; if (r.total) S.total = r.total; /* الكل بنفس مستوى وطول غرفة صاحبتها */
        /* رقم اللاعبة محفوظ لهاي الصفحة بس، عشان لو حدّثت الصفحة ترجع بنفس مكانها */
        var ssk = 'gml_pid_' + code, sp = '';
        try { sp = sessionStorage.getItem(ssk) || ''; } catch (e) { }
        S.pid = sp || ('p' + now().toString(36) + Math.random().toString(36).slice(2, 6));
        try { sessionStorage.setItem(ssk, S.pid); } catch (e) { }
        await writeMe(true);
        listen(); viewLobby();
      } catch (e) { console.warn(e); btn.disabled = false; err('صار خلل بالدخول، جربي كمان مرة'); }
    };
  }

  /* ---------------- lobby ---------------- */
  function playersArr() {
    var a = Object.keys(S.players).map(function (k) { return S.players[k]; });
    a.sort(function (x, y) { return (x.j || 0) - (y.j || 0); });
    a.forEach(function (p, i) { p.c = COLORS[i % COLORS.length]; });
    return a;
  }
  function viewLobby() {
    if (S.started) return;
    var pl = playersArr();
    var players = pl.filter(function (p) { return !p.spec; });
    /* دخلوا بنفس اللحظة وصاروا أكثر من الحد: الأخيرة بتطلع */
    var rm = (S.room && S.room.max) || 0;
    if (rm && !S.spec && !S.host && S.mode !== 'duel') {
      var live = players.filter(function (p) { return p.id === S.pid || now() - (p.last || 0) < 90000; });
      if (live.map(function (p) { return p.id; }).indexOf(S.pid) >= rm) { leave(); viewJoin(); err(fullMsg(rm)); return; }
    }
    /* كل شخصية لبنت وحدة بس: المأخوذة بتنقفل، واللي دخلت بعدين بتنعطى شخصية فاضية */
    var me = S.players[S.pid], taken = {};
    players.forEach(function (p) { if (p.id !== S.pid) taken[p.av] = p; });
    if (me && !S.spec) {
      var cl = taken[S.av];
      if (cl && ((cl.j || 0) < (me.j || 0) || ((cl.j || 0) === (me.j || 0) && cl.id < S.pid))) {
        var free = charList().filter(function (c) { return !taken[c.id]; });
        if (free.length) { S.av = free[0].id; me.av = S.av; lsSet('gml_av', S.av); S.avMoved = true; writeMe(false); }
      }
    }
    if (S.mode === 'teams' && me && !S.spec && !S.tmSet) {
      var ca = players.filter(function (p) { return p.id !== S.pid && teamOf(p) === 'A'; }).length, cb = players.filter(function (p) { return p.id !== S.pid && teamOf(p) === 'B'; }).length;
      S.tm = ca <= cb ? 'A' : 'B'; S.tmSet = true; me.tm = S.tm; writeMe(false);
    }
    var tmPick = (S.mode === 'teams' && me && !S.spec) ? '<div class="gml-sub" style="margin:8px 0 0">🛡️ فريقك:</div><div class="gml-tm">' +
      ['A', 'B'].map(function (k) { return '<button type="button" data-t="' + k + '" style="--t:' + TEAMS[k].c + '" class="' + (S.tm === k ? 'sel' : '') + '">' + TEAMS[k].e + ' ' + TEAMS[k].n + ' (' + players.filter(function (p) { return teamOf(p) === k; }).length + ')</button>'; }).join('') + '</div>' : '';
    var pick = (me && !S.spec) ?
      '<div class="gml-sub" style="margin:8px 0 2px">🎭 شخصيتك (المقفولة 🔒 أخدتها صاحبتك):</div>' +
      (S.avMoved ? '<div class="gml-note">شخصيتك كانت مأخوذة، فاخترنالك وحدة ثانية — بتقدري تغيّريها 👇</div>' : '') +
      '<div class="gml-chars' + (S.cfg.chars ? ' pics' : '') + '" id="gmlLChars">' + charList().map(function (c) {
        var t = taken[c.id];
        return '<button class="gml-ch' + (c.id === S.av ? ' sel' : '') + (c.av ? ' pic' : '') + (t ? ' lock' : '') + '" data-e="' + esc(c.id) + '" title="' + esc(t ? t.n : c.n) + '"' + (t ? ' disabled' : '') + '>' +
          (c.av ? '<img src="' + c.av + '" alt=""><span>' + esc(c.n) + '</span>' : esc(c.id)) + '</button>';
      }).join('') + '</div>' : '';
    show(
      '<div class="gml-h">🏠 غرفة اللعب</div>' +
      '<div class="gml-sub">' + (S.host ? 'خلّي صاحباتك يدخلوا بهاد الكود:' : 'إنتِ جوّا الغرفة 🎉') + '</div>' +
      '<div class="gml-code">' + esc(S.code) + '</div>' +
      '<div><span class="gml-tag">' + modeName(S.mode) + '</span><span class="gml-tag">' + lvlName(S.lvl) + '</span><span class="gml-tag">👥 ' + players.length + (rm && S.mode !== 'duel' ? ' من ' + rm : '') + '</span></div>' +
      '<div class="gml-pl">' + pl.map(function (p) {
        return '<div class="gml-pc" style="--c:' + (S.mode === 'teams' && !p.spec ? TEAMS[teamOf(p)].c : p.c) + '"><div class="e">' + (p.spec ? '👩‍🏫' : avHTML(p.av)) + '</div><div class="n">' + (S.mode === 'teams' && !p.spec ? TEAMS[teamOf(p)].e + ' ' : '') + esc(p.n) + (p.id === S.pid ? ' (أنا)' : '') + '</div>' +
          (p.host ? '<div style="font-size:.65rem;color:#ffc107">👑 صاحبة الغرفة</div>' : '') + '</div>';
      }).join('') + '</div>' + tmPick + pick +
      '<div class="gml-sub" style="font-size:.82rem">' + (S.mode === 'teams'
        ? '🛡️ كل فريق بيتقدّم بإجابات بناته: الفريق اللي بيوصل أبعد (وبعدها الأعلى بمعدّل النقاط، ثم الأقل أخطاء) لما الكل يخلّص هو الفائز!'
        : S.mode === 'duel'
        ? '⚔️ تحدّي بين طالبتين بس، كل وحدة على جهازها — الأسرع ' + W('goN') + ' هي الفائزة!'
        : S.mode === 'race'
        ? '🏁 كل وحدة بتجاوب على أسئلتها، والأسرع ' + W('goN') + ' هي الفائزة. بتشوفوا بعض على مسار السباق!'
        : '🤝 كلكم فريق واحد: كل إجابة صح من أي وحدة ' + W('build') + ' ' + W('bridge') + '، والفوز لما الكل ' + W('all') + '!') + '</div>' +
      (S.host
        ? '<button class="gml-btn gold" id="gmlStart"' + ((S.mode === 'duel' ? players.length === 2 : (S.mode === 'teams' ? players.length >= 2 : players.length)) ? '' : ' disabled') + '>▶️ يلا نبلّش كلنا!</button>' +
          (S.mode === 'duel' && players.length !== 2 ? '<div class="gml-sub" style="font-size:.8rem;color:#ffe082">⚔️ التحدّي بيبلّش لما يكون في لاعبتين بالضبط</div>' : '') +
          (players.length < 2 ? '<div class="gml-sub" style="font-size:.8rem;color:#ffe082">⏳ استني صاحباتك يدخلوا...</div>' : '')
        : '<div class="gml-sub" style="color:#ffe082">⏳ استني ' + esc((S.room && S.room.hostName) || 'صاحبة الغرفة') + ' تبلّش اللعبة...</div>') +
      '<div class="gml-err" id="gmlErr"></div>' +
      '<button class="gml-btn alt" id="gmlLeave">🚪 اطلعي من الغرفة</button>'
    );
    if ($('gmlStart')) $('gmlStart').onclick = async function () {
      this.disabled = true;
      try { await S.fb.updateDoc(roomDoc(), { state: 'play', startAt: now() }); }
      catch (e) { this.disabled = false; err('ما زبط، جربي كمان مرة'); }
    };
    box.querySelectorAll('.gml-tm button').forEach(function (b) {
      b.onclick = function () { S.tm = b.getAttribute('data-t'); S.tmSet = true; if (S.players[S.pid]) S.players[S.pid].tm = S.tm; writeMe(false); viewLobby(); };
    });
    box.querySelectorAll('#gmlLChars .gml-ch').forEach(function (b) {
      b.onclick = function () {
        if (b.disabled) return;
        S.av = b.getAttribute('data-e'); S.avMoved = false; lsSet('gml_av', S.av);
        if (S.players[S.pid]) S.players[S.pid].av = S.av;
        writeMe(false); viewLobby();
      };
    });
    $('gmlLeave').onclick = function () { leave(); viewMe(); };
  }

  /* ---------------- data ---------------- */
  async function writeMe(first) {
    var f = S.fb; if (!f || !S.code) return;
    var m = S.mine;
    var d = { id: S.pid, n: S.name, av: S.av, tm: S.tm || 'A', spec: !!S.spec, host: !!S.host, step: m.step, total: S.total, pts: m.pts, mis: m.mis, done: !!m.done, won: !!m.won, runs: m.runs, last: now() };
    if (first) d.j = now();
    if (m.done && !m.finSent) { d.finAt = f.serverTimestamp(); m.finSent = true; }
    try { await withStore(function () { return f.setDoc(plDoc(), d, { merge: true }); }); } catch (e) { console.warn('[GMLive] write', e); }
  }
  function listen() {
    stopListen();
    var f = S.fb;
    S.unsub.push(f.onSnapshot(roomDoc(), function (d) {
      if (!d.exists()) return;
      S.room = d.data(); S.mode = S.room.mode; S.lvl = S.room.lvl || S.lvl;
      if (S.room.state === 'play' && !S.started) begin();
      else if (!S.started) viewLobby();
    }, function () { }));
    S.unsub.push(f.onSnapshot(plColl(), function (snap) {
      var old = S.players; S.players = {};
      snap.forEach(function (x) { var p = x.data(); S.players[p.id || x.id] = p; });
      events(old);
      if (!S.started && ov.classList.contains('on')) viewLobby();
      renderBoards();
    }, function () { }));
    clearInterval(S.hb); S.hb = setInterval(function () { if (S.code) writeMe(false); }, 20000);
    clearInterval(S.vt); S.vt = setInterval(function () { if (S.started) renderBoards(); }, 1500);
  }
  function stopListen() { S.unsub.forEach(function (u) { try { u(); } catch (e) { } }); S.unsub = []; clearInterval(S.hb); clearInterval(S.vt); }
  function leave() {
    var f = S.fb, code = S.code, pid = S.pid;
    stopListen();
    if (f && code && !S.started) { try { f.deleteDoc(plDoc(pid)); } catch (e) { } }
    S.code = ''; S.players = {}; S.started = false; S.room = null; S.toasts = {}; S.avMoved = false;
    /* غرفة ثانية بنفس الصفحة بتبدأ من صفر: لا نتيجة الغرفة القديمة ولا فريقها */
    S.mine = { step: 0, pts: 0, mis: 0, done: false, won: false, runs: 0 }; S.lastSent = ''; S.tmSet = false; S.prev = {};
    S.boards.forEach(unPlace); if ($('gmlFB')) $('gmlFB').innerHTML = ''; document.body.classList.remove('gml-placed');
    if (chip) chip.style.display = 'none';
  }

  /* أحداث بين اللاعبات: مين جاوبت صح، مين خلّصت، مين سبقت */
  function events(old) {
    if (!S.started) return;
    Object.keys(S.players).forEach(function (k) {
      var p = S.players[k], o = old[k]; if (!o || k === S.pid || p.spec) return;
      if (p.done && !o.done) toast(avTxt(p) + p.n + (p.won ? ' ' + W('did') + '! 🏆' : ' خلّصت المغامرة'), 'fin' + k);
      else if (S.mode === 'coop' && p.step > o.step && p.step < S.total) toast('💚 ' + p.n + ' جاوبت صح و' + W('built') + ' قطعة من ' + W('bridge') + '!');
      else if (isRace() && p.step > o.step && p.step > S.mine.step && o.step <= S.mine.step && !S.mine.done) toast('⚡ ' + p.n + ' سبقتك! يلا شدّي حيلك 💪');
      else if (S.mode === 'teams' && p.step > o.step && p.step < S.total) toast((teamOf(p) === S.tm ? '💪 ' + p.n + ' من فريقك جاوبت صح!' : '⚡ ' + TEAMS[teamOf(p)].e + ' ' + p.n + ' من الفريق الثاني جاوبت صح!'));
      if (p.runs > (o.runs || 0)) toast('😱 ' + p.n + ' رجعت من البداية' + (S.mode === 'coop' ? '، شجّعوها!' : ''));
    });
    if (S.mode === 'teams') { var tw = teamWinner(); if (tw) toast(tw === 'tie' ? '🤝 تعادل بين الفريقين!' : '🏆 فاز ' + TEAMS[tw].e + ' ' + TEAMS[tw].n + '!', 'teamwin'); }
    if (S.mode === 'coop') {
      var pl = playersArr().filter(function (p) { return !p.spec; });
      if (pl.length && pl.every(function (p) { return p.done; })) toast('🤝🏆 الفريق كله خلّص و' + W('team') + '! برافو عليكم', 'teamdone');
    }
  }

  /* ---------------- start ---------------- */
  function begin() {
    S.started = true; hide();
    S.mine = { step: 0, pts: 0, mis: 0, done: false, won: false, runs: 0 };
    var n = 3; cd.classList.add('on');
    function tick() {
      cd.innerHTML = '<b>' + (n > 0 ? n : 'يلا!') + '</b><span>' + modeName(S.mode) + ' · الغرفة ' + esc(S.code) + '</span>';
      if (n < 0) { cd.classList.remove('on'); go(); return; }
      n--; setTimeout(tick, 900);
    }
    tick();
  }
  function go() {
    chip.style.display = 'block'; renderBoards();
    if (window.PVChat && PVChat.startWith) { try { PVChat.startWith('L' + S.code, S.name, S.host ? 'teacher' : 'student'); } catch (e) { } }
    if (S.spec) { openFull(true); return; }
    if (S.cfg.onStart) S.cfg.onStart({ name: S.name, av: S.av, char: charOf(S.av), lvl: S.lvl, mode: S.mode, code: S.code, host: S.host });
  }

  /* ---------------- boards ---------------- */
  function ranked() {
    var pl = playersArr().filter(function (p) { return !p.spec; });
    return pl.slice().sort(function (a, b) {
      var aw = !!(a.done && a.won), bw = !!(b.done && b.won);
      if (aw !== bw) return aw ? -1 : 1;
      if (aw) return (ms(a.finAt) || 9e15) - (ms(b.finAt) || 9e15);
      /* اللي ما فازت (خسرت أو لسا بتلعب): حسب وين وصلت ونقاطها. قبل كانت اللي تخسر أول تطلع مركزها أحسن */
      return (b.step - a.step) || (b.pts - a.pts) || ((a.mis || 0) - (b.mis || 0));
    });
  }
  function teamPct(pl) {
    if (!pl.length) return 0;
    var s = 0; pl.forEach(function (p) { s += Math.min(p.step, S.total); });
    return Math.round(s / (S.total * pl.length) * 100);
  }
  function boardHTML(full) {
    var r = ranked(), pl = playersArr().filter(function (p) { return !p.spec; });
    var meRank = 0; r.forEach(function (p, i) { if (p.id === S.pid) meRank = i + 1; });
    var tp = teamPct(pl), sumPts = 0; pl.forEach(function (p) { sumPts += p.pts || 0; });
    var head = S.mode === 'teams'
      ? '<span>🛡️ فرق ضد فرق · ' + pl.length + ' لاعبات</span><span>' + (S.tm && !S.spec ? TEAMS[S.tm].e + ' فريقك' : '') + '</span>'
      : S.mode === 'coop'
      ? '<span>🤝 تعاون · ' + pl.length + ' لاعبات</span><span>' + (S.cfg.private && !S.host && !S.spec ? '' : '💚 قوة الفريق ' + sumPts) + '</span>'
      : '<span>' + (S.mode === 'duel' ? '⚔️ تحدّي' : '🏁 تنافس') + ' · ' + pl.length + ' لاعبات</span><span>' + (meRank ? '🎯 مركزك ' + meRank + ' من ' + r.length : '') + '</span>';
    /* النهر: كل بنت إلها حارة فيها تماسيحها، والكل بنفس المشهد */
    S.prev = S.prev || {};
    var track = '<div class="gml-river' + (pl.length > 6 ? ' many' : '') + '">' +
      (S.mode === 'teams' ? teamBarHTML() : '') +
      (S.mode === 'coop' ? '<div class="gml-team"><i style="width:' + tp + '%"></i><span>' + W('bicon') + ' ' + W('bridge') + ' ' + tp + '%</span></div>' : '') +
      pl.map(function (p) {
        var st = Math.max(0, Math.min(p.step || 0, S.total));
        var hop = S.prev[p.id] != null && st > S.prev[p.id];
        var cells = '';
        for (var k = 0; k <= S.total; k++) {
          var thing = k === 0 ? W('i0') : (k === S.total ? (p.done && p.won ? '🏆' : W('ig')) : W('im'));
          var cls = 'gml-cell' + (k < st ? ' past' : '') + (k === 0 ? ' shore' : '') + (k === S.total ? ' goal' : '');
          cells += '<span class="' + cls + '"><span class="t">' + thing + '</span>' +
            (k === st ? '<span class="who' + (hop ? ' hop' : '') + '" style="--c:' + p.c + '">' + avHTML(p.av) + '</span>' : '') + '</span>';
        }
        return '<div class="gml-lane' + (p.id === S.pid ? ' me' : '') + (p.done ? ' done' : '') + '" style="--c:' + (S.mode === 'teams' ? TEAMS[teamOf(p)].c : p.c) + '">' +
          '<span class="ln">' + (S.mode === 'teams' ? TEAMS[teamOf(p)].e + ' ' : '') + esc(p.n) + (p.done ? ' ✅' : '') + '</span><span class="cells">' + cells + '</span></div>';
      }).join('') + '</div>';
    if (!full) pl.forEach(function (p) { S.prev[p.id] = Math.max(0, Math.min(p.step || 0, S.total)); });
    var foot = S.mode === 'teams'
      ? '<div class="gml-bf">🛡️ ' + (function () { var t = teamStats(); return t.A.pct === t.B.pct ? 'الفريقين متساويين' : 'بالمقدمة: ' + (t.A.pct > t.B.pct ? TEAMS.A.e + ' ' + TEAMS.A.n : TEAMS.B.e + ' ' + TEAMS.B.n); })() + ' · اضغطي للتفاصيل</div>'
      : S.mode === 'coop'
      ? '<div class="gml-bf">🤝 كل إجابة صح من أي وحدة ' + W('build') + ' ' + W('bridge') + ' · اضغطي للتفاصيل</div>'
      : '<div class="gml-bf">' + (r[0] ? '👑 بالمقدمة: ' + esc(avTxt(r[0]) + r[0].n) : '') + ' · اضغطي للتفاصيل</div>';
    var rows = '';
    if (full) {
      rows = '<div class="gml-rows">' + r.map(function (p, i) {
        var pct = Math.min(100, Math.round(Math.min(p.step, S.total) / S.total * 100));
        var stale = !p.done && (now() - (p.last || 0)) > 60000;
        var st = p.done ? (p.won ? '✅ ' + W('did') : '🏁 خلّصت') : (stale ? '💤 مش متصلة' : '🎮 ' + Math.min(p.step, S.total) + '/' + S.total);
        return '<div class="gml-row' + (p.id === S.pid ? ' me' : '') + '" style="--c:' + (S.mode === 'teams' ? TEAMS[teamOf(p)].c : p.c) + '"><span class="r">' + (isRace() ? (i + 1) : (S.mode === 'teams' ? TEAMS[teamOf(p)].e : '•')) + '</span><span class="e">' + avHTML(p.av) + '</span>' +
          '<div><b>' + esc(p.n) + '</b><div class="gml-pb"><i style="width:' + pct + '%"></i></div></div>' +
          '<span class="s">' + st + '<br>' + (hidePts(p) ? '🔒 العلامة مخفية' : '💚' + (p.pts || 0) + ' · ❌' + (p.mis || 0)) + (p.runs ? ' · 🔄' + p.runs : '') + '</span></div>';
      }).join('') + '</div>';
    }
    return '<div class="gml-bh">' + head + '</div>' + track + (full ? rows : foot);
  }
  /* ---------------- المكان المشترك ---------------- */
  var EMO = ['👏', '💪', '❤️', '😂', '🎉'], emLock = 0;
  function boatSVG(c) {
    return '<svg viewBox="0 0 100 34"><path d="M2 5 Q50 15 98 5 L84 29 Q50 35 16 29Z" fill="#5d3a1e" stroke="#2b1808" stroke-width="2"/><path d="M7 13 Q50 22 93 13" fill="none" stroke="#8a5a30" stroke-width="2"/><path d="M2 5 Q50 15 98 5" fill="none" stroke="' + c + '" stroke-width="5" stroke-linecap="round"/></svg>';
  }
  function placeFig(p) {
    var c = charOf(p.av), f = c && S.cfg.place.fig && S.cfg.place.fig(c);
    return f ? '<img class="fig" alt="" src="' + f + '">' : '<span class="fe">' + avHTML(p.av) + '</span>';
  }
  function bubble(el, t, msT) { var b = el.querySelector('.bub'); b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('on'); }, msT || 2600); }
  function react(el, cls, t) { el.classList.remove('up', 'no'); void el.offsetWidth; el.classList.add(cls); bubble(el, t); clearTimeout(el._r); el._r = setTimeout(function () { el.classList.remove(cls); }, 1300); }
  function sendEmo(e) {
    if (!S.started || S.spec || now() - emLock < 1500) return; emLock = now();
    var me = S.players[S.pid], t = (me && me.emN || 0) + 1; if (me) { me.em = e; me.emN = t; renderBoards(); }
    try { S.fb.setDoc(plDoc(), { em: e, emN: t }, { merge: true }).catch(function () { }); } catch (x) { }
  }
  function renderPlace(el) {
    var P = S.cfg.place, sc = el.querySelector('.gml-sc');
    if (!sc) {
      el.classList.add('pl');
      el.innerHTML = '<div class="gml-bh"></div><div class="gml-sc"><i class="wv" style="top:64%"></i><i class="wv" style="top:80%;animation-duration:10s;animation-direction:reverse"></i></div>' +
        (S.spec ? '' : '<div class="gml-em">' + EMO.map(function (e) { return '<button type="button" aria-label="تشجيع">' + e + '</button>'; }).join('') + '</div>');
      sc = el.querySelector('.gml-sc'); sc.style.backgroundImage = 'url("' + P.bg + '")';
      el.querySelectorAll('.gml-em button').forEach(function (b, i) { b.onclick = function (ev) { ev.stopPropagation(); sendEmo(EMO[i]); }; });
      el._pl = {};
    }
    var pl = playersArr().filter(function (p) { return !p.spec; }), n = pl.length, r = ranked(), mr = 0, sum = 0;
    r.forEach(function (p, i) { if (p.id === S.pid) mr = i + 1; }); pl.forEach(function (p) { sum += p.pts || 0; });
    var hd = S.mode === 'teams' ? (function () { var t = teamStats(); return '<span>' + TEAMS.A.e + ' ' + t.A.pct + '%</span><span>' + TEAMS.B.e + ' ' + t.B.pct + '%</span>'; })()
      : S.mode === 'coop' ? '<span>🤝 تعاون · الفريق ' + teamPct(pl) + '%</span><span>' + (S.cfg.private && !S.host && !S.spec ? '' : '💚 ' + sum) + '</span>'
      : '<span>' + modeName(S.mode) + '</span><span>' + (mr ? '🎯 مركزك ' + mr + ' من ' + n : (r[0] ? '👑 ' + esc(r[0].n) : '')) + '</span>';
    var bh = el.querySelector('.gml-bh'); if (bh._h !== hd) { bh.innerHTML = hd; bh._h = hd; }
    /* صفوف بالعمق: البعيدة أصغر والقريبة أكبر، عشان ما وحدة تغطي الثانية */
    var w0 = n <= 2 ? 24 : n <= 4 ? 20 : 18, yA = P.y0 || 68, yB = P.y1 || 99, seen = {}, xs = [], off = w0 * 1.08, rows = Math.min(n, 3);
    pl.forEach(function (p, i) { xs.push(100 - w0 / 2 - 1 - (n > 1 && i % rows === 1 ? off / 2 : 0) - (100 - w0 - (P.goal || 3) - 1 - (n > 1 && i % rows === 1 ? off / 2 : 0)) * Math.max(0, Math.min(p.step || 0, S.total)) / S.total); });
    /* قاربين بنفس الصف وقريبين من بعض: بنبعّدهم عشان كل وجه يضل باين */
    for (var a = 0; a + 3 < n; a++) { var b0 = a + 3, dx = xs[a] - xs[b0]; if (Math.abs(dx) < off) { var hi = Math.min(100 - w0 / 2 - 1, (xs[a] + xs[b0] + off) / 2), lo = hi - off; if (lo < w0 / 2 + 1) { lo = w0 / 2 + 1; hi = lo + off; } if (dx >= 0) { xs[a] = hi; xs[b0] = lo; } else { xs[a] = lo; xs[b0] = hi; } } }
    pl.forEach(function (p, i) {
      seen[p.id] = 1;
      var col = S.mode === 'teams' ? TEAMS[teamOf(p)].c : p.c, q = el._pl[p.id], st = Math.max(0, Math.min(p.step || 0, S.total));
      if (!q || q._av !== p.av) {
        if (q) q.remove();
        q = document.createElement('div'); q.className = 'gml-p' + (p.id === S.pid ? ' me' : '');
        q.innerHTML = '<div class="b"><span class="bub"></span>' + placeFig(p) + boatSVG(col) + '<span class="nm">' + esc(p.n) + '</span></div>';
        q._av = p.av; q._st = st; q._mis = p.mis || 0; q._em = p.emN || 0; q._runs = p.runs || 0; q._done = p.done; sc.appendChild(q); el._pl[p.id] = q;
      }
      var row = n === 1 ? 0 : i % rows, dep = n === 1 ? .7 : row / (rows - 1), w = w0 * (.88 + .12 * dep);
      q.style.setProperty('--c', col); q.style.setProperty('--w', w + '%'); q.style.setProperty('--dl', (-i * .7) + 's');
      q.style.setProperty('--h', Math.round((sc.clientWidth || 340) * w / 100 * 1.15) + 'px');
      q.style.left = xs[i] + '%'; q.style.top = (yA + (yB - yA) * dep) + '%'; q.style.zIndex = 10 + row * 10 + i;
      q.classList.toggle('off', !p.done && now() - (p.last || 0) > 60000); q.classList.toggle('win', !!(p.done && p.won));
      if ((p.emN || 0) !== q._em) { q._em = p.emN || 0; if (p.em) bubble(q, EMO.indexOf(p.em) > -1 ? p.em : '👏', 3500); }
      else if (p.done && !q._done) react(q, 'up', p.won ? '🏆' : '🏁');
      else if ((p.runs || 0) > q._runs) react(q, 'no', '😱');
      else if (st > q._st) react(q, 'up', '✨');
      else if ((p.mis || 0) > q._mis) react(q, 'no', '😢');
      q._st = st; q._mis = p.mis || 0; q._runs = p.runs || 0; q._done = p.done;
    });
    Object.keys(el._pl).forEach(function (k) { if (!seen[k]) { el._pl[k].remove(); delete el._pl[k]; } });
  }
  function unPlace(el) { if (el && el._pl) { el.classList.remove('pl'); el.innerHTML = ''; el._pl = null; } }
  function fullBody() {
    var b = $('gmlFB');
    if (!(S.cfg && S.cfg.place)) { b.innerHTML = boardHTML(true); fullSub(); return; }
    if (!$('gmlFP')) b.innerHTML = '<div class="gml-board" id="gmlFP"></div><div id="gmlFR"></div>';
    renderPlace($('gmlFP'));
    var d = document.createElement('div'); d.innerHTML = boardHTML(true); var rw = d.querySelector('.gml-rows'), h = rw ? rw.outerHTML : '', fr = $('gmlFR');
    if (fr._h !== h) { fr.innerHTML = h; fr._h = h; } fullSub();
  }
  /* شاشة النتيجة بتتحدّث لحالها: اللي خلّصت أول كانت تضل تشوف نتيجة قديمة لحد ما تطلع */
  var finH = '';
  function renderFinal() {
    var el = document.querySelector('.gml-final'); if (!el || !S.started) return;
    var h = window.GMLive.resultHTML(); if (!h || h === finH) return;
    finH = h; var d = document.createElement('div'); d.innerHTML = h;
    if (d.firstElementChild) el.innerHTML = d.firstElementChild.innerHTML;
  }
  function renderBoards() {
    try { renderFinal(); } catch (e) { }
    if (!S.started) return;
    var pc = !!(S.cfg && S.cfg.place); document.body.classList.toggle('gml-placed', pc);
    S.boards.forEach(function (el) { if (el && el.isConnected) { if (pc) renderPlace(el); else el.innerHTML = boardHTML(false); } });
    if (fullOv && fullOv.classList.contains('on')) fullBody();
    if (chip) {
      var vis = S.boards.some(function (el) { return el && el.isConnected && el.offsetParent !== null; });
      chip.style.display = vis ? 'none' : 'block';
      var r = ranked(), me = 0; r.forEach(function (p, i) { if (p.id === S.pid) me = i + 1; });
      chip.textContent = S.mode === 'coop' ? '🤝 الفريق ' + teamPct(r) + '%' : S.mode === 'teams' ? (function () { var t = teamStats(); return TEAMS.A.e + ' ' + t.A.pct + '% · ' + TEAMS.B.e + ' ' + t.B.pct + '%'; })() : (S.spec ? '🏁 ' + r.length + ' لاعبات' : '🏁 مركزك ' + me + '/' + r.length);
    }
  }
  function fullSub() {
    $('gmlFS').innerHTML = '<span class="gml-tag">الغرفة ' + esc(S.code) + '</span><span class="gml-tag">' + modeName(S.mode) + '</span><span class="gml-tag">' + lvlName(S.lvl) + '</span>';
  }
  function openFull(spec) {
    if (!S.started) return;
    $('gmlFT').textContent = spec || S.spec ? '👩‍🏫 متابعة الغرفة مباشرة' : (S.mode === 'coop' ? '🤝 الفريق' : S.mode === 'teams' ? '🛡️ الفرق' : S.mode === 'duel' ? '⚔️ التحدّي' : '🏁 السباق');
    $('gmlFC').style.display = (spec || S.spec) ? 'none' : 'block';
    $('gmlFH').style.display = (spec || S.spec) ? 'block' : 'none';
    fullOv.classList.add('on'); fullBody();
  }

  /* ---------------- public API ---------------- */
  window.GMLive = {
    open: function (cfg) {
      S.cfg = cfg || {}; S.total = S.cfg.total || 12; S.lvl = S.cfg.lvl || 'normal';
      build(); initFB(); viewMe();
    },
    active: function () { return S.started && !S.spec; },
    mode: function () { return S.started ? (S.mode === 'duel' ? 'race' : S.mode) : ''; },
    modeName: function () { return S.started ? modeName(S.mode) : ''; },
    report: function (o) {
      if (!S.started || S.spec) return;
      var m = S.mine, wasDone = m.done;
      if (o.step < m.step && !m.done) m.runs++;
      if (!m.done) { m.step = o.step; m.pts = o.pts; m.mis = o.mis; }
      if (o.done && !m.done) { m.done = true; m.won = !!o.won; m.pts = o.pts; m.step = o.won ? S.total : m.step; }
      var key = [m.step, m.pts, m.mis, m.done, m.runs].join('|');
      if (key === S.lastSent) return;
      S.lastSent = key;
      var me = S.players[S.pid]; if (me) { me.step = m.step; me.pts = m.pts; me.mis = m.mis; me.done = m.done; me.won = m.won; me.runs = m.runs; if (m.done && !me.finAt) me.finAt = now(); }
      renderBoards(); writeMe(false);
      if (m.done && !wasDone) {
        setTimeout(function () {
          var r = ranked(), rk = 0; r.forEach(function (p, i) { if (p.id === S.pid) rk = i + 1; });
          if (isRace()) toast(m.won ? '🏆 ' + W('you') + '! ترتيبك ' + rk + ' من ' + r.length : 'خلّصتي! ترتيبك ' + rk + ' من ' + r.length);
          else if (S.mode === 'teams') toast('🛡️ خلّصتي دورك! شجّعي ' + TEAMS[S.tm || 'A'].n);
          else toast('🤝 خلّصتي دورك! شوفي صاحباتك وين وصلوا');
        }, 1500);
      }
    },
    help: openHelp, mountBoard: function (el) {
      if (!el) return; build();
      el.classList.add('gml-board'); el.onclick = function () { openFull(); };
      if (S.boards.indexOf(el) === -1) S.boards.push(el);
      el.style.display = S.started && !S.spec ? '' : 'none';
      renderBoards();
    },
    refresh: function () { S.boards.forEach(function (el) { el.style.display = S.started && !S.spec ? '' : 'none'; }); renderBoards(); },
    resultHTML: function () {
      if (!S.started) return '';
      var r = ranked(), pl = playersArr().filter(function (p) { return !p.spec; });
      var rk = 0; r.forEach(function (p, i) { if (p.id === S.pid) rk = i + 1; });
      var tw = S.mode === 'teams' ? teamWinner() : '';
      var t = S.mode === 'teams'
        ? (tw === 'tie' ? '🤝 تعادل بين الفريقين!' : tw ? (tw === S.tm ? '🏆 فاز فريقك ' : '🛡️ فاز ') + TEAMS[tw].e + ' ' + TEAMS[tw].n + '!' : '🛡️ استنّي باقي البنات يخلّصوا…')
        : isRace()
        ? (rk === 1 && S.mine.won ? '👑 إنتِ الأولى' + (S.mode === 'duel' ? ' بالتحدّي!' : ' بالسباق!') : '🏁 ترتيبك: ' + rk + ' من ' + r.length)
        : (pl.every(function (p) { return p.done; }) ? '🤝🏆 الفريق كله ' + W('team') + '!' : '🤝 ' + W('bridge') + ': ' + teamPct(pl) + '%');
      return '<div class="gml-final"><div class="t">' + t + '</div>' + boardHTML(true) + '</div>';
    },
    leave: leave
  };
})();
