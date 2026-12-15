/* عدد الزيارات وعدد الزائرين تحت كل لعبة — GamnaMarks
   - زيارة: كل مرة بتفتح فيها الطالبة اللعبة (مرة وحدة بكل جلسة)
   - زائر: كل جهاز جديد بيفتح اللعبة لأول مرة
   الأرقام محفوظة بقاعدة Firebase نفسها (gm_stats/games) */
(function(){
  var KEY = "AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y";
  var DOC = "projects/cursed-castle-bb43b/databases/(default)/documents/gm_stats/games";
  var BASE = "https://firestore.googleapis.com/v1/";
  var stats = {};
  /* أرقام حقيقية من النتائج المحفوظة قبل بدء العدّ (١ كانون الأول ٢٠٢٦):
     زيارة = مرة لعب محفوظة، زائر = بنت مختلفة */
  var BASE_COUNTS = {
    g_lumo_html:       { visits: 34, visitors: 13 },
    g_sally_html:      { visits: 6,  visitors: 6 },
    g_castle_html:     { visits: 5,  visitors: 4 },
    g_ifclauses_html:  { visits: 4,  visitors: 3 },
    g_room90_html:     { visits: 3,  visitors: 2 }
  };
  function withBase(id){
    var s = stats[id] || { visits: 0, visitors: 0 }, b = BASE_COUNTS[id] || { visits: 0, visitors: 0 };
    return { visits: s.visits + b.visits, visitors: s.visitors + b.visitors };
  }

  function idOf(href){
    var f = String(href || "").split("#")[0].split("?")[0].split("/").filter(Boolean).pop() || "";   // ألعاب المجلدات (poison/) كمان
    try { f = decodeURIComponent(f); } catch(e){}
    return "g_" + f.replace(/[^A-Za-z0-9]/g, "_");
  }
  function fmt(n){ return (Number(n) || 0).toLocaleString("en"); }

  /* ---- تسجيل الزيارة لما تنضغط بطاقة اللعبة ---- */
  function record(href){
    var id = idOf(href), visit = false, visitor = false;
    try { if (!sessionStorage.getItem("gmv_" + id)) { visit = true; sessionStorage.setItem("gmv_" + id, "1"); } } catch(e){ visit = true; }
    try { if (!localStorage.getItem("gmu_" + id)) { visitor = true; localStorage.setItem("gmu_" + id, "1"); } } catch(e){}
    if (!visit && !visitor) return;
    var tr = [];
    if (visit)   tr.push({ fieldPath: id + ".visits",   increment: { integerValue: "1" } });
    if (visitor) tr.push({ fieldPath: id + ".visitors", increment: { integerValue: "1" } });
    /* عدّاد يومي كمان (gm_stats/daily_سنة-شهر-يوم) لصفحة «إحصائياتي» */
    var d = new Date(), day = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
    var DAY = DOC.replace(/games$/, "daily_" + day);
    try {
      fetch(BASE + DOC.split("/documents/")[0] + "/documents:commit?key=" + KEY, {
        method: "POST", keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ writes: [{ transform: { document: DOC, fieldTransforms: tr } },
                                        { transform: { document: DAY, fieldTransforms: tr } }] })
      }).catch(function(){});
    } catch(e){}
    var s = stats[id] || (stats[id] = { visits: 0, visitors: 0 });
    if (visit) s.visits++; if (visitor) s.visitors++;
    paint();
  }

  document.addEventListener("click", function(ev){
    var a = ev.target && ev.target.closest ? ev.target.closest("a.game-card") : null;
    if (a) record(a.getAttribute("href"));
  }, true);

  /* ---- عرض الأرقام تحت كل بطاقة ---- */
  function css(){
    if (document.getElementById("gmGameStatsCss")) return;
    var st = document.createElement("style"); st.id = "gmGameStatsCss";
    st.textContent = ".gm-gstats{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}"
      + ".gm-gstats span{font-size:12px;font-weight:700;padding:3px 10px;border-radius:20px;"
      + "background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);color:#e8e8ff}";
    document.head.appendChild(st);
  }
  function note(){
    var grid = document.getElementById("gamesGrid");
    if (!grid || document.getElementById("gmGStatsNote")) return;
    var n = document.createElement("div"); n.id = "gmGStatsNote";
    n.style.cssText = "text-align:center;font-size:13px;color:#cfd2ff;opacity:.85;margin:6px 12px 10px";
    n.textContent = "👁️ العدّ لكل لعبة بدأ من ١ كانون الأول ٢٠٢٦";
    grid.parentNode.insertBefore(n, grid);
  }
  function paint(){
    var cards = document.querySelectorAll("#gamesGrid a.game-card");
    for (var i = 0; i < cards.length; i++){
      var c = cards[i], info = c.querySelector(".game-info"); if (!info) continue;
      var s = withBase(idOf(c.getAttribute("href")));
      var box = info.querySelector(".gm-gstats");
      if (!box){ box = document.createElement("div"); box.className = "gm-gstats"; info.appendChild(box); }
      var html = "<span>👁️ " + fmt(s.visits) + " زيارة</span><span>👥 " + fmt(s.visitors) + " زائر</span>";
      if (box.innerHTML !== html) box.innerHTML = html;
    }
  }
  function load(){
    fetch(BASE + DOC + "?key=" + KEY).then(function(r){ return r.json(); }).then(function(j){
      var f = (j && j.fields) || {};
      for (var k in f){
        var m = f[k].mapValue && f[k].mapValue.fields; if (!m) continue;
        stats[k] = {
          visits:   Number(m.visits   && m.visits.integerValue)   || 0,
          visitors: Number(m.visitors && m.visitors.integerValue) || 0
        };
      }
      paint();
    }).catch(function(){});
  }
  function init(){
    css(); note(); paint(); load();
    var grid = document.getElementById("gamesGrid");
    if (grid && window.MutationObserver){
      var t = null;
      new MutationObserver(function(){ clearTimeout(t); t = setTimeout(paint, 50); })
        .observe(grid, { childList: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
