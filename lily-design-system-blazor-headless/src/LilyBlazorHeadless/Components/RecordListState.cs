namespace LilyBlazorHeadless.Components;

/// <summary>
/// What a record list says about itself, and whether that can be true (HC-C17, shared/record-list-state.ts). "None known" beside an
/// entry is a contradiction, and either half may be the wrong one: the entry stays, the words go, and the app's own words for the
/// conflict take their place.
/// </summary>
internal readonly record struct RecordListState(string? Status, string? Name, bool ShowItem, string? Words)
{
    // Compare words independently of spacing without changing the strings used for display and speech.
    private static bool RepeatsStatus(string? text, string? statusLabel) =>
        text is not null && statusLabel is not null &&
        text.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries)
            .SequenceEqual(statusLabel.Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));

    internal static bool HasConflictWords(string? conflictLabel, string? statusLabel) =>
        ClinicalFormat.HasWords(conflictLabel) && !RepeatsStatus(conflictLabel, statusLabel);

    public static RecordListState Of(string? status, string? statusLabel, string? conflictLabel, string? label, bool entries)
    {
        var conflict = status == "none-known" && entries;
        var words = !conflict ? statusLabel : HasConflictWords(conflictLabel, statusLabel) ? conflictLabel : null;
        return new RecordListState(
            conflict ? "conflict" : status,
            // A label that only repeats the status is the status, so it goes with it.
            string.IsNullOrWhiteSpace(label) || (conflict && RepeatsStatus(label, statusLabel)) ? words : label,
            status != "known" && !(conflict && words is null),
            words);
    }
}

/// <summary>
/// The record lists in conflict inside one IPS section (HC-C17, tasks.md P50-T29): a section never prints "none known" above a
/// list that holds an entry. Each Lily record list tells its section, after it renders, whether it is in conflict.
/// </summary>
internal sealed class SectionConflicts(Func<Task> changed)
{
    private readonly HashSet<object> lists = [];

    public bool Any => lists.Count > 0;

    public void Set(object list, bool conflict)
    {
        var before = Any;
        if (conflict) lists.Add(list);
        else lists.Remove(list);
        if (before != Any) _ = changed();
    }
}

/// <summary>The entries of one record list. Each Lily item tells its list whether it counts; a bare li cannot.</summary>
internal sealed class RecordListEntries(Func<Task> changed)
{
    private readonly HashSet<object> items = [];

    public bool Any => items.Count > 0;

    public void Set(object item, bool counts)
    {
        var before = Any;
        if (counts) items.Add(item);
        else items.Remove(item);
        if (before != Any) _ = changed();
    }
}
