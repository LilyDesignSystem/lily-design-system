// District coverage (tasks.md P53-T4, P54-T5): the figures as a page may show them, ported from shared/coverage.ts as the Kotlin
// app's Coverage.kt is. Suppression happens here, before anything is displayed, so a suppressed district has no numbers anywhere
// downstream: not in the table, the total, the export or the drill-down. Every figure is invented.

namespace LilyBlazorWebExamples.Data;

/// <summary>A denominator; <c>Source</c> is set when it is an estimate, <c>Revised</c> is the date it was revised.</summary>
public sealed record Denominator(int Value, string? Source = null, string? Revised = null)
{
    public bool Estimated => Source is not null;
}

/// <summary>A district's report as received, or not received (<c>Numerator</c> and <c>Denominator</c> null).</summary>
public sealed record RawReport(string District, int? Numerator = null, Denominator? Denominator = null)
{
    public bool Received => Denominator is not null;
}

public enum CellKind { Coverage, ZeroDenominator, Missing, Suppressed }

/// <summary>A cell as it may be published: one of four kinds, which are never shown the same way.</summary>
public sealed record Cell(string District, CellKind Kind, int Numerator = 0, Denominator? Denominator = null, double Percent = 0);

public sealed record Total(int Numerator, int Denominator, double? Percent, bool Estimated, IReadOnlyList<string> Excluded);

public static class Coverage
{
    /// <summary>Counts below this, of vaccinated or of not vaccinated, could identify a child, so the district is suppressed.</summary>
    public const int SuppressBelow = 5;

    public static Cell Publish(RawReport raw)
    {
        if (raw.Denominator is not { } denominator || raw.Numerator is not { } numerator) return new(raw.District, CellKind.Missing);
        if (denominator.Value == 0) return new(raw.District, CellKind.ZeroDenominator);
        var others = denominator.Value - numerator;
        if ((numerator > 0 && numerator < SuppressBelow) || (others > 0 && others < SuppressBelow)) return new(raw.District, CellKind.Suppressed);
        return new(raw.District, CellKind.Coverage, numerator, denominator, (double)numerator / denominator.Value);
    }

    /// <summary>The total over districts with a published coverage figure only, and the districts it leaves out, by name.</summary>
    public static Total Sum(IReadOnlyList<Cell> cells)
    {
        var counted = cells.Where(c => c.Kind == CellKind.Coverage).ToList();
        var numerator = counted.Sum(c => c.Numerator);
        var denominator = counted.Sum(c => c.Denominator!.Value);
        return new(numerator, denominator, denominator > 0 ? (double)numerator / denominator : null,
            counted.Any(c => c.Denominator!.Estimated), cells.Where(c => c.Kind != CellKind.Coverage).Select(c => c.District).ToList());
    }

    private static string KindWord(CellKind kind) => kind switch
    {
        CellKind.ZeroDenominator => "zero-denominator",
        CellKind.Missing => "missing",
        CellKind.Suppressed => "suppressed",
        _ => "coverage",
    };

    /// <summary>The kind as the data-kind attribute and the CSV say it.</summary>
    public static string Word(this CellKind kind) => KindWord(kind);

    /// <summary>The table as CSV, with each kind in words and no numbers for a district that has none to show.</summary>
    public static string ToCsv(IReadOnlyList<Cell> cells)
    {
        var rows = new List<string[]> { new[] { "District", "Status", "Vaccinated", "Target group", "Target group source", "Coverage" } };
        foreach (var c in cells)
        {
            rows.Add(c.Kind == CellKind.Coverage
                ? [c.District, "reported", c.Numerator.ToString(), c.Denominator!.Value.ToString(), c.Denominator.Source ?? "register", $"{Math.Round(c.Percent * 100, MidpointRounding.AwayFromZero)}%"]
                : [c.District, KindWord(c.Kind), "", "", "", ""]);
        }
        static string Quote(string v) => v.IndexOfAny(['"', ',', '\n']) >= 0 ? "\"" + v.Replace("\"", "\"\"") + "\"" : v;
        return string.Join("\n", rows.Select(r => string.Join(",", r.Select(Quote)))) + "\n";
    }

    public static readonly RawReport[] RawReports =
    [
        new("North", 80, new(100)),
        new("East", 80, new(125, "census projection for 2026")),
        new("South", 0, new(90)),
        new("West"),
        new("Lakes", 0, new(0)),
        new("Hills", 3, new(4)),
    ];
}
