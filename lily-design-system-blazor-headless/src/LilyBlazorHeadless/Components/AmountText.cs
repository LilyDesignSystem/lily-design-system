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
    private static readonly Regex Plain = new(@"^-?\d+(\.\d+)?$", RegexOptions.CultureInvariant);
    private static readonly Regex Spaces = new(@"\s", RegexOptions.CultureInvariant);

    /// <summary>The value, or null, and "not-a-number" or "decimals" when the text could not be read.</summary>
    public static (double? Value, string? Invalid) Read(string text, string? locale, string currencyCode)
    {
        var trimmed = text.Trim();
        if (trimmed.Length == 0) return (null, null);
        var plain = locale is null ? trimmed : Delocalize(trimmed, CultureInfo.GetCultureInfo(locale).NumberFormat);
        if (plain is null) return (null, "not-a-number");
        plain = plain.Replace('\u2212', '-');
        if (!Plain.IsMatch(plain)) return (null, "not-a-number");
        var decimals = plain.Contains('.') ? plain.Split('.')[1].Length : 0;
        if (locale is not null && decimals > CurrencyDecimals(currencyCode)) return (null, "decimals");
        return (double.Parse(plain, CultureInfo.InvariantCulture), null);
    }

    // The text with the culture's grouping removed and its decimal mark as "."; null when it holds a "." the culture does not
    // use as its decimal mark.
    private static string? Delocalize(string text, NumberFormatInfo format)
    {
        var group = format.NumberGroupSeparator;
        var plain = group.Trim().Length == 0 ? Spaces.Replace(text, "") : text.Replace(group, "");
        var mark = format.NumberDecimalSeparator;
        if (mark == ".") return plain;
        return plain.Contains('.') ? null : plain.Replace(mark, ".");
    }

    // The currency's minor-unit digits, from the platform's culture data (JPY 0, EUR 2, KWD 3). A well-formed code the data
    // does not name gets 2, as Intl.NumberFormat gives it.
    private static readonly Lazy<Dictionary<string, int>> Digits = new(() =>
        CultureInfo.GetCultures(CultureTypes.SpecificCultures)
            .Where(c => !c.Name.Any(char.IsDigit))
            .GroupBy(c => new RegionInfo(c.Name).ISOCurrencySymbol, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(g => g.Key, g => g.First().NumberFormat.CurrencyDecimalDigits, StringComparer.OrdinalIgnoreCase));

    /// <summary>The most decimals the currency has.</summary>
    public static int CurrencyDecimals(string currencyCode) =>
        Digits.Value.TryGetValue(currencyCode, out var digits) ? digits : 2;
}
