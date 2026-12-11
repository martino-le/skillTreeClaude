using System.Globalization;

namespace SkillTree.Web;

/// <summary>Erfolge, Aktivität, Serien und „Als Nächstes“ (wie js/game.js). Wird aus dem Fortschritt berechnet, nicht gespeichert.</summary>
public static class Game
{
    public sealed record Achievement(string Id, string Icon, string Title, string Desc, string? Color, string? At);
    public sealed record Event(string At, string Type, string Icon, string Text, string? Node);

    public static readonly Dictionary<string, string> Levels = new() { ["1"] = "Leicht", ["2"] = "Mittel", ["3"] = "Schwer", ["4"] = "Sehr schwer", ["mix"] = "Gemischt" };
    static readonly (int Min, int G, string Name)[] Grades = [(89, 1, "Sehr gut"), (76, 2, "Gut"), (63, 3, "Befriedigend"), (50, 4, "Genügend"), (0, 5, "Nicht genügend")];
    public static string GradeName(int g) => Grades.FirstOrDefault(x => x.G == g, Grades[4]).Name;

    /// <summary>Lokales Datum (YYYY-MM-DD) eines ISO-Zeitpunkts.</summary>
    public static string DayKey(string iso) =>
        DateTimeOffset.TryParse(iso, CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) ? d.ToLocalTime().ToString("yyyy-MM-dd", CultureInfo.InvariantCulture) : "";
    static DateTime Day(string key) => DateTime.ParseExact(key, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    static string? Nth(List<string> arr, int n) => arr.Count >= n ? arr[n - 1] : null;
    static string? StreakReached(List<string> days, int len)
    {
        var run = 1;
        for (var i = 1; i < days.Count; i++)
        {
            run = (Day(days[i]) - Day(days[i - 1])).TotalDays == 1 ? run + 1 : 1;
            if (run >= len) return days[i] + "T12:00:00";
        }
        return len == 1 && days.Count > 0 ? days[0] : null;
    }

    public static List<Achievement> Achievements(TreeModel t, Progress s)
    {
        var ord = StringComparer.Ordinal;
        var chk = s.Checked.Values.Order(ord).ToList();
        var done = t.Nodes.Select(n => (N: n, At: s.CompletedAt(n))).Where(x => x.At != null).OrderBy(x => x.At, ord).ToList();
        var notes = s.Notes.Values.Where(v => v.Text.Trim() != "").Select(v => v.At).Order(ord).ToList();
        var links = s.Notes.Values.SelectMany(v => v.Links.Select(_ => v.At)).Order(ord).ToList();
        var exams = s.Exams;
        var days = chk.Concat(exams.Select(e => e.At)).Select(DayKey).Where(d => d != "").Distinct().Order(ord).ToList();
        string? DoneAt(int i) => done.Count > i ? done[i].At : null;
        string? Exam(Func<ExamResult, bool> f) => exams.FirstOrDefault(f)?.At;

        var list = new List<Achievement>();
        void Add(string id, string icon, string title, string desc, string? at, string? color = null) => list.Add(new(id, icon, title, desc, color, at));
        Add("first_req", "👣", "Erster Schritt", "Die erste Anforderung abgehakt", Nth(chk, 1));
        Add("reqs_25", "📗", "Fleißig", "25 Anforderungen abgehakt", Nth(chk, 25));
        Add("reqs_50", "📚", "Halbzeit-Bücherwurm", "50 Anforderungen abgehakt", Nth(chk, 50));
        Add("reqs_100", "🧠", "Wissensspeicher", "100 Anforderungen abgehakt", Nth(chk, 100));
        Add("first_skill", "⭐", "Erster Skill", "Den ersten Skill gemeistert", DoneAt(0));
        Add("skills_10", "🌟", "Zehnerpack", "10 Skills gemeistert", DoneAt(9));
        Add("skills_25", "💫", "Skill-Sammler*in", "25 Skills gemeistert", DoneAt(24));
        string? week5 = null;
        var ts = done.Select(d => DateTimeOffset.Parse(d.At!, CultureInfo.InvariantCulture)).ToList();
        for (var i = 0; i + 4 < ts.Count; i++) if ((ts[i + 4] - ts[i]).TotalDays <= 7) { week5 = done[i + 4].At; break; }
        Add("week_5", "🔥", "Lauf der Woche", "5 Skills innerhalb von 7 Tagen gemeistert", week5);
        Add("streak_3", "📅", "Dranbleiben", "An 3 Tagen in Folge Fortschritt gemacht", StreakReached(days, 3));
        Add("streak_7", "🗓️", "Wochenserie", "An 7 Tagen in Folge Fortschritt gemacht", StreakReached(days, 7));
        Add("notes_5", "📝", "Protokollant*in", "5 Anforderungen mit Notizen dokumentiert", Nth(notes, 5));
        Add("links_5", "🔗", "Beweisführung", "5 Nachweis-Links hinterlegt", Nth(links, 5));
        Add("exam_first", "📝", "Erste Prüfung bestanden", "Eine Semesterprüfung mindestens mit „Genügend“ bestanden", Exam(e => e.Grade <= 4));
        Add("exam_top", "🎯", "Mit Auszeichnung", "Eine Prüfung mit mindestens 10 Fragen mit „Sehr gut“ abgeschlossen", Exam(e => e.Grade == 1 && e.Total >= 10));
        Add("exam_hard", "🧗", "Harte Nuss", "Eine Prüfung der Stufe „Schwer“ mit mindestens 10 Fragen bestanden", Exam(e => e.Level == "3" && e.Grade <= 4 && e.Total >= 10));
        var need = t.Years.SelectMany(y => new[] { $"{y}-1", $"{y}-2" }).ToList();
        var firstPass = new Dictionary<string, string>();
        foreach (var e in exams) if (e.Grade <= 4) firstPass.TryAdd($"{e.Year}-{e.Sem}", e.At);
        Add("exam_all", "🎓", "Prüfungsmarathon", "Alle Semesterprüfungen mindestens einmal bestanden",
            need.All(firstPass.ContainsKey) ? need.Select(k => firstPass[k]).Max(ord) : null);
        string[] medals = ["🥉", "🥈", "🥇", "🏅"];
        foreach (var y in t.Years)
        {
            var ns = t.Nodes.Count(n => n.Year == y);
            var d = done.Where(x => x.N.Year == y).ToList();
            Add("year_" + y, y >= 1 && y <= 4 ? medals[y - 1] : "🏅", $"{y}. Lehrjahr abgeschlossen", $"Alle Skills des {y}. Lehrjahres gemeistert", ns > 0 && d.Count == ns ? d[^1].At : null);
        }
        foreach (var tr in t.Tracks)
        {
            var ns = t.Nodes.Count(n => n.Track == tr.Id);
            if (ns == 0) continue;
            var d = done.Where(x => x.N.Track == tr.Id).ToList();
            Add("track_" + tr.Id, tr.Icon, $"Meister*in: {tr.Name}", $"Alle Skills im Bereich „{tr.Name}“ gemeistert", d.Count == ns ? d[^1].At : null, tr.Color);
        }
        Add("all", "👑", "LAP-ready", "Alle Skills des Skilltrees gemeistert", done.Count == t.Nodes.Count && done.Count > 0 ? done[^1].At : null);
        return list;
    }

    public static List<Event> Activity(TreeModel t, Progress s, List<Achievement> ach)
    {
        var reqs = t.Nodes.SelectMany(n => n.Reqs.Select(r => (R: r, N: n))).ToDictionary(x => x.R.Id);
        var ev = new List<Event>();
        foreach (var (id, at) in s.Checked) if (reqs.TryGetValue(id, out var x)) ev.Add(new(at, "req", "✓", x.R.T, x.N.Id));
        foreach (var n in t.Nodes) if (s.CompletedAt(n) is string at) ev.Add(new(at, "skill", "🏆", $"Skill gemeistert: {n.Title}", n.Id));
        foreach (var e in s.Exams)
            ev.Add(new(e.At, "exam", e.Grade <= 4 ? "📝" : "📄", $"Prüfung {e.Year}. Lj · {e.Sem}. Sem. ({Levels.GetValueOrDefault(e.Level, e.Level)}): {e.Correct}/{e.Total} – {GradeName(e.Grade)}", null));
        foreach (var a in ach) if (a.At != null) ev.Add(new(a.At, "ach", a.Icon, $"Erfolg: {a.Title}", null));
        var order = new Dictionary<string, int> { ["req"] = 0, ["exam"] = 2, ["skill"] = 2, ["ach"] = 3 };
        ev.Sort((a, b) => a.At == b.At ? order[b.Type] - order[a.Type] : -string.CompareOrdinal(a.At, b.At));
        return ev;
    }

    public static Dictionary<string, int> DayCounts(Progress s)
    {
        var m = new Dictionary<string, int>();
        foreach (var at in s.Checked.Values.Concat(s.Exams.Select(e => e.At))) { var k = DayKey(at); if (k != "") m[k] = m.GetValueOrDefault(k) + 1; }
        return m;
    }

    public static (int Best, int Current, int ActiveDays) Streaks(Progress s)
    {
        var days = DayCounts(s).Keys.Order(StringComparer.Ordinal).ToList();
        int best = 0, run = 0;
        string? prev = null;
        foreach (var d in days)
        {
            run = prev != null && (Day(d) - Day(prev)).TotalDays == 1 ? run + 1 : 1;
            best = Math.Max(best, run);
            prev = d;
        }
        var set = days.ToHashSet();
        var cur = DateTime.Today;
        if (!set.Contains(cur.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))) cur = cur.AddDays(-1);
        var current = 0;
        while (set.Contains(cur.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))) { current++; cur = cur.AddDays(-1); }
        return (best, current, days.Count);
    }

    public static (List<SkillNode> Cont, List<SkillNode> Ready) NextUp(TreeModel t, Progress s)
    {
        IEnumerable<SkillNode> Sort(IEnumerable<SkillNode> ns) => ns.OrderBy(n => n.Year).ThenBy(n => t.Tracks.FindIndex(x => x.Id == n.Track));
        return (Sort(t.Nodes.Where(n => s.Status(n) is "progress" or "seen")).ToList(), Sort(t.Nodes.Where(n => s.Status(n) == "available")).ToList());
    }
}
