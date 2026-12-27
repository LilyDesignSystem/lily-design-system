namespace LilyBlazorHeadless.Components;

// Id lists for aria-describedby: the component's own first, then the caller's, so neither replaces the other.
internal static class AriaIds
{
    public static string? Join(params object?[] values)
    {
        var ids = string.Join(" ", values.Select(value => value?.ToString()).Where(value => !string.IsNullOrEmpty(value)));
        return ids.Length == 0 ? null : ids;
    }
}
