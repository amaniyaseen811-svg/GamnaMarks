// وصيّة الخليلي — جسر اللعبة مع منصة GamnaMarks
// مكانه: Assets/HauntedCabin/Scripts/KhaliliWebBridge.cs
// بينخلق لحاله أول ما تشتغل اللعبة، ما في داعي تحطّيه بالمشهد.
//   KhaliliWebBridge.PlayerName              ← اسم اللاعب اللي كتبه بالمنصة (للشهادة)
//   KhaliliWebBridge.ShowLevelVideo(n, ...)  ← يعرض فيديو المستوى n وبعدين يكمّل
//   KhaliliWebBridge.LevelResult(...)        ← يبعت نتيجة المستوى للمنصة
//   KhaliliWebBridge.Finished(...)           ← يبعت المجموع واللقب للمنصة (لما تطلع الشهادة)
using System;
using System.Runtime.InteropServices;
using UnityEngine;

public class KhaliliWebBridge : MonoBehaviour
{
    public static string PlayerName = "";
    public static event Action<string> NameChanged;
    static KhaliliWebBridge inst;
    static Action pending;
    static float savedScale = 1f;

#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")] static extern void KW_Ready();
    [DllImport("__Internal")] static extern void KW_LevelVideo(int level);
    [DllImport("__Internal")] static extern void KW_LevelResult(int level, int score, int max, int correct, int wrong, int hints, int timeBonus);
    [DllImport("__Internal")] static extern void KW_Finished(int total, int max, string rank, string name);
    static readonly bool WEB = true;
#else
    static void KW_Ready() { }
    static void KW_LevelVideo(int level) { }
    static void KW_LevelResult(int level, int score, int max, int correct, int wrong, int hints, int timeBonus) { }
    static void KW_Finished(int total, int max, string rank, string name) { }
    static readonly bool WEB = false;
#endif

    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    static void Boot()
    {
        if (inst != null) return;
        var go = new GameObject("KhaliliWebBridge");
        DontDestroyOnLoad(go);
        inst = go.AddComponent<KhaliliWebBridge>();
        KW_Ready();
    }

    // الصفحة بتنادي هاي وبتبعت الاسم
    public void SetPlayerName(string n)
    {
        if (string.IsNullOrEmpty(n)) return;
        PlayerName = n.Trim();
        NameChanged?.Invoke(PlayerName);
    }

    // يعرض فيديو المستوى على المنصة، واللعبة بتستنّى لحد ما يخلص
    public static void ShowLevelVideo(int level, Action then)
    {
        if (!WEB) { then?.Invoke(); return; }
        pending = then;
        savedScale = Time.timeScale == 0 ? 1f : Time.timeScale;
        Time.timeScale = 0f;
        AudioListener.pause = true;
        KW_LevelVideo(level);
    }

    public void OnVideoDone(string level)
    {
        Time.timeScale = savedScale;
        AudioListener.pause = false;
        var p = pending; pending = null;
        p?.Invoke();
    }

    public static void LevelResult(int level, int score, int max, int correct, int wrong, int hints, int timeBonus)
    {
        KW_LevelResult(level, score, max, correct, wrong, hints, timeBonus);
    }

    public static void Finished(int total, int max, string rank, string name)
    {
        KW_Finished(total, max, rank ?? "", name ?? PlayerName);
    }
}
