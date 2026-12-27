namespace LilyDesignSystem.Maui.Core;

/// <summary>How urgently a message is announced: the mobile form of <c>aria-live</c> (mobile/semantics.tsv).</summary>
public enum Politeness
{
    /// <summary>Interrupts: <c>role="alert"</c>. Use only where the web uses it.</summary>
    Assertive,

    /// <summary>Waits for current speech: <c>role="status"</c>.</summary>
    Polite,

    /// <summary>Not announced.</summary>
    Off,
}

/// <summary>
/// The accessibility decisions of the LilyDesignSystem.Maui controls, as pure functions, so they are tested without a
/// device. The controls apply them with <c>SemanticProperties</c> and <c>AutomationProperties</c>. The same decisions
/// as Kotlin's <c>LilySemantics</c> and Swift's <c>Semantics</c> (spec/dotnet-maui).
/// </summary>
public static class LilySemantics
{
    /// <summary>
    /// Joins consumer-supplied pieces of spoken text with a line break, which TalkBack, VoiceOver and Narrator read as a
    /// pause in every language. Lily adds no words or punctuation of its own. Whitespace-only and empty pieces are dropped; nothing left is null.
    /// </summary>
    public static string? Spoken(params string?[] pieces)
    {
        var kept = pieces.Where(p => !string.IsNullOrWhiteSpace(p)).ToArray();
        return kept.Length == 0 ? null : string.Join("\n", kept);
    }

    /// <summary>
    /// A field's spoken name: its label, then its description, then the consumer's word for "required" when it is
    /// required, then the error. MAUI has no error semantics, so the error is part of the name and is announced when set.
    /// </summary>
    public static string FieldDescription(string label, string? description, bool required, string? requiredLabel, string? error) =>
        Spoken(label, description, required ? requiredLabel : null, error) ?? label;

    /// <summary>The rail's fold button's words: the collapse words while expanded, the expand words while compact.</summary>
    public static string RailToggleLabel(bool expanded, string expandLabel, string collapseLabel) =>
        expanded ? collapseLabel : expandLabel;

    /// <summary>A rail link's spoken name: its full label, then the app's words for "current page" when it is the current one.</summary>
    public static string RailLinkDescription(string label, bool current, string? currentLabel) =>
        Spoken(label, current ? currentLabel : null) ?? label;

    /// <summary>A nest row's key. Escape the separator and distinguish an empty row from the root.</summary>
    public static string NestKey(IEnumerable<string> values) => string.Join('\u001f', values.Select(value =>
        value.Length == 0 ? "\u001e0" : value.Replace("\u001e", "\u001ee").Replace("\u001f", "\u001es")));

    /// <summary>
    /// The nest path to show: the longest start of <paramref name="path"/> whose rows exist (<paramref name="known"/> holds
    /// their <see cref="NestKey"/>s). A path naming a row that is not there shows the deepest level that is.
    /// </summary>
    public static IReadOnlyList<string> NestShownPath(IReadOnlyList<string> path, IReadOnlySet<string> known)
    {
        var shown = new List<string>();
        foreach (var value in path)
        {
            if (!known.Contains(NestKey([.. shown, value]))) break;
            shown.Add(value);
        }
        return shown;
    }

    /// <summary>A nest row's state: <paramref name="level"/> names its level, <paramref name="value"/> the row.</summary>
    public static NestRowState NestRow(IReadOnlyList<string> level, string? value, IReadOnlyList<string> path)
    {
        if (path.SequenceEqual(level)) return NestRowState.Shown;
        if (value is not null && path.Count > level.Count && path.Take(level.Count).SequenceEqual(level) && path[level.Count] == value)
            return NestRowState.OnTheWay;
        return NestRowState.Hidden;
    }

    /// <summary>Whether a nest level is open: shown, or on the way to the one shown.</summary>
    public static bool NestLevelOpen(IReadOnlyList<string> level, IReadOnlyList<string> path) =>
        path.Count >= level.Count && path.Take(level.Count).SequenceEqual(level);

    /// <summary>A badge's spoken name: the label when given, else the visible text.</summary>
    public static string BadgeLabel(string text, string? label)
    {
        if (!string.IsNullOrWhiteSpace(label)) return label;
        return string.IsNullOrWhiteSpace(text) ? string.Empty : text;
    }

    /// <summary>A tag's spoken name: the text then the label, or, when live, the label then the text (its state).</summary>
    public static string TagLabel(string text, string label, bool live) =>
        (live ? Spoken(label, text) : Spoken(text, label)) ?? string.Empty;
}

/// <summary>Where a row of a nest level stands against the open path.</summary>
public enum NestRowState
{
    /// <summary>Its level is the one shown.</summary>
    Shown,

    /// <summary>It holds the next open level: only that level is drawn, not the row's own button or words.</summary>
    OnTheWay,

    /// <summary>Another row holds the next open level, or the row's level is not open.</summary>
    Hidden,
}
