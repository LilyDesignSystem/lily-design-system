using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui.Tests;

public class WheelPickerKeysTests
{
    [Theory]
    [InlineData("e", "Éclair", "East")]
    [InlineData("e\u0301", "Éclair", "East")]
    [InlineData("𠮷", "𠮷野", "𠮷田")]
    [InlineData("가", "가방", "가을")]
    public void TypeaheadIncludesTheFirstMatchBeforeCyclingByCharacter(string key, string first, string second)
    {
        WheelPickerOption[] options = [new("1", first), new("2", first, true), new("3", second)];
        Assert.True(WheelPickerKeys.IsTypeaheadKey(key, false, false, false));
        Assert.Equal(0, WheelPickerKeys.TypeaheadIndex(options, -1, key));
        Assert.Equal(2, WheelPickerKeys.TypeaheadIndex(options, 0, key + key));
        Assert.Equal(0, WheelPickerKeys.TypeaheadIndex(options, 2, key + key));
    }

    [Fact]
    public void OversizedPagesStopAtEnabledEnds()
    {
        WheelPickerOption[] options = [
            new("a", "A"), new("b", "B"), new("c", "C"), new("d", "D", true)
        ];
        Assert.Equal(2, WheelPickerKeys.NextIndex(options, 1, "PageDown", true, int.MaxValue));
        Assert.Equal(0, WheelPickerKeys.NextIndex(options, 1, "PageUp", true, int.MaxValue));
    }

    [Theory]
    [InlineData("a\u20ddb")]
    [InlineData("a\U0001d165b")]
    [InlineData("a\u093eb")]
    public void TypeaheadIgnoresAllCombiningMarkCategories(string label)
    {
        WheelPickerOption[] options = [new("a", label, true), new("b", label)];
        Assert.Equal(1, WheelPickerKeys.TypeaheadIndex(options, -1, "ab"));
    }

    [Theory]
    [InlineData(500, 499, "j")]
    [InlineData(500, 1200, "mj")]
    [InlineData(500, 1201, "j")]
    [InlineData(long.MinValue, long.MaxValue, "j")]
    [InlineData(long.MaxValue, long.MinValue, "j")]
    public void TypeaheadContinuesOnlyWithinTheForwardWindow(long start, long end, string expected)
    {
        Assert.Equal((expected, end), WheelPickerKeys.NextPrefix(("m", start), "j", end));
    }

    [Fact]
    public void GrowingPrefixStartsAtTheFirstEnabledMatchWithoutASelection()
    {
        WheelPickerOption[] options = [new("a", "Earth", true), new("b", "East"), new("c", "Eagle")];
        Assert.Equal(1, WheelPickerKeys.TypeaheadIndex(options, -1, "ea"));
        Assert.Equal(2, WheelPickerKeys.TypeaheadIndex(options, 2, "ea"));
        Assert.Equal(1, WheelPickerKeys.TypeaheadIndex(options, 2, "ee"));
    }

    [Fact]
    public void PageAndTypeaheadMovesSkipDisabledRowsAfterTheSelectionIsDisabled()
    {
        WheelPickerOption[] options = [
            new("0", "A", true), new("1", "Éast"), new("2", "Eden", true), new("3", "Earth"), new("4", "Elm")
        ];
        Assert.Equal(4, WheelPickerKeys.NextIndex(options, 2, "PageUp", true, int.MaxValue));
        Assert.Equal(1, WheelPickerKeys.NextIndex(options, 2, "PageDown", true, int.MaxValue));
        Assert.Equal(1, WheelPickerKeys.NextIndex(options, 3, "PageUp", true, int.MaxValue));
        Assert.Equal(1, WheelPickerKeys.NextIndex(options, 4, "ArrowDown", true));
        Assert.Equal(3, WheelPickerKeys.TypeaheadIndex(options, 1, "e\u0301é"));
        Assert.Equal(3, WheelPickerKeys.TypeaheadIndex(options, 2, "ea"));
    }
}
