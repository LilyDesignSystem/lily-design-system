using System.Globalization;

namespace LilyBlazorHeadless.Components;

/// <summary>What one character is, for <see cref="TextLength"/>.</summary>
public enum TextLengthUnit
{
    /// <summary>What a person sees as one character: an emoji with a skin tone or a flag is 1.</summary>
    Grapheme,

    /// <summary>Unicode scalar values, as many databases count.</summary>
    CodePoint,

    /// <summary>UTF-16 code units, as a native maxlength and string.Length count.</summary>
    Utf16,
}

/// <summary>A measured text: pass Count and Max to CharacterCounter, and use Over in the field's validator.</summary>
/// <param name="Count">The measured length.</param>
/// <param name="Max">The limit, when one was given.</param>
/// <param name="Remaining">Max minus Count, negative when over; null without a limit.</param>
/// <param name="Over">Whether the count is over the limit.</param>
public readonly record struct TextMeasure(int Count, int? Max, int? Remaining, bool Over);

/// <summary>
/// Text length, measured once, as shared/text-length.ts does for the other catalogs (tasks.md P85-T31): the same count
/// feeds a field's validator and its CharacterCounter.
/// </summary>
public static class TextLength
{
    /// <summary>The length of the value in units, after trimming when asked.</summary>
    public static int Of(string value, TextLengthUnit unit = TextLengthUnit.Grapheme, bool trim = false)
    {
        ArgumentNullException.ThrowIfNull(value);
        var text = trim ? Trim(value) : value;
        return unit switch
        {
            TextLengthUnit.Grapheme => new StringInfo(text).LengthInTextElements,
            TextLengthUnit.CodePoint => text.EnumerateRunes().Count(),
            TextLengthUnit.Utf16 => text.Length,
            _ => throw new ArgumentOutOfRangeException(nameof(unit), unit, "Unknown unit."),
        };
    }

    /// <summary>The value measured against an optional limit. A negative limit is an error, not a default.</summary>
    public static TextMeasure Measure(string value, int? max = null, TextLengthUnit unit = TextLengthUnit.Grapheme, bool trim = false)
    {
        if (max is { } limit) ArgumentOutOfRangeException.ThrowIfNegative(limit, nameof(max));
        var count = Of(value, unit, trim);
        return new TextMeasure(count, max, max - count, count > max);
    }

    // JavaScript's trim, so the browser and the server agree: it keeps U+0085 and removes U+FEFF, the opposite of .NET's.
    private static string Trim(string value)
    {
        var start = 0;
        var end = value.Length;
        while (start < end && IsSpace(value[start])) start++;
        while (end > start && IsSpace(value[end - 1])) end--;
        return value[start..end];
    }

    private static bool IsSpace(char c) => c == (char)0xFEFF || (char.IsWhiteSpace(c) && c != (char)0x85);
}
