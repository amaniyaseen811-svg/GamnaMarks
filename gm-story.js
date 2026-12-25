/* مشغّل فيديو القصة لألعاب GamnaMarks:
   - عمودي لما الجوال واقف، وعرضي لما ينقلب (وبيكمّل من نفس اللحظة).
   - الأزرار بشريط لحالها تحت الفيديو (أو على جنبه بالعرض)، فما بتغطّي إشي.
   GMStory.play({ v:'عمودي.mp4', h:'عرضي.mp4' (اختياري), home:'../index.html', title:'', onEnd:function(ok, skipped){} }) */
(function () {
  if (window.GMStory) return;
  var css = '#gmStory{position:fixed;inset:0;z-index:2147483640;background:#05060c;display:flex;flex-direction:column;direction:rtl;font-family:Tajawal,Tahoma,Arial,sans-serif;' +
    'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);box-sizing:border-box;touch-action:manipulation}' +
    '#gmStory *{box-sizing:border-box}' +
    '#gmsBox{position:relative;flex:1;min-width:0;min-height:0;overflow:hidden}' +
    '#gmsBox video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}' +
    '#gmsBox #gmsBg{object-fit:cover;filter:blur(26px) brightness(.45);transform:scale(1.15);display:none}' +
    '#gmStory.fill #gmsBg{display:block}' +
    '#gmsStart{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;font:bold 24px Tajawal,Tahoma,Arial,sans-serif;color:#fff;background:#3d3360;border:3px solid #ffd76a;border-radius:16px;padding:16px 34px;white-space:nowrap}' +
    '#gmsProg{flex:none;height:5px;background:#ffffff26;direction:rtl}#gmsProg i{display:block;height:100%;width:0;background:#ffd76a}' +
    '#gmsBar{flex:none;display:flex;gap:6px;justify-content:center;padding:7px 8px;background:#0b0a1c}' +
    '#gmsBar button{all:unset;box-sizing:border-box;cursor:pointer;flex:1;max-width:96px;height:50px;border:2px solid #ffd76a;border-radius:12px;background:#1a1838;color:#ffd76a;text-align:center;font:bold 13px/1.25 Tajawal,Tahoma,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center}' +
    '#gmsBar b{direction:ltr;unicode-bidi:isolate;font-size:17px;line-height:1.15}' +
    '@media (orientation:landscape){#gmStory{flex-direction:row}#gmsBar{flex-direction:column;width:76px;padding:6px}#gmsBar button{flex:1;width:100%;max-width:none;max-height:74px;height:auto}#gmsProg{display:none}}';

  function play(o) {
    if (document.getElementById('gmStory')) return;
    if (!document.getElementById('gmsCss')) { var s = document.createElement('style'); s.id = 'gmsCss'; s.textContent = css; document.head.appendChild(s); }
    var d = document.createElement('div'); d.id = 'gmStory';
    d.innerHTML = '<div id="gmsBox"><video id="gmsBg" muted playsinline webkit-playsinline preload="auto"></video><video id="gmsV" playsinline webkit-playsinline preload="auto"></video><button id="gmsStart">▶ ابدأ القصة</button></div>' +
      '<div id="gmsProg"><i></i></div>' +
      '<div id="gmsBar"><button data-a="home"><b>🏠</b>الرئيسية</button><button data-a="back"><b>❯</b>للخلف</button><button data-a="pause"><b>❚❚</b><span>توقف</span></button><button data-a="fwd"><b>❮</b>للأمام</button><button data-a="skip"><b>⏭</b>تخطّي</button></div>';
    document.body.appendChild(d);
    var v = d.querySelector('#gmsV'), bg = d.querySelector('#gmsBg'), st = d.querySelector('#gmsStart'), pb = d.querySelector('[data-a=pause]'), bar = d.querySelector('#gmsProg i');
    var done = false, cur = '', turn = null, timer = 0;
    function tall() { return window.innerHeight > window.innerWidth; }
    function want() { return tall() ? o.v : (o.h || o.v); }
    function icon() { pb.innerHTML = v.paused ? '<b>▶</b><span>تشغيل</span>' : '<b>❚❚</b><span>توقف</span>'; }
    function go() {
      var p; try { p = v.play(); } catch (e) {}
      if (p && p.catch) p.catch(function (e) { if (!done && e && e.name === 'NotAllowedError') { st.style.display = 'block'; icon(); } });
    }
    function fill() { // فيديو عمودي على شاشة عريضة: نفس الفيديو مغبّش وراه بدل الأسود
      var f = !tall() && !o.h; d.classList.toggle('fill', f);
      if (f) { if (!bg.getAttribute('src')) bg.src = o.v; bg.currentTime = v.currentTime || 0; if (!v.paused) { var p = bg.play(); if (p && p.catch) p.catch(function () {}); } } else bg.pause();
    }
    function load() {
      var w = want(); if (w === cur) { fill(); return; }
      if (cur && !turn) turn = { t: v.currentTime, on: !v.paused };
      cur = w; v.src = w;
      if (turn) v.onloadedmetadata = function () { var k = turn; turn = null; v.onloadedmetadata = null; if (!k) return; v.currentTime = k.t; if (k.on) go(); };
      fill();
    }
    function onTurn() { clearTimeout(timer); timer = setTimeout(function () { if (!done) load(); }, 250); }
    function finish(ok, skipped) {
      if (done) return; done = true; clearTimeout(timer);
      window.removeEventListener('resize', onTurn); window.removeEventListener('orientationchange', onTurn);
      v.onerror = v.onended = null;
      [v, bg].forEach(function (x) { try { x.pause(); x.removeAttribute('src'); x.load(); } catch (e) {} });
      d.remove(); if (o.onEnd) o.onEnd(ok, !!skipped);
    }
    v.onended = function () { finish(true); };
    v.onerror = function () { if (v.getAttribute('src')) finish(false); };
    v.onplay = function () { st.style.display = 'none'; icon(); if (d.classList.contains('fill')) fill(); };
    v.onpause = function () { icon(); bg.pause(); };
    v.ontimeupdate = function () { if (v.duration) bar.style.width = (v.currentTime / v.duration * 100) + '%'; };
    function seek(x) { v.currentTime = Math.max(0, Math.min((v.duration || 1e9) - 0.2, v.currentTime + x)); if (d.classList.contains('fill')) bg.currentTime = v.currentTime; }
    st.onclick = go;
    d.querySelector('#gmsBar').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return; var a = b.getAttribute('data-a');
      if (a === 'home') location.href = o.home || 'index.html';
      else if (a === 'back') seek(-10); else if (a === 'fwd') seek(10);
      else if (a === 'pause') { if (v.paused) go(); else v.pause(); }
      else finish(true, true);
    };
    window.addEventListener('resize', onTurn); window.addEventListener('orientationchange', onTurn);
    load(); go();
  }
  window.GMStory = { play: play };
})();
