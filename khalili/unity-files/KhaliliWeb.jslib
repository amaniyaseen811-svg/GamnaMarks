// وصيّة الخليلي — جسر اللعبة مع صفحة منصة GamnaMarks
// مكانه: Assets/HauntedCabin/Plugins/KhaliliWeb.jslib
mergeInto(LibraryManager.library, {
  KW_Ready: function () {
    if (typeof window.khaliliReady === 'function') window.khaliliReady();
  },
  KW_LevelVideo: function (level) {
    if (typeof window.khaliliLevelVideo === 'function') { window.khaliliLevelVideo(level); return; }
    // الصفحة ما فيها مشغّل فيديو: بنكمّل اللعب فورًا
    setTimeout(function () { if (window.gmUnity) window.gmUnity.SendMessage('KhaliliWebBridge', 'OnVideoDone', String(level)); }, 0);
  },
  KW_LevelResult: function (level, score, max, correct, wrong, hints, timeBonus) {
    if (typeof window.khaliliLevelResult === 'function') window.khaliliLevelResult(level, score, max, correct, wrong, hints, timeBonus);
  },
  KW_Finished: function (total, max, rankPtr, namePtr) {
    if (typeof window.khaliliFinished === 'function') window.khaliliFinished(total, max, UTF8ToString(rankPtr), UTF8ToString(namePtr));
  }
});
