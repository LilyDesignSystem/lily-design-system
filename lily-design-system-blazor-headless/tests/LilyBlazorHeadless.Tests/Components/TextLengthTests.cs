using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

/// <summary>The same answers as shared/text-length.test.ts (tasks.md P85-T31).</summary>
public class TextLengthTests
{
    private static readonly string CombinedW = "w" + (char)0x302;

    [Theory]
    [InlineData("abc", 3, 3, 3)]
    [InlineData("👍🏽", 1, 2, 4)]
    [InlineData("🏴󠁧󠁢󠁷󠁬󠁳󠁿", 1, 7, 14)]
    [InlineData("", 0, 0, 0)]
    public void Counts_in_each_unit(string value, int graphemes, int codePoints, int utf16)
    {
        Assert.Equal(graphemes, TextLength.Of(value));
        Assert.Equal(codePoints, TextLength.Of(value, TextLengthUnit.CodePoint));
        Assert.Equal(utf16, TextLength.Of(value, TextLengthUnit.Utf16));
    }

    [Fact]
    public void A_letter_with_a_combining_mark_is_one() => Assert.Equal(1, TextLength.Of(CombinedW));

    [Fact]
    public void Trims_only_when_asked_and_as_JavaScript_does()
    {
        Assert.Equal(5, TextLength.Of(" ab  "));
        Assert.Equal(2, TextLength.Of(" ab  ", trim: true));
        Assert.Equal(0, TextLength.Of("   ", trim: true));
        Assert.Equal(1, TextLength.Of((char)0xFEFF + "a", trim: true));
        Assert.Equal(2, TextLength.Of((char)0x85 + "a", trim: true));
    }

    [Fact]
    public void Measures_against_a_limit()
    {
        Assert.Equal(new TextMeasure(3, 5, 2, false), TextLength.Measure("abc", 5));
        Assert.Equal(new TextMeasure(3, 2, -1, true), TextLength.Measure("abc", 2));
        Assert.Equal(new TextMeasure(3, null, null, false), TextLength.Measure("abc"));
    }

    [Fact]
    public void A_bad_limit_unit_or_value_is_an_error()
    {
        Assert.Throws<ArgumentOutOfRangeException>(() => TextLength.Measure("a", -1));
        Assert.Throws<ArgumentOutOfRangeException>(() => TextLength.Of("a", (TextLengthUnit)9));
        Assert.Throws<ArgumentNullException>(() => TextLength.Of(null!));
    }
}
