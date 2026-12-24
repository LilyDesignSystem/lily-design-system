using System.Globalization;
using System.Text.RegularExpressions;

namespace LilyBlazorHeadless.Components;

/// <summary>
/// Reads a money amount as a person typed it (tasks.md P54-T2), the C# twin of shared/amount-text.ts. With a locale, the
/// text is read with that culture's separators ("12,50" in fr-FR is 12.5) and no more decimals than the currency has; without
/// one, as an invariant number ("12.50"). Text that cannot be read gives no value and says why; nothing is guessed.
/// </summary>
public static class AmountText
{
    private static readonly Regex Plain = new(@"^-?[0-9]+(\.[0-9]+)?$", RegexOptions.CultureInvariant);
    private static readonly Regex Digits = new("^[0-9]+$", RegexOptions.CultureInvariant);
    private static readonly Regex Space = new(@"\s", RegexOptions.CultureInvariant);
    // The direction marks a formatter writes around a minus sign (ar, fa, he).
    private static readonly Regex Marks = new("[\u061c\u200e\u200f]", RegexOptions.CultureInvariant);

    /// <summary>The value, or null, and "not-a-number" or "decimals" when the text could not be read.</summary>
    public static (double? Value, string? Invalid) Read(string text, string? locale, string currencyCode)
    {
        var trimmed = text.Trim();
        if (trimmed.Length == 0) return (null, null);
        var plain = locale is null
            ? trimmed.Replace('\u2212', '-')
            : PlainNumber(trimmed, CultureInfo.GetCultureInfo(locale).NumberFormat);
        if (plain is null || !Plain.IsMatch(plain)) return (null, "not-a-number");
        var decimals = plain.Contains('.') ? plain.Split('.')[1].Length : 0;
        if (locale is not null && decimals > CurrencyDecimals(currencyCode)) return (null, "decimals");
        var value = double.Parse(plain, CultureInfo.InvariantCulture);
        return double.IsFinite(value) ? (value, null) : (null, "not-a-number");
    }

    /// <summary>
    /// Which limit the typed text is beyond: "min", "max" or null (tasks.md P65-T18). Empty or unreadable text is beyond
    /// neither; the limits themselves are inside.
    /// </summary>
    public static string? RangeIssue(string text, string? locale, double? min, double? max)
    {
        var trimmed = text.Trim();
        var plain = trimmed.Length == 0 ? null
            : locale is null ? trimmed.Replace('\u2212', '-')
            : PlainNumber(trimmed, CultureInfo.GetCultureInfo(locale).NumberFormat);
        if (plain is null || !Plain.IsMatch(plain)) return null;
        var amount = double.Parse(plain, CultureInfo.InvariantCulture);
        if (!double.IsFinite(amount)) return null;
        return amount < min ? "min" : amount > max ? "max" : null;
    }

    /// <summary>
    /// A value set by the program, as the text a person of that culture would type: its decimal mark, no grouping
    /// (tasks.md P65-T1). Without a locale, as an invariant number.
    /// </summary>
    public static string Format(double? value, string? locale) =>
        value?.ToString(locale is null ? CultureInfo.InvariantCulture : CultureInfo.GetCultureInfo(locale)) ?? "";

    // The number written plainly ("-1234.5"), or null when the text is not a number in the culture. A grouping separator is
    // accepted only where the culture puts one: "12,50" in en-GB is refused, never read as 1250.
    private static string? PlainNumber(string text, NumberFormatInfo format)
    {
        var body = Marks.Replace(text, "");
        // The culture's own digits (Arabic, Bengali, Thai, …) as ASCII ones; ASCII digits stay.
        for (var i = 0; i < 10; i++) body = body.Replace(format.NativeDigits[i], i.ToString(CultureInfo.InvariantCulture));
        var negative = body.StartsWith('-') || body.StartsWith('\u2212');
        if (negative) body = body[1..];
        var group = Marks.Replace(format.NumberGroupSeparator, "");
        // Where the culture groups with a space, a person may type any space.
        var spaced = group.Trim().Length == 0;
        if (spaced) body = body.Trim();
        var parts = body.Split(format.NumberDecimalSeparator);
        if (parts.Length > 2 || (parts.Length == 2 && !Digits.IsMatch(parts[1]))) return null;
        var groups = spaced ? Space.Split(parts[0]) : parts[0].Split(group);
        if (!groups.All(Digits.IsMatch)) return null;
        if (groups.Length > 1)
        {
            // Sizes count from the decimal mark; the last one given repeats (3 then 2 in en-IN).
            var sizes = format.NumberGroupSizes;
            var primary = sizes[0];
            var secondary = sizes.Length > 1 ? sizes[1] : primary;
            if (groups[0].StartsWith('0') || groups[0].Length > secondary || groups[^1].Length != primary) return null;
            if (groups[1..^1].Any(g => g.Length != secondary)) return null;
        }
        var point = parts.Length == 2 ? "." + parts[1] : "";
        return (negative ? "-" : "") + string.Concat(groups) + point;
    }

    // The currency's minor-unit digits, from the platform's culture data (JPY 0, EUR 2, KWD 3). A well-formed code the data
    // does not name gets 2, as Intl.NumberFormat gives it.
    private static readonly Lazy<Dictionary<string, int>> MinorUnits = new(() =>
        CultureInfo.GetCultures(CultureTypes.SpecificCultures)
            .Where(c => !c.Name.Any(char.IsDigit))
            .GroupBy(c => new RegionInfo(c.Name).ISOCurrencySymbol, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.First().NumberFormat.CurrencyDecimalDigits, StringComparer.OrdinalIgnoreCase));

    /// <summary>The most decimals the currency has.</summary>
    public static int CurrencyDecimals(string currencyCode) =>
        MinorUnits.Value.TryGetValue(currencyCode, out var digits) ? digits : 2;
}
