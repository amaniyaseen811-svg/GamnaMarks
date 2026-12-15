/* GamnaMarks — عامل الإشعارات فقط (ما بيخزّن ولا بيتحكّم بصفحات التطبيق)
   مسجّل على نطاق منفصل: ./fcm-push/  */
var GM_APP_URL = "https://amaniyaseen811-svg.github.io/GamnaMarks/";

/* لما البنت تكبس على الإشعار: نفتح الرابط المرفق أو التطبيق */
self.addEventListener("notificationclick", function (e) {
  e.stopImmediatePropagation();
  e.notification.close();
  var d = e.notification.data || {};
  var m = d.FCM_MSG || {};
  var url = (m.fcmOptions && m.fcmOptions.link) ||
            (m.notification && m.notification.click_action) ||
            (m.data && m.data.link) || d.link || GM_APP_URL;
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (ws) {
    for (var i = 0; i < ws.length; i++) {
      if (ws[i].url.indexOf("/GamnaMarks/") > -1 && "focus" in ws[i]) {
        try { ws[i].navigate(url); } catch (err) {}
        return ws[i].focus();
      }
    }
    return clients.openWindow(url);
  }));
});

self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyADxQ7-3UDxYD3VTOoVrn7d6516_5bqd5Y",
  authDomain: "cursed-castle-bb43b.firebaseapp.com",
  projectId: "cursed-castle-bb43b",
  storageBucket: "cursed-castle-bb43b.firebasestorage.app",
  messagingSenderId: "458563878259",
  appId: "1:458563878259:web:715ce9f960b2972ccd9906"
});

var messaging = firebase.messaging();

/* رسائل بدون عنوان جاهز (بيانات فقط): نعرضها بأنفسنا */
messaging.onBackgroundMessage(function (p) {
  if (p && p.notification) return; // الإشعار العادي بينعرض لحاله
  var d = (p && p.data) || {};
  return self.registration.showNotification(d.title || "GamnaMarks 🎮", {
    body: d.body || "في إشي جديد بانتظارك!",
    icon: "gamnamarks-icon-192.png",
    badge: "gamnamarks-icon-192.png",
    dir: "rtl", lang: "ar",
    data: { link: d.link || GM_APP_URL }
  });
});
