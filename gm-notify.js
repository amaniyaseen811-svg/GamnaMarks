/* GamnaMarks — الإشعارات + شريط «جديد ✨»
   ١) زر «فعّلي الإشعارات»: بيوصل إشعار على التلفون حتى لو التطبيق مسكّر
   ٢) شريط «جديد»: الألعاب اللي نزلت من آخر زيارة + آخر فيديو جديد على القناة  */
(function () {
  var SDK = "https://www.gstatic.com/firebasejs/10.12.0/";
  var CFG = {
    apiKey: "AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y",
    authDomain: "cursed-castle-bb43b.firebaseapp.com",
    projectId: "cursed-castle-bb43b",
    storageBucket: "cursed-castle-bb43b.firebasestorage.app",
    messagingSenderId: "458563878259",
    appId: "1:458563878259:web:715ce9f960b2972ccd9906"
  };
  /* ألعاب نزلت قبل ما يشتغل شريط «جديد»: بتطلع كجديدة لكل بنت لحد التاريخ المكتوب */
  var GM_ANNOUNCE = [ { key: "g_nabd", until: "2026-12-29" } ];
  var K_GAMES = "gm_known_games", K_VID = "gm_last_video", K_VIDC = "gm_last_video_cache",
      K_TOKEN = "gm_push_token", K_LATER = "gm_push_later";

  function $(id) { return document.getElementById(id); }
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; }
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ================= شريط «جديد ✨» ================= */
  var items = [];
  function drawNews() {
    var box = $("gmNews"); if (!box) return;
    if (!items.length) { box.style.display = "none"; return; }
    box.innerHTML =
      '<button class="gmn-x" aria-label="إغلاق">✕</button>' +
      '<div class="gmn-h">✨ جديد بجيمنا ماركس!</div>' +
      items.map(function (it, i) {
        return '<a class="gmn-it" data-i="' + i + '" href="' + esc(it.href) + '"' +
          (it.ext ? ' target="_blank" rel="noopener"' : "") + '>' +
          '<span class="gmn-e">' + it.icon + '</span><span class="gmn-t"><b>' + esc(it.label) +
          '</b><small>' + esc(it.sub) + '</small></span><span class="gmn-go">‹</span></a>';
      }).join("");
    box.style.display = "block";
    box.querySelector(".gmn-x").onclick = function () { items = []; drawNews(); };
    [].forEach.call(box.querySelectorAll(".gmn-it"), function (a) {
      a.addEventListener("click", function (ev) {
        var it = items[+a.getAttribute("data-i")]; if (!it || it.ext) return;
        // نفتح اللعبة من بطاقتها حتى يشتغل فيديو المقدمة متل العادة
        var card = document.querySelector('#gamesGrid a[href="' + it.href + '"]');
        if (card) { ev.preventDefault(); card.click(); }
      });
    });
  }

  function newGames() {
    var gs = window.games; if (!gs || !gs.length) return;
    var keys = gs.map(function (g) { return g.key; });
    var known = null;
    try { known = JSON.parse(ls(K_GAMES) || "null"); } catch (e) {}
    ls(K_GAMES, JSON.stringify(keys));
    if (!known) {                             // أول مرة: بس الألعاب المعلَن عنها بتطلع جديدة
      var now = new Date().toISOString().slice(0, 10);
      var ann = GM_ANNOUNCE.filter(function (a) { return now <= a.until; }).map(function (a) { return a.key; });
      known = keys.filter(function (k) { return ann.indexOf(k) < 0; });
    }
    gs.forEach(function (g) {
      if (known.indexOf(g.key) > -1) return;
      var title = ""; try { title = g.title; } catch (e) {}
      var sub = ""; try { sub = [g.subject, g.grade].filter(Boolean).join(" · "); } catch (e) {}
      items.push({ icon: g.emoji || "🎮", label: "لعبة جديدة: " + (title || g.key),
                   sub: sub || "اكبسي وجرّبيها هلأ", href: g.file });
    });
  }

  function newVideo(done) {
    var key = window.GM_YT_KEY, handle = window.GM_YT_HANDLE || "GamnaMarks";
    if (!key || !window.fetch) return done();
    var c = null; try { c = JSON.parse(ls(K_VIDC) || "null"); } catch (e) {}
    function use(v) {
      if (v && v.id) {
        var last = ls(K_VID);
        ls(K_VID, v.id);
        if (last && last !== v.id) {
          items.push({ icon: "📺", label: "فيديو جديد على القناة", sub: v.title || "",
                       href: "https://www.youtube.com/watch?v=" + v.id, ext: true });
        }
      }
      done();
    }
    if (c && Date.now() - c.t < 3 * 3600 * 1000) return use(c.v);
    var api = "https://www.googleapis.com/youtube/v3/";
    fetch(api + "channels?part=contentDetails&forHandle=" + encodeURIComponent(handle) + "&key=" + key)
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var up = j.items && j.items[0] && j.items[0].contentDetails.relatedPlaylists.uploads;
        if (!up) throw 0;
        return fetch(api + "playlistItems?part=snippet&maxResults=1&playlistId=" + up + "&key=" + key);
      })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var s = j.items && j.items[0] && j.items[0].snippet;
        var v = s ? { id: s.resourceId.videoId, title: s.title } : null;
        ls(K_VIDC, JSON.stringify({ t: Date.now(), v: v }));
        use(v);
      })
      .catch(function () { done(); });
  }

  /* ================= زر الإشعارات ================= */
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
              (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
  var pushOK = "serviceWorker" in navigator && "Notification" in window && "PushManager" in window;

  function card(state, msg) {
    var c = $("gmPushCard"); if (!c) return;
    var later = +ls(K_LATER) || 0;
    if (state === "hide" || (state === "ask" && Date.now() < later)) { c.style.display = "none"; return; }
    var txt = $("gmPushTxt"), btn = $("gmPushBtn");
    c.style.display = "flex";
    if (state === "ios") {
      txt.innerHTML = "<b>🔔 بدك يوصلك خبر كل لعبة جديدة؟</b><small>على الآيفون: اكبسي زر المشاركة ⬆️ ثم «إضافة إلى الشاشة الرئيسية»، وافتحي التطبيق من هناك وفعّلي الإشعارات.</small>";
      btn.style.display = "none";
    } else if (state === "busy") {
      btn.disabled = true; btn.textContent = "لحظة… ⏳";
    } else if (state === "err") {
      btn.disabled = false; btn.textContent = "جرّبي مرة ثانية";
      txt.innerHTML = "<b>🔔 ما زبط تفعيل الإشعارات</b><small>" + esc(msg || "تأكدي إنك متصلة بالإنترنت وجرّبي كمان مرة.") + "</small>";
    } else if (state === "done") {
      btn.style.display = "none";
      txt.innerHTML = "<b>✅ تم! الإشعارات مفعّلة</b><small>رح يوصلك خبر أول ما تنزل لعبة أو فيديو جديد.</small>";
      setTimeout(function () { c.style.display = "none"; }, 5000);
    }
  }

  var fb = null;
  function firebaseParts() {
    if (fb) return fb;
    fb = Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-messaging.js")])
      .then(function (m) {
        var A = m[0], M = m[1];
        var app = A.getApps().filter(function (a) { return a.name === "gmpush"; })[0] || A.initializeApp(CFG, "gmpush");
        return M.isSupported().then(function (ok) {
          if (!ok) throw new Error("unsupported");
          return { app: app, M: M, messaging: M.getMessaging(app) };
        });
      });
    fb.catch(function () { fb = null; });
    return fb;
  }

  function saveToken(app, token) {
    var old = ls(K_TOKEN);
    ls(K_TOKEN, token);
    if (old === token) return;
    import(SDK + "firebase-firestore.js").then(function (F) {
      var db = F.getFirestore(app);
      var id = token.replace(/[^A-Za-z0-9_-]/g, "").slice(-120);
      var who = ""; try { who = localStorage.getItem("gm_player_name") || ""; } catch (e) {}
      return F.setDoc(F.doc(db, "gm_push_tokens", id), {
        token: token, t: Date.now(), ua: navigator.userAgent.slice(0, 150), who: who
      });
    }).catch(function () {});
  }

  function getToken() {
    return navigator.serviceWorker.register("firebase-messaging-sw.js", { scope: "./fcm-push/" })
      .then(function (reg) {
        return firebaseParts().then(function (p) {
          return p.M.getToken(p.messaging, { serviceWorkerRegistration: reg }).then(function (tok) {
            if (!tok) throw new Error("no-token");
            saveToken(p.app, tok);
            // إذا التطبيق مفتوح لما يوصل الإشعار، بنعرضه كمان
            p.M.onMessage(p.messaging, function (msg) {
              var n = msg.notification || msg.data || {};
              try { reg.showNotification(n.title || "GamnaMarks 🎮", { body: n.body || "", icon: "gamnamarks-icon-192.png", dir: "rtl" }); } catch (e) {}
            });
            return tok;
          });
        });
      });
  }

  function enable() {
    card("busy");
    Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") {
        card("err", "ما سمحتي بالإشعارات. من إعدادات المتصفح ← الموقع ← الإشعارات، اختاري «سماح» وارجعي اكبسي الزر.");
        return;
      }
      return getToken().then(function () { card("done"); });
    }).catch(function () { card("err"); });
  }

  function initPush() {
    if (!$("gmPushCard")) return;
    $("gmPushBtn").onclick = enable;
    $("gmPushLater").onclick = function () { ls(K_LATER, String(Date.now() + 7 * 864e5)); card("hide"); };
    if (!pushOK) { card(isIOS && !standalone ? "ios" : "hide"); return; }
    if (Notification.permission === "granted") {
      card("hide");
      getToken().catch(function () {});     // نجدّد الرمز بهدوء
    } else if (Notification.permission === "denied") {
      card("hide");
    } else {
      card("ask");
    }
  }

  function start() {
    newGames();
    newVideo(drawNews);
    initPush();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(start, 300); });
  else setTimeout(start, 300);
})();
