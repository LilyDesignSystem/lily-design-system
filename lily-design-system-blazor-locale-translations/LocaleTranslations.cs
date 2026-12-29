// The locale label packs and the Unicode CLDR time zone name packs, embedded. See index.md.
//
//     var pack = LabelPack.FromJson(LocaleTranslations.Json("cy-001"));   // LabelPack is in the data-grid package
//
// Every pack is a flat entry; whether a native speaker has read it is the pack's own "reviewed" flag, not where it lives.

using System.Globalization;
using System.Reflection;
using System.Text.Json.Nodes;

namespace LilyDesignSystem.Blazor.LocaleTranslations;

public static class LocaleTranslations
{
    private const string Prefix = "LocaleTranslations.";
    private const string Suffix = ".json";

    /// <summary>The locale tags of every embedded pack, sorted (<c>ar-001</c> … <c>zh-001</c>).</summary>
    public static IReadOnlyList<string> Locales { get; } =
        typeof(LocaleTranslations).Assembly.GetManifestResourceNames()
            .Where(n => n.StartsWith(Prefix, StringComparison.Ordinal) && n.EndsWith(Suffix, StringComparison.Ordinal))
            .Select(n => n[Prefix.Length..^Suffix.Length])
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToArray();

    /// <summary>The pack's JSON text. Throws <see cref="ArgumentException"/> for a locale with no pack.</summary>
    public static string Json(string locale)
    {
        using var stream = typeof(LocaleTranslations).Assembly.GetManifestResourceStream(Prefix + locale + Suffix)
            ?? throw new ArgumentException($"There is no label pack for {locale}.", nameof(locale));
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    /// <summary>The language's name in itself, for example <c>Cymraeg</c>.</summary>
    public static string Endonym(string locale) => (string?)Parse(locale)["endonym"] ?? "";

    /// <summary>The language's name in <paramref name="inLocale"/>'s language, or null when the pack has none (Bhojpuri).</summary>
    public static string? Exonym(string locale, string inLocale) => (string?)(Parse(locale)["exonyms"] as JsonObject)?[inLocale];

    /// <summary>Has a native speaker checked the pack?</summary>
    public static bool Reviewed(string locale) => (bool?)Parse(locale)["reviewed"] ?? false;

    /// <summary>Build a polite status message for a sortable item, its one-based position and the list length.</summary>
    public static Func<string, int, int, string>? SortableMoveAnnouncement(string locale)
    {
        var template = (string?)Parse(locale)["sortable"]?["moveAnnouncement"];
        if (string.IsNullOrWhiteSpace(template)) return null;
        var culture = CultureInfo.GetCultureInfo(locale);
        var digits = culture.NumberFormat.NativeDigits;
        string Number(int value) => string.Concat(value.ToString("N0", culture)
            .Select(c => char.IsAsciiDigit(c) ? digits[c - '0'] : c.ToString()));

        // Insert the user's text last so even a literal "{count}" in the item stays intact.
        return (item, position, count) => template
            .Replace("{position}", Number(position))
            .Replace("{count}", Number(count))
            .Replace("{item}", item);
    }

    /// <summary>The text-size-picker's seven size names (<c>largest</c> … <c>smallest</c>) for <c>SizeLabels</c>; a size the pack lacks is omitted.</summary>
    public static IReadOnlyDictionary<string, string> TextSizeLabels(string locale)
    {
        var result = new Dictionary<string, string>();
        if (Parse(locale)["text-size"] is JsonObject sizes)
            foreach (var (size, label) in sizes)
                if ((string?)label is { Length: > 0 } text) result[size] = text;
        return result;
    }

    /// <summary>
    /// The date-time-now-input's three names for its <c>DateLabel</c>, <c>TimeLabel</c> and <c>NowLabel</c>
    /// parameters, for example <c>("Fecha", "Hora", "Ahora")</c>. A name the pack lacks is null, so that control stays
    /// unnamed rather than showing another language's text.
    /// </summary>
    public static DateTimeNowInputLabels DateTimeNowInputLabels(string locale)
    {
        var section = Parse(locale)["date-time-now-input"] as JsonObject;
        string? Read(string key) => (string?)section?[key] is { Length: > 0 } text ? text : null;
        return new DateTimeNowInputLabels(Read("date"), Read("time"), Read("now"));
    }

    /// <summary>The names of the page-header pickers and their messages, as a pack holds them.</summary>
    public static IReadOnlyList<string> PickerLabelKeys { get; } = new[]
    {
        "link", "search", "searchInput", "searchSubmit", "theme", "locale", "timeZone", "textSize",
        "motion", "share", "menu", "settings", "copyLink", "linkCopied", "copyFailed", "followDevice",
    };

    /// <summary>
    /// Every picker label a pack holds, by key (<c>link</c>, <c>theme</c>, <c>locale</c>, <c>textSize</c>, <c>share</c>, …),
    /// for example <c>Places</c>, <c>Themes</c>, <c>Locales</c>, <c>Text Sizes</c>, <c>Share</c> in English. A key the pack
    /// lacks or leaves empty is omitted, so that control stays unnamed rather than showing another language's text. The
    /// components ship no default of their own: this is the opt-in way to get one.
    /// </summary>
    public static IReadOnlyDictionary<string, string> PickerLabels(string locale)
    {
        var result = new Dictionary<string, string>();
        if (Parse(locale)["pickers"] is JsonObject section)
            foreach (var key in PickerLabelKeys)
                if ((string?)section[key] is { Length: > 0 } text) result[key] = text;
        return result;
    }

    /// <summary>
    /// The share picker's three messages for its <c>CopyLabel</c>, <c>CopiedLabel</c> and <c>CopyFailedLabel</c>
    /// parameters. A message the pack lacks is null.
    /// </summary>
    public static ShareLabels ShareLabels(string locale)
    {
        var labels = PickerLabels(locale);
        string? Read(string key) => labels.TryGetValue(key, out var text) ? text : null;
        return new ShareLabels(Read("copyLink"), Read("linkCopied"), Read("copyFailed"));
    }

    // -----------------------------------------------------------------
    // Time zone names (Unicode CLDR). One pack per label-pack locale; see zone-names in index.md.
    // -----------------------------------------------------------------

    private const string ZonePrefix = "ZoneNames.";

    /// <summary>The locale tags of every embedded zone-name pack, sorted. The same tags as <see cref="Locales"/>.</summary>
    public static IReadOnlyList<string> ZoneNameLocales { get; } =
        typeof(LocaleTranslations).Assembly.GetManifestResourceNames()
            .Where(n => n.StartsWith(ZonePrefix, StringComparison.Ordinal) && n.EndsWith(Suffix, StringComparison.Ordinal))
            .Select(n => n[ZonePrefix.Length..^Suffix.Length])
            .OrderBy(n => n, StringComparer.Ordinal)
            .ToArray();

    /// <summary>The zone-name pack's JSON text. Throws <see cref="ArgumentException"/> for a locale with no pack.</summary>
    public static string ZoneNamesJson(string locale)
    {
        using var stream = typeof(LocaleTranslations).Assembly.GetManifestResourceStream(ZonePrefix + locale + Suffix)
            ?? throw new ArgumentException($"There is no zone-name pack for {locale}.", nameof(locale));
        using var reader = new StreamReader(stream);
        return reader.ReadToEnd();
    }

    /// <summary>
    /// The localized names of IANA time zones in <paramref name="locale"/>, from Unicode CLDR, as the time zone
    /// picker's <c>Names</c> parameter takes them: <c>(Standard, Daylight)</c>, with a null daylight name for a zone
    /// that has one name all year. A zone CLDR has no name for in that language is not in the dictionary (never
    /// another language's text). Cornish, Scots and Wu have no CLDR zone names, so their dictionaries are empty.
    /// </summary>
    public static IReadOnlyDictionary<string, (string Standard, string? Daylight)> ZoneNames(string locale)
    {
        var pack = JsonNode.Parse(ZoneNamesJson(locale)) as JsonObject ?? throw new FormatException($"The zone-name pack {locale} is not a JSON object.");
        var names = (pack["names"] as JsonArray)?.Select(n => (string?)n ?? "").ToArray() ?? Array.Empty<string>();
        var result = new Dictionary<string, (string Standard, string? Daylight)>(StringComparer.Ordinal);
        if (pack["zones"] is not JsonObject zones) return result;
        foreach (var (zone, at) in zones)
        {
            if (at is JsonArray pair && pair.Count == 2)
            {
                var standard = names[(int)pair[0]!];
                var daylight = names[(int)pair[1]!];
                result[zone] = (standard, daylight == standard ? null : daylight);
            }
            else if (at is not null)
            {
                result[zone] = (names[(int)at], null);
            }
        }
        return result;
    }

    /// <summary>The CLDR version the zone names come from, for example <c>48.0</c>.</summary>
    public static string ZoneNamesCldrVersion(string locale) => (string?)ParseJson(ZoneNamesJson(locale))["cldr"] ?? "";

    private static JsonObject Parse(string locale) => JsonNode.Parse(Json(locale)) as JsonObject ?? throw new FormatException($"The label pack {locale} is not a JSON object.");

    private static JsonObject ParseJson(string json) => JsonNode.Parse(json) as JsonObject ?? throw new FormatException("The pack is not a JSON object.");
}

/// <summary>The date-time-now-input's names from a pack; see <see cref="LocaleTranslations.DateTimeNowInputLabels"/>.</summary>
public sealed record DateTimeNowInputLabels(string? Date, string? Time, string? Now);

/// <summary>The share picker's messages from a pack; see <see cref="LocaleTranslations.ShareLabels"/>.</summary>
public sealed record ShareLabels(string? Copy, string? Copied, string? CopyFailed);
