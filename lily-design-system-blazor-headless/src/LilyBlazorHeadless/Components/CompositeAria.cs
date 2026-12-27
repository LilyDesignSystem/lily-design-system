namespace LilyBlazorHeadless.Components;

/// <summary>
/// Where a composite control's field attributes go, as in shared/composite-aria.ts: the caller's aria-* attributes belong
/// to the control that takes focus, not to the wrapper, where a screen reader does not read them. A wrapper with a role is
/// a named group of its own, so it keeps them.
/// </summary>
internal sealed record CompositeAria(
    Dictionary<string, object>? Wrapper,
    string? Label,
    string? LabelledBy,
    string? DescribedBy,
    string? Invalid,
    string? ErrorMessage)
{
    private static readonly string[] Moved =
        ["aria-label", "aria-labelledby", "aria-describedby", "aria-invalid", "aria-errormessage"];

    public static CompositeAria For(
        IReadOnlyDictionary<string, object>? attributes,
        string? label,
        string? inputId,
        string? labelledBy,
        string? describedBy = null,
        bool invalid = false)
    {
        var given = attributes is null
            ? new Dictionary<string, object>(StringComparer.OrdinalIgnoreCase)
            : new Dictionary<string, object>(attributes, StringComparer.OrdinalIgnoreCase);

        string? Given(string name) => given.GetValueOrDefault(name) switch
        {
            // Razor writes a true bool as an empty attribute, which says "not invalid".
            bool flag => flag ? "true" : "false",
            var value => value?.ToString(),
        };
        static string? NonBlank(string? value) => string.IsNullOrWhiteSpace(value) ? null : value;

        // An explicit field name or an external label takes priority over a forwarded wrapper name.
        var fallback = NonBlank(label) is null && NonBlank(inputId) is null && NonBlank(labelledBy) is null;
        var name = NonBlank(fallback ? Given("aria-label") : label);
        var named = NonBlank(fallback ? Given("aria-labelledby") : labelledBy);
        var description = AriaIds.Join(describedBy, Given("aria-describedby"));
        var state = invalid ? "true" : Given("aria-invalid");
        var message = Given("aria-errormessage");

        var wrapper = attributes is null || NonBlank(Given("role")) is not null
            ? attributes?.ToDictionary(pair => pair.Key, pair => pair.Value)
            : attributes.Where(pair => !Moved.Contains(pair.Key, StringComparer.OrdinalIgnoreCase))
                .ToDictionary(pair => pair.Key, pair => pair.Value);

        return new CompositeAria(wrapper, name, named, description, state, message);
    }
}
