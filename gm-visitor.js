/* GamnaMarks — اسم تلقائي لكل زائرة + سجلّ زياراتها (لصفحة «إحصائياتي»)
   - الاسم: اسمها الحقيقي وشعبتها إذا سجّلت كطالبة، وإلا لقبها التلقائي (متل «فراشة ملونة 🦋 47»)
   - بيشتغل بعد ما التطبيق يفتح بثواني، وببعت سطر صغير بس — ما بيبطّئ إشي
   - المحفوظ: gm_visitors/<رقم الجهاز> */
(function () {
  var KEY = "AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y";
  var ROOT = "projects/cursed-castle-bb43b/databases/(default)/documents";
  var URL = "https://firestore.googleapis.com/v1/" + ROOT + ":commit?key=" + KEY;
  var NICKS = ['نجمة لامعة ⭐', 'صقر سريع 🦅', 'عالمة صغيرة 🔬', 'فراشة ملونة 🦋', 'قمر منير 🌙', 'نحلة نشيطة 🐝',
    'زيتونة خضراء 🫒', 'دلفين ذكي 🐬', 'كوكب بعيد 🪐', 'وردة جورية 🌹', 'بطلة الألغاز 🧩', 'مكتشفة النجوم 🔭',
    'سنبلة ذهبية 🌾', 'غيمة بيضاء ☁️', 'شمس الصباح 🌞', 'لؤلؤة البحر 🦪', 'مخترعة صغيرة 💡', 'قارئة نهمة 📚'];

  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function dev() {
    var id = ls("gm_pts_device");
    if (!id) { id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); ls("gm_pts_device", id); }
    return id.replace(/[^A-Za-z0-9_-]/g, "");
  }
  function who() {
    var p = null; try { p = JSON.parse(ls("gm_pts_profile") || "null"); } catch (e) {}
    var nick = (p && p.nick) || ls("gm_vis_nick");
    if (!nick) { nick = NICKS[Math.floor(Math.random() * NICKS.length)] + " " + (10 + Math.floor(Math.random() * 90)); ls("gm_vis_nick", nick); }
    return {
      name: p && p.type === "student" && p.name ? p.name : nick,
      klass: (p && p.klass) || "",
      type: (p && p.type) || "guest"
    };
  }
  function idOf(href) {
    var f = String(href || "").split("#")[0].split("?")[0].split("/").filter(Boolean).pop() || "";
    try { f = decodeURIComponent(f); } catch (e) {}
    return "g_" + f.replace(/[^A-Za-z0-9]/g, "_");
  }
  function str(v) { return { stringValue: String(v) }; }

  function send(extraTransforms, countVisit) {
    var w = who(), now = new Date();
    var fields = { name: str(w.name), klass: str(w.klass), type: str(w.type),
                   last: { timestampValue: now.toISOString() }, lastDay: str(day(now)),
                   kind: str(/mobi|android|iphone|ipad/i.test(navigator.userAgent) ? "mobile" : "computer") };
    var mask = Object.keys(fields);
    var first = ls("gm_first_day");                    // بيتسجّل بس للأجهزة الجديدة من ١٥/١٢/٢٠٢٦
    if (first && !ls("gm_vis_first_sent")) { fields.first = str(first); mask.push("first"); }
    var tr = (extraTransforms || []).slice();
    if (countVisit) tr.push({ fieldPath: "visits", increment: { integerValue: "1" } });
    var body = { writes: [{ update: { name: ROOT + "/gm_visitors/" + dev(), fields: fields },
                            updateMask: { fieldPaths: mask }, updateTransforms: tr }] };
    try {
      fetch(URL, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
        .then(function (r) { if (r.ok && fields.first) ls("gm_vis_first_sent", "1"); }).catch(function () {});
    } catch (e) {}
  }

  /* زيارة: مرة وحدة بكل جلسة */
  setTimeout(function () {
    var newSession = false;
    try { if (!sessionStorage.getItem("gm_vis_sess")) { newSession = true; sessionStorage.setItem("gm_vis_sess", "1"); } } catch (e) {}
    if (newSession) send([], true);
  }, 4000);

  /* اللعبة اللي فتحتها */
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a.game-card") : null;
    if (!a) return;
    send([{ fieldPath: "games." + idOf(a.getAttribute("href")), increment: { integerValue: "1" } }], false);
  }, true);
})();
