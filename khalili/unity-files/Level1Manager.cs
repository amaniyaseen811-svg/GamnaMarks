// Level1Manager.cs — يشغّل تحدّيات المستوى الأول «وصيّة الخليلي» داخل الكوخ المسكون
// يشتغل لحاله لما تضغطي Play بمشهد HauntedCabin (ما بدّه تركيب بالمشهد).
// المحتوى كله بملف Level1Data.cs
using System;
using System.Collections;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using UnityEngine.EventSystems;
using UnityEngine.SceneManagement;
using static Level1Data;
#if ENABLE_INPUT_SYSTEM
using UnityEngine.InputSystem;
#endif

public class Level1Manager : MonoBehaviour
{
    // ---------------- تشغيل تلقائي ----------------
    // كلّ ضغطة Play تبدأ اللعبة من أوّلها، و«أعيدي المحاولة» تعيد نفس المستوى
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.SubsystemRegistration)]
    static void ResetStatics()
    {
        StartLevel = 1; savedName = ""; TotalScore = 0; OnEvent = null;
        SceneManager.sceneLoaded -= OnSceneLoaded;
        SceneManager.sceneLoaded += OnSceneLoaded;
    }
    static void OnSceneLoaded(Scene s, LoadSceneMode m) { if (m == LoadSceneMode.Single) Boot(); }

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Boot()
    {
        if (SceneManager.GetActiveScene().name != "HauntedCabin") return;
        if (FindAnyObjectByType<Level1Manager>()) return;
#if UNITY_EDITOR
        int rec = UnityEditor.SessionState.GetInt("L1Record", 0);
        Auto = rec != 0; Portrait = rec % 2 == 0 && rec > 0; RecLevel = (rec + 1) / 2;
#endif
        var go = new GameObject("Level1Manager");
        go.AddComponent<Level1Manager>();
        if (Auto) go.AddComponent<Level1Recorder>();
    }

    // ---- للتسجيل التلقائي (Level1Recorder) ----
    public static bool Auto, Portrait;
    public static int RecLevel = 1;     // التسجيل التلقائي: أيّ مستوى نصوّر
    // المستوى الحالي (١ الطابق الأرضي، ٢ الطابق الأول). عند «أعيدي المحاولة» نرجع لنفس المستوى
    public static int StartLevel = 1; static string savedName = "";
    int level = 1;
    public int Level => level;
    Room[] Rooms => level == 1 ? Level1Data.Rooms : level == 2 ? Level2Data.Rooms : Level3Data.Rooms;
    Ch Final => level == 1 ? Level1Data.Final : level == 2 ? Level2Data.Final : Level3Data.Final;
    Vector3 StairsPoint => level == 1 ? Level1Data.StairsPoint : level == 2 ? Level2Data.FinalPoint : Level3Data.FinalPoint;
    string IntroTitle => level == 1 ? Level1Data.IntroTitle : level == 2 ? Level2Data.IntroTitle : Level3Data.IntroTitle;
    string IntroText => level == 1 ? Level1Data.IntroText : level == 2 ? Level2Data.IntroText : Level3Data.IntroText;
    // مجموع نقاط المستويات المنتهية (للشهادة النهائية)
    static int TotalScore;
    public static readonly Vector3 Landing = new Vector3(-0.75f, 3.7f, 3.6f);   // رأس الدرج في الطابق الأول
    public static Action<string> OnEvent;
    public bool Busy => busy || inRoom || (!clockOn && !finalDone);
    public int RoomIndex => roomIndex;
    public bool FinalDone => finalDone;
    public Canvas UICanvas => canvas;

    const float TotalSeconds = 3600f;   // من 10:00 إلى 11:00
    const float Penalty = 60f, HintCost = 0f, RoomRadius = 1.5f;   // الشمعة تُنقص ٣ نقاط فقط

    static readonly Color Gold = new Color(0.94f, 0.77f, 0.36f);
    static readonly Color Ink = new Color(0.05f, 0.04f, 0.08f, 0.94f);
    static readonly Color BtnCol = new Color(0.20f, 0.15f, 0.22f, 1f);
    static readonly Color Good = new Color(0.45f, 0.85f, 0.45f);
    static readonly Color Bad = new Color(1f, 0.35f, 0.3f);
    static readonly Color Paper = new Color(0.93f, 0.91f, 0.86f);

    Transform player; MonoBehaviour playerCtl;
    float timeLeft = TotalSeconds; bool clockOn, over, busy;
    int roomIndex;                      // الغرفة التالية المطلوبة
    readonly List<string> clues = new List<string>();
    bool hintUsedHere, finalDone, inRoom;
    // النقاط
    int score, wrongsNow; string playerName = ""; ArabicUIText scoreTxt;
    int webRight, webWrong, webHints;   // لنتيجة المنصّة (GamnaMarks)
    public int Score => score; GameObject barrier;

    // واجهة
    Canvas canvas; RectTransform panel, content; Text clockPlain; ArabicUIText goalTxt, cluesTxt, toastTxt;
    Image flash; GameObject notebook; Button hintBtn;
    Ch currentCh; float toastUntil; bool firstSel;

    // ======================================================
    void Start()
    {
        if (FindAnyObjectByType<CabinTour>()) { Destroy(gameObject); return; }
        var hp = FindAnyObjectByType<HauntedPlayer>();
        if (hp) { player = hp.transform; playerCtl = hp; }
        else { var p = GameObject.Find("Player"); if (p) player = p.transform; }
        EnsureEventSystem();
        BuildHud();
        BuildBarrier();
        Cursor.lockState = CursorLockMode.None; Cursor.visible = true;

        if (Auto) StartLevel = 1;
        if (Auto && RecLevel >= 2)          // تسجيل المستوى الثاني أو الثالث: نبدأ منه مباشرة
        {
            playerName = "ريم الخليل";
            finalDone = true; if (barrier) Destroy(barrier);
            if (RecLevel == 2) TeleportTo(Landing);
            BeginLevel(RecLevel);
            return;
        }
        if (StartLevel >= 2 && savedName.Length > 0)
        {
            playerName = savedName;
            finalDone = true; if (barrier) Destroy(barrier);
            if (StartLevel == 2) TeleportTo(Landing);
            BeginLevel(StartLevel);
            return;
        }
        TotalScore = 0;
        webRight = webWrong = webHints = 0;
        Action intro = () => KhaliliWebBridge.ShowLevelVideo(1, () =>
            ShowMessage(IntroTitle, IntroText + "\n\n" + PointsRules, "لنبدأ", () => { clockOn = true; UpdateGoal(); }));
        StartCoroutine(NameThen(intro));
    }

    // ---------- بداية مستوى جديد ----------
    void BeginLevel(int n)
    {
        level = n; StartLevel = n; savedName = playerName;
        if (n == 3)
        {
            Level3Basement.Build();
            Level3Basement.PlaceCharacters();
            TeleportTo(Level3Data.Start);
            if (player) player.rotation = Quaternion.LookRotation(Vector3.forward);
        }
        finalDone = false; roomIndex = 0; hintUsedHere = false;
        clues.Clear(); RefreshClues();
        score = 0; AddScore(0); wrongsNow = 0;
        webRight = webWrong = webHints = 0;
        timeLeft = TotalSeconds; clockOn = false;
        Freeze(true);
        KhaliliWebBridge.ShowLevelVideo(n, () =>
            ShowMessage(IntroTitle, IntroText + "\n\n" + PointsRules, "لنبدأ", () => { Freeze(false); clockOn = true; UpdateGoal(); }));
    }

    void TeleportTo(Vector3 pos)
    {
        if (!player) return;
        var cc = player.GetComponent<CharacterController>();
        if (cc) cc.enabled = false;
        player.position = pos;
        if (cc) cc.enabled = true;
    }

    void Update()
    {
        if (FindAnyObjectByType<CabinTour>()) { Destroy(canvas ? canvas.gameObject : null); Destroy(gameObject); return; }
        HandleUIInput();
        if (over) return;

        if (clockOn)
        {
            timeLeft -= Time.deltaTime;
            if (timeLeft <= 0) { timeLeft = 0; GameOver(); }
        }
        UpdateClock();

        if (toastTxt && Time.time > toastUntil && toastTxt.arabic != "") toastTxt.Set("");

        // بعد المستوى الأول: أوّل ما تطلع ريم للطابق الأول يبدأ المستوى الثاني
        if (!Auto && level == 1 && finalDone && !busy && !inRoom && player && player.position.y > 3f) { BeginLevel(2); return; }

        if (busy || inRoom || !player || !clockOn) return;
        DebugTeleport();

        // دخول الغرف
        for (int i = 0; i < Rooms.Length; i++)
        {
            if (!Near(Rooms[i].c, RoomRadius)) continue;
            if (i < roomIndex) break;                                // غرفة محلولة
            if (i == roomIndex) { StartRoom(i); return; }
            Toast("ريم: لنبدأ من " + Rooms[roomIndex].name + " أوّلًا.");
            break;
        }
        // باب الدرج
        if (Near(StairsPoint, 1.2f))
        {
            if (finalDone) { }
            else if (roomIndex >= Rooms.Length) StartFinal();
            else Toast(level == 1 ? "الباب مقفل… أعيدي الأسماء في الغرف الأربع أوّلًا."
                     : level == 2 ? "الباب السرّي مقفل… حلّي تحدّيات الغرف الأربع أوّلًا."
                                  : "قاعة المحاكمة مقفلة… اجمعي أدلّة الغرف الثلاث أوّلًا.");
        }
    }

    // للتجربة داخل يونيتي فقط: الأرقام 1 المكتبة، 2 الموسيقى، 3 المرسم، 4 السينما، 5 باب الدرج
    void DebugTeleport()
    {
        if (!Application.isEditor) return;
        int t = -1;
#if ENABLE_INPUT_SYSTEM
        var k = UnityEngine.InputSystem.Keyboard.current;
        if (k == null) return;
        if (k.digit1Key.wasPressedThisFrame) t = 0; if (k.digit2Key.wasPressedThisFrame) t = 1;
        if (k.digit3Key.wasPressedThisFrame) t = 2; if (k.digit4Key.wasPressedThisFrame) t = 3;
        if (k.digit5Key.wasPressedThisFrame) t = 4;
        if (k.digit0Key.wasPressedThisFrame) t = 9;
#else
        if (Input.GetKeyDown(KeyCode.Alpha1)) t = 0; if (Input.GetKeyDown(KeyCode.Alpha2)) t = 1;
        if (Input.GetKeyDown(KeyCode.Alpha3)) t = 2; if (Input.GetKeyDown(KeyCode.Alpha4)) t = 3;
        if (Input.GetKeyDown(KeyCode.Alpha5)) t = 4;
        if (Input.GetKeyDown(KeyCode.Alpha0)) t = 9;
#endif
        if (t < 0) return;
        if (t == 9)            // 0 = القفز للمستوى التالي
        {
            if (level >= 3) return;
            finalDone = true; if (barrier) Destroy(barrier);
            if (level == 1) TeleportTo(Landing);
            BeginLevel(level + 1); return;
        }
        if (t == 4 && Rooms.Length == 3) t = 3;
        Vector3 pos = t < Rooms.Length ? Rooms[t].c : StairsPoint;
        var cc = player.GetComponent<CharacterController>();
        if (cc) cc.enabled = false;
        player.position = pos + Vector3.up * 0.1f;
        if (cc) cc.enabled = true;
    }

    bool Near(Vector3 c, float r)
    {
        var d = player.position - c; if (Mathf.Abs(d.y) > 1.3f) return false;
        d.y = 0; return d.magnitude < r;
    }

    // ======================================================  الغرف
    void StartRoom(int i)
    {
        var room = Rooms[i];
        Freeze(true); hintUsedHere = false;
        ShowMessage(room.name, room.scene + "\n\nريم: «" + room.reem + "»", "ابدئي التحدّيات",
            () => RunChallenges(room.ch, 0, () => FinishRoom(room)));
    }

    void FinishRoom(Room room)
    {
        clues.Add(room.clueShort);
        roomIndex++;
        RefreshClues();
        string txt = "عاد اسم «" + room.creator + "» إلى " + room.work + ".\n\n" +
                     "الدليل " + Num(clues.Count) + ": " + room.clue + "\n\nريم: «" + room.reemAfter + "»";
        ShowMessage("الدليل " + Num(clues.Count), txt, "متابعة", () =>
        {
            Freeze(false); UpdateGoal();
            if (Auto && clues.Count == 1) StartCoroutine(NotebookDemo());
            // ابعدي اللاعب شوي عن مركز الغرفة حتى لا تنفتح مرة ثانية
        });
    }

    void StartFinal()
    {
        Freeze(true); hintUsedHere = false;
        RunChallenges(new[] { Final }, 0, () =>
        {
            if (level == 1)
            {
                if (barrier) Destroy(barrier);
                ShowMessage("انفتح باب الدرج",
                    "تظهر على المرآة المكسورة كتابة حمراء:\nالناسخ: «أحسنتِ يا ريم… لكنّ الطابق الأول لي.»\n\nريم: «لن أتوقّف الآن… هيّا نصعد!»\n\n" +
                    "أنهيتِ المستوى الأول، وبقي معك " + TimeLeftText() + ".",
                    "استلمي شهادتك", () =>
                    {
                        clockOn = false;
                        int bonus = Mathf.FloorToInt(timeLeft / 60f);
                        AddScore(bonus);
                        ShowCertificate(bonus, () => { Freeze(false); roomIndex = 99; finalDone = true; SetGoal("اصعدي الدرج إلى الطابق الأول."); });
                    });
            }
            else if (level == 3) FinishGame();
            else
            {
                finalDone = true;
                ShowMessage("انفتح الباب السرّي",
                    "دار المفتاح رقم ٧ في القفل، فانفتح الباب عن درجٍ ضيّق ينزل إلى القبو.\n" +
                    "ومن الأسفل جاء صوت الناسخ: «تأخّرتِ يا ريم… في القبو سأسجّل الاختراع باسمي قبل منتصف الليل!»\n\n" +
                    "ريم: «لن أتركه يسرق اختراع أستاذي… إلى القبو!»\n\n" +
                    "أنهيتِ المستوى الثاني، وبقي معك " + TimeLeftText() + ".",
                    "استلمي شهادتك", () =>
                    {
                        clockOn = false;
                        int bonus = Mathf.FloorToInt(timeLeft / 60f);
                        AddScore(bonus);
                        if (Auto)
                            ShowCertificate(bonus, () => ShowMessage("إلى القبو…",
                                "في القبو: براءة الاختراع والترخيص، ثمّ المحاكمة الأخيرة.\nانتظروا… ماذا سيحدث لريم؟",
                                "حسنًا", () => { Freeze(false); roomIndex = 99; SetGoal("القبو بانتظارك…"); }));
                        else
                            ShowCertificate(bonus, () => ShowMessage("الدرج السرّي",
                                "نزلت ريم الدرج الضيّق خطوةً خطوة، والظلام يزداد… حتى وصلت إلى القبو.\n\nريم: «مختبر أستاذي هنا… وأرشيفه وعقوده. لن أدع الناسخ يسبقني!»",
                                "انزلي إلى القبو", () => BeginLevel(3)));
                    });
            }
        });
    }

    void FinishGame()
    {
        finalDone = true;
        Level3Basement.Unmask();
        ShowMessage("سقط القناع",
            "وقف سليم مرتجفًا، وسقط عن وجهه قناع الناسخ.\n" +
            "سليم: «ظننتُ أنّ اختراعات عمّي ستضيع… فأردتُها لنفسي.»\n" +
            "طيف الخليلي: «الاختراع لمن صنعه، والحقّ لمن ورثه، والسرّ أمانة يا سليم.»\n\n" +
            "ابتسم الطيف لريم: «حفظتِ وصيّتي يا ريم… وعادت الأسماء إلى أصحابها.»\n" +
            "وتوقّف المطر، وأشرق الفجر على الكوخ.\n\n" +
            "أنهيتِ المستوى الثالث، وبقي معك " + TimeLeftText() + ".",
            "استلمي شهادتك", () =>
            {
                clockOn = false;
                int bonus = Mathf.FloorToInt(timeLeft / 60f);
                AddScore(bonus);
                ShowCertificate(bonus, () => ShowFinalCertificate(() =>
                {
                    Freeze(false); roomIndex = 99; SetGoal("أنهيتِ «وصيّة الخليلي» كاملة. أحسنتِ يا حارسة الإبداع!");
                }));
            });
    }

    void ShowFinalCertificate(Action then)
    {
        busy = true;
        int total = TotalScore;
        int max = MaxPoints(1) + MaxPoints(2) + MaxPoints(3);
        OpenPanel("الشهادة النهائية — وصيّة الخليلي", null);
        Para("تُمنح هذه الشهادة إلى", 32, Paper, TextAnchor.MiddleCenter);
        Para(playerName, 60, Gold, TextAnchor.MiddleCenter);
        Para("لإتمام المستويات الثلاثة في لعبة «وصيّة الخليلي»: حقّ المؤلِّف، والعلامات والأسرار التجارية والتصميم الصناعي، وبراءة الاختراع والترخيص.", 30, Paper, TextAnchor.MiddleCenter);
        Para("مجموع نقاط المستويات الثلاثة: " + Num(total), 40, Paper, TextAnchor.MiddleCenter);
        Para("اللقب: " + RankFor(total, max), 52, Gold, TextAnchor.MiddleCenter);
        if (!Auto) KhaliliWebBridge.Finished(total, max, RankFor(total, max), playerName);
        Para("منصّة GamnaMarks", 24, new Color(0.75f, 0.75f, 0.82f), TextAnchor.MiddleCenter);
        AddContinue(() => { ClosePanel(); busy = false; then(); }, "النهاية");
    }

    void RunChallenges(Ch[] list, int idx, Action done)
    {
        if (idx >= list.Length) { done(); return; }
        currentCh = list[idx];
        RunStep(list, idx, 0, done);
    }

    void RunStep(Ch[] list, int ci, int si, Action done)
    {
        var ch = list[ci];
        if (si >= ch.steps.Length) { RunChallenges(list, ci + 1, done); return; }
        Action next = () => RunStep(list, ci, si + 1, done);
        string header = list.Length > 1 ? "التحدّي " + Num(ci + 1) + " من " + Num(list.Length) + " — " + ch.kind : ch.kind;
        var st = ch.steps[si];
        switch (st.k)
        {
            case K.Sort: SortStep(ch, header, st, next); break;
            case K.MCQ: McqStep(ch, header, st, next); break;
            case K.Multi: MultiStep(ch, header, st, next); break;
            case K.Code: CodeStep(ch, header, st, next); break;
        }
    }

    // ---------- فرز: بطاقة بطاقة ----------
    void SortStep(Ch ch, string header, Step st, Action next)
    {
        var order = new List<Opt>(st.opts);
        Shuffle(order);
        int k = 0; Coroutine timer = null;
        ArabicUIText cardTxt = null, fb = null, timerTxt = null;
        Button[] catBtns = null;

        Action showCard = null;
        showCard = () =>
        {
            if (timer != null) { StopCoroutine(timer); timer = null; }
            if (k >= order.Count)
            {
                SetButtonsActive(catBtns, false);
                cardTxt.Set("أحسنتِ! رتّبتِ كلّ البطاقات.");
                AddContinue(next);
                return;
            }
            cardTxt.Set(order[k].t);
            SetButtonsActive(catBtns, true);
            if (Auto) StartCoroutine(AutoClick(catBtns[order[k].cat], 2.6f));
            if (st.cardTime > 0) timer = StartCoroutine(CardTimer(st.cardTime, timerTxt, () =>
            {
                WrongAnswer(fb, "انتهى الوقت! الناسخ سرق دقيقة.");
                order.Add(order[k]); k++; showCard();
            }));
        };

        OpenPanel(ch.title, header);
        Para(st.q, 30, Paper);
        var card = Box(content, "Card", new Color(0.93f, 0.88f, 0.75f), 130);
        cardTxt = Label(card, "", 34, new Color(0.15f, 0.1f, 0.05f), TextAnchor.MiddleCenter, 20);
        if (st.cardTime > 0) timerTxt = Para("", 28, Gold, TextAnchor.MiddleCenter);
        var row = Row(content, 90);
        catBtns = new Button[st.cats.Length];
        for (int c = st.cats.Length - 1; c >= 0; c--)          // من اليمين لليسار
        {
            int cat = c;
            catBtns[c] = Btn(row, st.cats[c], BtnCol, () =>
            {
                var cur = order[k];
                if (cur.cat == cat)
                {
                    GoodFeedback(fb, "صحيح: " + cur.why);
                    k++; showCard();
                }
                else WrongAnswer(fb, "ليس هذا مكانها. الناسخ سرق دقيقة!");
            }, 32);
        }
        fb = Para("", 28, Paper, TextAnchor.MiddleCenter);
        showCard();
    }

    IEnumerator CardTimer(float secs, ArabicUIText t, Action onEnd)
    {
        float left = secs;
        while (left > 0)
        {
            if (t) t.Set("الوقت المتبقّي: " + Num(Mathf.CeilToInt(left)) + " ثانية");
            left -= Time.deltaTime; yield return null;
        }
        if (t) t.Set("");
        onEnd();
    }

    // ---------- اختيار من متعدد ----------
    void McqStep(Ch ch, string header, Step st, Action next)
    {
        OpenPanel(ch.title, header);
        if (!string.IsNullOrEmpty(st.ctx)) Para(st.ctx, 29, Paper);
        Para(st.q, 31, Gold);
        ArabicUIText fb = null;
        var btns = new List<Button>();
        var opts = new List<Opt>(st.opts); Shuffle(opts);
        foreach (var o in opts)
        {
            var opt = o; Button b = null;
            b = Btn(content, opt.t, BtnCol, () =>
            {
                if (opt.ok)
                {
                    foreach (var x in btns) x.interactable = false;
                    Tint(b, new Color(0.15f, 0.45f, 0.2f));
                    GoodFeedback(fb, st.explain);
                    AddContinue(next);
                }
                else { b.interactable = false; Tint(b, new Color(0.4f, 0.1f, 0.1f)); WrongAnswer(fb, "إجابة خاطئة… الناسخ سرق دقيقة!"); }
            }, 28, 64);
            btns.Add(b);
        }
        fb = Para("", 28, Paper, TextAnchor.MiddleCenter);
        if (Auto) StartCoroutine(AutoMcq(btns, opts));
    }

    // ---------- اختيار متعدد ----------
    void MultiStep(Ch ch, string header, Step st, Action next)
    {
        OpenPanel(ch.title, header);
        if (!string.IsNullOrEmpty(st.ctx)) Para(st.ctx, 29, Paper);
        Para(st.q, 31, Gold);
        var opts = new List<Opt>(st.opts); Shuffle(opts);
        var picked = new bool[opts.Count];
        var btns = new List<Button>();
        ArabicUIText fb = null;
        for (int i = 0; i < opts.Count; i++)
        {
            int idx = i; Button b = null;
            b = Btn(content, "□  " + opts[i].t, BtnCol, () =>
            {
                picked[idx] = !picked[idx];
                b.GetComponentInChildren<ArabicUIText>().Set((picked[idx] ? "■  " : "□  ") + opts[idx].t);
                Tint(b, picked[idx] ? new Color(0.35f, 0.28f, 0.1f) : BtnCol);
            }, 28, 64);
            btns.Add(b);
        }
        Button confirm = null;
        confirm = Btn(content, "تأكيد", new Color(0.55f, 0.4f, 0.1f), () =>
        {
            bool right = true;
            for (int i = 0; i < opts.Count; i++) if (picked[i] != opts[i].ok) right = false;
            if (right)
            {
                foreach (var x in btns) x.interactable = false;
                confirm.gameObject.SetActive(false);
                GoodFeedback(fb, st.explain);
                AddContinue(next);
            }
            else WrongAnswer(fb, "اختيارك ناقص أو فيه خطأ… الناسخ سرق دقيقة!");
        }, 30, 70);
        fb = Para("", 28, Paper, TextAnchor.MiddleCenter);
        if (Auto) StartCoroutine(AutoMulti(btns, opts, confirm));
    }

    // ---------- قفل رقمي ----------
    void CodeStep(Ch ch, string header, Step st, Action next)
    {
        OpenPanel(ch.title, header);
        if (!string.IsNullOrEmpty(st.ctx)) Para(st.ctx, 29, Paper);
        Para(st.q, 31, Gold);
        string typed = "";
        var disp = Box(content, "Display", new Color(0.02f, 0.02f, 0.02f), 90);
        var dt = PlainText(disp, 52, Gold);
        ArabicUIText fb = null;
        Action refresh = () =>
        {
            string s = ""; for (int i = 0; i < st.code.Length; i++) s += (i < typed.Length ? typed[i].ToString() : "_") + " ";
            dt.text = s.Trim();
        };
        var gridHolder = Box(content, "Keypad", new Color(0, 0, 0, 0), 150);
        var grid = gridHolder.gameObject.AddComponent<GridLayoutGroup>();
        grid.cellSize = new Vector2(110, 66); grid.spacing = new Vector2(10, 10);
        grid.childAlignment = TextAnchor.MiddleCenter; grid.constraint = GridLayoutGroup.Constraint.FixedColumnCount; grid.constraintCount = 6;
        refresh();
        bool solved = false;
        var keys = new Dictionary<string, Button>();
        foreach (var key in new[] { "1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "مسح", "فتح" })
        {
            string kk = key;
            keys[kk] = Btn(gridHolder, kk, kk == "فتح" ? new Color(0.55f, 0.4f, 0.1f) : BtnCol, () =>
            {
                if (solved) return;
                if (kk == "مسح") typed = "";
                else if (kk == "فتح")
                {
                    if (typed == st.code) { solved = true; GoodFeedback(fb, st.explain); AddContinue(next); }
                    else { typed = ""; WrongAnswer(fb, "الرمز خاطئ… الناسخ سرق دقيقة!"); }
                }
                else if (typed.Length < st.code.Length) typed += kk;
                refresh();
            }, 30, 0);
        }
        fb = Para("", 28, Paper, TextAnchor.MiddleCenter);
        if (Auto) StartCoroutine(AutoCode(keys, st.code));
    }

    // ======================================================  النقاط والاسم والشهادة
    const string PointsRules =
        "النقاط: ١٠ لكل إجابة صحيحة من المحاولة الأولى، و٥ من المحاولة الثانية.\n" +
        "الشمعة تُنقص ٣ نقاط، وكلّ دقيقة تبقى معك في النهاية تضيف نقطة.\n" +
        "وفي النهاية تحصلين على لقبك وشهادتك.";

    void AddScore(int d)
    {
        score = Mathf.Max(0, score + d);
        if (scoreTxt) scoreTxt.Set("النقاط: " + Num(score));
    }

    // أعلى نقاط ممكنة في مستوى: ١٠ لكلّ إجابة + ٦٠ نقطة وقت
    static int MaxPoints(int lv)
    {
        var rooms = lv == 1 ? Level1Data.Rooms : lv == 2 ? Level2Data.Rooms : Level3Data.Rooms;
        var fin = lv == 1 ? Level1Data.Final : lv == 2 ? Level2Data.Final : Level3Data.Final;
        int n = 0;
        foreach (var r in rooms) foreach (var c in r.ch) n += Answers(c);
        n += Answers(fin);
        return n * 10 + 60;
    }
    static int Answers(Ch c) { int n = 0; foreach (var st in c.steps) n += st.k == K.Sort ? st.opts.Length : 1; return n; }
    static int Master(int max) => Mathf.RoundToInt(max * 0.75f);
    static int Skilled(int max) => Mathf.RoundToInt(max * 0.5f);
    static string RankFor(int pts, int max) => pts >= Master(max) ? "حارس الإبداع" : pts >= Skilled(max) ? "محقّق ماهر" : "محقّق مبتدئ";
    string RankName() => RankFor(score, MaxPoints(level));

    // الاسم: إذا اللعبة شغّالة من منصّة GamnaMarks بناخد الاسم اللي كتبه الطالب هناك (للشهادة)
    IEnumerator NameThen(Action then)
    {
        if (!Auto)
        {
            float until = Time.realtimeSinceStartup + (Application.platform == RuntimePlatform.WebGLPlayer ? 6f : 0f);
            while (string.IsNullOrEmpty(KhaliliWebBridge.PlayerName) && Time.realtimeSinceStartup < until) yield return null;
            if (!string.IsNullOrEmpty(KhaliliWebBridge.PlayerName))
            {
                playerName = KhaliliWebBridge.PlayerName;
                then(); yield break;
            }
        }
        AskName(then);
    }

    void AskName(Action then)
    {
        busy = true;
        OpenPanel("وصيّة الخليلي", null);
        Para("اكتبي اسمك كما سيظهر في شهادتك، ثم اضغطي «متابعة».", 34, Paper, TextAnchor.MiddleCenter);
        var box = Box(content, "NameBox", new Color(0.93f, 0.88f, 0.75f), 110);
        var nameLbl = Label(box, "", 44, new Color(0.15f, 0.1f, 0.05f), TextAnchor.MiddleCenter, 16);
        StartCoroutine(TypeName(nameLbl));
        Btn(content, "متابعة", new Color(0.55f, 0.4f, 0.1f), () =>
        {
            if (playerName.Trim().Length == 0) { Toast("اكتبي اسمك أولًا"); return; }
            typingName = false; ClosePanel(); busy = false; then();
        }, 32, 76);
        if (Auto) StartCoroutine(AutoName(then));
    }

    bool typingName;
    IEnumerator TypeName(ArabicUIText lbl)
    {
        typingName = true;
#if ENABLE_INPUT_SYSTEM
        var kb = Keyboard.current;
        Action<char> onChar = c => { if (typingName && !char.IsControl(c) && playerName.Length < 30) playerName += c; };
        if (kb != null) kb.onTextInput += onChar;
#endif
        string shown = null;
        while (typingName)
        {
#if ENABLE_INPUT_SYSTEM
            if (kb != null && kb.backspaceKey.wasPressedThisFrame && playerName.Length > 0) playerName = playerName.Substring(0, playerName.Length - 1);
#else
            foreach (char c in Input.inputString)
            {
                if (c == '\b') { if (playerName.Length > 0) playerName = playerName.Substring(0, playerName.Length - 1); }
                else if (!char.IsControl(c) && playerName.Length < 30) playerName += c;
            }
#endif
            string show = playerName.Length > 0 ? playerName : "…";
            if (show != shown && lbl) { lbl.Set(show); shown = show; }
            yield return null;
        }
#if ENABLE_INPUT_SYSTEM
        if (kb != null) kb.onTextInput -= onChar;
#endif
    }

    IEnumerator AutoName(Action then)
    {
        yield return new WaitForSeconds(1.2f);
        foreach (char c in "ريم الخليل") { playerName += c; yield return new WaitForSeconds(0.18f); }
        yield return new WaitForSeconds(1.2f);
        typingName = false; ClosePanel(); busy = false; then();
    }

    void ShowCertificate(int bonus, Action then)
    {
        busy = true;
        TotalScore += score;
        if (!Auto) KhaliliWebBridge.LevelResult(level, score, MaxPoints(level), webRight, webWrong, webHints, Mathf.FloorToInt(timeLeft / 60f));
        OpenPanel(level == 1 ? "شهادة إتمام المستوى الأول" : level == 2 ? "شهادة إتمام المستوى الثاني" : "شهادة إتمام المستوى الثالث", null);
        Para("تُمنح هذه الشهادة إلى", 32, Paper, TextAnchor.MiddleCenter);
        Para(playerName, 58, Gold, TextAnchor.MiddleCenter);
        Para(level == 1 ? "لإتمام المستوى الأول «حقّ المؤلِّف» في لعبة «وصيّة الخليلي»"
           : level == 2 ? "لإتمام المستوى الثاني «العلامات التجارية والأسرار التجارية والتصميم الصناعي» في لعبة «وصيّة الخليلي»"
                        : "لإتمام المستوى الثالث «براءة الاختراع والترخيص» في لعبة «وصيّة الخليلي»", 30, Paper, TextAnchor.MiddleCenter);
        Para("مكافأة الوقت المتبقّي: +" + Num(bonus) + " نقطة", 28, new Color(0.75f, 0.75f, 0.82f), TextAnchor.MiddleCenter);
        Para("مجموع النقاط: " + Num(score), 40, Paper, TextAnchor.MiddleCenter);
        Para("اللقب: " + RankName(), 48, Gold, TextAnchor.MiddleCenter);
        int mx = MaxPoints(level);
        Para("محقّق مبتدئ: أقلّ من " + Num(Skilled(mx)) + "   •   محقّق ماهر: " + Num(Skilled(mx)) + " فأكثر   •   حارس الإبداع: " + Num(Master(mx)) + " فأكثر", 24, new Color(0.75f, 0.75f, 0.82f), TextAnchor.MiddleCenter);
        AddContinue(() => { ClosePanel(); busy = false; then(); }, level == 1 ? "إلى الطابق الأول" : level == 2 ? "إلى القبو" : "الشهادة النهائية");
    }

    // ======================================================  اللعب التلقائي (للتسجيل)
    RectTransform cursor; int autoMcqCount;

    float ReadDelay()
    {
        int n = 0;
        if (content) foreach (var t in content.GetComponentsInChildren<ArabicUIText>()) n += t.arabic.Length;
        return Mathf.Clamp(n * 0.055f, 3f, 11f);
    }

    void EnsureCursor()
    {
        if (cursor) { cursor.SetAsLastSibling(); return; }
        var tex = new Texture2D(64, 64, TextureFormat.RGBA32, false);
        var px = new Color32[64 * 64];
        for (int y = 0; y < 64; y++) for (int x = 0; x < 64; x++)
        {
            int yy = 63 - y;                       // رأس السهم فوق يسار
            bool head = yy < 46 && x <= yy * 0.65f;
            bool tail = yy >= 34 && yy < 62 && x >= 12 + (yy - 34) * 0.35f && x <= 22 + (yy - 34) * 0.35f;
            bool inside = head || tail;
            bool edge = inside && (x <= 2 || (head && x >= yy * 0.65f - 3) || (head && yy >= 43 && !tail));
            px[y * 64 + x] = inside ? (edge ? new Color32(25, 12, 0, 255) : new Color32(255, 214, 110, 255)) : new Color32(0, 0, 0, 0);
        }
        tex.SetPixels32(px); tex.Apply();
        var go = new GameObject("AutoCursor", typeof(RectTransform));
        go.transform.SetParent(canvas.transform, false);
        cursor = (RectTransform)go.transform;
        cursor.anchorMin = cursor.anchorMax = new Vector2(0.5f, 0.5f);
        cursor.pivot = new Vector2(0.03f, 0.97f); cursor.sizeDelta = new Vector2(60, 60);
        var img = go.AddComponent<RawImage>(); img.texture = tex; img.raycastTarget = false;
        go.AddComponent<Shadow>().effectDistance = new Vector2(3, -3);
        cursor.localPosition = new Vector3(300, -300, 0);
    }

    IEnumerator AutoClick(Button b, float wait)
    {
        yield return new WaitForSeconds(wait);
        if (!b || !b.gameObject.activeInHierarchy) yield break;
        EnsureCursor();
        Vector3 from = cursor.localPosition;
        Vector3 to = canvas.transform.InverseTransformPoint(b.transform.position) + new Vector3(30, -10, 0);
        for (float t = 0; t < 0.55f; t += Time.deltaTime)
        {
            if (!b) yield break;
            cursor.localPosition = Vector3.Lerp(from, to, Mathf.SmoothStep(0, 1, t / 0.55f));
            yield return null;
        }
        cursor.localPosition = to;
        if (b && EventSystem.current) EventSystem.current.SetSelectedGameObject(b.gameObject);
        cursor.localScale = Vector3.one * 0.8f;
        yield return new WaitForSeconds(0.18f);
        cursor.localScale = Vector3.one;
        if (b && b.interactable && b.gameObject.activeInHierarchy) b.onClick.Invoke();
    }

    IEnumerator AutoMcq(List<Button> btns, List<Opt> opts)
    {
        autoMcqCount++;
        int me = autoMcqCount;
        yield return new WaitForSeconds(ReadDelay());
        if (me == 1 && hintBtn && hintBtn.interactable)        // عرض الشمعة مرة واحدة
        {
            yield return AutoClick(hintBtn, 0.2f);
            yield return new WaitForSeconds(4f);
        }
        if (me == 3)                                           // عرض خطأ واحد وعقوبته
        {
            int w = opts.FindIndex(o => !o.ok);
            if (w >= 0) { yield return AutoClick(btns[w], 0.2f); yield return new WaitForSeconds(3f); }
        }
        int c = opts.FindIndex(o => o.ok);
        if (c >= 0) yield return AutoClick(btns[c], 0.4f);
    }

    IEnumerator AutoMulti(List<Button> btns, List<Opt> opts, Button confirm)
    {
        yield return new WaitForSeconds(ReadDelay());
        for (int i = 0; i < opts.Count; i++)
            if (opts[i].ok) yield return AutoClick(btns[i], 0.5f);
        yield return AutoClick(confirm, 0.8f);
    }

    IEnumerator AutoCode(Dictionary<string, Button> keys, string code)
    {
        yield return new WaitForSeconds(ReadDelay() + 1f);
        foreach (char ch in code) yield return AutoClick(keys[ch.ToString()], 0.3f);
        yield return AutoClick(keys["فتح"], 0.6f);
    }

    IEnumerator NotebookDemo()
    {
        yield return new WaitForSeconds(0.6f);
        notebook.SetActive(true);
        yield return new WaitForSeconds(3.5f);
        notebook.SetActive(false);
    }

    // ======================================================  تغذية راجعة
    void GoodFeedback(ArabicUIText fb, string s)
    {
        if (fb) { fb.GetComponent<Text>().color = Good; fb.Set(s); }
        OnEvent?.Invoke("right");
        int pts = wrongsNow == 0 ? 10 : wrongsNow == 1 ? 5 : 0;
        wrongsNow = 0; webRight++;
        AddScore(pts);
        Toast(pts > 0 ? "+" + Num(pts) + " نقاط" : "لا نقاط لهذه الإجابة");
    }

    void WrongAnswer(ArabicUIText fb, string s)
    {
        timeLeft -= Penalty;
        wrongsNow++; webWrong++;
        OnEvent?.Invoke("wrong");
        if (fb) { fb.GetComponent<Text>().color = Bad; fb.Set(s); }
        StartCoroutine(Flash());
        if (timeLeft <= 0) { timeLeft = 0; GameOver(); }
    }

    IEnumerator Flash()
    {
        if (!flash) yield break;
        for (float t = 0; t < 0.6f; t += Time.deltaTime)
        {
            flash.color = new Color(0.7f, 0, 0, 0.45f * (1 - t / 0.6f));
            yield return null;
        }
        flash.color = new Color(0, 0, 0, 0);
    }

    void UseHint()
    {
        if (currentCh == null || panel == null) return;
        if (hintUsedHere) { Toast("أشعلتِ شمعة هذه الغرفة من قبل."); return; }
        hintUsedHere = true; timeLeft -= HintCost;
        AddScore(-3); webHints++; Toast("أشعلتِ الشمعة: −٣ نقاط");
        if (hintBtn) hintBtn.interactable = false;
        var t = Para("تلميح الشمعة: " + currentCh.hint, 27, new Color(1f, 0.85f, 0.5f));
        t.transform.SetSiblingIndex(2);
    }

    // ======================================================  الواجهة
    // نظام إدخال خاص باللعبة للأزرار (الماوس + الأسهم + Enter)، يعمل مع أي إعدادات إدخال
    void EnsureEventSystem()
    {
        var ex = FindAnyObjectByType<EventSystem>();
        if (!ex) ex = new GameObject("EventSystem").AddComponent<EventSystem>();
        foreach (var m in ex.GetComponents<BaseInputModule>()) m.enabled = false;   // نتولّى الضغطات بأنفسنا
#if ENABLE_INPUT_SYSTEM
        aClick = Act("<Mouse>/leftButton");
        aSubmit = Act("<Keyboard>/enter", "<Keyboard>/numpadEnter");
        aUp = Act("<Keyboard>/upArrow"); aDown = Act("<Keyboard>/downArrow");
        aLeft = Act("<Keyboard>/leftArrow"); aRight = Act("<Keyboard>/rightArrow");
#endif
    }

#if ENABLE_INPUT_SYSTEM
    UnityEngine.InputSystem.InputAction aClick, aSubmit, aUp, aDown, aLeft, aRight;
    static UnityEngine.InputSystem.InputAction Act(params string[] binds)
    {
        var a = new UnityEngine.InputSystem.InputAction(type: UnityEngine.InputSystem.InputActionType.Button);
        foreach (var b in binds) a.AddBinding(b);
        a.Enable(); return a;
    }
    void OnDestroy() { foreach (var a in new[] { aClick, aSubmit, aUp, aDown, aLeft, aRight }) a?.Dispose(); }
#endif

    Button lastHover;
    void HandleUIInput()
    {
        if (!canvas || !EventSystem.current) return;
        Vector2 mp; bool click, submit, up, down, left, right;
#if ENABLE_INPUT_SYSTEM
        var mouse = UnityEngine.InputSystem.Mouse.current;
        mp = mouse != null ? mouse.position.ReadValue() : Vector2.zero;
        click = aClick.WasPressedThisFrame(); submit = aSubmit.WasPressedThisFrame();
        up = aUp.WasPressedThisFrame(); down = aDown.WasPressedThisFrame();
        left = aLeft.WasPressedThisFrame(); right = aRight.WasPressedThisFrame();
#else
        mp = Input.mousePosition; click = Input.GetMouseButtonDown(0);
        submit = Input.GetKeyDown(KeyCode.Return) || Input.GetKeyDown(KeyCode.KeypadEnter);
        up = Input.GetKeyDown(KeyCode.UpArrow); down = Input.GetKeyDown(KeyCode.DownArrow);
        left = Input.GetKeyDown(KeyCode.LeftArrow); right = Input.GetKeyDown(KeyCode.RightArrow);
#endif
        var es = EventSystem.current;
        var hover = ButtonAt(mp);
        if (hover && hover != lastHover && hover.interactable) es.SetSelectedGameObject(hover.gameObject);
        lastHover = hover;

        if (click) { if (hover && hover.interactable) hover.onClick.Invoke(); return; }

        var selGo = es.currentSelectedGameObject;
        var sel = selGo ? selGo.GetComponent<Button>() : null;
        // لا يضيء أيّ خيار لوحده؛ أوّل ضغطة سهم تختار أوّل زرّ
        if (!sel && (up || down || left || right) && content)
        {
            foreach (var b in content.GetComponentsInChildren<Button>())
                if (b.interactable) { es.SetSelectedGameObject(b.gameObject); break; }
            return;
        }
        if (submit && sel && sel.interactable && sel.gameObject.activeInHierarchy) { sel.onClick.Invoke(); return; }
        if (sel && (up || down || left || right))
        {
            Selectable n = up ? sel.FindSelectableOnUp() : down ? sel.FindSelectableOnDown() : left ? sel.FindSelectableOnLeft() : sel.FindSelectableOnRight();
            if (n) es.SetSelectedGameObject(n.gameObject);
        }
    }

    readonly List<RaycastResult> hits = new List<RaycastResult>();
    Button ButtonAt(Vector2 pos)
    {
        var gr = canvas.GetComponent<GraphicRaycaster>();
        var ped = new PointerEventData(EventSystem.current) { position = pos };
        hits.Clear(); gr.Raycast(ped, hits);
        if (hits.Count == 0) return null;
        return hits[0].gameObject.GetComponentInParent<Button>();
    }

    void BuildHud()
    {
        var go = new GameObject("Level1UI");
        canvas = go.AddComponent<Canvas>(); canvas.renderMode = RenderMode.ScreenSpaceOverlay; canvas.sortingOrder = 50;
        var sc = go.AddComponent<CanvasScaler>(); sc.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
        sc.referenceResolution = Portrait ? new Vector2(1080, 1920) : new Vector2(1920, 1080);
        sc.matchWidthOrHeight = Portrait ? 0f : 0.5f;
        go.AddComponent<GraphicRaycaster>();

        // ساعة (يمين فوق)
        var clock = Rect(go.transform, "Clock", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-370, -110), new Vector2(-20, -20));
        Img(clock, Ink);
        clockPlain = PlainText(clock, 42, Gold);
        var sb = Rect(go.transform, "Score", new Vector2(1, 1), new Vector2(1, 1), new Vector2(-370, -180), new Vector2(-20, -118));
        Img(sb, Ink);
        scoreTxt = Label(sb, "", 32, Paper, TextAnchor.MiddleCenter, 6);
        AddScore(0);

        // الهدف (وسط فوق)
        var goal = Portrait
            ? Rect(go.transform, "Goal", new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-510, -200), new Vector2(510, -125))
            : Rect(go.transform, "Goal", new Vector2(0.5f, 1), new Vector2(0.5f, 1), new Vector2(-520, -90), new Vector2(520, -20));
        Img(goal, new Color(0, 0, 0, 0.55f));
        goalTxt = Label(goal, "", 30, Paper, TextAnchor.MiddleCenter, 8);

        // زر دفتر ريم (يسار فوق)
        var nbBtnRect = Rect(go.transform, "NotebookBtn", new Vector2(0, 1), new Vector2(0, 1), new Vector2(20, -100), new Vector2(330, -20));
        var nbBtn = MakeButton(nbBtnRect, "دفتر ريم", BtnCol, () => notebook.SetActive(!notebook.activeSelf), 30);

        notebook = Rect(go.transform, "Notebook", new Vector2(0, 1), new Vector2(0, 1), new Vector2(20, -560), new Vector2(560, -110)).gameObject;
        Img(notebook.transform, new Color(0.9f, 0.85f, 0.7f, 0.97f));
        cluesTxt = Label(notebook.transform, "", 28, new Color(0.15f, 0.1f, 0.05f), TextAnchor.UpperRight, 20);
        notebook.SetActive(false); RefreshClues();

        // رسالة سريعة (تحت)
        var toast = Rect(go.transform, "Toast", new Vector2(0.5f, 0), new Vector2(0.5f, 0), new Vector2(-600, 30), new Vector2(600, 110));
        toastTxt = Label(toast, "", 32, Gold, TextAnchor.MiddleCenter, 6);
        toastTxt.GetComponent<Text>().gameObject.AddComponent<Shadow>().effectDistance = new Vector2(2, -2);

        // وميض أحمر
        var f = Rect(go.transform, "Flash", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
        flash = f.gameObject.AddComponent<Image>(); flash.color = new Color(0, 0, 0, 0); flash.raycastTarget = false;
    }

    void BuildBarrier()
    {
        // جدار غير مرئي عند أسفل الدرج حتى تنتهي الغرف الأربع
        barrier = new GameObject("StairsBarrier");
        barrier.transform.position = new Vector3(0.75f, 1.2f, 1.75f);
        var bc = barrier.AddComponent<BoxCollider>(); bc.size = new Vector3(1.8f, 2.4f, 0.2f);
    }

    void OpenPanel(string title, string sub)
    {
        ClosePanel(); firstSel = false;
        panel = Portrait
            ? Rect(canvas.transform, "Panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-515, -700), new Vector2(515, 640))
            : Rect(canvas.transform, "Panel", new Vector2(0.5f, 0.5f), new Vector2(0.5f, 0.5f), new Vector2(-780, -505), new Vector2(780, 465));
        Img(panel, Ink).gameObject.AddComponent<Outline>().effectColor = Gold;
        flash.transform.SetAsLastSibling();

        var head = Rect(panel, "Head", new Vector2(0, 1), new Vector2(1, 1), new Vector2(20, -120), new Vector2(-20, -8));
        var tl = Label(head, title, 44, Gold, TextAnchor.MiddleRight, 4);
        tl.rectTransform().anchorMin = new Vector2(0, 0.42f); tl.rectTransform().offsetMin = new Vector2(Portrait ? 330 : 420, 0);
        if (!string.IsNullOrEmpty(sub))
        {
            var sl = Label(head, sub, 26, new Color(0.75f, 0.75f, 0.82f), TextAnchor.MiddleRight, 4);
            sl.rectTransform().anchorMax = new Vector2(1, 0.42f); sl.rectTransform().offsetMin = new Vector2(Portrait ? 330 : 420, 0);
        }

        var body = Rect(panel, "Content", Vector2.zero, Vector2.one, new Vector2(40, 24), new Vector2(-40, -128));
        content = body;
        var v = body.gameObject.AddComponent<VerticalLayoutGroup>();
        v.childControlWidth = true; v.childControlHeight = true; v.childForceExpandHeight = false; v.childForceExpandWidth = true;
        v.spacing = 10; v.childAlignment = TextAnchor.MiddleCenter;

        // زر الشمعة (يسار فوق)
        if (currentCh != null && !string.IsNullOrEmpty(currentCh.hint) && sub != null)
        {
            var hb = Rect(panel, "Hint", new Vector2(0, 1), new Vector2(0, 1), new Vector2(20, -100), new Vector2(Portrait ? 320 : 400, -24));
            hintBtn = MakeButton(hb, "أشعلي الشمعة (تلميح مقابل ٣ نقاط)", new Color(0.3f, 0.2f, 0.05f), UseHint, 22);
            hintBtn.interactable = !hintUsedHere;
        }
    }

    void ClosePanel() { if (panel) Destroy(panel.gameObject); panel = null; content = null; hintBtn = null; }

    void ShowMessage(string title, string text, string btn, Action then)
    {
        busy = true;
        var keepCh = currentCh; currentCh = null;
        OpenPanel(title, null);
        currentCh = keepCh;
        Para(text, 32, Paper);
        AddContinue(() => { ClosePanel(); busy = false; then?.Invoke(); }, btn);
    }

    void AddContinue(Action a, string label = "متابعة")
    {
        if (!content) return;
        var cb = Btn(content, label, new Color(0.55f, 0.4f, 0.1f), () => { a(); }, 32, 76);
        Select(cb);
        if (Auto) StartCoroutine(AutoClick(cb, ReadDelay()));
    }

    void Freeze(bool f)
    {
        busy = f; inRoom = f;
        if (playerCtl) playerCtl.enabled = !f && !Auto;
        if (!f) ClosePanel();
        var anim = player ? player.GetComponentInChildren<Animator>() : null;
        if (anim && f) anim.speed = 0f;
    }

    void UpdateGoal()
    {
        if (roomIndex < Rooms.Length) SetGoal("الهدف: ادخلي " + Rooms[roomIndex].name + "   (" + Num(roomIndex) + "/" + Num(Rooms.Length) + ")");
        else SetGoal(level == 1 ? "الهدف: عودي إلى باب الدرج وافتحيه بالأدلّة."
                   : level == 2 ? "الهدف: اذهبي إلى الباب السرّي في آخر الممرّ وافتحيه بالأدلّة."
                                : "الهدف: ادخلي قاعة المحاكمة واكشفي الناسخ.");
    }
    void SetGoal(string s) { if (goalTxt) goalTxt.Set(s); }

    void RefreshClues()
    {
        if (!cluesTxt) return;
        string s = "دفتر ريم — الأدلّة\n";
        if (clues.Count == 0) s += "\nلا أدلّة بعد.";
        for (int i = 0; i < clues.Count; i++) s += "\n" + Num(i + 1) + ". " + clues[i];
        cluesTxt.Set(s);
    }

    void UpdateClock()
    {
        if (!clockPlain) return;
        int passed = Mathf.Clamp(Mathf.FloorToInt(TotalSeconds - timeLeft), 0, 3600);
        int mm = passed / 60;
        if (level == 1) clockPlain.text = passed >= 3600 ? "11:00 PM" : "10:" + mm.ToString("00") + " PM";
        else if (level == 2) clockPlain.text = passed >= 3600 ? "12:00 AM" : "11:" + mm.ToString("00") + " PM";
        else clockPlain.text = passed >= 3600 ? "1:00 AM" : "12:" + mm.ToString("00") + " AM";
        clockPlain.color = timeLeft < 600 ? Bad : Gold;
    }

    string TimeLeftText() { int m = Mathf.FloorToInt(timeLeft / 60); return Num(m) + " دقيقة"; }

    void Toast(string s) { if (toastTxt && toastTxt.arabic != s) toastTxt.Set(s); toastUntil = Time.time + 2.5f; }

    void GameOver()
    {
        if (over) return;
        over = true; busy = true;
        if (playerCtl) playerCtl.enabled = false;
        StopAllCoroutines();
        StartLevel = level; savedName = playerName;
        OpenPanel(level == 1 ? "دقّت الساعة الحادية عشرة" : level == 2 ? "دقّت الساعة الثانية عشرة" : "دقّت الساعة الواحدة", null);
        Para("تعالت ضحكة الناسخ في أرجاء البيت… لقد سرق الوقت كلّه.\nلا بأس، راجعي المعلومات وحاولي من جديد.", 34, Paper);
        Btn(content, "أعيدي المحاولة", new Color(0.55f, 0.4f, 0.1f), () => SceneManager.LoadScene(SceneManager.GetActiveScene().name), 32, 76);
    }

    // ======================================================  أدوات بناء الواجهة
    static string Num(int n)
    {
        const string ar = "٠١٢٣٤٥٦٧٨٩"; var s = n.ToString(); var o = "";
        foreach (var c in s) o += char.IsDigit(c) ? ar[c - '0'] : c;
        return o;
    }

    static void Shuffle<T>(List<T> l)
    {
        for (int i = l.Count - 1; i > 0; i--) { int j = UnityEngine.Random.Range(0, i + 1); var t = l[i]; l[i] = l[j]; l[j] = t; }
    }

    static RectTransform Rect(Transform p, string n, Vector2 aMin, Vector2 aMax, Vector2 oMin, Vector2 oMax)
    {
        var g = new GameObject(n, typeof(RectTransform)); g.transform.SetParent(p, false);
        var r = (RectTransform)g.transform; r.anchorMin = aMin; r.anchorMax = aMax; r.offsetMin = oMin; r.offsetMax = oMax;
        return r;
    }

    static Text PlainText(Transform p, int size, Color c)
    {
        var r = Rect(p, "Plain", Vector2.zero, Vector2.one, Vector2.zero, Vector2.zero);
        var t = r.gameObject.AddComponent<Text>();
        t.font = ArabicUIText.ArabicFont(); t.fontSize = size; t.color = c; t.alignment = TextAnchor.MiddleCenter; t.raycastTarget = false;
        return t;
    }

    static Image Img(Transform t, Color c) { var i = t.gameObject.AddComponent<Image>(); i.color = c; return i; }

    static ArabicUIText Label(Transform p, string s, int size, Color c, TextAnchor a, float pad)
    {
        var r = Rect(p, "Text", Vector2.zero, Vector2.one, new Vector2(pad, pad / 2), new Vector2(-pad, -pad / 2));
        var at = r.gameObject.AddComponent<ArabicUIText>();
        var t = r.GetComponent<Text>();
        t.font = ArabicUIText.ArabicFont(); t.fontSize = size; t.color = c; t.alignment = a;
        t.verticalOverflow = VerticalWrapMode.Overflow; t.raycastTarget = false; t.lineSpacing = 1.1f;
        at.Set(s);
        return at;
    }

    ArabicUIText Para(string s, int size, Color c, TextAnchor a = TextAnchor.UpperRight)
    {
        var g = new GameObject("Para", typeof(RectTransform)); g.transform.SetParent(content, false);
        var at = g.AddComponent<ArabicUIText>();
        var t = g.GetComponent<Text>();
        t.font = ArabicUIText.ArabicFont(); t.fontSize = size; t.color = c; t.alignment = a;
        t.verticalOverflow = VerticalWrapMode.Overflow; t.raycastTarget = false; t.lineSpacing = 1.1f;
        at.Set(s);
        return at;
    }

    RectTransform Box(Transform p, string n, Color c, float h)
    {
        var g = new GameObject(n, typeof(RectTransform)); g.transform.SetParent(p, false);
        Img(g.transform, c);
        var le = g.AddComponent<LayoutElement>(); le.minHeight = h; le.preferredHeight = h; le.flexibleHeight = 0;
        return (RectTransform)g.transform;
    }

    RectTransform Row(Transform p, float h)
    {
        var r = Box(p, "Row", new Color(0, 0, 0, 0), h);
        var hl = r.gameObject.AddComponent<HorizontalLayoutGroup>();
        hl.spacing = 16; hl.childControlWidth = true; hl.childControlHeight = true; hl.childForceExpandWidth = true; hl.childForceExpandHeight = false;
        return r;
    }

    // اختيار بالكيبورد: الأسهم للتنقّل و Enter للاختيار
    void Select(Button b) { if (b) StartCoroutine(SelectNext(b)); }
    IEnumerator SelectNext(Button b)
    {
        yield return null;
        if (b && b.interactable && EventSystem.current) EventSystem.current.SetSelectedGameObject(b.gameObject);
    }

    Button Btn(Transform p, string s, Color bg, Action a, int size, float h = 70)
    {
        var g = new GameObject("Btn", typeof(RectTransform)); g.transform.SetParent(p, false);
        if (h > 0) { var le = g.AddComponent<LayoutElement>(); le.minHeight = h; le.preferredHeight = h; le.flexibleHeight = 0; le.flexibleWidth = 1; }
        var btn = MakeButton((RectTransform)g.transform, s, bg, a, size);
        return btn;
    }

    static Button MakeButton(RectTransform r, string s, Color bg, Action a, int size)
    {
        var img = Img(r, bg);
        var b = r.gameObject.AddComponent<Button>(); b.targetGraphic = img;
        var cb = b.colors; cb.highlightedColor = new Color(1.25f, 1.2f, 1.1f); cb.pressedColor = new Color(0.8f, 0.8f, 0.8f);
        cb.disabledColor = new Color(0.6f, 0.6f, 0.6f, 0.8f); cb.selectedColor = new Color(1.35f, 1.25f, 1.0f); b.colors = cb;
        r.gameObject.AddComponent<Outline>().effectColor = new Color(Gold.r, Gold.g, Gold.b, 0.5f);
        Label(r, s, size, Paper, TextAnchor.MiddleCenter, 16);
        b.onClick.AddListener(() => a());
        return b;
    }

    static void Tint(Button b, Color c) { if (b && b.targetGraphic) b.targetGraphic.color = c; }

    static void SetButtonsActive(Button[] bs, bool on) { if (bs != null) foreach (var b in bs) if (b) b.interactable = on; }
}

static class Level1RectExt
{
    public static RectTransform rectTransform(this ArabicUIText t) => (RectTransform)t.transform;
}
