using LilyDesignSystem.Maui.Core;

namespace LilyDesignSystem.Maui.Tests;

public class WheelPickerKeysTests
{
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
}
