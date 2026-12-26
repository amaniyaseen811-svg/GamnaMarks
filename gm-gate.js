/* GamnaMarks — الزائر بيدخل الألعاب 5 مرات، وبعدها لازم يشترك (الاشتراك مجاني)
   - المرة = فتح لعبة. تحديث الصفحة أو الرجوع لنفس اللعبة خلال نص ساعة ما بينحسب مرة جديدة
   - المشترك، وطالبة العمرية اللي دخلت برمزها، وجهاز المعلمة: بدون حد
   - لتغيير العدد: غيّري FREE تحت */
(function (w) {
  if (w.GMGate) return;
  var FREE = 5, SAME_MS = 30 * 60000, K = 'gm_free_entries', KOK = 'gm_sub_ok', KGO = 'gm_sub_go';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function list() { try { var a = JSON.parse(get(K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function subscribed() {
    if (get(KOK) === '1' || get('gm_teacher') === '1') return true;
    try { var p = JSON.parse(get('gm_pts_profile') || 'null'); if (p && (p.type === 'google' || p.type === 'student')) { set(KOK, '1'); return true; } } catch (e) {}
    return false;
  }
  function recent(page) { return list().filter(function (x) { return x.p === page && Date.now() - x.t < SAME_MS; })[0]; }
  function pageOf(href) {
    var p = String(href || '').split(/[?#]/)[0].split('/').filter(Boolean), last = p.pop() || '';
    if (/^index(\.html?)?$/i.test(last) && p.length) last = p.pop();
    try { last = decodeURIComponent(last); } catch (e) {}
    return last.replace(/\.html?$/i, '');
  }
  function left() { return Math.max(0, FREE - list().length); }
  function may(page) { return subscribed() || left() > 0 || !!recent(page); }
  w.GMGate = {
    FREE: FREE, left: left, subscribed: subscribed, may: may, pageOf: pageOf,
    ok: function () { set(KOK, '1'); },
    remember: function (href) { try { sessionStorage.setItem(KGO, href); } catch (e) {} },
    take: function () { try { var h = sessionStorage.getItem(KGO); sessionStorage.removeItem(KGO); return h; } catch (e) { return null; } },
    /* بتنادى من gm-report.js أول ما تفتح اللعبة. بترجع false إذا انتهت المرات */
    enter: function (page) {
      if (subscribed()) return true;
      if (recent(page)) return true;
      if (left() <= 0) return false;
      var a = list(); a.push({ p: page, t: Date.now() }); set(K, JSON.stringify(a));
      return true;
    }
  };
})(window);
