/* GamnaMarks — بطلة الشهر (صورة + تهنئة بأول صفحة + فيديو قبل التطبيق + دائرة مضيئة بالشاشة الرئيسية)
   تصميم وإعداد د. أماني ياسين داود
   كل شهر: غيّري القيم تحت (الاسم، الصف، النقاط، الصورة، الفيديوهات) وبس.
   until = آخر يوم بتظهر فيه التهنئة (بعده بتختفي لحالها) */
window.GM_CHAMP = {
  name: 'مسك شلبي',
  klass: 'التاسع د',
  country: 'فلسطين',   /* بيظهر تحت الاسم بين قوسين بالشاشة الرئيسية */
  points: 12698,
  month: 'تشرين الثاني ٢٠٢٦',
  photo: 'champ/misk.jpg',
  videoV: 'champ/misk-v.mp4?v=4',   /* طولي للجوال */
  videoH: 'champ/misk-h.mp4?v=4',   /* عرضي للكمبيوتر والآيباد */
  poster: 'champ/misk-poster.jpg?v=4',   /* أول صورة من الفيديو */
  loopV: 'champ/misk-loop-v.mp4?v=5', loopH: 'champ/misk-loop-h.mp4?v=5',   /* الصورة المتحركة (إضاءة وجنية) قبل الكود */
  /* فيديوهات باقي البطلات: بيشتغلوا بعد فيديو البطلة الأولى */
  others: [
    { name: 'ميرال عليان', videoV: 'champ/meral-v.mp4?v=4', videoH: 'champ/meral-h.mp4?v=4' },
    { name: 'صبا الكرمي', videoV: 'champ/saba-v.mp4?v=4', videoH: 'champ/saba-h.mp4?v=4' },
    { name: 'منة الله جلاد', videoV: 'champ/menna-v.mp4?v=4', videoH: 'champ/menna-h.mp4?v=4' }
  ],
  until: '2026-12-31'
};
(function () {
  var C = window.GM_CHAMP;
  window.GM_CHAMP_ON = function () {
    try { return !!C && new Date().toISOString().slice(0, 10) <= C.until; } catch (e) { return false; }
  };
  var css = '' +
    '@keyframes gmcSpin{to{transform:rotate(360deg)}}' +
    '@keyframes gmcGlow{0%,100%{box-shadow:0 0 10px 2px rgba(252,211,77,.75),0 0 24px 6px rgba(244,114,182,.35)}50%{box-shadow:0 0 18px 6px rgba(252,211,77,1),0 0 40px 12px rgba(139,92,246,.55)}}' +
    '@keyframes gmcPop{from{transform:scale(.6);opacity:0}}' +
    '.gmcRing{position:relative;display:inline-block;border-radius:50%;padding:4px;isolation:isolate;animation:gmcGlow 2s ease-in-out infinite}' +
    '.gmcRing::before{content:"";position:absolute;inset:0;border-radius:50%;z-index:-1;background:conic-gradient(#fcd34d,#fff7d6,#f472b6,#8b5cf6,#38bdf8,#fcd34d);animation:gmcSpin 2.6s linear infinite}' +
    '@keyframes gmcBeat{0%,100%{transform:scale(1);filter:brightness(1)}40%{transform:scale(1.5);filter:brightness(1.3) drop-shadow(0 0 14px rgba(252,211,77,1))}55%{transform:scale(1.42);filter:brightness(1.25) drop-shadow(0 0 18px rgba(244,114,182,.9))}}' +
    '.gmcPulse{display:inline-block;position:relative;z-index:6;animation:gmcBeat 2.6s ease-in-out infinite;transform-origin:center}' +
    '.gmcRing img{display:block;border-radius:50%;object-fit:cover;border:3px solid #160c35}';
  var st = document.createElement('style'); st.textContent = css;
  (document.head || document.documentElement).appendChild(st);
  window.GM_CHAMP_RING = function (size) {
    return '<span class="gmcRing"><img src="' + C.photo + '" alt="' + C.name + '" style="width:' + size + 'px;height:' + size + 'px"></span>';
  };
})();
