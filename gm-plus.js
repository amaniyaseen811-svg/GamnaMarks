/* GamnaMarks — الوحدة المكمّلة: بتضيف لكل لعبة الإشي الناقص فيها حتى تصير كلها بنفس المعيار
   تصميم وإعداد د. أماني ياسين داود
   - أربع مستويات متزايدة الصعوبة (مبتدئة · متمكّنة · متقدّمة · عبقرية)
     كل ما تجاوب الطالبة عدد من الأسئلة صح بتطلعلها «بوابة تحدّي» بسؤال أصعب من بنك الدرس (gm-hardws + hardws/)
     م١: بدون بوابات · م٢: بوابة كل ٤ إجابات · م٣: كل ٣ وبوقت · م٤: كل إجابتين وبوقت أقصر، والبوابة ما بتفتح إلا بالجواب الصح
   - شاشة تعليمات · معلومات المستوى · أنماط اللعب · مؤقت ٣٠ دقيقة · ٣ فرص · موسيقى · الكأس · المارد (حسب نواقص كل لعبة)
   سطر الإضافة:  <script src="gm-plus.js" defer></script>   (قبله بأول <head> لازم gm-controls.js)
   للتجربة: ?gmplus=3 بيبدأ بالمستوى الثالث مباشرة */
(function () {
  if (window.GMPlus) return;
  var sc = document.currentScript, BASE = sc && sc.src ? sc.src.replace(/gm-plus\.js(\?.*)?$/, '') : '';
  var parts = location.pathname.split('/').filter(Boolean), last = parts.pop() || '';
  if (/^index(\.html?)?$/i.test(last) || !/\.html?$/i.test(last)) last = /\.html?$/i.test(last) ? (parts.pop() || last) : last;
  var PAGE = last.replace(/\.html?$/i, '');

  var N = (window.GMControls && GMControls.native) || {};
  var nSI = N.setInterval || window.setInterval.bind(window), nST = N.setTimeout || window.setTimeout.bind(window);

  /* ============ إعدادات كل لعبة ============
     how: التعليمات · own/pick: ربط المستويات بأزرار الصعوبة الموجودة أصلاً باللعبة · every: كل كم إجابة بتطلع بوابة
     modes/timer/err/music/cup/genie: الميزات اللي كانت ناقصة بهاي اللعبة · secs: بوابات بالوقت (ألعاب يونيتي) · init: ربط خاص */
  var GAMES = {
    'factory47': { modes: 1, timer: 1, cup: 'كأس مهندس المصنع', genie: 1, init: "hook('beep',function(a){return a==='ok'?1:a==='no'?-1:0})",
      how: ['اضغطي على الغرفة المضيئة في خريطة المصنع لتدخليها.', 'اقرئي القصة ولوحة بيانات الجهاز، ثم أجيبي عن الأسئلة مما رأيتِه.', 'لكِ ثلاثة قواطع في كل مرحلة، وكل خطأ يفصل قاطعًا.', 'الغرفة التالية تُفتح بعد إنهاء التي قبلها، والأدلة محفوظة في الدفتر 📋.'] },
    'room90': { modes: 1, init: "wrapObj('G','right',1);wrapObj('G','wrong',-1)", noauto: 1,
      how: ['ابحثي في البيت عن آثار المهندس يوسف، وحلّي لغز كل مكان.', 'كل إجابة صحيحة تضيف دليلًا إلى حقيبة الأدلة 🎒.', 'إن احتجتِ مساعدة فاضغطي «💡 دليل إضافي».', 'في النهاية يواجهك مارد الغرفة بأسئلة سريعة.'] },
    'lock': { modes: 1, pages: 1, how: ['تابعي القصة مع المحقّق، واقرئي كل دليل جيدًا.', 'ادرسي الجدول قبل أن ينتهي وقته؛ ستحتاجين معلوماته.', 'رتّبي مراحل المسار لتفتحي القفل ذا الخانات الثلاث.', 'في النهاية اختاري السارق، ولكِ محاولتان فقط.'] },
    'castle': { timer: 1, music: 'maya_music.mp3', how: ['ادرسي قواعد التصغير أولًا، ويمكنك الرجوع إليها من زر «📖 القواعد».', 'كل واحد من أبناء الملك محبوس في غرفة، ولكل غرفة قاعدة.', 'رتّبي الحروف لتكوّني التصغير الصحيح، ثم اضغطي «✅ تحقّق».', 'لكِ ثلاث محاولات في كل كلمة.'] },
    'samplex': { room: "gm.room", party: "gm.mode==='shared'", story: { v: 'samplex-intro-v.mp4', h: 'samplex-intro-h.mp4' }, timer: 1, err: 1, errReset: '#screen-end', how: ['اقرئي المشهد وتأمّلي الدليل، ثم اختاري تفسيره.', 'كل إجابة صحيحة تكشف جزءًا من المقياس المطموس.', 'المستوى الثاني من القصة يُفتح بعد إغلاق ملف المستوى الأول.', 'لكِ ثلاث فرص للخطأ، ثم يعود التحقيق من بدايته.'] },
    'ifclauses': { timer: 1, cup: 'كأس أكاديمية إلمورا', how: ['ساعدي رَيّان في إنقاذ أصدقائه: كل مشهد جملة شرطية ناقصة.', 'اختاري الكلمة التي تُكمل الجملة، وانتبهي لنوع الشرط (0 أو 1 أو 2).', 'زر 📖 يعرض القاعدة في أي وقت.', 'لكِ ثلاث أرواح، وكل خطأ ينقص روحًا.'] },
    'khaleej_alabtal': { party: "state.mode==='duel'||state.mode==='team'", story: { v: 'khaleej-intro-v.mp4', h: 'khaleej-intro-h.mp4' }, err: 1, errReset: '#scLevelDone', how: ['اختاري المهمة، واقرئي قصة المرحلة مع القائد راكسون.', 'احسبي ناتج الضرب، ثم اضغطي الإجابة الصحيحة.', 'كل إجابة صحيحة بعشر نقاط.', 'لكِ ثلاث فرص للخطأ في كل مهمة.'] },
    'noona': { room: "online.on&&online.role==='student'", party: "mode!=='solo'", init: "hook('judge',function(a){return a?1:-1})", noauto: 1, how: ['اضغطي على البطاقات أولًا لتسمعي الحرف والكلمة.', 'انظري إلى الصورة، ثم اختاري الحرف أو الكلمة الصحيحة.', 'في المرحلة الثالثة رتّبي الحروف لتبني الكلمة.', 'لكِ ثلاثة قلوب ❤️ في كل مرحلة، ولكل مرحلة مفتاح 🔑.'] },
    'noran': { how: ['راجعي صفحة المعلومات قبل البدء، فأسئلة القسم الثاني فيها أفخاخ.', 'أجيبي عن خمسة عشر سؤالًا في كل بوابة لتحصلي على مفتاحها.', 'لكل سؤال عشرون ثانية، ولكل فريق ثلاثة قلوب.', 'اسألي نفسك دائمًا: ما الفعل الذي قام به المدير فعلًا؟'] },
    'sirr-alkhait': { how: ['في المشغل رسائل غامضة وقطع باترون وقياسات ناقصة، وعليكِ حلّها.', 'كل تحدٍّ بشكل مختلف: اضغطي أو رتّبي أو صِلي حسب المطلوب.', 'لكل سؤال عشرون ثانية.', 'في النهاية افتحي الصندوق الأسود وواجهي المارد.'] },
    'silent-machine': { room: "S.room", music: 'arch-bgm.m4a', genie: 1, how: ['في كل ترس قصة عن مدرسة من مدارس الإدارة، فاقرئيها أولًا.', 'أجيبي عن الأسئلة لتعود الآلة إلى الحركة.', 'المتدرّبة لها تلميحات ومحاولتان، والمديرة التنفيذية محاولة واحدة ووقت محدّد.'] },
    'tawjeeh': { story: { v: 'tawjeeh-intro-v.mp4', h: 'tawjeeh-intro-h.mp4', after: "window.GP_STORY_SEEN=1" }, music: 'home.mp3', genie: 1, how: ['اصعدي البرج طابقًا طابقًا، وكل طابق يفتح الذي فوقه.', 'استمعي إلى المستشار سراج، ثم حلّي تحدّي الطابق.', 'فرّقي بين القائد والمدير، وبين أنماط القيادة.', 'في الطابق الأخير تُفتح الخزنة لمن تستحقها.'] },
    'wiam': { story: { v: 'wiam-intro-v.mp4', h: 'wiam-intro-h.mp4' }, how: ['اقرئي قصة كل مهمة في القرية، وتأمّلي موقف كل شخص.', 'اختاري التصرّف الذي يدل على العفو والتسامح.', 'إذا أخطأتِ فاقرئي السبب وحاولي مرة ثانية.'] },
    'sally': { room: "gameMode!=='solo'&&roomCode", how: ['اختاري المرحلة من الخريطة، واقرئي الدرس القصير أولًا.', 'اضغطي على العدد الصحيح قبل أن تنتهي عشرون ثانية.', 'لكِ ثلاثة قلوب في كل مرحلة.', 'أنهي المراحل الثلاث لتحصلي على الكأس.'] },
    'cosette-grammar': { how: ['رافقي كوزيت من عتمة الحانة إلى نور الحرية عبر خمس مراحل.', 'أجيبي عن أسئلة النحو قبل انتهاء عشرين ثانية.', 'لكِ ثلاثة قلوب، والشمعة تحذف إجابتين خاطئتين.'] },
    'babgino': { how: ['اختاري بطلك، وراجعي تصنيف الطلائعيات.', 'ميّزي الضار من النافع: هاجمي الضار، ولا تؤذي النافع.', 'ثلاثة أخطاء تعيد المرحلة من بدايتها.'] },
    'lesson2': { how: ['ادرسي ملف القضية العلمي أولًا.', 'حلّي التزاوج في كل دليل، وكل إجابة صحيحة تكشف حرفًا.', 'لكل سؤال ثلاث محاولات.', 'رتّبي الحروف الستة لتعرفي الفاعل.'] },
    'maya': { own: ['.lv-card', '.easy', '.norm', '.hard', '.hard'], how: ['ادرسي ملف القضية العلمي أولًا.', 'كل إجابة صحيحة تكشف حرفًا من اسم القاتل.', 'لكل سؤال ثلاث محاولات.', 'رتّبي الحروف الستة لتكشفي القاتل.'] },
    'island': { own: ['#gmxLvl [data-l]', '[data-l=easy]', '[data-l=normal]', '[data-l=hard]', '[data-l=hard]'], click: 1, how: ['راقبي الخلية النباتية جيدًا قبل أن تختفي.', 'كل إجابة صحيحة تزيد قوة سليمان وتبني جزءًا من الجسر.', 'لكِ ثلاث محاولات في كل سؤال.'] },
    'aladdin': { own: ['#gmxLvl [data-l]', '[data-l=normal]', '[data-l=normal]', '[data-l=hard]', '[data-l=hard]'], click: 1, how: ['اضغطي على رقم الجزيرة، وأجيبي عن سؤال العملاق.', 'اجمعي عشرة أحجار، ثم رتّبي الحروف لتعرفي المدينة.', 'لكِ ثلاث محاولات في كل جزيرة.'] },
    'lumo': { own: ['button[data-l]', '[data-l=normal]', '[data-l=normal]', '[data-l=hard]', '[data-l=hard]'], click: 1, how: ['احفظي مخطط الخلية قبل أن يختفي.', 'أجيبي عن عشرة أسئلة في كل مرحلة.', 'ثلاثة أخطاء في السؤال نفسه تعيد المرحلة.'] },
    'kanaan': { own: ['#diffSeg [data-d]', '[data-d=easy]', '[data-d=mid]', '[data-d=hard]', '[data-d=hard]'], click: 1, how: ['اسحبي أوراق القضية، واجمعي الحروف بالإجابات الصحيحة.', 'كل سؤال بطريقة مختلفة: خريطة أو استماع أو ترتيب.', 'لكِ ثلاثة أخطاء في القضية كلها.'] },
    'mole_tournament': { room: "state.mp.roomCode||state.cr.roomCode||state.tm.roomCode", own: ['.mx-level', '#mxLvNormal', '#mxLvNormal', '#mxLvHard', '#mxLvHard'], how: ['أجيبي عن أحد عشر سؤالًا، من الحارس حتى المهاجم.', 'كل إجابة صحيحة تمرّر الكرة إلى الأمام.', 'لكل سؤال ثلاث محاولات.'] },
    'luebt_alfikra_almsuruqa': { own: ['[onclick*="setLevel("]', '[onclick*="normal"]', '[onclick*="normal"]', '[onclick*="hard"]', '[onclick*="hard"]'], how: ['اقرئي معلومات المرحلة، ثم أجيبي عن الأسئلة وتحدّي التصنيف.', 'بعد كل مرحلة تحصلين على دليل.', 'بعد ست مراحل اتهمي السارق بالأدلة.'] },
    'room-zero': { own: ['[data-lv]', '[data-lv=normal]', '[data-lv=normal]', '[data-lv=hard]', '[data-lv=hard]'], how: ['تعرّفي على أجزاء المجهر أولًا.', 'كل إجابة صحيحة تعيد قطعة من الصورة الممزقة.', 'ثلاثة أخطاء في الفصل تعيده من بدايته.'] },
    'archimedes-lab': { own: ['[onclick*="setLevel("]', '[onclick*="basic"]', '[onclick*="basic"]', '[onclick*="adv"]', '[onclick*="adv"]'], how: ['اصعدي الطوابق الثلاثة مع مريم، وحلّي لغز كل باب.', 'اجمعي أرقام الشيفرة من كل طابق.', 'لكِ ثلاث محاولات، ومؤقّت نصف ساعة.'] },
    'nutrihouse': { music: 'home.mp3', how: ['ادرسي خريطة المعلومات، ثم اختاري أي قسم تبدئين به.', 'كل إجابة صحيحة تبني قطعة في الفيلا.', 'لكِ ثلاثة قلوب في كل قسم.'] },
    /* هدول عندهم أربع مستويات من جوّا: بس موسيقى */
    'genome': { only: 1, music: 'arch-bgm.m4a' }, 'laylat': { only: 1, music: 'bg.mp3' }, 'nabd': { only: 1, music: 'arch-bgm.m4a' }, 'cellchess': { only: 1, music: 'cellchess-music.mp3' },
    /* يونيتي: البوابات بالوقت لأن أسئلة اللعبة جوّا يونيتي */
    'palace': { unity: 1, timer: 1, soft: 1, /* ٨ غرف وقبو: ٣٠ دقيقة ما بتكفي، فالوقت بيتذكّر بس وما بينهي اللعبة */ secs: [0, 300, 210, 150], how: ['ادخلي القصر وحرّري آدم: كل باب عليه سؤال، وكل غرفة فيها مفتاح برقم سري.', 'اجمعي الأرقام بالترتيب لتفتحي قفل القبو.', 'إذا أخطأتِ يهجم وحش وتخسرين قلبًا.', 'تعليمات الأزرار كاملة موجودة داخل اللعبة من زر «تعليمات اللعب».'] },
    'poison': { unity: 1, modes: 1, secs: [0, 300, 210, 150], how: ['تعلّمي أعضاء الجهاز الهضمي في رحلة جسم الدكتور كريم.', 'أجيبي بالإشارة إلى العضو الذي فيه الحل.', 'افتحي الأدلة الخمسة، ثم اكشفي المتهم.', 'داخل اللعبة اختاري «العادي» في المستويين الأول والثاني، و«الصعب» في الثالث والرابع.'] },
    'khalili': { unity: 1, modes: 1, cup: 'كأس حارس الإبداع', genie: 1, late: 6000, secs: [0, 420, 300, 200], how: ['شاهدي فيديو كل طابق أولًا، ففيه المعلومات التي ستُسألين عنها.', 'ادخلي الغرف، وافحصي الأشياء، وحلّي تحدّي كل غرفة.', 'الخطأ يسرق دقيقة من وقتك، والشمعة تُنقص ثلاث نقاط.', 'في القبو محاكمة أخيرة: اكشفي من هو الناسخ.'] }
  };
  var C = GAMES[PAGE]; if (!C) return;

  var LV = [
    { n: 'الأول', t: 'مبتدئة', ic: '🌱', every: 0, qt: 0, ch: 3, d: 'أسئلة اللعبة الأساسية، بدون بوابات تحدٍّ.' },
    { n: 'الثاني', t: 'متمكّنة', ic: '🌿', every: 4, qt: 0, ch: 3, d: 'بعد كل ٤ إجابات صحيحة تظهر بوابة تحدٍّ، بلا وقت، ولكِ ٣ فرص.' },
    { n: 'الثالث', t: 'متقدّمة', ic: '🔥', every: 3, qt: 60, ch: 3, d: 'بوابة أصعب بعد كل ٣ إجابات، ولكل بوابة ٦٠ ثانية، ولكِ ٣ فرص.' },
    { n: 'الرابع', t: 'عبقرية', ic: '💎', every: 2, qt: 45, ch: 2, d: 'أصعب الأسئلة بعد كل إجابتين، ٤٥ ثانية، فرصتان فقط، ولا تُفتح البوابة إلا بإجابة صحيحة.' }
  ];
  if (C.unity) { ['', 'كل ٥ دقائق تظهر بوابة تحدٍّ، بلا وقت، ولكِ ٣ فرص.', 'بوابة أصعب كل ٣ دقائق ونصف، ولكل بوابة ٦٠ ثانية، ولكِ ٣ فرص.', 'أصعب الأسئلة كل دقيقتين ونصف، ٤٥ ثانية، فرصتان فقط، ولا تُفتح البوابة إلا بإجابة صحيحة.'].forEach(function (d, i) { if (i) LV[i].d = d; });
    if (PAGE === 'khalili') { LV[1].d = 'كل ٧ دقائق' + LV[1].d.slice('كل ٥ دقائق'.length); LV[2].d = 'بوابة أصعب كل ٥ دقائق، ولكل بوابة ٦٠ ثانية، ولكِ ٣ فرص.'; LV[3].d = LV[3].d.replace('دقيقتين ونصف', '٣ دقائق تقريبًا'); } }
  if (C.pages) { LV[1].d = 'تظهر بوابة تحدٍّ كل ٦ مشاهد من القصة، بلا وقت، ولكِ ٣ فرص.'; LV[2].d = 'بوابة أصعب كل ٤ مشاهد، ولكل بوابة ٦٠ ثانية، ولكِ ٣ فرص.'; LV[3].d = 'أصعب الأسئلة كل ٣ مشاهد، ٤٥ ثانية، فرصتان فقط، ولا تُفتح البوابة إلا بإجابة صحيحة.'; }
  var MODES = [['solo', '🧍‍♀️', 'فردي', 'تلعبين وحدك'], ['duel', '⚔️', 'تحدّي', 'لاعبتان بالدور على الجهاز نفسه'], ['teams', '👥', 'فرق', 'فريقان بالدور، والأعلى نقاطًا يفوز'], ['class', '🏫', 'الصف كله', 'شاشة واحدة، والصف فريق واحد'], ['exam', '📝', 'امتحان', 'بلا إظهار النقاط، والنتيجة عند المعلّمة']];
  if (C.unity) { MODES[1][3] = 'لاعبتان، والدور يتبدّل كل ٣ دقائق ببوابة تحدٍّ'; MODES[2][3] = 'فريقان، والدور يتبدّل كل ٣ دقائق ببوابة تحدٍّ'; }

  var S = { on: false, lv: 0, mode: 'solo', pl: [], turn: 0, ok: 0, no: 0, hearts: 3, ch: 3, left: 1800, gate: false, done: false, since: 0, gOk: 0, gAll: 0 };
  function AR(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  /* لعب مع بنات تانيات: إما غرفة GMLive، أو غرفة اللعبة نفسها (C.room). وقتها لا بوابات ولا قلوب، عشان ما توقف وحدة أو تطلع من الغرفة والباقي بيلعبوا */
  function live() {
    try { if (window.GMLive && GMLive.active && GMLive.active()) return true; } catch (e) {}
    if (C.room) try { return !!(0, eval)(C.room); } catch (e) {}
    return false;
  }
  /* مجموعة على جهاز واحد (C.party): البوابات بتطلع عادي، بس غلط وحدة ما بينهي اللعبة على الكل */
  function party() { if (C.party) try { return !!(0, eval)(C.party); } catch (e) {} return live(); }
  function hold(on) { try { if (window.GMControls && GMControls.hold) GMControls.hold(on); } catch (e) {} }

  /* ============ الشكل ============ */
  var CSS = '#gpRoot{position:fixed;inset:0;z-index:2147483550;display:none;overflow-y:auto;-webkit-overflow-scrolling:touch;direction:rtl;color:#fff;background:radial-gradient(circle at 50% 0,#4b2a8f,#150b33 65%);font-family:"Baloo Bhaijaan 2",Cairo,Tajawal,Tahoma,sans-serif;text-align:center}' +
    '#gpRoot *{box-sizing:border-box}#gpRoot.on{display:block}#gpRoot .in{max-width:620px;margin:0 auto;padding:22px 16px 90px}' +
    '#gpRoot h2{color:#ffd76a;font-size:26px;margin:6px 0 10px;line-height:1.4}#gpRoot h3{font-size:19px;margin:18px 0 8px;color:#e9dcff}#gpRoot p{font-size:18px;line-height:1.8;margin:6px 0}' +
    '#gpRoot button{font-family:inherit;cursor:pointer;touch-action:manipulation}' +
    '#gpRoot .lv,#gpRoot .md{display:flex;gap:12px;align-items:center;width:100%;text-align:right;color:#fff;background:rgba(255,255,255,.08);border:2px solid rgba(255,255,255,.2);border-radius:16px;padding:11px 14px;margin:8px 0;font-size:15.5px;line-height:1.6}' +
    '#gpRoot .lv i,#gpRoot .md i{font-style:normal;font-size:30px;line-height:1}#gpRoot .lv b,#gpRoot .md b{display:block;font-size:18.5px;color:#ffd76a}' +
    '#gpRoot .sel{border-color:#ffd76a;background:rgba(255,215,106,.2)}' +
    '#gpRoot .go{display:inline-block;margin:14px 5px 0;padding:14px 32px;border:0;border-radius:40px;font-size:20px;font-weight:800;color:#3a1660;background:linear-gradient(180deg,#ffe38a,#f5b800)}' +
    '#gpRoot .alt{background:rgba(255,255,255,.14);color:#fff;font-size:17px;padding:12px 22px}' +
    '#gpRoot ol{text-align:right;font-size:18px;line-height:1.9;padding-inline-start:26px;margin:8px 0;background:rgba(255,255,255,.07);border-radius:16px;padding-top:12px;padding-bottom:12px;padding-inline-end:14px}' +
    '#gpRoot input{width:100%;margin:6px 0;padding:12px;border-radius:12px;border:2px solid #ffffff44;background:#ffffff18;color:#fff;font:600 17px inherit;text-align:center}' +
    '#gpRoot .q{background:rgba(255,255,255,.08);border:2px solid rgba(255,215,106,.4);border-radius:18px;padding:16px;font-size:20px;font-weight:700;line-height:1.8;margin:12px 0}' +
    '#gpRoot .op{display:block;width:100%;margin:9px 0;padding:13px 15px;border-radius:14px;border:2px solid rgba(255,255,255,.25);background:rgba(20,8,45,.55);color:#fff;font-size:18px;line-height:1.6;text-align:right}' +
    '#gpRoot .op.gY{border-color:#4ade80;background:rgba(74,222,128,.28)}#gpRoot .op.gX{border-color:#f87171;background:rgba(248,113,113,.28)}' +
    '#gpRoot img.pic{width:min(420px,88vw);border-radius:18px;border:3px solid #ffd76a;margin:10px auto;display:block}' +
    '#gpRoot .lamps{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}#gpRoot .lamps button{min-height:120px;border-radius:16px;border:2px solid #ffd76a;background:#2c1a5c;color:#fff;font-size:15px;line-height:1.5;padding:8px}#gpRoot .lamps i{font-style:normal;font-size:42px;display:block}' +
    '#gpBar{position:fixed;bottom:calc(6px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:2147481000;display:none;gap:9px;align-items:center;pointer-events:none;white-space:nowrap;direction:rtl;background:rgba(14,10,36,.86);border:1px solid rgba(255,215,106,.5);color:#fff;border-radius:20px;padding:3px 13px;font:700 14px/1.6 Cairo,Tajawal,Tahoma,sans-serif}' +
    '#gpBar.on{display:flex}#gpBar .low{color:#ff8a8a}#gpBar .tn{color:#ffd76a}' +
    '#gpMus{all:unset;box-sizing:border-box;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:rgba(20,24,48,.78);color:#fff;font-size:19px;border:1.5px solid rgba(255,255,255,.55);opacity:.85}' +
    '.gpHide,html.gpOpen #gmCtl,html.gpOpen #pvkBar,html.gpOpen #pvkClock{display:none!important}' + (C.unity ? /* رسالة النقاط صغيرة وعلى الحرف، عشان ما تغطّي أزرار اللعبة */ 'html body #gmpToast{bottom:2px;font-size:12px;padding:3px 12px}html body #gmCtl{top:8px;left:58px;transform:none;flex-direction:row}' + (PAGE === 'palace' ? /* عمود شمال تحت لوحة الوقت، وفوق دائرة المشي: ما بيغطّي الوقت ولا الأخطاء */ '#gpBar{bottom:auto;top:calc(14vh + 146px);left:max(4px,env(safe-area-inset-left));transform:none;flex-direction:column;gap:0;padding:3px 5px;border-radius:11px;font-size:11px;line-height:1.5}html body #pwHome{top:14vh;left:max(8px,env(safe-area-inset-left))}html body #gmCtl{top:calc(14vh + 48px);left:max(8px,env(safe-area-inset-left))}html body #gmhBtn{top:calc(14vh + 98px);bottom:auto;left:max(8px,env(safe-area-inset-left));width:42px;height:42px}' : (PAGE === 'poison' ? /* الأزرار بعمود لحالها على الشمال، والصورة بتبدأ بعده (poison/index.html) */ 'html body #pwHome{top:8px;left:max(6px,env(safe-area-inset-left))}html body #gmCtl{top:58px;left:max(6px,env(safe-area-inset-left))}html body #gmhBtn{top:108px;bottom:auto;left:max(6px,env(safe-area-inset-left));width:42px;height:42px}' : '') + '#gpBar{bottom:auto;top:10px;transition:opacity .4s}#gpBar.dim{opacity:0}') : '');
  var root, bar;
  function build() {
    if (root) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'gpRoot'; document.body.appendChild(root);
    bar = document.createElement('div'); bar.id = 'gpBar'; document.body.appendChild(bar);
    ['click', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown', 'keyup', 'keypress', 'wheel'].forEach(function (ev) { root.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  }
  function show(h) { build(); root.innerHTML = '<div class="in">' + h + '</div>'; root.classList.add('on'); document.documentElement.classList.add('gpOpen'); root.scrollTop = 0; hold(true); hushTick(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} }
  function hide() { root.classList.remove('on'); document.documentElement.classList.remove('gpOpen'); root.innerHTML = ''; hold(false); hushed.forEach(function (m) { try { var p = m.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }); hushed = []; }
  function $(s) { return root.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }

  /* وقت ما شاشاتنا مفتوحة: فيديو/صوت اللعبة بيوقف وبيكمّل بعدها */
  var hushed = [];
  function hushTick() {
    if (!root || !root.classList.contains('on')) return;
    Array.prototype.forEach.call(document.querySelectorAll('video,audio'), function (m) { if (m !== mus && !m.paused && !m.muted) { try { m.pause(); if (hushed.indexOf(m) < 0) hushed.push(m); } catch (e) {} } });
  }

  /* ============ شاشة البداية: المستوى + النمط + التعليمات ============ */
  function setup() {
    var h = '<h2>🎚️ اختاري مستوى الصعوبة</h2>';
    LV.forEach(function (L, i) { h += '<button class="lv' + (i === S.lv ? ' sel' : '') + '" data-i="' + i + '"><i>' + L.ic + '</i><span><b>المستوى ' + L.n + ' – ' + L.t + '</b>' + L.d + '</span></button>'; });
    if (C.modes) { h += '<h3>🎮 طريقة اللعب</h3>'; MODES.forEach(function (m) { h += '<button class="md' + (m[0] === S.mode ? ' sel' : '') + '" data-m="' + m[0] + '"><i>' + m[1] + '</i><span><b>' + m[2] + '</b>' + m[3] + '</span></button>'; }); h += '<div id="gpNames"></div>'; }
    h += '<button class="go" id="gpGo">ابدئي ←</button><button class="go alt" id="gpHow">📖 كيف نلعب؟</button>';
    show(h);
    all('.lv').forEach(function (b) { b.onclick = function () { S.lv = +b.getAttribute('data-i'); all('.lv').forEach(function (x) { x.classList.toggle('sel', x === b); }); }; });
    function names() { var box = $('#gpNames'); if (!box) return; var t = S.mode === 'teams'; box.innerHTML = (S.mode === 'duel' || t) ? '<input id="gpA" maxlength="18" placeholder="' + (t ? 'اسم الفريق الأول' : 'اسم اللاعبة الأولى') + '"><input id="gpB" maxlength="18" placeholder="' + (t ? 'اسم الفريق الثاني' : 'اسم اللاعبة الثانية') + '">' : ''; }
    all('.md').forEach(function (b) { b.onclick = function () { S.mode = b.getAttribute('data-m'); all('.md').forEach(function (x) { x.classList.toggle('sel', x === b); }); names(); }; });
    names();
    $('#gpHow').onclick = function () { how(setup); };
    $('#gpGo').onclick = function () {
      if (S.mode === 'duel' || S.mode === 'teams') { var t = S.mode === 'teams'; S.pl = [{ n: $('#gpA').value.trim() || (t ? 'الفريق الأول' : 'اللاعبة الأولى'), p: 0 }, { n: $('#gpB').value.trim() || (t ? 'الفريق الثاني' : 'اللاعبة الثانية'), p: 0 }]; }
      try { if (!sessionStorage.getItem('gp_how_' + PAGE)) { sessionStorage.setItem('gp_how_' + PAGE, '1'); return how(begin); } } catch (e) {}
      begin();
    };
  }
  function how(next) {
    var L = LV[S.lv];
    show('<h2>📖 كيف نلعب؟</h2><ol>' + C.how.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
      '<h3>' + L.ic + ' المستوى ' + L.n + ' – ' + L.t + '</h3><p>' + L.d + '</p>' + (C.soft ? '<p>⏱ حاولي أن تنتهي خلال ٣٠ دقيقة، وإن انتهى الوقت فأكملي اللعب.</p>' : C.timer ? '<p>⏱ الوقت الكلي ٣٠ دقيقة.</p>' : '') +
      '<button class="go" id="gpOk">' + (next === begin ? 'فهمت، يلّا نبدأ ←' : '↩ رجوع') + '</button>');
    $('#gpOk').onclick = next;
  }
  function begin() {
    S.on = true; S.ch = LV[S.lv].ch; S.hearts = 3; S.since = 0;
    keep(true); hide(); musicOn(); applyOwn(); paint();
    if (again) { again = false; return; }
    if (C.story && !live()) story();
  }
  /* بعض الألعاب بتعيد تحميل الصفحة لما الطالبة تختار اللغة: منكمّل بنفس المستوى بدون ما نسألها مرة ثانية */
  var again = false;
  function keep(on) { try { if (on) sessionStorage.setItem('gp_st_' + PAGE, JSON.stringify({ lv: S.lv, mode: S.mode, pl: S.pl, t: Date.now() })); else sessionStorage.removeItem('gp_st_' + PAGE); } catch (e) {} }
  function kept() { try { var k = JSON.parse(sessionStorage.getItem('gp_st_' + PAGE) || 'null'); return k && Date.now() - k.t < 90000 ? k : null; } catch (e) { return null; } }
  /* فيديو القصة (للألعاب اللي ما كان إلها فيديو مقدمة) */
  function story() {
    function go() { if (!window.GMStory) return; S.gate = true; GMStory.play({ v: BASE + C.story.v, h: BASE + C.story.h, home: BASE + 'index.html', onEnd: function (ok) { S.gate = false; /* انعرضت القصة بالفيديو: ما نعيد نفس المشاهد */ if (ok && C.story.after) try { (0, eval)(C.story.after); } catch (e) {} } }); }
    if (window.GMStory) return go();
    var s = document.createElement('script'); s.src = BASE + 'gm-story.js'; s.onload = go; document.head.appendChild(s);
  }

  /* ============ ربط المستوى بأزرار الصعوبة الأصلية ============ */
  var clicked = null;
  function applyOwn() {
    if (!C.own || !S.on) return;
    var want = C.own[S.lv + 1];
    Array.prototype.forEach.call(document.querySelectorAll(C.own[0]), function (el) {
      if (el.closest('#gpRoot,#gmRep')) return;
      var ok = el.matches(want); el.classList.toggle('gpHide', !ok);
      if (ok && C.click && clicked !== el) { clicked = el; el.click(); }
    });
  }

  /* ============ شريط الحالة ============ */
  function paint() {
    if (!bar) return;
    var h = '<span>' + LV[S.lv].ic + ' ' + LV[S.lv].t + '</span>';
    if (C.timer && C.soft && S.left <= 0) h += '<span>⏱ +٣٠ د</span>';
    else if (C.timer) h += '<span class="' + (S.left < 121 ? 'low' : '') + '">⏱ ' + AR(Math.floor(S.left / 60)) + ':' + AR(('0' + S.left % 60).slice(-2)) + '</span>';
    /* ساعة اللعبة نفسها بتنقل لهالشريط، لأنها كانت تغطّي العنوان والأزرار فوق */
    var pc = !C.timer && !C.unity && document.getElementById('pvkClock');
    if (pc && /\d/.test(pc.textContent)) { h += '<span class="' + (pc.classList.contains('pvk-low') ? 'low' : '') + '">⏱ ' + AR(pc.textContent.replace(/[^\d:]/g, '')) + '</span>'; }
    if (C.err && !party()) h += '<span>' + '❤️'.repeat(Math.max(0, S.hearts)) + '🖤'.repeat(3 - Math.max(0, S.hearts)) + '</span>';
    if (S.lv && !party()) h += '<span>🔑 ' + AR(S.ch) + '</span>';
    if (S.pl.length) h += '<span class="tn">دور ' + esc(S.pl[S.turn].n) + '</span><span>' + AR(S.pl[0].p) + ' : ' + AR(S.pl[1].p) + '</span>';
    if (bar.__h !== h) { bar.__h = h; bar.innerHTML = h; bar.__t = Date.now(); }
    /* يونيتي: الشريط بيبيّن ٦ ثواني بس لما يتغيّر إشي، عشان ما يغطّي عنوان اللعبة */
    if (C.unity && !C.timer) bar.classList.toggle('dim', Date.now() - (bar.__t || 0) > 6000);
    if (pc) pc.style.visibility = S.on && !S.done && !root.classList.contains('on') ? 'hidden' : '';
    /* فيديو مالي الشاشة: منخبّي الشريط عشان ما يغطّي زر التخطّي */
    var film = !C.unity && Array.prototype.some.call(document.querySelectorAll('video'), function (v) { if (v.id === 'gmsBg') return false; var r = v.getBoundingClientRect(); return r.height > innerHeight * .6 && r.width > innerWidth * .6 && v.controls === false && !v.loop && !v.ended && getComputedStyle(v).visibility !== 'hidden'; });
    bar.classList.toggle('on', S.on && !S.done && !film && !root.classList.contains('on'));
    if (C.timer && !C.unity) document.body.style.paddingBottom = S.on && !S.done ? '52px' : '';
  }

  /* ============ التقاط الصح والغلط ============ */
  var OK = /(^|[\s_-])(correct|right|success|ok|good|gd)($|[\s_-])/i, NO = /(^|[\s_-])(wrong|incorrect|no|ng|bad)($|[\s_-])/i;
  var lastClick = 0, lastEv = 0, pend = 0;
  function ev(v) {
    var t = Date.now();
    if (!S.on || S.done || S.gate || root.classList.contains('on')) return;
    if (t - lastEv < 700) { if (v < 0 && pend) { clearTimeout(pend); pend = 0; } else return; }
    lastEv = t; keep(false);
    if (v > 0) { pend = nST(function () { pend = 0; right(); }, 120); } else wrong();
  }
  function right() {
    S.ok++; S.since++;
    if (S.pl.length) { S.pl[S.turn].p += 10; if (!C.unity) S.turn = 1 - S.turn; }
    paint();
    var L = LV[S.lv];
    if (L.every && !C.unity && S.since >= L.every && !live()) { S.since = 0; S.gate = true; nST(gate, 1500); }
  }
  function wrong() {
    S.no++;
    if (S.pl.length && !C.unity) S.turn = 1 - S.turn;
    if (C.err && !party()) { S.hearts--; if (S.hearts <= 0) nST(function () { over('💔 انتهت الفرص الثلاث', 'راجعي الشرح، ثم ابدئي من جديد. كل محاولة تقرّبك أكثر.'); }, 1200); }
    paint();
  }
  function watch() {
    ['pointerup', 'click', 'touchend'].forEach(function (e) { document.addEventListener(e, function (x) { if (!(x.target.closest && x.target.closest('#gpRoot,#gmCtl,#hwRoot'))) lastClick = Date.now(); }, true); });
    /* قصر المغذيات مع مجموعة أونلاين: بدون بوابات، عشان ما توقف وحدة والباقي بيلعبوا */
    document.addEventListener('click', function (x) { if (x.target.closest && x.target.closest('#pn-group')) S.grp = true; if (x.target.closest && x.target.closest('#pn-solo')) S.grp = false; }, true);
    if (C.noauto || C.unity) return;
    new MutationObserver(function (list) {
      if (!S.on || Date.now() - lastClick > 900) return;
      var g = 0, b = 0;
      list.forEach(function (r) {
        var el = r.target, c = el.getAttribute('class') || '', w = r.oldValue || '';
        if (c === w || (el.closest && el.closest('#gpRoot,#gmRep,#gmRepName,#gmCtl,#hwRoot,#gmHub,.pvc-panel,[id^=gmHelp],[id^=gmp]'))) return;
        if (NO.test(c) && !NO.test(w)) b++; else if (OK.test(c) && !OK.test(w)) g++;
      });
      if (b) ev(-1); else if (g) ev(1);
    }).observe(document.body, { attributes: true, attributeFilter: ['class'], attributeOldValue: true, subtree: true });
  }
  function hook(name, f) { var o = window[name]; if (typeof o !== 'function') return; window[name] = function (a) { try { var v = f(a); if (v) ev(v); } catch (e) {} return o.apply(this, arguments); }; }
  function wrapObj(obj, name, v) { var O; try { O = (0, eval)(obj); } catch (e) { return; } if (!O || typeof O[name] !== 'function') return; var o = O[name]; O[name] = function () { ev(v); return o.apply(this, arguments); }; }

  /* ============ بوابة التحدّي ============ */
  var used = {};
  function bank() { try { return window.GMHardWS && GMHardWS.sets ? GMHardWS.sets() : null; } catch (e) { return null; } }
  function nextQ() {
    var B = bank(); if (!B) return null;
    var key = S.lv >= 3 ? 's4' : S.lv === 2 ? (!(B.s2 && B.s2.length) && S.gAll % 2 ? 's4' : 's3') : (B.s2 && B.s2.length ? 's2' : 's3');
    var u = used[key] = used[key] || []; var L = B[key] || []; if (!L.length) return null;
    var free = L.map(function (_, i) { return i; }).filter(function (i) { return u.indexOf(i) < 0; });
    if (!free.length) { used[key] = u = []; free = L.map(function (_, i) { return i; }); }
    var i = shuf(free)[0]; u.push(i); return { q: L[i], ltr: B.ltr };
  }
  function busy() { /* ما نقاطع كأس أو أوراق عمل أو تقرير أو فيديو */
    if (document.hidden || document.documentElement.classList.contains('gm-paused')) return true;
    var ids = ['hwRoot', 'gmRep', 'gmHub', 'gmRepName', 'pwEnd', 'pwRoot'];
    for (var i = 0; i < ids.length; i++) { var e = document.getElementById(ids[i]); if (e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 50) return true; }
    return Array.prototype.some.call(document.querySelectorAll('video'), function (v) { return !v.paused && !v.muted && v.getBoundingClientRect().height > 80; }) || document.body.classList.contains('vid');
  }
  function gate(turn) {
    if (S.done) { S.gate = false; return; }
    if (busy()) { nST(function () { gate(turn); }, 1500); return; }
    var x = nextQ(); if (!x) { S.gate = false; return; }
    S.gate = true;
    var q = x.q, L = LV[S.lv], d = x.ltr ? ' dir="ltr" style="text-align:left"' : '', left = L.qt, iv = 0;
    var who = S.pl.length ? '<p>الدور على: <b style="color:#ffd76a">' + esc(S.pl[S.turn].n) + '</b></p>' : '';
    show('<h2>' + L.ic + ' بوابة التحدّي</h2>' + who + '<p>' + (S.lv && !party() ? 'الفرص الباقية: ' + AR(S.ch) : '') + (left ? ' · ⏱ <b id="gpT">' + AR(left) + '</b> ثانية' : '') + '</p><div class="q"' + d + '>' + esc(q[0]) + '</div>' +
      shuf(q.slice(1, 5)).map(function (o) { return '<button class="op"' + d + '>' + esc(o) + '</button>'; }).join('') + '<div id="gpF"></div>');
    function end(ok, btn) {
      clearInterval(iv); S.gAll++;
      all('.op').forEach(function (b) { b.disabled = true; if (b.textContent === q[1]) b.classList.add('gY'); }); if (!ok && btn) btn.classList.add('gX');
      try { GMReport[ok ? 'correct' : 'wrong'](); } catch (e) {}
      if (ok) { S.gOk++; if (S.pl.length) S.pl[S.turn].p += 20; } else if (S.lv && !party()) S.ch--;
      if (S.pl.length) S.turn = 1 - S.turn;
      var dead = S.lv && S.ch <= 0;
      $('#gpF').innerHTML = '<p>' + (ok ? '✅ أحسنتِ! فُتحت البوابة.' : btn ? '❌ ليست صحيحة.' : '⏰ انتهى الوقت.') + '</p>' + (q[5] ? '<p' + d + '>💡 ' + esc(q[5]) + '</p>' : '') + '<button class="go" id="gpN">' + (dead ? 'متابعة' : !ok && S.lv === 3 ? 'سؤال آخر لفتح البوابة ←' : 'أكملي اللعب ←') + '</button>';
      $('#gpN').scrollIntoView({ block: 'end' });
      $('#gpN').onclick = function () {
        if (dead) return over('🔑 انتهت فرص البوابات', 'راجعي الشرح وابدئي من جديد، أو اختاري مستوى أسهل ثم ارجعي لهذا المستوى.');
        if (!ok && S.lv === 3) return gate(turn);
        S.gate = false; S.t = 0; lastEv = Date.now(); hide(); paint();
      };
    }
    all('.op').forEach(function (b) { b.onclick = function () { end(b.textContent === q[1], b); }; });
    if (left) iv = nSI(function () { if (!document.getElementById('gpT')) return clearInterval(iv); left--; $('#gpT').textContent = AR(left); if (left <= 0) end(false, null); }, 1000);
  }
  function over(t, p) {
    keep(false);
    S.gate = true;
    show('<h2>' + t + '</h2><p>' + p + '</p><button class="go" id="gpR">🔄 ابدئي من جديد</button><button class="go alt" id="gpH">🏠 الرئيسية</button>');
    $('#gpR').onclick = function () { location.reload(); };
    $('#gpH').onclick = function () { location.href = BASE + 'index.html'; };
  }

  /* ============ الكأس والمارد ============ */
  var PR = [['🏅', 'وسام البطلة', 'وسام ذهبي لأنك أنهيتِ التحدّي كاملًا.'], ['📜', 'شهادة تميّز', 'اطلبيها من معلّمتك وقولي لها اسم اللعبة.'], ['👑', 'تاج المعرفة', 'تاج لمن أتقنت الدرس من أوله إلى آخره.']];
  function rank() {
    if (!S.pl.length) return S.mode === 'exam' ? '<p>📝 وصلت إجاباتك إلى المعلّمة.</p>' : S.mode === 'class' ? '<p>🏫 أحسنتم جميعًا! هذا كأس الصف كله.</p>' : '';
    var a = S.pl.slice().sort(function (x, y) { return y.p - x.p; });
    return '<p>' + (a[0].p === a[1].p ? '🤝 تعادل!' : '🏆 الفوز لـ <b style="color:#ffd76a">' + esc(a[0].n) + '</b>') + '<br>' + a.map(function (x) { return esc(x.n) + ': ' + AR(x.p); }).join(' · ') + '</p>';
  }
  function finale() {
    if (S.done || !S.on) return;
    if (!C.unity && !C.pages && S.ok + S.no < 5) return; /* فتحت شاشة الجوائز من القائمة بدون ما تلعب */
    S.done = true; paint();
    if (!C.cup && !C.genie && !S.pl.length && S.mode === 'solo') return;
    (function wait(n) { if (n < 40 && busy()) return nST(function () { wait(n + 1); }, 1500); C.cup || S.pl.length || S.mode !== 'solo' ? cup() : genie(); })(0);
  }
  function cup() {
    show('<h2>🏆 ' + (C.cup || 'كأس البطولة') + '</h2><img class="pic" src="' + BASE + 'gm-cup.jpg" alt="كأس">' + rank() + '<p>' + LV[S.lv].ic + ' أنهيتِ المستوى ' + LV[S.lv].n + (S.gAll ? '، وفتحتِ ' + AR(S.gOk) + ' من ' + AR(S.gAll) + ' من بوابات التحدّي' : '') + '.</p><p>⭐ ٣٠ نقطة في مسابقة النقاط لإنهاء اللعبة</p>' +
      '<button class="go" id="gpC">' + (C.genie ? '🧞 المارد ينتظرك ←' : 'متابعة ←') + '</button>');
    $('#gpC').onclick = function () { C.genie ? genie() : close(); };
  }
  function genie() {
    var p = shuf(PR);
    show('<h2>🧞 شبيك لبيك!</h2><img class="pic" style="width:min(300px,70vw)" src="' + BASE + 'gm-genie.jpg" alt="المارد"><p>اختاري مصباحًا واحدًا لتكشفي جائزتك.</p><div class="lamps">' + p.map(function (_, i) { return '<button data-i="' + i + '"><i>🪔</i>المصباح ' + AR(i + 1) + '</button>'; }).join('') + '</div><div id="gpF"></div>');
    all('.lamps button').forEach(function (b) { b.onclick = function () { all('.lamps button').forEach(function (x) { x.disabled = true; if (x !== b) x.style.opacity = .4; }); var g = p[+b.getAttribute('data-i')]; b.innerHTML = '<i>' + g[0] + '</i><b>' + g[1] + '</b>'; $('#gpF').innerHTML = '<p>' + g[2] + '</p><button class="go" id="gpC">متابعة ←</button>'; $('#gpC').onclick = close; }; });
  }
  function close() {
    hide(); if (S.after) { var f = S.after; S.after = null; f(); }
    if (PAGE === 'khalili') try { if (window.GMHardWS) GMHardWS.open(); else GMReport.finish(); } catch (e) {}
  }

  /* ============ الموسيقى ============ */
  var mus = null, musWant = true;
  function musicOn() {
    if (!C.music || mus) return;
    mus = document.createElement('audio'); mus.src = BASE + C.music; mus.loop = true; mus.volume = .22; mus.id = 'gpMusic'; document.body.appendChild(mus);
    try { musWant = localStorage.getItem('gp_music') !== '0'; } catch (e) {}
    var b = document.createElement('button'); b.id = 'gpMus'; b.type = 'button'; b.title = 'الموسيقى'; b.setAttribute('aria-label', 'الموسيقى');
    b.textContent = musWant ? '🎵' : '🔇';
    b.onclick = function (e) { e.stopPropagation(); musWant = !musWant; b.textContent = musWant ? '🎵' : '🔇'; try { localStorage.setItem('gp_music', musWant ? '1' : '0'); } catch (x) {} musTick(); };
    (document.getElementById('gmCtl') || document.body).appendChild(b);
    document.addEventListener('pointerup', musTick);
    musTick();
  }
  function musTick() {
    if (!mus) return;
    var vid = Array.prototype.some.call(document.querySelectorAll('video'), function (v) { return !v.paused && !v.muted; });
    var play = musWant && !vid && !document.hidden && !document.documentElement.classList.contains('gm-paused');
    if (play && mus.paused) { var p = mus.play(); if (p && p.catch) p.catch(function () {}); } else if (!play && !mus.paused) mus.pause();
  }

  /* ============ النبض ============ */
  function tick() {
    hushTick(); musTick();
    if (!S.on) return;
    applyOwn();
    if (C.errReset && C.err) { var r = document.querySelector(C.errReset); if (r && r.getBoundingClientRect().height > 50) S.hearts = 3; }
    if (S.done || document.hidden || root.classList.contains('on') || document.documentElement.classList.contains('gm-paused')) return paint();
    if (document.getElementById('gmStory')) return; /* وقت الفيديو ما بينحسب من وقت اللعب */
    if (C.timer && S.left > 0 && (!C.unity || playing())) { S.left--; if (!S.left && C.soft) paint(); else if (!S.left) { over('⏰ انتهى الوقت', 'انتهت الدقائق الثلاثون المخصّصة للعبة.'); } }
    if (C.unity && !S.gate && !S.grp && !busy() && playing()) {
      S.t = (S.t || 0) + 1; var lim = S.pl.length ? Math.min(180, C.secs[S.lv] || 180) : C.secs[S.lv];
      if (lim && S.t >= lim) { S.t = 0; gate(true); }
    }
    if (C.pages) { var a = document.querySelector('.sc.on,.sc.act,.sc.active,.sc.show'); if (a && a.id !== S.pg) { if (S.pg) { S.pgs = (S.pgs || 0) + 1; var ev2 = [0, 6, 4, 3][S.lv]; if (S.pl.length) { S.turn = 1 - S.turn; } if (ev2 && S.pgs % ev2 === 0 && !S.gate) { S.gate = true; nST(gate, 600); } else if (S.pl.length && S.pgs % 5 === 0 && !S.gate) { S.gate = true; nST(gate, 600); } } S.pg = a.id; if (a.id === 's27') nST(finale, 6000); } }
    paint();
  }
  function playing() { return PAGE === 'khalili' ? document.body.classList.contains('playing') : !document.querySelector('#gm-cover:not(.hide)') && !document.getElementById('palace-load') && !shown('pn') && !!document.querySelector('canvas'); }
  function shown(id) { var e = document.getElementById(id); return !!e && e.getBoundingClientRect().height > 50; }

  window.GMPlus = { state: S, cfg: C, ev: ev, gate: gate, setup: setup, finale: finale, begin: begin, /* قصة ثانية بنفس اللعبة: ترجع البوابات والوقت والقلوب */ again: function () { if (!S.on) return; S.done = false; S.gate = false; S.ok = S.no = S.since = 0; S.hearts = 3; S.ch = LV[S.lv].ch; S.left = 1800; paint(); }, setLevel: function (i) { S.lv = i; } };

  function init() {
    build(); watch(); nSI(tick, 1000);
    if (C.init) try { new Function('hook', 'wrapObj', C.init)(hook, wrapObj); } catch (e) { console.warn('GMPlus', e); }
    (function hk(n) {
      var R = window.GMReport; if (!R) { if (n < 60) nST(function () { hk(n + 1); }, 300); return; }
      var o = R.trophy; R.trophy = function () { var r = o.apply(this, arguments); nST(finale, C.late || 2500); return r; };
    })(0);
    if (PAGE === 'poison') { var pw = window.poisonWon; if (pw) window.poisonWon = function () { var a = arguments, me = this; if (S.on && !S.done && (S.pl.length || S.mode !== 'solo')) { S.done = true; S.after = function () { pw.apply(me, a); }; cup(); } else { S.done = true; paint(); pw.apply(me, a); } }; }
    if (C.only) { musicOn(); return; }
    var m = location.search.match(/[?&]gmplus=([1-4])/);
    var iv = nSI(function () {
      if (window.GM_WS_ONLY || /[?&](gmws=1|pstest=1|hwtest=1)/.test(location.search)) return clearInterval(iv);
      if (!window.GMReport || !GMReport.started()) return;
      clearInterval(iv);
      if (GMReport.wsOnly && GMReport.wsOnly()) return;
      var k = kept();
      if (m) { S.lv = +m[1] - 1; begin(); } else if (k) { S.lv = k.lv; S.mode = k.mode; S.pl = k.pl || []; again = true; begin(); } else setup();
    }, 250);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
